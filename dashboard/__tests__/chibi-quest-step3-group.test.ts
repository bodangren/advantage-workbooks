import fs from 'fs';
import os from 'os';
import path from 'path';
import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { chromium, type Browser } from '@playwright/test';
import { getChibiQuestStyles } from '../lib/document-wrapper/chibi-quest-styles';
import { countThai, fixtureLesson, lessonDocumentHtml, REPO } from './helpers/chibi-lesson-fixture';

// Track primary_v2_look_20261020, phase S9 fix round 3, defect B (rule B-4): the step 3 group of
// Adventure 9.3 lessons 10 and 13 is taller than the page. The kit rule keeps the whole group on
// one page (`.chibi-step3-keep`), so a group that cannot fit leaves the step 3 header, the QR box,
// and the marking key at the foot of one page and starts the hero row on the next page. The
// anchor "save this sentence" is then split from the paragraph number 1 (P17, P20, V15).
//
// Rule B-4: the hero row and its paragraph 1 may split (`break-inside: auto`), and the keep
// container stays `avoid`. Then a group that fits stays whole, and a group that does not fit
// splits inside paragraph 1, so the header stays on the page of the picture.
//
// R31 and R34 read text. R32 and R33 lay out real pages in system Chrome with Paged.js. This file
// holds no Thai character. Each assertion prints English values, counts, and page numbers only.
// The rows come from test-strategy.md, part "Phase S9 fix round 3".

/** This test file, relative to the repository root. Row R34 reads it. */
const TEST_FILE = 'dashboard/__tests__/chibi-quest-step3-group.test.ts';
/** The score box test file of the same round. Row R34 reads it when it exists. */
const SCORE_BOX_TEST_FILE = 'dashboard/__tests__/chibi-quest-score-box.test.ts';
/** The classic print digest test file of the same round (row R30). Row R34 reads it when it exists. */
const CLASSIC_PRINT_TEST_FILE = 'dashboard/__tests__/chibi-quest-classic-print.test.ts';
/** The shared lesson fixture helper. Row R34 reads it. */
const FIXTURE_FILE = 'dashboard/__tests__/helpers/chibi-lesson-fixture.ts';
/** The folder of the Red logs, relative to the repository root. */
const RED_LOG_FOLDER = 'measure/runs/primary_v2_look_20261020';
/** The Red log of task S9.F3 (rule B-4). Row R34 requires it by its exact name. */
const F3_RED_LOG = `${RED_LOG_FOLDER}/mid-red-s9-f3-5b34a772.log`;
/** The Red log of task S9.F4 (the Review A remediation). Row R34 requires it by its exact name. */
const F4_RED_LOG = `${RED_LOG_FOLDER}/mid-red-s9f4-69f2de69.log`;
/**
 * The two Red logs that row R34 requires, by exact name. Review A r2 finding R2-A1: a name prefix
 * let an empty `mid-red-s9f4-unrelated.log` stand in for the real log, and the S9.F3 log was not
 * required at all.
 */
const REQUIRED_RED_LOGS = [F3_RED_LOG, F4_RED_LOG];
/** The files of this round that row R34 reads. Every one of them is required: no filter runs. */
const REQUIRED_THAI_FREE_FILES = [TEST_FILE, SCORE_BOX_TEST_FILE, CLASSIC_PRINT_TEST_FILE, FIXTURE_FILE];

const KEEP = '.look-chibi-quest .chibi-step3-keep';
const HERO_ROW = '.look-chibi-quest .chibi-hero-row';
const HERO_PARAGRAPH = '.look-chibi-quest .chibi-hero-row .paragraph';
const BREAK_PROPERTIES = ['break-inside', 'page-break-inside'];

/** The book of the layout rows. */
const BOOK_FOLDER = 'adventure-9.3';
const BOOK_NAME = 'Adventure 9.3';

