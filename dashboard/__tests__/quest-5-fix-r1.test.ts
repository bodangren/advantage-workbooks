import { describe, it, expect } from 'vitest';
import { execFileSync } from 'child_process';
import { createHash } from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { NextRequest } from 'next/server';
import { GET } from '@/app/api/projects/[projectId]/compile/route';
import { getPrefaceByCefrLevel } from '@/lib/preface-loader';
import { getChibiQuestStyles } from '../lib/document-wrapper/chibi-quest-styles';
import { lessonDocument, type PrintExport } from '../lib/print/print-export';
import { bookLessons } from '../lib/print/book-lessons';
import { localPictures } from '../lib/print/lesson-pdf';
import { downloadPictures, renderPagedPdf, run } from '../lib/print/render';
import { renderLessonTemplate } from '../lib/template-renderer';
import { GUARD_CASES } from './fixtures/section-order-lessons';

// Track primary_v2_look_20261020, phase S6 fix round 1: the D1 fix (the step 3 header and
// the QR box print alone at the foot of a page) and the D2 fix (a preface text prints only
// when the series of the book matches the series of the preface). The rows R20 to R31 come
// from test-strategy.md, part "Phase S6: fix round 1" (rows R30 and R31 from amendment 3).
//
// The file reads no Thai: the preface text is only counted, never printed, and every
// assertion prints English words, counts, page numbers, or digests. The fixtures live in a
// temp root outside the repository. The lesson PDFs of row R23 render in a temp folder
// outside the repository.

const REPO = path.resolve(process.cwd(), '..');
const CONTENT = path.join(REPO, 'content', 'primary');
const CACHE = path.join(os.homedir(), '.cache', 'workbooks-print', 'images');
const RED_LOG = 'measure/runs/primary_v2_look_20261020/mid-red-s6fix1-9b30cdef.log';
const TEST_FILE = 'dashboard/__tests__/quest-5-fix-r1.test.ts';
const PRINT_BOOK_SCRIPT = path.join(process.cwd(), 'scripts', 'print', 'make-book-pdf.ts');

/** The two scoped selectors of the D1 fix. The rule names them exactly. */
const STEP3_HEADER = '.look-chibi-quest .read-article-step .section-header';
const STEP3_QR = '.look-chibi-quest .read-article-step .qr-box';

/** The hero wrappers. A keep rule on them drops the hero picture (the P11 trap). */
const HERO_WRAPPERS = ['.article-image-area', '.article-image-box'];

/** The lessons that lose the step 3 header today: 4, 8, 9, 13, and 14. */
const ORPHAN_LESSONS = [4, 8, 9, 13, 14];

/** The step 3 header of the printed lesson. */
const STEP3_MARKER = 'First Reading';

/** The series word of every preface text. Each text holds only its own word. */
const PREFACE_SERIES = ['Origins', 'Quest', 'Adventure', 'Hero', 'Legend'];

/** The Thai block, U+0E00 to U+0E7F. The source holds no Thai character. */
const THAI_BLOCK = /[\u0E00-\u0E7F]/;

/** Every declaration block of the selector in the CSS text. */
function scopedBlocks(css: string, selector: string): string[] {
  const bodies: string[] = [];
  let from = 0;
  for (;;) {
    const at = css.indexOf(selector, from);
    if (at < 0) return bodies;
    const open = css.indexOf('{', at + selector.length);
    if (open < 0) return bodies;
    const close = css.indexOf('}', open + 1);
    if (close < 0) return bodies;
    bodies.push(css.slice(open + 1, close));
    from = close + 1;
  }
}

/** True when the CSS holds the selector in one rule block that declares every listed property. */
function scopedRule(css: string, selector: string, declarations: RegExp[]): boolean {
  for (const body of scopedBlocks(css, selector)) {
    if (declarations.every((declaration) => declaration.test(body))) return true;
  }
  return false;
}

