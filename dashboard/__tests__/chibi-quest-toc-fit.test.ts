import fs from 'fs';
import os from 'os';
import path from 'path';
import { createHash } from 'crypto';
import { execFileSync } from 'child_process';
import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { chromium, type Browser } from '@playwright/test';
import { getChibiQuestStyles } from '../lib/document-wrapper/chibi-quest-styles';
import { getPrintStyles } from '../lib/document-wrapper/styles';
import { bookTheme } from '../lib/document-wrapper/utils';
import { wrapWorkbookDocument } from '../lib/workbook-document-wrapper';
import { lessonDocument, type PrintExport } from '../lib/print/print-export';
import { renderPagedPdf } from '../lib/print/render';
import { readTemplateSource } from './fixtures/template-source';

// Track primary_v2_look_20261020, phase S9 fix round 2: the table of contents of the book
// prints 13 of 14 lessons (Quest 6.2, page 2). The look judge of run 10770 found it (finding B1).
//
// The cause: Paged.js lays out the table of contents page (page 2) before the lesson style
// sheet joins the document, so the page grows after its layout and the last entry falls into
// a clipped column. The fix pins the values that the lesson sheet sets later and keeps a
// guard for the page numbers that grow.
//
// The rows R19 to R21 and R24 read text. The rows R22 and R23 lay out real pages in system
// Chrome. This file holds no Thai character. Every assertion prints English values, counts,
// and digests only; no lesson text and no package text is printed.
//
// The rows come from test-strategy.md, part "Phase S9: fix round 2 (the table of contents
// drops a lesson)".

/** The repository root, one level above the dashboard folder. */
const REPO = path.resolve(process.cwd(), '..');
/** The content folder of the books. */
const CONTENT = path.join(REPO, 'content', 'primary');
/** This test file, relative to the repository root. Row R26 reads it. */
const TEST_FILE = 'dashboard/__tests__/chibi-quest-toc-fit.test.ts';
/** The Red run log of this role, relative to the repository root. Row R26 reads it. */
const RED_LOG = 'measure/runs/primary_v2_look_20261020/mid-red-s9fix2-60f6d3d9.log';
/** The Thai block, U+0E00 to U+0E7F. */
const THAI_BLOCK = /[\u0E00-\u0E7F]/;

/** The table of contents selector of the chibi-quest look. */
const TOC_SECTION = '.look-chibi-quest .section-toc';
/** The table of contents heading selector of the chibi-quest look. */
const TOC_HEADING = '.look-chibi-quest .section-toc h2.section-header';
/** The table of contents list selector of the chibi-quest look. */
const TOC_LIST = '.look-chibi-quest .section-toc ul.toc-list';

/**
 * The sha256 of the classic table of contents rules at the Red base (2026-12-13).
 * The slice runs from `.section-preface, .section-toc` up to the line `.glossary-list {`
 * of the classic print CSS of the Quest 4 book.
 */
const CLASSIC_TOC_SHA256 = '7b08d2a3e6135f11eb581c8f50af2ff3c2a96ca9f71321649be2887fcbe777d0';

/** One book of the table of contents rows. */
interface BookCase {
  /** The package folder, for example `quest-6.2`. */
  folder: string;
  /** The start page of each lesson, read from the delivered book. */
  starts: number[];
}

/** The start pages that the 9 books of the S9 phase share. */
const STARTS_NINE = [4, 20, 35, 51, 66, 81, 97, 112, 127, 142, 157, 172, 188, 203];
/** The start pages of Quest 5. */
const STARTS_QUEST_5 = [4, 18, 33, 47, 62, 77, 91, 105, 120, 135, 149, 163, 177, 192];
/** The start pages of Quest 6.1. */
const STARTS_QUEST_6_1 = [4, 20, 35, 50, 65, 80, 95, 111, 127, 142, 157, 172, 187, 202];