/** The winning declaration value of one property for one exact selector (jsdom reads the CSSOM). */
function winningProperty(css: string, selector: string, property: string): string {
  const style = document.createElement('style');
  style.textContent = css.replace(/\/\*[\s\S]*?\*\//g, '');
  document.head.appendChild(style);
  try {
    if (!style.sheet) return '';
    let value = '';
    let important = false;
    for (const rule of Array.from(style.sheet.cssRules)) {
      if (!('selectorText' in rule)) continue;
      const text = (rule as CSSStyleRule).selectorText;
      if (!text.split(',').some((part) => part.trim() === selector)) continue;
      const next = (rule as CSSStyleRule).style.getPropertyValue(property).trim();
      if (next === '') continue;
      const nextImportant = (rule as CSSStyleRule).style.getPropertyPriority(property) === 'important';
      if (important && !nextImportant) continue;
      value = next;
      important = nextImportant;
    }
    return value;
  } finally {
    style.remove();
  }
}

/** One CSS rule: its selector list and its declaration block. */
interface CssRule {
  selector: string;
  body: string;
}

/**
 * The rules of a CSS text, with the rules of at-rule blocks inside them.
 * @param css The CSS text.
 * @returns The rules, without comments.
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
 * The value of a declaration in a rule block.
 * @param body The declaration block.
 * @param property The property name.
 * @returns The value, or undefined when the block does not declare it.
 */
function declaration(body: string, property: string): string | undefined {
  const match = new RegExp(`(?:^|[;{\\s])${property}\\s*:\\s*([^;}]+)`, 'i').exec(body);
  return match ? match[1].trim() : undefined;
}

/**
 * The value of a break property in the rules of an exact selector. The last rule that declares it wins.
 * @param css The CSS text.
 * @param selector The exact selector.
 * @param property The property name.
 * @returns The value, or undefined when no rule of the selector declares it.
 */
function declaredValue(css: string, selector: string, property: string): string | undefined {
  let value: string | undefined;
  for (const rule of cssRules(css)) {
    if (!rule.selector.split(',').some((part) => part.trim() === selector)) continue;
    const next = declaration(rule.body, property);
    if (next !== undefined) value = next;
  }
  return value;
}

/**
 * Sets or removes declarations in the rule of an exact selector. The rule must start a line.
 * @param css The CSS text.
 * @param selector The exact selector.
 * @param wanted The new values by property. A null value removes the declaration.
 * @returns The CSS text with the edited rule.
 */
function setDeclarations(css: string, selector: string, wanted: Record<string, string | null>): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`(^|\\n)(${escaped} \\{)([^}]*)(\\})`);
  const match = pattern.exec(css);
  if (match === null) throw new Error(`the kit CSS holds no rule for ${selector}`);
  let body = match[3];
  for (const [property, value] of Object.entries(wanted)) {
    body = body.replace(new RegExp(`(^|[;{\\s])${property}\\s*:\\s*[^;}]*;?`, 'g'), '$1');
    if (value !== null) body = `${body.replace(/\s+$/, '')} ${property}: ${value};`;
  }
  const tidy = body.replace(/\s+/g, ' ').trimEnd();
  return css.replace(pattern, (_all, lead: string, open: string, _body: string, close: string) => `${lead}${open} ${tidy.trimStart()} ${close}`);
}

/**
 * The kit CSS with the base keep values (the state before rule B-4): the container and the row
 * are `avoid`, and the paragraph rule holds no break declaration.
 * @param css The product kit CSS.
 * @returns The CSS text of the base keep values.
 */
function baseKeepCss(css: string): string {
  let out = css;
  out = setDeclarations(out, KEEP, { 'break-inside': 'avoid', 'page-break-inside': 'avoid' });
  out = setDeclarations(out, HERO_ROW, { 'break-inside': 'avoid', 'page-break-inside': 'avoid' });
  out = setDeclarations(out, HERO_PARAGRAPH, { 'break-inside': null, 'page-break-inside': null });
  return out;
}

