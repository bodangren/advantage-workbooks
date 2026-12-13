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
/** The Red run log of this role, relative to the repository root. Row R34 reads it. */
const RED_LOG = 'measure/runs/primary_v2_look_20261020/mid-red-s9-f3-5b34a772.log';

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
  /** The count of marking keys on the page. */
  keys: number;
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
        const numbers = Array.from(pg.querySelectorAll('.chibi-hero-row .para-number')).filter(
          (e) => (e.textContent ?? '').trim() === '1',
        ).length;
        return {
          n: Number(pg.getAttribute('data-page-number')),
          headers: count('.read-article-step .section-header'),
          heroPictures: count('.hero-img-box img'),
          paragraph1: count('.chibi-hero-row .paragraph'),
          keys: count('.marking-legend'),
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
  key: number;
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
    key: firstPage(layout, (p) => p.keys),
    number: firstPage(layout, (p) => p.numbers),
    steps: steps.size,
  };
}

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
          `paragraph1_page ${pages.paragraph1} anchor_page ${pages.key} number_page ${pages.number}`,
      );
      expect(pages.steps, `steps found in lesson ${n}`).toBeGreaterThanOrEqual(13);
      expect(pages.header, 'step 3 header page').toBeGreaterThan(0);
      expect(pages.hero, 'hero picture page').toBeGreaterThan(0);
      expect(pages.paragraph1, 'paragraph 1 page').toBeGreaterThan(0);
      expect(pages.hero, `hero page equals the header page in lesson ${n}`).toBe(pages.header);
      expect(pages.paragraph1, `paragraph 1 page equals the header page in lesson ${n}`).toBe(pages.header);
      expect(pages.number, `the paragraph number 1 sits on the page of the anchor in lesson ${n}`).toBe(pages.key);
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
      console.log(`lesson ${n} pages ${product.pages.length} step3_header_page ${a.header} hero_page ${a.hero} paragraph1_page ${a.paragraph1}`);
      expect(a.header, 'step 3 header page').toBe(b.header);
      expect(a.hero, 'hero picture page').toBe(b.hero);
      expect(a.paragraph1, 'paragraph 1 page').toBe(b.paragraph1);
      expect(a.header, 'header page equals hero page').toBe(a.hero);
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

  it('R34: the test files, the fixture helper, and the Red log hold no Thai character', () => {
    const files = [TEST_FILE, SCORE_BOX_TEST_FILE, CLASSIC_PRINT_TEST_FILE, FIXTURE_FILE, RED_LOG]
      .map((file) => path.join(REPO, file))
      .filter((file) => fs.existsSync(file));
    console.log(`files_read ${files.length}`);
    expect(files.length, 'files read').toBeGreaterThanOrEqual(3);
    for (const file of files) {
      expect(countThai(fs.readFileSync(file, 'utf8')), `Thai characters in ${path.basename(file)}`).toBe(0);
    }
  });
});