/** Parse active rules after removing comments; CSSOM keeps property names separate. */
function rules(css: string): CSSStyleRule[] {
  const style = document.createElement('style');
  style.textContent = css.replace(/\/\*[\s\S]*?\*\//g, '');
  document.head.appendChild(style);
  try {
    if (!style.sheet) throw new Error('The CSS parser produced no sheet.');
    return Array.from(style.sheet.cssRules).filter(
      (rule): rule is CSSStyleRule => 'selectorText' in rule,
    );
  } finally {
    style.remove();
  }
}

/** Resolve exact-selector declarations by importance and then source order. */
function winningProperty(css: string, selector: string, property: string): string {
  let value = '';
  let important = false;
  for (const rule of rules(css)) {
    if (!rule.selectorText.split(',').some((part) => part.trim() === selector)) continue;
    const next = rule.style.getPropertyValue(property).trim();
    if (!next) continue;
    const nextImportant = rule.style.getPropertyPriority(property) === 'important';
    if (important && !nextImportant) continue;
    value = next;
    important = nextImportant;
  }
  return value;
}

/** The chibi-quest rules that name a hero wrapper and hold a keep declaration. */
function heroWrapperKeepRules(css: string): string[] {
  return rules(css)
    .filter((rule) => rule.selectorText.includes('.look-chibi-quest'))
    .filter((rule) => HERO_WRAPPERS.some((wrapper) => rule.selectorText.includes(wrapper)))
    .filter((rule) => {
      const inside = rule.style.getPropertyValue('break-inside').trim();
      const legacy = rule.style.getPropertyValue('page-break-inside').trim();
      return inside === 'avoid' || legacy === 'avoid';
    })
    .map((rule) => rule.selectorText);
}

/** The text of one page without any whitespace. */
function flat(text: string): string {
  return text.replace(/\s+/g, '');
}

/** The page texts of a PDF, one entry per page. */
function pdfPages(pdf: string): string[] {
  const pages = run('pdftotext', ['-layout', pdf, '-']).split('\f');
  while (pages.length > 1 && pages[pages.length - 1].trim() === '') pages.pop();
  return pages;
}

/** The pages that hold an image, in document order. */
function pdfImagePages(pdf: string): number[] {
  const rows = run('pdfimages', ['-list', pdf])
    .split('\n')
    .map((line) => line.match(/^\s*(\d+)\s+\d+\s+image\s/))
    .filter((match): match is RegExpMatchArray => match !== null)
    .map((match) => Number(match[1]));
  return rows;
}

/** The hash fixture of the section-order guard, as a path from the repository root. */
const HASH_FIXTURE = 'dashboard/__tests__/fixtures/section-order-hashes.json';

/** The 5 chibi-quest keys that the container split re-pins. */
const CHIBI_KEYS = [
  'FULL/chibi-quest',
  'SPARSE/chibi-quest',
  'ABSENT/chibi-quest',
  'LEGACY/chibi-quest',
  'FULL-strip/chibi-quest',
];

/**
 * The SHA-256 of the normalised chibi render at the fix-round base (d23171ba), one per case.
 * The normalisation is the one of `normaliseHtml` below, then the current score box is read back
 * to the score box of that base (the fixed 5 scale). The pin covers every other byte of the render:
 * a byte that moves outside the score box changes the digest. The rows of
 * chibi-quest-score-box.test.ts pin the current score box.
 */
const CHIBI_OLD_RENDER_SHA: Record<string, string> = {
  'FULL/chibi-quest': '4d0b662ec7accf445ccdf27f3006902b6b929c2a44bca43dec712f053d578b51',
  'SPARSE/chibi-quest': 'e74b3632260326e2c372f224c098617a0b6f946b12b39b6e2505c8154a1ca042',
  'ABSENT/chibi-quest': '9d45773433066e555fa9eaba2d20b84b28d2e961cfc2fb762d983054d584b1fa',
  'LEGACY/chibi-quest': '8b54a55fbe696dd8c0ccf5d82454e6814fd58d0b09b5b40770fed4b8c0411abb',
  'FULL-strip/chibi-quest': '8b37067fb9a389a13ad7a22d3ac6dcadf7d9a6c6e4e16ef7fdc26b20bcc57118',
};

/** The keep container tag, and the sequence that splits `.article-container` in two. */
const KEEP_OPEN = '<div class="chibi-step3-keep">';
const SPLIT_SEQUENCE = '</div></div><div class="article-container"><div class="article-text">';
const SECTION_OPEN = '<section class="section phase-1 read-article-step">';

/** One run of whitespace becomes one space; a space that touches `<` or `>` goes. */
function normaliseHtml(html: string): string {
  return html.replace(/\s+/g, ' ').replace(/ ?([<>]) ?/g, '$1');
}

/** The score box of the fix-round base (d23171ba): the fixed 5 scale and the three rating bands. */
const OLD_SCORE_BOX =
  '<div class="score-box mt-4"><span class="score-label">MY SCORE:</span><div class="score-circles"><span class="score-circle"></span><span class="score-divider">/ 5</span></div></div><div class="performance-check"><div class="perf-option"><span class="checkbox"></span>Excellent (5/5)</div><div class="perf-option"><span class="checkbox"></span>Good (4/5)</div><div class="perf-option"><span class="checkbox"></span>Review needed (3 or less)</div></div>';

/**
 * The score box of each case after S9.F4 (finding R-A1): a lesson with 0 scored items prints no
 * box, and a lesson with 1 scored item prints only the Excellent and Review needed bands.
 * The table holds the fixture counts of `section-order-lessons.ts`.
 */
const SCORE_BOX_EXPECTED: Record<string, { boxes: number; total: string | null; labels: string[] }> = {
  'FULL/chibi-quest': { boxes: 1, total: '/ 3', labels: ['Excellent (3/3)', 'Good (2/3)', 'Review needed (1 or less)'] },
  'SPARSE/chibi-quest': { boxes: 0, total: null, labels: [] },
  'ABSENT/chibi-quest': { boxes: 1, total: '/ 1', labels: ['Excellent (1/1)', 'Review needed (0 or less)'] },
  'LEGACY/chibi-quest': { boxes: 1, total: '/ 1', labels: ['Excellent (1/1)', 'Review needed (0 or less)'] },
  'FULL-strip/chibi-quest': { boxes: 1, total: '/ 3', labels: ['Excellent (3/3)', 'Good (2/3)', 'Review needed (1 or less)'] },
};

/**
 * S9 fix round 3 (finding N11) and S9.F4 (finding R-A1): the chibi-quest score box follows the
 * scored items. The old render digests hold the score box of the fix-round base (the fixed 5
 * scale, printed for every lesson). This step reads that block back, so the digest still covers
 * every other byte: a change outside the score box changes the digest. A lesson with 0 scored
 * items prints no box, and the block is then put back at the empty question grid of its section.
 */
function oldScoreBoxText(text: string): string {
  const start = text.indexOf('<div class="score-box mt-4">');
  if (start >= 0) {
    const review = text.indexOf('Review needed (', start);
    if (review < 0) throw new Error('The score box holds no review band.');
    const close = text.indexOf('</div></div>', review);
    if (close < 0) throw new Error('The score box does not close.');
    return text.slice(0, start) + OLD_SCORE_BOX + text.slice(close + '</div></div>'.length);
  }
  const anchor = '<div class="practice-grid"></div></section>';
  if (occurrences(text, anchor) !== 1) {
    throw new Error(`The empty question grid anchor appears ${occurrences(text, anchor)} times.`);
  }
  return text.replace(anchor, `<div class="practice-grid"></div>${OLD_SCORE_BOX}</section>`);
}

/** The number of non-overlapping occurrences of a text. */
function occurrences(text: string, part: string): number {
  return text.split(part).length - 1;
}

/** The div open count and the div close count of the step 3 section, and the lowest depth. */
function step3DivWalk(html: string): { opens: number; closes: number; lowest: number; depth: number; closed: boolean } {
  const start = html.indexOf(SECTION_OPEN);
  const walk = { opens: 0, closes: 0, lowest: 0, depth: 0, closed: false };
  if (start < 0) return walk;
  const pattern = /<section\b|<\/section>|<div\b|<\/div>/g;
  pattern.lastIndex = start;
  let sections = 0;
  for (let hit = pattern.exec(html); hit; hit = pattern.exec(html)) {
    if (hit[0] === '<section') sections += 1;
    else if (hit[0] === '</section>') {
      sections -= 1;
      if (sections === 0) {
        walk.closed = true;
        break;
      }
    } else if (hit[0] === '<div') {
      walk.opens += 1;
      walk.depth += 1;
    } else {
      walk.closes += 1;
      walk.depth -= 1;
      walk.lowest = Math.min(walk.lowest, walk.depth);
    }
  }
  return walk;
}

/** The first words of paragraph 1 of a lesson, without any whitespace. */
function paragraphStart(lesson: { article_paragraphs?: { number?: number; text?: string }[] }): string {
  const first = lesson.article_paragraphs?.[0]?.text || '';
  return flat(first.split(/\s+/).slice(0, 6).join(' '));
}

/** A lesson for the compile route fixtures. The lesson holds no Thai. */
const FIXTURE_LESSON = {
  lesson_title: 'First',
  lesson_number: 'Lesson 1',
  level_name: 'Level 5',
  cefr_level: 'CEFR A1',
  article_type: 'fiction',
  genre: 'Animals',
  vocabulary: [{ word: 'dog', phonetic: '', definition: 'An animal.' }],
  article_paragraphs: [{ number: 1, text: 'This is a dog.' }],
  comprehension_questions: [{ number: 1, question: 'What is it?', options: ['A dog', 'A cat'] }],
  writing_prompt: 'Write about a dog.',
  mc_answers: [{ number: 1, letter: 'a', text: 'A dog' }],
};

/** Writes a project folder with one lesson file into a temp root. */
function writeFixture(root: string, projectId: string, meta: Record<string, string> | null): void {
  const dir = path.join(root, 'primary', projectId);
  fs.mkdirSync(dir, { recursive: true });
  if (meta) fs.writeFileSync(path.join(dir, 'project.json'), JSON.stringify(meta));
  fs.writeFileSync(path.join(dir, '01-First _workbook.json'), JSON.stringify(FIXTURE_LESSON));
}

/** The response HTML of the compile route, with the given temp root. */
async function compileHtml(root: string, projectId: string): Promise<string> {
  const saved = process.env.WORKBOOKS_ROOT;
  process.env.WORKBOOKS_ROOT = root;
  try {
    const res = await GET(new NextRequest(`http://localhost/api/projects/${projectId}/compile`), {
      params: Promise.resolve({ projectId }),
    });
    expect(res.status).toBe(200);
    const data = (await res.json()) as { html: string };
    return data.html;
  } finally {
    if (saved === undefined) delete process.env.WORKBOOKS_ROOT;
    else process.env.WORKBOOKS_ROOT = saved;
  }
}

/** The number of preface sections in a response HTML. */
function prefaceCount(html: string): number {
  return (html.match(/<div class="section-preface">/g) || []).length;
}

/** The HTML of the preface section, from its div to the next section div. */
function prefaceHtml(html: string): string {
  const at = html.indexOf('<div class="section-preface">');
  if (at < 0) return '';
  const next = html.indexOf('<div class="section-', at + 10);
  return next < 0 ? html.slice(at) : html.slice(at, next);
}

/** The series words that the preface section holds. */
function seriesWords(html: string): string[] {
  const block = prefaceHtml(html);
  return PREFACE_SERIES.filter((word) => block.includes(word));
}

describe('S6 fix round 1 (phase S6, track primary_v2_look_20261020)', () => {
  it('R20: the chibi-quest CSS keeps the step 3 header and the QR box with the content that follows', () => {
    const css = getChibiQuestStyles();
    expect(scopedBlocks(css, STEP3_HEADER).length).toBeGreaterThan(0);
    expect(scopedBlocks(css, STEP3_QR).length).toBeGreaterThan(0);
    expect(scopedRule(css, STEP3_HEADER, [/break-after\s*:\s*avoid/])).toBe(true);
    expect(scopedRule(css, STEP3_QR, [/break-after\s*:\s*avoid/])).toBe(true);
    expect(winningProperty(css, STEP3_HEADER, 'break-after')).toBe('avoid');
    expect(winningProperty(css, STEP3_QR, 'break-after')).toBe('avoid');
    expect(winningProperty(css, STEP3_HEADER, 'break-after')).not.toBe('auto');
    expect(winningProperty(css, STEP3_QR, 'break-after')).not.toBe('auto');
  });

  it('R21: no keep rule sits on the hero wrappers in the chibi-quest scope', () => {
    const css = getChibiQuestStyles();
    expect(heroWrapperKeepRules(css)).toEqual([]);
    for (const wrapper of HERO_WRAPPERS) {
      for (const body of scopedBlocks(css, `.look-chibi-quest ${wrapper}`)) {
        expect(body).not.toMatch(/break-inside\s*:\s*avoid/);
        expect(body).not.toMatch(/page-break-inside\s*:\s*avoid/);
      }
    }
  });

  it('R22: the classic golden lesson stays byte-identical', async () => {
    const golden = path.join(CONTENT, 'origins-3.2', 'print', 'golden');
    const record = JSON.parse(
      fs.readFileSync(path.join(CONTENT, 'origins-3.2', 'print', 'p05.json'), 'utf8'),
    ) as PrintExport;
    const withKey = fs.readFileSync(path.join(golden, 'lesson-05.html'), 'utf8');
    const noKey = fs.readFileSync(path.join(golden, 'lesson-05-no-key.html'), 'utf8');
    expect(
      await lessonDocument(record.lesson, record.lessonNumber, record.seriesName, record.seriesLevel),
    ).toBe(withKey);
    expect(
      await lessonDocument(record.lesson, record.lessonNumber, record.seriesName, record.seriesLevel, {
        look: 'classic',
      }),
    ).toBe(withKey);
    expect(
      await lessonDocument(record.lesson, record.lessonNumber, record.seriesName, record.seriesLevel, {
        answerKey: false,
      }),
    ).toBe(noKey);
    expect(
      await lessonDocument(record.lesson, record.lessonNumber, record.seriesName, record.seriesLevel, {
        answerKey: false,
        look: 'classic',
      }),
    ).toBe(noKey);
  });

  it('R23: the step 3 header shares its page with the hero or with paragraph 1 in the 5 lessons', async () => {
    const { chromium } = await import('@playwright/test');
    const pagedSrc = fs.readFileSync(
      path.join(process.cwd(), 'node_modules', 'pagedjs', 'dist', 'paged.polyfill.js'),
      'utf8',
    );
    const out = fs.mkdtempSync(path.join(os.tmpdir(), 'quest5-fix-r1-'));
    const saved = process.env.WORKBOOKS_ROOT;
    process.env.WORKBOOKS_ROOT = REPO;
    const browser = await chromium.launch({ channel: 'chrome' });
    try {
      const { name, level, look, lessons } = await bookLessons('quest-5', CONTENT);
      expect(lessons.length).toBe(14);
      const rendered: number[] = [];
      for (const number of ORPHAN_LESSONS) {
        const entry = lessons.find((item) => item.number === number);
        expect(entry).toBeDefined();
        if (!entry) continue;
        const doc = await lessonDocument(entry.lesson, number, name, level, { look });
        const local = localPictures(
          doc.replace(/<script src="https:\/\/unpkg[^>]*><\/script>/, ''),
          CACHE,
          CONTENT,
        );
        await downloadPictures(local.downloads);
        const htmlFile = path.join(out, `lesson-${number}.html`);
        fs.writeFileSync(htmlFile, local.html);
        const pdfFile = path.join(out, `lesson-${number}.pdf`);
        await renderPagedPdf(browser, htmlFile, pdfFile, pagedSrc);
        rendered.push(number);

        const pages = pdfPages(pdfFile);
        const flats = pages.map(flat);
        const step3 = flats
          .map((text, index) => (text.includes(flat(STEP3_MARKER)) ? index + 1 : 0))
          .filter((page) => page > 0);
        const images = pdfImagePages(pdfFile);
        const hero = images.length > 0 ? images[0] : 0;
        const start = paragraphStart(entry.lesson as unknown as { article_paragraphs?: { number?: number; text?: string }[] });
        const withStart = flats
          .map((text, index) => (start && text.includes(start) ? index + 1 : 0))
          .filter((page) => page > 0);
        // A4: the row reads the rendered PDF before it reads any page rule.
        expect(rendered.length, 'the lesson PDFs read so far').toBe(ORPHAN_LESSONS.indexOf(number) + 1);
        expect(pages.length, `lesson ${number}: the pages of the PDF`).toBeGreaterThan(0);
        expect(step3.length, `lesson ${number}: the pages that hold the step 3 header`).toBe(1);
        expect(hero, `lesson ${number}: the page of the first image`).toBeGreaterThan(0);
        expect(
          step3.length === 1 && (step3[0] === hero || withStart.includes(step3[0])),
          `lesson ${number}: step 3 page ${step3.join(',')}, hero page ${hero}, paragraph 1 pages ${withStart.join(',')}`,
        ).toBe(true);
      }
      expect(rendered.length).toBe(ORPHAN_LESSONS.length);
    } finally {
      await browser.close();
      fs.rmSync(out, { recursive: true, force: true });
      if (saved === undefined) delete process.env.WORKBOOKS_ROOT;
      else process.env.WORKBOOKS_ROOT = saved;
    }
  }, 900_000);

  it('R24: the Quest 5 project prints no preface', async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'quest5-preface-'));
    try {
      writeFixture(root, 'quest-5-a1', {
        seriesName: 'Quest',
        levelNumber: '5',
        cefrLevel: 'A1',
        type: 'primary',
      });
      const html = await compileHtml(root, 'quest-5-a1');
      expect(prefaceCount(html)).toBe(0);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('R25: an Origins book with the A1 level keeps the Origins preface', async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'quest5-preface-'));
    try {
      writeFixture(root, 'origins-1-a0', {
        seriesName: 'Origins',
        levelNumber: '1',
        cefrLevel: 'A1',
        type: 'primary',
      });
      const html = await compileHtml(root, 'origins-1-a0');
      expect(prefaceCount(html)).toBe(1);
      expect(seriesWords(html)).toEqual(['Origins']);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('R26: the preface prints only when the series matches', async () => {
    const cases: { project: string; meta: Record<string, string> | null; count: number; words: string[] }[] = [
      { project: 'case-origins-a1', meta: { seriesName: 'Origins', levelNumber: '1', cefrLevel: 'A1', type: 'primary' }, count: 1, words: ['Origins'] },
      { project: 'case-quest-a2', meta: { seriesName: 'Quest', levelNumber: '4', cefrLevel: 'A2', type: 'primary' }, count: 1, words: ['Quest'] },
      { project: 'case-adventure-b1', meta: { seriesName: 'Adventure', levelNumber: '7', cefrLevel: 'B1', type: 'primary' }, count: 1, words: ['Adventure'] },
      { project: 'case-hero-b2', meta: { seriesName: 'Hero', levelNumber: '8', cefrLevel: 'B2', type: 'primary' }, count: 1, words: ['Hero'] },
      { project: 'case-legend-c1', meta: { seriesName: 'Legend', levelNumber: '9', cefrLevel: 'C1', type: 'primary' }, count: 1, words: ['Legend'] },
      { project: 'case-quest-a1', meta: { seriesName: 'Quest', levelNumber: '5', cefrLevel: 'A1', type: 'primary' }, count: 0, words: [] },
      { project: 'case-origins-b1', meta: { seriesName: 'Origins', levelNumber: '2', cefrLevel: 'B1', type: 'primary' }, count: 0, words: [] },
      { project: 'case-adventure-a2', meta: { seriesName: 'Adventure', levelNumber: '6', cefrLevel: 'A2', type: 'primary' }, count: 0, words: [] },
      { project: 'case-no-project', meta: null, count: 0, words: [] },
    ];
    expect(cases.length).toBe(9);
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'quest5-preface-'));
    try {
      const responses: { project: string; html: string }[] = [];
      for (const item of cases) {
        writeFixture(root, item.project, item.meta);
        responses.push({ project: item.project, html: await compileHtml(root, item.project) });
      }
      // A4: the row reads the 9 fixture responses before it reads any count row.
      expect(responses.length, 'the fixture responses read').toBe(9);
      for (const [index, response] of responses.entries()) {
        const item = cases[index];
        expect({ project: item.project, count: prefaceCount(response.html) }).toEqual({
          project: item.project,
          count: item.count,
        });
        expect({ project: item.project, words: seriesWords(response.html) }).toEqual({
          project: item.project,
          words: item.words,
        });
      }
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('R27: getPrefaceByCefrLevel keeps its behavior for the other callers', () => {
    expect(getPrefaceByCefrLevel('A1')?.title).toContain('Origins');
    expect(getPrefaceByCefrLevel('A2')?.title).toContain('Quest');
    expect(getPrefaceByCefrLevel('B1')?.title).toContain('Adventure');
    expect(getPrefaceByCefrLevel('B2')?.title).toContain('Hero');
    expect(getPrefaceByCefrLevel('C1')?.title).toContain('Legend');
    expect(getPrefaceByCefrLevel('PRE-A1')?.title).toContain('Origins');
    expect(getPrefaceByCefrLevel('A0')).toBeNull();
    expect(getPrefaceByCefrLevel('')).toBeNull();
    expect(getPrefaceByCefrLevel('a1')?.title).toContain('Origins');
    expect(getPrefaceByCefrLevel('a1')?.text).toBe(getPrefaceByCefrLevel('A1')?.text);
  });

  it('R28: the print book path and the compile route take one preface decision', async () => {
    const script = fs.readFileSync(PRINT_BOOK_SCRIPT, 'utf8');
    expect(script).toContain('api/projects/');
    expect(script).toContain('/compile');
    expect(script).not.toContain('getPrefaceByCefrLevel');
    expect(script).not.toContain('preface-loader');
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'quest5-preface-'));
    try {
      writeFixture(root, 'quest-5-a1', {
        seriesName: 'Quest',
        levelNumber: '5',
        cefrLevel: 'A1',
        type: 'primary',
      });
      const html = await compileHtml(root, 'quest-5-a1');
      expect(prefaceCount(html)).toBe(0);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('R30: the chibi hash re-pin changes only the 5 chibi-quest entries', () => {
    const base = (process.env.MEASURE_PHASE_BASE_SHA || '').trim();
    const shown = execFileSync('git', ['show', `${base === '' ? 'HEAD' : base}:${HASH_FIXTURE}`], { cwd: REPO, encoding: 'utf8' });
    const before = JSON.parse(shown) as Record<string, string>;
    const after = JSON.parse(fs.readFileSync(path.join(REPO, HASH_FIXTURE), 'utf8')) as Record<string, string>;
    expect(Object.keys(before).length, 'keys at the base').toBe(17);
    expect(Object.keys(after).sort()).toEqual(Object.keys(before).sort());
    const changed = Object.keys(before).filter((key) => before[key] !== after[key]);
    const unchanged = Object.keys(before).filter((key) => !CHIBI_KEYS.includes(key));
    expect(unchanged.length, 'keys outside the chibi set').toBe(12);
    for (const key of unchanged) expect(after[key], `${key} stays byte-equal`).toBe(before[key]);
    for (const key of changed) {
      expect(CHIBI_KEYS.includes(key), `${key} is a chibi-quest key`).toBe(true);
      expect(after[key], `${key} is 64 lowercase hex digits`).toMatch(/^[0-9a-f]{64}$/);
    }
    // With a base, the re-pin must have happened: all 5 chibi keys differ from the base.
    if (base !== '') expect(changed.length, 'changed keys against the base').toBe(CHIBI_KEYS.length);
  });

  it('R31: the chibi render differs from the fix-round render only by the allowed set', async () => {
    const cases = GUARD_CASES.filter((guard) => CHIBI_KEYS.includes(guard.key));
    const rendered: Array<{ key: string; html: string }> = [];
    for (const guard of cases) {
      rendered.push({ key: guard.key, html: await renderLessonTemplate(guard.lessons[0], guard.options) });
    }
    expect(rendered.length, 'renders read').toBe(5);
    for (const { key, html } of rendered) {
      expect(CHIBI_OLD_RENDER_SHA[key], `${key} constant`).toMatch(/^[0-9a-f]{64}$/);
      const text = normaliseHtml(html);
      expect(occurrences(text, KEEP_OPEN), `${key} keep tag count`).toBe(1);
      expect(occurrences(text, SPLIT_SEQUENCE), `${key} split sequence count`).toBe(1);
      const walk = step3DivWalk(html);
      expect(walk.closed, `${key} step 3 section closed`).toBe(true);
      expect(walk.opens, `${key} step 3 div opens`).toBe(walk.closes);
      expect(walk.lowest, `${key} lowest div depth`).toBe(0);
      expect(walk.depth, `${key} final div depth`).toBe(0);
      // The score box follows the scored items of the fixture (finding R-A1). This part is not
      // read back for the digest: the row fails when the box prints for 0 items or a band moves.
      const expected = SCORE_BOX_EXPECTED[key];
      expect(occurrences(text, '<div class="score-box mt-4">'), `${key} score box count`).toBe(expected.boxes);
      const labels = [...text.matchAll(/<div class="perf-option"><span class="checkbox"><\/span>([^<]+)<\/div>/g)].map((match) => match[1]);
      expect(labels, `${key} rating bands`).toEqual(expected.labels);
      if (expected.total === null) {
        expect(text.includes('MY SCORE'), `${key} no score label`).toBe(false);
        expect(text.includes('class="performance-check"'), `${key} no rating strip`).toBe(false);
        expect(text.includes('class="score-divider"'), `${key} no score total`).toBe(false);
      } else {
        expect(text.match(/<span class="score-divider">([^<]+)<\/span>/)?.[1], `${key} score total`).toBe(expected.total);
        expect(text.includes('MY SCORE'), `${key} score label`).toBe(true);
      }
      const reduced = oldScoreBoxText(text)
        .replace(KEEP_OPEN, '')
        .replace(SPLIT_SEQUENCE, '<div class="article-text">');
      const digest = createHash('sha256').update(reduced, 'utf8').digest('hex');
      expect(digest, `${key} normalised render outside the score box`).toBe(CHIBI_OLD_RENDER_SHA[key]);
    }
  });

  it('R29: the test file and the Red run log hold no Thai character', () => {
    const testFile = path.join(REPO, TEST_FILE);
    const logFile = path.join(REPO, RED_LOG);
    expect(fs.existsSync(testFile)).toBe(true);
    expect(fs.existsSync(logFile)).toBe(true);
    expect((fs.readFileSync(testFile, 'utf8').match(THAI_BLOCK) || []).length).toBe(0);
    expect((fs.readFileSync(logFile, 'utf8').match(THAI_BLOCK) || []).length).toBe(0);
  });
});