/** @param text Any text. @returns The text with regular-expression metacharacters escaped. */
function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * The body of row R34. It reads the four test files and the two named Red logs, and fails when a
 * file is absent or when a required Red log is empty. The logs are named exactly, so no file of
 * another name can stand in for a missing one (Review A r2 finding R2-A1).
 * @param read Read one file relative to the repository root; it throws when the file is absent.
 * @returns The count of files read.
 */
function assertR34Files(read: (file: string) => string): number {
  const files = [...REQUIRED_THAI_FREE_FILES, ...REQUIRED_RED_LOGS];
  let count = 0;
  for (const file of files) {
    let text: string;
    try {
      text = read(file);
    } catch {
      throw new Error(`required file is missing or unreadable: ${path.basename(file)}`);
    }
    if (REQUIRED_RED_LOGS.includes(file) && text.trim().length === 0) {
      throw new Error(`the required Red log is empty: ${path.basename(file)}`);
    }
    expect(countThai(text), `Thai characters in ${path.basename(file)}`).toBe(0);
    count++;
  }
  return count;
}

/**
 * A fake file reader for the negative fixtures of row R34.
 * @param options The files that are missing, the files that are empty, and the files of other
 *   names that exist.
 * @returns A reader for row R34.
 */
function fakeReader(options: { absent?: string[]; empty?: string[]; extra?: string[] } = {}): (file: string) => string {
  const absent = new Set(options.absent ?? []);
  const empty = new Set(options.empty ?? []);
  const extra = new Set(options.extra ?? []);
  const required = new Set([...REQUIRED_THAI_FREE_FILES, ...REQUIRED_RED_LOGS]);
  return (file: string) => {
    if (absent.has(file)) throw new Error(`the file is missing: ${file}`);
    if (empty.has(file)) return '';
    if (extra.has(file)) return 'a substitute log with English text only';
    if (required.has(file)) return 'a required file with English text only';
    throw new Error(`the fake reader does not hold ${file}`);
  };
}

/**
 * The count of break declarations (3 selectors, 2 properties each) that differ between two CSS texts.
 * @param left One CSS text.
 * @param right The other CSS text.
 * @returns The count of replaced pairs.
 */
function differingDeclarations(left: string, right: string): number {
  let count = 0;
  for (const selector of [KEEP, HERO_ROW, HERO_PARAGRAPH]) {
    for (const property of BREAK_PROPERTIES) {
      if (declaredValue(left, selector, property) !== declaredValue(right, selector, property)) count++;
    }
  }
  return count;
}

/** One page of a Paged.js layout. */
interface PageRead {
  n: number;
  /** The count of step 3 headers on the page. */
  headers: number;
  /** The count of hero pictures on the page. */
  heroPictures: number;
  /** The count of paragraph 1 fragments on the page. */
  paragraph1: number;
  /** True when the page holds the marking key item with the anchor text "save this sentence". */
  anchorText: boolean;
  /** The bottom of the anchor text item, in mm from the page top; null when the page holds none. */
  anchorBottom: number | null;
  /** The top of the paragraph number badge 1 of the hero row, in mm; null when the page holds none. */
  numberTop: number | null;
  /** The count of paragraph number badges of the hero row that read 1. */
  numbers: number;
  /** The step numbers of the headers on the page. */
  steps: string[];
  /** The top and bottom of each section, in mm from the page top. */
  sections: { top: number; bottom: number }[];
}

/** The pages of one laid out lesson document. */
interface Layout {
  pages: PageRead[];
}

/** The browser of the live rows; it opens once for the file. */
let browser: Browser | undefined;
/** The Paged.js source of the layout. */
let pagedSrc = '';
/** The temp folders of the layouts; each row removes them at its end. */
const tempFolders: string[] = [];

/**
 * Lays out a document with Paged.js in system Chrome (screen media, as the print pipeline does)
 * and reads the geometry of its pages.
 * @param html The HTML document.
 * @returns The layout.
 */