/** The 11 books of the rows R22 and R23. */
const BOOKS: BookCase[] = [
  { folder: 'quest-5', starts: STARTS_QUEST_5 },
  { folder: 'quest-6.1', starts: STARTS_QUEST_6_1 },
  { folder: 'quest-6.2', starts: STARTS_NINE },
  { folder: 'adventure-7.1', starts: STARTS_NINE },
  { folder: 'adventure-7.2', starts: STARTS_NINE },
  { folder: 'adventure-8.1', starts: STARTS_NINE },
  { folder: 'adventure-8.2', starts: STARTS_NINE },
  { folder: 'adventure-8.3', starts: STARTS_NINE },
  { folder: 'adventure-9.1', starts: STARTS_NINE },
  { folder: 'adventure-9.2', starts: STARTS_NINE },
  { folder: 'adventure-9.3', starts: STARTS_NINE },
];

/** One CSS rule: its selector list and its declaration block. */
interface CssRule {
  selector: string;
  body: string;
}

/** @param data A string or a buffer. @returns The SHA-256 digest as lower-case hex. */
function sha256(data: string | Buffer): string {
  return createHash('sha256').update(data).digest('hex');
}

/** @param text Any text. @returns The count of Thai characters (U+0E00 to U+0E7F). */
function countThai(text: string): number {
  return (text.match(THAI_BLOCK) || []).length;
}

/**
 * The rules of a CSS text. A rule counts only when its selector list holds the exact
 * selector; a longer selector that starts with it does not count.
 * @param css The CSS text.
 * @returns The rules, with the rules of an at-rule block inside it.
 */
function cssRules(css: string): CssRule[] {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const rules: CssRule[] = [];
  let index = 0;
  while (index < text.length) {
    const open = text.indexOf('{', index);
    if (open < 0) break;
    const prelude = text.slice(index, open).trim();
    let depth = 1;
    let cursor = open + 1;
    while (cursor < text.length && depth > 0) {
      if (text[cursor] === '{') depth++;
      else if (text[cursor] === '}') depth--;
      cursor++;
    }
    const body = text.slice(open + 1, cursor - 1);
    if (prelude.startsWith('@')) rules.push(...cssRules(body));
    else rules.push({ selector: prelude, body });
    index = cursor;
  }
  return rules;
}

/**
 * The rule of a CSS text whose selector list holds the exact selector.
 * @param css The CSS text.
 * @param selector The exact selector.
 * @returns The rule, or undefined when no rule holds it.
 */
function ruleOf(css: string, selector: string): CssRule | undefined {
  return cssRules(css).find((rule) =>
    rule.selector
      .split(',')
      .map((part) => part.trim())
      .includes(selector),
  );
}

/**
 * The value of a declaration of a rule.
 * @param body The declaration block of the rule.
 * @param property The property name.
 * @returns The value, or undefined when the block does not declare it.
 */