async function layOut(html: string): Promise<Layout> {
  if (browser === undefined) throw new Error('the browser is not open');
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'chibi-quest-step3-group-'));
  tempFolders.push(folder);
  const file = path.join(folder, 'lesson.html');
  fs.writeFileSync(file, html);
  const page = await browser.newPage();
  try {
    page.setDefaultTimeout(900_000);
    await page.goto(`file://${file}`, { waitUntil: 'load', timeout: 300_000 });
    await page.addScriptTag({ content: 'window.PagedConfig = { auto: false };' });
    await page.addScriptTag({ content: pagedSrc });
    await page.evaluate('(async () => { await document.fonts.ready; await window.PagedPolyfill.preview(); await document.fonts.ready; })()');
    const pages = (await page.evaluate(() => {
      const mm = (px: number) => Math.round(((px * 25.4) / 96) * 100) / 100;
      return Array.from(document.querySelectorAll('.pagedjs_page')).map((pg) => {
        const box = pg.getBoundingClientRect();
        const count = (selector: string) => pg.querySelectorAll(selector).length;
        // The anchor is the marking key text, not the legend wrapper (Review A finding R-A2).
        const anchorItem = Array.from(pg.querySelectorAll('.marking-legend .legend-item')).find((e) =>
          /save this sentence/.test(e.textContent ?? ''),
        );
        const numberOne = Array.from(pg.querySelectorAll('.chibi-hero-row .para-number')).find(
          (e) => (e.textContent ?? '').trim() === '1',
        );
        const numbers = numberOne === undefined ? 0 : 1;
        return {
          n: Number(pg.getAttribute('data-page-number')),
          headers: count('.read-article-step .section-header'),
          heroPictures: count('.hero-img-box img'),
          paragraph1: count('.chibi-hero-row .paragraph'),
          anchorText: anchorItem !== undefined,
          anchorBottom: anchorItem === undefined ? null : mm(anchorItem.getBoundingClientRect().bottom - box.top),
          numberTop: numberOne === undefined ? null : mm(numberOne.getBoundingClientRect().top - box.top),
          numbers,
          steps: Array.from(pg.querySelectorAll('section .section-header .section-icon')).map((e) => (e.textContent ?? '').trim()),
          sections: Array.from(pg.querySelectorAll('section')).map((s) => {
            const r = s.getBoundingClientRect();
            return { top: mm(r.top - box.top), bottom: mm(r.bottom - box.top) };
          }),
        };
      });
    })) as PageRead[];
    return { pages };
  } finally {
    await page.close();
  }
}

/**
 * The first page of a layout that holds a feature.
 * @param layout The layout.
 * @param pick The count of the feature on a page.
 * @returns The page number, or 0 when no page holds it.
 */
function firstPage(layout: Layout, pick: (page: PageRead) => number): number {
  const page = layout.pages.find((candidate) => pick(candidate) > 0);
  return page === undefined ? 0 : page.n;
}

/** The pages of the step 3 group parts in one layout. */
interface Step3Pages {
  header: number;
  hero: number;
  paragraph1: number;
  /** The page of the anchor text "save this sentence"; 0 when the anchor is missing. */
  anchor: number;
  number: number;
  steps: number;
}

/**
 * The pages of the step 3 header, the hero picture, the first fragment of paragraph 1, the
 * marking key (the anchor), and the paragraph number 1.
 * @param layout The layout.
 * @returns The pages and the count of distinct steps found.
 */
function step3Pages(layout: Layout): Step3Pages {
  const steps = new Set(layout.pages.flatMap((page) => page.steps));
  return {
    header: firstPage(layout, (p) => p.headers),
    hero: firstPage(layout, (p) => p.heroPictures),
    paragraph1: firstPage(layout, (p) => p.paragraph1),
    anchor: firstPage(layout, (p) => (p.anchorText ? 1 : 0)),
    number: firstPage(layout, (p) => p.numbers),
    steps: steps.size,
  };
}

/**
 * Fails when one required marker of the step 3 group is absent from a layout. A page read of 0
 * means the marker is missing, so a row that only compares pages would pass with two absent
 * markers (Review A finding R-A2).
 * @param pages The step 3 pages of the layout.
 * @param label The lesson or the fixture of the message.
 */
function assertMarkersPresent(pages: Step3Pages, label: string): void {
  expect(pages.header, `${label}: page of the step 3 header`).toBeGreaterThan(0);
  expect(pages.hero, `${label}: page of the hero picture`).toBeGreaterThan(0);
  expect(pages.paragraph1, `${label}: page of paragraph 1`).toBeGreaterThan(0);
  expect(pages.anchor, `${label}: page of the anchor text "save this sentence"`).toBeGreaterThan(0);
  expect(pages.number, `${label}: page of the paragraph number 1`).toBeGreaterThan(0);
}

/**
 * Fails when the step 3 header, the hero picture, paragraph 1, the anchor text and the paragraph
 * number 1 do not stand on one page.
 * @param pages The step 3 pages of the layout.
 * @param label The lesson or the fixture of the message.
 */
function assertGroupOnOnePage(pages: Step3Pages, label: string): void {
  assertMarkersPresent(pages, label);
  expect(pages.hero, `${label}: the hero picture sits on the page of the step 3 header`).toBe(pages.header);
  expect(pages.paragraph1, `${label}: paragraph 1 sits on the page of the step 3 header`).toBe(pages.header);
  expect(pages.anchor, `${label}: the anchor text sits on the page of the step 3 header`).toBe(pages.header);
  expect(pages.number, `${label}: the paragraph number 1 sits on the page of the step 3 header`).toBe(pages.header);
}

/**
 * Fails when the anchor text "save this sentence" does not end above the paragraph number 1 on
 * the page that holds both, read in mm from the page top.
 * @param layout The layout.
 * @param page The page that must hold both markers.
 * @param label The lesson or the fixture of the message.
 */
function assertAnchorBeforeNumber(layout: Layout, page: number, label: string): void {
  const found = layout.pages.find((candidate) => candidate.n === page);
  expect(found, `${label}: the page ${page}`).toBeDefined();
  if (found === undefined) return;
  expect(found.anchorBottom, `${label}: the bottom of the anchor text on page ${page}`).not.toBeNull();
  expect(found.numberTop, `${label}: the top of the paragraph number 1 on page ${page}`).not.toBeNull();
  expect(found.anchorBottom ?? 0, `${label}: the anchor text ends above the paragraph number 1 on page ${page}`).toBeLessThanOrEqual(
    found.numberTop ?? 0,
  );
}

/**
 * Fails when a lesson that fits the page does not keep the geometry of the base keep values, or
 * when a required marker is absent from either layout (Review A finding R-A2: the row passed with
 * no paragraph 1 in either layout).
 * @param a The step 3 pages with the product CSS.
 * @param b The step 3 pages with the base keep values.
 * @param label The lesson or the fixture of the message.
 */
function assertFittingLayoutsEqual(a: Step3Pages, b: Step3Pages, label: string): void {
  assertMarkersPresent(a, `${label}, product CSS`);
  assertMarkersPresent(b, `${label}, base keep CSS`);
  expect(a.header, `${label}: step 3 header page`).toBe(b.header);
  expect(a.hero, `${label}: hero picture page`).toBe(b.hero);
  expect(a.paragraph1, `${label}: paragraph 1 page`).toBe(b.paragraph1);
  expect(a.anchor, `${label}: anchor text page`).toBe(b.anchor);
  expect(a.number, `${label}: paragraph number 1 page`).toBe(b.number);
  expect(a.header, `${label}: the step 3 header and the hero picture share the page`).toBe(a.hero);
}

/**
 * One synthetic page for the negative fixtures. It holds the fields of a page read and no real
 * geometry, so a fixture needs no layout.
 * @param n The page number.
 * @param values The fields to change.
 * @returns The page.
 */
function syntheticPage(n: number, values: Partial<PageRead> = {}): PageRead {
  return {
    n,
    headers: 1,
    heroPictures: 1,
    paragraph1: 1,
    anchorText: true,
    anchorBottom: 60,
    numberTop: 70,
    numbers: 1,
    steps: ['3'],
    sections: [],
    ...values,
  };
}