function declaration(body: string, property: string): string | undefined {
  const match = new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+)`, 'i').exec(body);
  return match ? match[1].trim() : undefined;
}

/**
 * The body of an at-rule block of a CSS text.
 * @param css The CSS text.
 * @param prelude The at-rule prelude, for example `@media print`.
 * @returns The block text, or undefined when the CSS holds no such at-rule.
 */
function atRuleBody(css: string, prelude: string): string | undefined {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const at = text.indexOf(prelude);
  if (at < 0) return undefined;
  const open = text.indexOf('{', at);
  if (open < 0) return undefined;
  let depth = 1;
  let cursor = open + 1;
  while (cursor < text.length && depth > 0) {
    if (text[cursor] === '{') depth++;
    else if (text[cursor] === '}') depth--;
    cursor++;
  }
  return text.slice(open + 1, cursor - 1);
}

/**
 * The `line-height` of the `body` rule inside the `@media print` block of the primary
 * template. Row R19 pins the chibi-quest rule to this value.
 * @returns The value as text, or undefined when the template holds no such rule.
 */
function templatePrintLineHeight(): string | undefined {
  const block = atRuleBody(readTemplateSource('primary'), '@media print');
  if (block === undefined) return undefined;
  const values = cssRules(block)
    .filter((rule) => rule.selector.trim() === 'body')
    .map((rule) => declaration(rule.body, 'line-height'))
    .filter((value): value is string => value !== undefined);
  const distinct = [...new Set(values)];
  if (distinct.length !== 1) return undefined;
  return distinct[0];
}

/**
 * The `margin-bottom` of the first `.section-header` rule of the primary template.
 * Row R20 pins the chibi-quest rule to this value.
 * @returns The value as text, or undefined when the template holds no such rule.
 */
function templateHeaderMarginBottom(): string | undefined {
  const rule = cssRules(readTemplateSource('primary')).find((candidate) =>
    candidate.selector
      .split(',')
      .map((part) => part.trim())
      .includes('.section-header'),
  );
  if (rule === undefined) return undefined;
  return declaration(rule.body, 'margin-bottom');
}

/** One table of contents entry of a book. */
interface TocEntryData {
  id: string;
  title: string;
  genre: string;
  articleType: string;
}

/**
 * The 14 table of contents entries of a book, built from the English fields of its
 * packages. The row stops when one of them holds a Thai character.
 * @param folder The package folder of the book.
 * @returns The entries, in lesson order.
 */
function bookEntries(folder: string): TocEntryData[] {
  const entries: TocEntryData[] = [];
  for (let n = 1; n <= 14; n++) {
    const file = path.join(CONTENT, folder, `l${String(n).padStart(2, '0')}.json`);
    const meta = JSON.parse(fs.readFileSync(file, 'utf8')).meta as Record<string, unknown>;
    for (const key of ['title', 'genre', 'textType']) {
      const value = meta[key];
      if (typeof value !== 'string' || value.length === 0) {
        throw new Error(`${folder} lesson ${n} holds no ${key}`);
      }
      if (countThai(value) > 0) throw new Error(`${folder} lesson ${n} holds Thai in ${key}`);
    }
    entries.push({
      id: `lesson-${n - 1}`,
      title: `Lesson ${n}: ${String(meta.title)}`,
      genre: String(meta.genre),
      articleType: String(meta.textType),
    });
  }
  return entries;
}

/**
 * The style sheet of a lesson, read from the golden record. The sheet is the one that
 * joins the document when Paged.js lays out the first lesson page, so the stub holds it.
 * @returns The CSS text of the sheet.
 */
async function lessonSheet(): Promise<string> {
  const record = JSON.parse(
    fs.readFileSync(path.join(CONTENT, 'origins-3.2', 'print', 'p05.json'), 'utf8'),
  ) as PrintExport;
  const document = await lessonDocument(record.lesson, record.lessonNumber, record.seriesName, record.seriesLevel, {
    look: 'chibi-quest',
  });
  const bodyAt = document.indexOf('<body');
  const from = bodyAt < 0 ? 0 : bodyAt;
  const sheets: string[] = [];
  const pattern = /<style[^>]*>([\s\S]*?)<\/style>/g;
  let match: RegExpExecArray | null = pattern.exec(document);
  while (match !== null) {
    if (match.index >= from) sheets.push(match[1]);
    match = pattern.exec(document);
  }
  if (sheets.length === 0) throw new Error('the golden lesson holds no style sheet');
  return sheets[sheets.length - 1];
}

/**
 * The front matter of a book: the title page, the table of contents, the tracker, and 14
 * stub lessons that hold the lesson style sheet and pad pages up to the real start pages.
 * @param folder The package folder of the book.
 * @param starts The start page of each lesson.
 * @param extraPadPages The pad pages that come before lesson 1.
 * @param sheet The style sheet of a lesson.
 * @returns The HTML document.
 */
function stubDocument(folder: string, starts: number[], extraPadPages: number, sheet: string): string {
  const parts: string[] = [];
  for (let i = 0; i < extraPadPages; i++) parts.push('<div class="padpg"><p>pad</p></div>');
  for (let k = 0; k < starts.length; k++) {
    parts.push(`<div id="lesson-${k}" class="lesson-section"><style>${sheet}</style><p>lesson</p></div>`);
    if (k + 1 < starts.length) {
      const gap = starts[k + 1] - starts[k];
      for (let p = 0; p < gap - 1; p++) parts.push('<div class="padpg"><p>pad</p></div>');
    }
  }
  const document = wrapWorkbookDocument(parts.join('\n'), bookEntries(folder), {
    seriesName: 'Quest 6.2',
    seriesLevel: 'A1+',
    seriesTagline: 'Learning Made Fun',
    type: 'primary',
    look: 'chibi-quest',
    includeProgressTracker: true,
  });
  return document
    .replace('</head>', '<style>.padpg { break-before: page; break-after: page }</style></head>')
    .replace(/<script src="https:\/\/unpkg[^>]*><\/script>/, '');
}

/** The pages of a rendered PDF, as text. */
interface RenderedBook {
  /** The page count of the PDF. */
  pages: number;
  /** The text of each page. */
  pageTexts: string[];
  /** The file of the PDF. */
  pdfFile: string;
}

/** The browser of the live rows; it opens once for the file. */
let browser: Browser | undefined;
/** The Paged.js source of the render. */
let pagedSrc = '';
/** The number of renders the rows read. */
let rendersRead = 0;
/** The temp folders of the renders; each row removes them at its end. */
const tempFolders: string[] = [];

/**
 * Renders a document with Paged.js in system Chrome and reads its text layer.
 * @param html The HTML document.
 * @returns The page count, the page texts, and the PDF file.
 */
async function renderBook(html: string): Promise<RenderedBook> {
  if (browser === undefined) throw new Error('the browser is not open');
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'chibi-quest-toc-fit-'));
  tempFolders.push(folder);
  const htmlFile = path.join(folder, 'book.html');
  const pdfFile = path.join(folder, 'book.pdf');
  fs.writeFileSync(htmlFile, html);
  const pages = await renderPagedPdf(browser, htmlFile, pdfFile, pagedSrc);
  const text = execFileSync('pdftotext', ['-layout', pdfFile, '-'], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  const pageTexts = text.split('\f');
  rendersRead += 1;
  return { pages, pageTexts, pdfFile };
}

/**
 * The first non-empty line of a page.
 * @param pageText The text of the page.
 * @returns The line, trimmed, or an empty string.
 */
function firstLine(pageText: string): string {
  for (const line of pageText.split('\n')) {
    const trimmed = line.trim();
    if (trimmed.length > 0) return trimmed;
  }
  return '';
}

/** The table of contents pages and the entries they print. */
interface TocRead {
  /** The pages of the table of contents. */
  tocPages: number[];
  /** The page of the tracker. */
  trackerPage: number;
  /** The lesson number and the printed page number of each entry. */
  entries: { lesson: number; page: number }[];
}

/**
 * The table of contents pages of a rendered book and the entries they print. The pages run
 * from page 2 up to the page before the tracker.
 * @param rendered The rendered book.
 * @returns The pages, the tracker page, and the entries.
 */
function readToc(rendered: RenderedBook): TocRead {
  let trackerPage = 0;
  for (let i = 0; i < rendered.pageTexts.length; i++) {
    if (firstLine(rendered.pageTexts[i]).includes('My Reading Journey')) {
      trackerPage = i + 1;
      break;
    }
  }
  if (trackerPage === 0) throw new Error('the book holds no tracker page');
  const tocPages: number[] = [];
  for (let page = 2; page < trackerPage; page++) tocPages.push(page);
  if (tocPages.length === 0) throw new Error('the book holds no table of contents page');
  const entries: { lesson: number; page: number }[] = [];
  for (const page of tocPages) {
    for (const line of rendered.pageTexts[page - 1].split('\n')) {
      const match = /^\s*Lesson (\d+):.*?\s(\d{1,3})\s*$/.exec(line);
      if (match) entries.push({ lesson: Number(match[1]), page: Number(match[2]) });
    }
  }
  return { tocPages, trackerPage, entries };
}

describe('chibi-quest table of contents fit (S9 fix round 2)', () => {
  beforeAll(async () => {
    browser = await chromium.launch({ channel: 'chrome' });
    pagedSrc = fs.readFileSync(path.join(process.cwd(), 'node_modules', 'pagedjs', 'dist', 'paged.polyfill.js'), 'utf8');
  });

  afterAll(async () => {
    if (browser !== undefined) await browser.close();
  });

  afterEach(() => {
    // Each render leaves a PDF of about 1.6 MB in the temp folder. The rows remove them.
    for (const folder of tempFolders.splice(0)) fs.rmSync(folder, { recursive: true, force: true });
  });

  it('R19: pins the table of contents line height to the print line height of the template', () => {
    const css = getChibiQuestStyles();
    const rule = ruleOf(css, TOC_SECTION);
    expect(rule, `${TOC_SECTION} rule`).toBeDefined();
    if (rule === undefined) return;
    const value = declaration(rule.body, 'line-height');
    expect(value, `${TOC_SECTION} line-height`).toBeDefined();
    if (value === undefined) return;
    expect(value, `${TOC_SECTION} line-height`).toBe(templatePrintLineHeight());
    expect(value, `${TOC_SECTION} line-height unit`).toMatch(/^[0-9]+(\.[0-9]+)?$/);
  });

  it('R20: pins the table of contents heading margins and the list margin to the template', () => {
    const css = getChibiQuestStyles();
    const heading = ruleOf(css, TOC_HEADING);
    expect(heading, `${TOC_HEADING} rule`).toBeDefined();
    if (heading !== undefined) {
      expect(declaration(heading.body, 'margin-top'), `${TOC_HEADING} margin-top`).toBe('0');
      expect(declaration(heading.body, 'margin-bottom'), `${TOC_HEADING} margin-bottom`).toBe(
        templateHeaderMarginBottom(),
      );
    }
    const list = ruleOf(css, TOC_LIST);
    expect(list, `${TOC_LIST} rule`).toBeDefined();
    if (list !== undefined) {
      expect(declaration(list.body, 'margin'), `${TOC_LIST} margin`).toBe('0');
    }
  });

  it('R21: keeps a guard of 16 mm to 18 mm under the table of contents list', () => {
    const css = getChibiQuestStyles();
    const list = ruleOf(css, TOC_LIST);
    expect(list, `${TOC_LIST} rule`).toBeDefined();
    if (list === undefined) return;
    const value = declaration(list.body, 'padding-bottom');
    expect(value, `${TOC_LIST} padding-bottom`).toBeDefined();
    if (value === undefined) return;
    expect(value, `${TOC_LIST} padding-bottom unit`).toMatch(/^[0-9]+(\.[0-9]+)?mm$/);
    const millimetres = Number(value.replace(/mm$/, ''));
    expect(millimetres, `${TOC_LIST} padding-bottom`).toBeGreaterThanOrEqual(16);
    expect(millimetres, `${TOC_LIST} padding-bottom`).toBeLessThanOrEqual(18);
  });

  describe('R22: the table of contents prints one line for every lesson', () => {
    it.each(BOOKS.map((book) => [book.folder, book] as const))(
      'R22: %s prints 14 entries with the start pages of its lessons',
      async (_folder, book) => {
        const sheet = await lessonSheet();
        const index = BOOKS.findIndex((candidate) => candidate.folder === book.folder);
        const rendered = [];
        for (const extra of [0, 100]) {
          rendered.push(await renderBook(stubDocument(book.folder, book.starts, extra, sheet)));
        }
        // The reads come before any count: the rows of the strategy need 22 renders.
        expect(rendersRead, 'renders read').toBeGreaterThanOrEqual(2);
        expect(rendersRead, 'renders read').toBeLessThanOrEqual(22);
        if (index === BOOKS.length - 1) expect(rendersRead, 'renders read in the last case').toBe(22);
        for (let scenario = 0; scenario < rendered.length; scenario++) {
          const read = readToc(rendered[scenario]);
          expect(read.tocPages.length, 'table of contents pages').toBeGreaterThanOrEqual(1);
          expect(read.trackerPage, 'tracker page').toBeGreaterThan(2);
          expect(read.entries.length, `entries printed for ${book.folder}`).toBe(14);
          expect(read.entries.map((entry) => entry.lesson), `entry numbers for ${book.folder}`).toEqual(
            Array.from({ length: 14 }, (_, i) => i + 1),
          );
          const offset = scenario * 100 + (read.tocPages.length - 1);
          for (let k = 0; k < read.entries.length; k++) {
            expect(read.entries[k].page, `printed page of lesson ${k + 1} for ${book.folder}`).toBe(
              book.starts[k] + offset,
            );
          }
        }
      },
      900_000,
    );
  });

  describe('R23: the pins and the guard leave page 2 of Quest 5 and Quest 6.1 equal', () => {
    it.each([
      ['quest-5', STARTS_QUEST_5],
      ['quest-6.1', STARTS_QUEST_6_1],
    ] as const)('R23: %s keeps its page 2 without the table of contents rules', async (folder, starts) => {
      const sheet = await lessonSheet();
      const html = stubDocument(folder, starts, 0, sheet);
      const without = html.replace(/\.look-chibi-quest \.section-toc[^{}]*\{[^}]*\}/g, '');
      const removed = (html.match(/\.look-chibi-quest \.section-toc[^{}]*\{[^}]*\}/g) ?? []).length;
      expect(removed, 'table of contents rules in the product CSS').toBeGreaterThanOrEqual(3);
      const product = await renderBook(html);
      const variant = await renderBook(without);
      const productToc = readToc(product);
      const variantToc = readToc(variant);
      expect(product.pages, 'page count with the product CSS').toBe(variant.pages);
      expect(productToc.tocPages.length, 'table of contents pages with the product CSS').toBe(1);
      expect(variantToc.tocPages.length, 'table of contents pages without the rules').toBe(1);
      const folderA = fs.mkdtempSync(path.join(os.tmpdir(), 'chibi-quest-toc-fit-raster-'));
      const folderB = fs.mkdtempSync(path.join(os.tmpdir(), 'chibi-quest-toc-fit-raster-'));
      tempFolders.push(folderA, folderB);
      const pngA = path.join(folderA, 'page2');
      const pngB = path.join(folderB, 'page2');
      execFileSync('pdftoppm', ['-png', '-r', '100', '-f', '2', '-l', '2', '-singlefile', product.pdfFile, pngA]);
      execFileSync('pdftoppm', ['-png', '-r', '100', '-f', '2', '-l', '2', '-singlefile', variant.pdfFile, pngB]);
      const digestA = sha256(fs.readFileSync(`${pngA}.png`));
      const digestB = sha256(fs.readFileSync(`${pngB}.png`));
      expect(digestA, 'sha256 of page 2 with the product CSS').toBe(digestB);
    }, 900_000);
  });

  it('R24: keeps the table of contents rules of the classic print', () => {
    const classic = getPrintStyles(bookTheme({ seriesName: 'Quest 4', type: 'primary' }), { cover: true });
    const from = classic.indexOf('.section-preface, .section-toc');
    const to = classic.indexOf('.glossary-list {');
    expect(from, 'the classic print holds the front matter rule').toBeGreaterThan(-1);
    expect(to, 'the classic print holds the glossary rule').toBeGreaterThan(from);
    const slice = classic.slice(from, to);
    expect(sha256(slice), 'sha256 of the classic table of contents rules').toBe(CLASSIC_TOC_SHA256);
    expect(classic, 'the classic print').not.toContain('.look-chibi-quest');
    expect(classic, 'the classic print').not.toContain('padding-bottom: 17mm');
  });

  it('R26: holds no Thai character in the test file and in the Red run log', () => {
    const files = [TEST_FILE, RED_LOG].map((file) => path.join(REPO, file));
    expect(files.length).toBe(2);
    expect(files.filter((file) => fs.existsSync(file)).length).toBe(2);
    for (const file of files) {
      expect(countThai(fs.readFileSync(file, 'utf8')), `Thai characters in ${path.basename(file)}`).toBe(0);
    }
  });
});