/** A synthetic step 3 group that stands on one page. */
const ONE_PAGE: Step3Pages = { header: 7, hero: 7, paragraph1: 7, anchor: 7, number: 7, steps: 14 };

/** The lessons of the live rows. */
const TALL_LESSONS = [10, 13];
const FITTING_LESSONS = [3, 5, 9, 11];

describe('chibi-quest step 3 group (S9 fix round 3, rule B-4)', () => {
  beforeAll(async () => {
    browser = await chromium.launch({ channel: 'chrome' });
    pagedSrc = fs.readFileSync(path.join(process.cwd(), 'node_modules', 'pagedjs', 'dist', 'paged.polyfill.js'), 'utf8');
  });

  afterAll(async () => {
    if (browser !== undefined) await browser.close();
  });

  afterEach(() => {
    for (const folder of tempFolders.splice(0)) fs.rmSync(folder, { recursive: true, force: true });
  });

  it('R31: the container keeps the group whole and the hero row and its paragraph may split', () => {
    const css = getChibiQuestStyles();
    for (const property of BREAK_PROPERTIES) {
      expect(winningProperty(css, KEEP, property), `${KEEP} ${property}`).toBe('avoid');
      expect(winningProperty(css, HERO_ROW, property), `${HERO_ROW} ${property}`).toBe('auto');
      expect(winningProperty(css, HERO_PARAGRAPH, property), `${HERO_PARAGRAPH} ${property}`).toBe('auto');
    }
    // No rule for the hero row sits outside the look scope, and no keep rule sits on a hero wrapper
    // (the guard of finding P11: Paged.js drops a tall hero area under a keep rule there).
    const rows = cssRules(css).filter((rule) => rule.selector.includes('.chibi-hero-row'));
    expect(rows.length, 'hero row rules').toBeGreaterThanOrEqual(3);
    for (const rule of rows) {
      for (const part of rule.selector.split(',').map((item) => item.trim())) {
        if (part.includes('.chibi-hero-row')) expect(part.startsWith('.look-chibi-quest '), `scope of ${part}`).toBe(true);
      }
    }
    for (const rule of cssRules(css)) {
      const wrapper = rule.selector.split(',').some((part) => /\.(article-image-area|hero-img-box|inline-img-box)\b/.test(part));
      if (!wrapper) continue;
      if (rule.selector.includes('.inline-img-box')) continue;
      for (const property of BREAK_PROPERTIES) {
        expect(declaration(rule.body, property), `${rule.selector.trim()} ${property}`).not.toBe('avoid');
      }
    }
    console.log(`step3_rules_checked ${3 * BREAK_PROPERTIES.length}`);
  });

  it.each(TALL_LESSONS.map((n) => [n] as const))(
    'R32: lesson %i of Adventure 9.3 keeps its step 3 header, picture, and paragraph 1 on one page',
    async (n) => {
      const fixture = fixtureLesson(BOOK_FOLDER, n);
      expect(fixture.thaiLeft, 'Thai characters left in the lesson').toBe(0);
      const layout = await layOut(await lessonDocumentHtml(fixture, BOOK_NAME));
      const pages = step3Pages(layout);
      console.log(
        `lesson ${n} steps_found ${pages.steps} step3_header_page ${pages.header} hero_page ${pages.hero} ` +
          `paragraph1_page ${pages.paragraph1} anchor_page ${pages.anchor} number_page ${pages.number}`,
      );
      expect(pages.steps, `steps found in lesson ${n}`).toBeGreaterThanOrEqual(13);
      assertGroupOnOnePage(pages, `lesson ${n}`);
      assertAnchorBeforeNumber(layout, pages.header, `lesson ${n}`);
    },
    900_000,
  );

  it.each(FITTING_LESSONS.map((n) => [n] as const))(
    'R33: lesson %i of Adventure 9.3, which fits, keeps the layout of the base keep values',
    async (n) => {
      const css = getChibiQuestStyles();
      const variantCss = baseKeepCss(css);
      const replaced = differingDeclarations(css, variantCss);
      console.log(`lesson ${n} declarations_replaced ${replaced}`);
      expect(replaced, 'declarations that differ between the product CSS and the base keep CSS').toBeGreaterThanOrEqual(2);
      const fixture = fixtureLesson(BOOK_FOLDER, n);
      expect(fixture.thaiLeft, 'Thai characters left in the lesson').toBe(0);
      const html = await lessonDocumentHtml(fixture, BOOK_NAME);
      expect(html.includes(css), 'the document holds the kit CSS text').toBe(true);
      const product = await layOut(html);
      const base = await layOut(html.replace(css, () => variantCss));
      expect(product.pages.length, 'page count with the product CSS').toBe(base.pages.length);
      const a = step3Pages(product);
      const b = step3Pages(base);
      console.log(
        `lesson ${n} pages ${product.pages.length} step3_header_page ${a.header} hero_page ${a.hero} ` +
          `paragraph1_page ${a.paragraph1} anchor_page ${a.anchor} number_page ${a.number}`,
      );
      assertFittingLayoutsEqual(a, b, `lesson ${n}`);
      let compared = 0;
      for (let i = 0; i < product.pages.length; i++) {
        const left = product.pages[i].sections;
        const right = base.pages[i].sections;
        expect(left.length, `sections on page ${i + 1}`).toBe(right.length);
        for (let k = 0; k < left.length; k++) {
          expect(Math.abs(left[k].top - right[k].top), `section top, page ${i + 1} section ${k + 1}`).toBeLessThanOrEqual(0.01);
          expect(Math.abs(left[k].bottom - right[k].bottom), `section bottom, page ${i + 1} section ${k + 1}`).toBeLessThanOrEqual(0.01);
          compared++;
        }
      }
      console.log(`lesson ${n} sections_compared ${compared}`);
      expect(compared, 'sections compared').toBeGreaterThanOrEqual(10);
    },
    900_000,
  );

  it('R34: the test files and the two named Red logs hold no Thai character', () => {
    const read = (file: string) => fs.readFileSync(path.join(REPO, file), 'utf8');
    const required = REQUIRED_THAI_FREE_FILES.length + REQUIRED_RED_LOGS.length;
    const count = assertR34Files(read);
    console.log(`files_read ${count} files_required ${required} logs ${REQUIRED_RED_LOGS.length}`);
    expect(count, 'files read').toBe(required);
  });

  it('R34a: a missing named Red log fails the row', () => {
    for (const log of REQUIRED_RED_LOGS) {
      const read = fakeReader({ absent: [log] });
      expect(() => assertR34Files(read), `missing ${path.basename(log)}`).toThrow(
        new RegExp(`required file is missing or unreadable: ${escapeRegExp(path.basename(log))}`),
      );
    }
  });

  it('R34e: an empty named Red log fails the row', () => {
    for (const log of REQUIRED_RED_LOGS) {
      const read = fakeReader({ empty: [log] });
      expect(() => assertR34Files(read), `empty ${path.basename(log)}`).toThrow(
        new RegExp(`the required Red log is empty: ${escapeRegExp(path.basename(log))}`),
      );
    }
  });

  it('R34s: a log of another name does not satisfy the row', () => {
    // The R31 repair log and an empty mid-red-s9f4-unrelated.log exist, but the named S9.F4 log is absent.
    const unrelated = `${RED_LOG_FOLDER}/mid-red-s9f4-unrelated.log`;
    const repair = `${RED_LOG_FOLDER}/mid-red-r31-f5f62ada.log`;
    const read = fakeReader({ absent: [F4_RED_LOG], empty: [unrelated], extra: [unrelated, repair] });
    expect(() => assertR34Files(read), 'a substitute log').toThrow(
      new RegExp(`required file is missing or unreadable: ${escapeRegExp(path.basename(F4_RED_LOG))}`),
    );
    // A missing S9.F3 log fails too, even with the other named log present.
    const readF3 = fakeReader({ absent: [F3_RED_LOG] });
    expect(() => assertR34Files(readF3), 'a missing S9.F3 log').toThrow(
      new RegExp(`required file is missing or unreadable: ${escapeRegExp(path.basename(F3_RED_LOG))}`),
    );
  });

  it('R34t: a missing test file fails the row', () => {
    for (const file of REQUIRED_THAI_FREE_FILES) {
      const read = fakeReader({ absent: [file] });
      expect(() => assertR34Files(read), `missing ${path.basename(file)}`).toThrow(
        new RegExp(`required file is missing or unreadable: ${escapeRegExp(path.basename(file))}`),
      );
    }
    // The score box test file of the earlier fix stays required.
    const read = fakeReader({ absent: [SCORE_BOX_TEST_FILE] });
    expect(() => assertR34Files(read), 'a missing score box test').toThrow(/chibi-quest-score-box/);
  });

  describe('R32n and R33n: the layouts the rows must reject', () => {
    it('R32n: a layout with a missing marker fails the group row', () => {
      // Both markers absent: a row that only compares pages read 0 equals 0 and passed (finding R-A2).
      const bothAbsent: Step3Pages = { header: 7, hero: 7, paragraph1: 7, anchor: 0, number: 0, steps: 14 };
      expect(() => assertGroupOnOnePage(bothAbsent, 'synthetic')).toThrow();
      expect(() => assertGroupOnOnePage({ ...bothAbsent, anchor: 7 }, 'synthetic')).toThrow();
      expect(() => assertGroupOnOnePage({ ...bothAbsent, number: 7 }, 'synthetic')).toThrow();
      expect(() => assertGroupOnOnePage({ ...bothAbsent, hero: 0 }, 'synthetic')).toThrow();
      // A group that reads page 0 for every marker.
      const noGroup: Step3Pages = { header: 0, hero: 0, paragraph1: 0, anchor: 0, number: 0, steps: 12 };
      expect(() => assertGroupOnOnePage(noGroup, 'synthetic')).toThrow();
      // The same group with every marker on page 7 passes.
      expect(() => assertGroupOnOnePage(ONE_PAGE, 'synthetic')).not.toThrow();
      console.log('r32n_fixtures 6');
    });

    it('R32o: a page whose anchor text ends below the paragraph number 1 fails the order check', () => {
      const below: Layout = { pages: [syntheticPage(7, { anchorBottom: 90, numberTop: 40 })] };
      expect(() => assertAnchorBeforeNumber(below, 7, 'synthetic')).toThrow();
      expect(() => assertAnchorBeforeNumber({ pages: [syntheticPage(7)] }, 7, 'synthetic')).not.toThrow();
      const absent: Layout = { pages: [syntheticPage(7, { anchorText: false, anchorBottom: null })] };
      expect(() => assertAnchorBeforeNumber(absent, 7, 'synthetic')).toThrow();
      // A page that the layout does not hold fails.
      expect(() => assertAnchorBeforeNumber({ pages: [syntheticPage(7)] }, 8, 'synthetic')).toThrow();
    });

    it('R33n: a layout with no paragraph 1 fails the fitting row', () => {
      const missing: Step3Pages = { ...ONE_PAGE, paragraph1: 0 };
      expect(() => assertFittingLayoutsEqual(ONE_PAGE, missing, 'synthetic')).toThrow();
      expect(() => assertFittingLayoutsEqual(missing, ONE_PAGE, 'synthetic')).toThrow();
      expect(() => assertFittingLayoutsEqual(ONE_PAGE, ONE_PAGE, 'synthetic')).not.toThrow();
      // A hero picture on another page fails too.
      expect(() => assertFittingLayoutsEqual(ONE_PAGE, { ...ONE_PAGE, hero: 8 }, 'synthetic')).toThrow();
      console.log('r33n_fixtures 4');
    });
  });
});
