// @vitest-environment node
// Red test for Task 6.1 (Phase 6, pair D): dashboard/lib/thai-check/render.ts.
// The module does not exist yet, so every row fails by itself. Each test
// loads the module with a dynamic import inside the test and starts with a
// file-exists assert on the module under test.
//
// Assumed contract (test-strategy.md Phase 6, sections 3.1 and 3.2):
//   export interface ThaiCheckPackage { id: string; pkg: LessonPackage }
//   export interface ThaiCheckBook { id: string; packages: ThaiCheckPackage[] }
//   export interface ThaiCheckInput { title: string; date: string; rev: number; books: ThaiCheckBook[] }
//   export interface ThaiCheckGap { row: string; reason: 'empty-thai' | 'no-thai-paragraph' }
//   export interface ThaiCheckPage { html: string; books: number; packages: number; rows: number; gaps: ThaiCheckGap[]; chars: number; rowIds: string[] }
//   export function rowPrefix(packageId: string): string
//   export function renderThaiCheck(input: ThaiCheckInput): ThaiCheckPage
// Packages are built here from ASCII text only and parsed with the schema.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { LessonPackageSchema, type LessonPackage } from '../lib/lesson-package/schema';

type ThaiCheckPackage = { id: string; pkg: LessonPackage };
type ThaiCheckBook = { id: string; packages: ThaiCheckPackage[] };
type ThaiCheckInput = { title: string; date: string; rev: number; books: ThaiCheckBook[] };
type ThaiCheckGap = { row: string; reason: string };
type ThaiCheckPage = { html: string; books: number; packages: number; rows: number; gaps: ThaiCheckGap[]; chars: number; rowIds: string[] };
type RenderModule = {
  rowPrefix: (packageId: string) => string;
  renderThaiCheck: (input: ThaiCheckInput) => ThaiCheckPage;
};

const RENDER_FILE = fileURLToPath(new URL('../lib/thai-check/render.ts', import.meta.url));

/** Asserts that the module under test exists and holds bytes. */
function assertRenderFile(): void {
  expect(fs.existsSync(RENDER_FILE), 'render.ts exists').toBe(true);
  expect(fs.statSync(RENDER_FILE).size, 'render.ts has bytes').toBeGreaterThan(0);
}

/** Loads the module under test. Call inside each test so each row fails alone. */
async function loadMod(): Promise<RenderModule> {
  return (await import('../lib/thai-check/render')) as unknown as RenderModule;
}

interface GlossarySpec { word: string; pos: string; definition: string; thai: string; example: string }
interface PairSpec { en: string; th: string }
interface PkgOptions {
  book?: string;
  lesson?: string;
  number?: number;
  title?: string;
  paragraphs?: string[];
  thaiParagraphs?: PairSpec[][];
  glossary?: GlossarySpec[];
  enSummary?: string;
  thSummary?: string;
  approval?: 'draft' | 'approved' | 'mixed';
  withDb?: boolean;
}

/** Builds one package from ASCII text. The result passes the package schema. */
function makePkg(opts: PkgOptions = {}): LessonPackage {
  const book = opts.book ?? 'quest-5';
  const lesson = opts.lesson ?? 'l01';
  const number = opts.number ?? 1;
  const thaiParagraphs = opts.thaiParagraphs ?? [[{ en: 'EN-1', th: 'TH-1' }]];
  const paragraphs = opts.paragraphs ?? thaiParagraphs.map((unused, i) => `EN-PARA-${i + 1}`);
  const draft = { status: 'draft' as const };
  const approved = { status: 'approved' as const, date: '2026-12-08' };
  let approval: Record<string, unknown>;
  if (opts.approval === 'approved') {
    approval = { text: approved, thai: approved, bank: approved, images: approved, audio: approved, lesson: approved };
  } else if (opts.approval === 'mixed') {
    approval = { text: approved, thai: draft, bank: approved, images: draft, audio: approved, lesson: draft };
  } else {
    approval = { text: draft, thai: draft, bank: draft, images: draft, audio: draft, lesson: draft };
  }
  const keyBook = book.toLowerCase().replace(/[^a-z0-9-]/g, '-');
  const raw: Record<string, unknown> = {
    version: 1,
    meta: {
      book,
      lesson,
      number,
      key: `${keyBook}/${number}`,
      title: opts.title ?? 'Title EN-1',
      raLevel: 5,
      cefrLevel: 'A2',
      textType: 'story',
      genre: 'fiction',
      profile: 'fixture',
    },
    text: { paragraphs, summary: opts.enSummary ?? 'EN-SUM', glossed: [] },
    glossary: opts.glossary ?? [],
    bank: { mcq: [], saq: [], laq: [] },
    thai: { paragraphs: thaiParagraphs, summary: opts.thSummary ?? 'TH-SUM' },
    images: [],
    tags: { targetObjectives: [] },
    approval,
    db: opts.withDb ? { legacy: { articleId: 'db-article-1', mcq: {}, saq: {}, laq: {} } } : {},
  };
  return LessonPackageSchema.parse(raw);
}

/** Wraps one parsed package with its package id. */
function tp(id: string, pkg: LessonPackage): ThaiCheckPackage {
  return { id, pkg };
}

/** Wraps packages in one book. */
function bk(id: string, packages: ThaiCheckPackage[]): ThaiCheckBook {
  return { id, packages };
}

/** Builds a render input with fixed title, date, and revision. */
function makeInput(books: ThaiCheckBook[], over: Partial<ThaiCheckInput> = {}): ThaiCheckInput {
  return { title: over.title ?? 'Primary Advantage level 5', date: over.date ?? '2026-12-08', rev: over.rev ?? 1, books };
}

/** Decodes the five entities that the page uses. The amp entity decodes last. */
function decodeEntities(text: string): string {
  return text
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&amp;', '&');
}

/** Computes the body text length from the page, with tags removed and entities decoded. */
function computeChars(html: string): number {
  const match = /<body[^>]*>([\s\S]*)<\/body>/.exec(html);
  if (!match) throw new Error('page holds no body');
  return decodeEntities(match[1].replace(/<[^>]*>/g, '')).length;
}

interface Row { id: string; idCell: string; en: string; th: string }

/** Parses the rows with an id from the page. Cell text comes back decoded. */
function parseRows(html: string): Row[] {
  const re = /<tr id="([^"]*)"[^>]*><td class="id"[^>]*>([^<]*)<\/td><td[^>]*><pre[^>]*>([\s\S]*?)<\/pre><\/td><td[^>]*><pre[^>]*>([\s\S]*?)<\/pre><\/td><\/tr>/g;
  const rows: Row[] = [];
  for (const m of html.matchAll(re)) {
    rows.push({ id: decodeEntities(m[1]), idCell: decodeEntities(m[2]), en: decodeEntities(m[3]), th: decodeEntities(m[4]) });
  }
  return rows;
}

/** Returns the decoded text of each heading of one tag, in page order. */
function headings(html: string, tag: string): string[] {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'g');
  return [...html.matchAll(re)].map((m) => decodeEntities(m[1].replace(/<[^>]*>/g, '')));
}

/** Returns the decoded labels of the part rows, in page order. */
function partLabels(html: string): string[] {
  const re = /<tr[^>]*class="part"[^>]*><td[^>]*>([\s\S]*?)<\/td><\/tr>/g;
  return [...html.matchAll(re)].map((m) => decodeEntities(m[1].replace(/<[^>]*>/g, '')));
}

/** Counts the occurrences of one needle in a text. */
function countText(text: string, needle: string): number {
  return text.split(needle).length - 1;
}

/** Freezes a value and every value inside it. */
function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === 'object') {
    for (const inner of Object.values(value)) deepFreeze(inner);
    Object.freeze(value);
  }
  return value;
}

describe('TR1: rows, cells, part rows, and order (falsified by M-D1, M-D2, M-D3, M-D4)', () => {
  it('two paragraphs, two glossary entries, and a summary give six rows in order', async () => {
    assertRenderFile();
    const mod = await loadMod();
    const pkg = makePkg({
      title: 'Lesson One',
      paragraphs: ['EN-PARA-1', 'EN-PARA-2'],
      thaiParagraphs: [
        [{ en: 'EN-1', th: 'TH-1' }, { en: 'EN-2', th: 'TH-2' }],
        [{ en: 'EN-3', th: 'TH-3' }],
      ],
      glossary: [
        { word: 'GL-word-1', pos: 'noun', definition: 'EN-DEF-1', thai: 'TH-GLOSS-1', example: 'EN-EX-1' },
        { word: 'GL-word-2', pos: 'verb', definition: 'EN-DEF-2', thai: 'TH-GLOSS-2', example: 'EN-EX-2' },
      ],
      enSummary: 'EN-SUM',
      thSummary: 'TH-SUM',
    });
    const page = mod.renderThaiCheck(makeInput([bk('quest-5', [tp('quest-5/l01', pkg)])]));
    const expectedIds = ['Q5-L01-T1', 'Q5-L01-T2', 'Q5-L01-T3', 'Q5-L01-G1', 'Q5-L01-G2', 'Q5-L01-SUM'];
    expect(page.rows).toBe(6);
    expect(page.rowIds).toEqual(expectedIds);
    const rows = parseRows(page.html);
    expect(rows.map((r) => r.id)).toEqual(expectedIds);
    for (const row of rows) expect(row.idCell).toBe(row.id);
    expect(rows.map((r) => [r.en, r.th])).toEqual([
      ['EN-1', 'TH-1'],
      ['EN-2', 'TH-2'],
      ['EN-3', 'TH-3'],
      ['GL-word-1 (noun)\nEN-DEF-1\nExample: EN-EX-1', 'TH-GLOSS-1'],
      ['GL-word-2 (verb)\nEN-DEF-2\nExample: EN-EX-2', 'TH-GLOSS-2'],
      ['EN-SUM', 'TH-SUM'],
    ]);
    for (const row of rows) {
      expect(row.en).not.toContain('TH-');
      expect(row.th).not.toContain('EN-');
    }
    expect(partLabels(page.html)).toEqual(['Paragraph 1', 'Paragraph 2', 'Glossary', 'Summary']);
    const at = (needle: string): number => page.html.indexOf(needle);
    expect(at('Paragraph 1')).toBeLessThan(at('Q5-L01-T1'));
    expect(at('Q5-L01-T2')).toBeLessThan(at('Paragraph 2'));
    expect(at('Paragraph 2')).toBeLessThan(at('Q5-L01-T3'));
    expect(at('Q5-L01-T3')).toBeLessThan(at('Glossary'));
    expect(at('Glossary')).toBeLessThan(at('Q5-L01-G1'));
    expect(at('Q5-L01-G2')).toBeLessThan(at('Summary'));
    expect(at('Summary')).toBeLessThan(at('Q5-L01-SUM'));
  });
});

describe('TR2: counts and chars (falsified by M-D4)', () => {
  it('three packages in two books give the counts of the fixture', async () => {
    assertRenderFile();
    const mod = await loadMod();
    const p1 = makePkg({
      thaiParagraphs: [
        [{ en: 'EN-1', th: 'TH-1' }],
        [{ en: 'EN-2', th: 'TH-2' }, { en: 'EN-3', th: 'TH-3' }],
      ],
      glossary: [{ word: 'GL-1', pos: 'noun', definition: 'EN-D1', thai: 'TH-G1', example: 'EN-E1' }],
    });
    const p2 = makePkg({ lesson: 'l02', number: 2 });
    const p3 = makePkg({
      book: 'bank-5',
      lesson: 'b001',
      thaiParagraphs: [[{ en: 'EN-4', th: 'TH-4' }, { en: 'EN-5', th: 'TH-5' }]],
      glossary: [
        { word: 'GL-4', pos: 'verb', definition: 'EN-D4', thai: 'TH-G4', example: 'EN-E4' },
        { word: 'GL-5', pos: 'noun', definition: 'EN-D5', thai: 'TH-G5', example: 'EN-E5' },
      ],
    });
    const page = mod.renderThaiCheck(makeInput([
      bk('quest-5', [tp('quest-5/l01', p1), tp('quest-5/l02', p2)]),
      bk('bank-5', [tp('bank-5/b001', p3)]),
    ]));
    expect(page.books).toBe(2);
    expect(page.packages).toBe(3);
    expect(page.rows).toBe(12);
    expect(page.gaps).toEqual([]);
    expect(page.rowIds).toHaveLength(12);
    expect(page.rowIds).toHaveLength(page.rows);
    expect(page.chars).toBe(computeChars(page.html));
  });
});

describe('TR3: input order (falsified by M-D5, M-D6)', () => {
  it('books, packages, paragraphs, and sentences keep the input order', async () => {
    assertRenderFile();
    const mod = await loadMod();
    const l10 = makePkg({
      lesson: 'l10',
      number: 10,
      title: 'Ten',
      paragraphs: ['EN-PARA-A', 'EN-PARA-B', 'EN-PARA-C'],
      thaiParagraphs: [
        [{ en: 'EN-A1', th: 'TH-A1' }],
        [{ en: 'EN-B1', th: 'TH-B1' }, { en: 'EN-B2', th: 'TH-B2' }],
        [{ en: 'EN-C1', th: 'TH-C1' }],
      ],
    });
    const l02 = makePkg({ lesson: 'l02', number: 2, title: 'Two' });
    const b001 = makePkg({ book: 'bank-5', lesson: 'b001', title: 'Bank One' });
    const page = mod.renderThaiCheck(makeInput([
      bk('quest-5', [tp('quest-5/l10', l10), tp('quest-5/l02', l02)]),
      bk('bank-5', [tp('bank-5/b001', b001)]),
    ]));
    expect(headings(page.html, 'h2')).toEqual(['quest-5 \u2014 2 lessons', 'bank-5 \u2014 1 lessons']);
    expect(headings(page.html, 'h3')).toEqual([
      'Q5-L10 \u2014 Ten',
      'Q5-L02 \u2014 Two',
      'B5-B001 \u2014 Bank One',
    ]);
    const sentences = parseRows(page.html).filter((r) => r.id.includes('-T')).map((r) => r.en);
    expect(sentences).toEqual(['EN-A1', 'EN-B1', 'EN-B2', 'EN-C1', 'EN-1', 'EN-1']);
  });
});

describe('TR4: row ids and rowPrefix (falsified by M-D7, M-D8, M-D9)', () => {
  it('ids match the pattern, stay unique, and do not change when a package is added', async () => {
    assertRenderFile();
    const mod = await loadMod();
    expect(mod.rowPrefix('quest-5/l01')).toBe('Q5-L01');
    expect(mod.rowPrefix('quest-6.1/l14')).toBe('Q6.1-L14');
    expect(mod.rowPrefix('adventure-7.1/l03')).toBe('A7.1-L03');
    expect(mod.rowPrefix('bank-5/b001')).toBe('B5-B001');
    expect(mod.rowPrefix('bank-9/b108')).toBe('B9-B108');
    const multi = makePkg({
      paragraphs: ['EN-PARA-1', 'EN-PARA-2'],
      thaiParagraphs: [
        [{ en: 'EN-1', th: 'TH-1' }, { en: 'EN-2', th: 'TH-2' }],
        [{ en: 'EN-3', th: 'TH-3' }],
      ],
      glossary: [{ word: 'GL-1', pos: 'noun', definition: 'EN-D1', thai: 'TH-G1', example: 'EN-E1' }],
    });
    const plain = (lesson: string, number: number, book = 'quest-5'): ThaiCheckPackage =>
      tp(`${book}/${lesson}`, makePkg({ book, lesson, number }));
    const first = plain('l02', 2);
    const bankFirst = plain('l01', 1, 'bank-5');
    const bankSecond = plain('l02', 2, 'bank-5');
    const base = makeInput([bk('quest-5', [tp('quest-5/l01', multi), first]), bk('bank-5', [bankFirst, bankSecond])]);
    const page = mod.renderThaiCheck(base);
    const pattern = /^[A-Z][0-9.]*-[LB][0-9]+-(T[0-9]+|G[0-9]+|SUM)$/;
    for (const id of page.rowIds) expect(id).toMatch(pattern);
    expect(new Set(page.rowIds).size).toBe(page.rowIds.length);
    expect(page.rowIds.slice(0, 4)).toEqual(['Q5-L01-T1', 'Q5-L01-T2', 'Q5-L01-T3', 'Q5-L01-G1']);
    const extended = makeInput([
      bk('quest-5', [tp('quest-5/l01', multi), first]),
      bk('bank-5', [bankFirst, bankSecond, plain('b003', 3, 'bank-5')]),
    ]);
    const page2 = mod.renderThaiCheck(extended);
    expect(page2.rowIds.slice(0, page.rowIds.length)).toEqual(page.rowIds);
    expect(parseRows(page2.html).slice(0, page.rowIds.length)).toEqual(parseRows(page.html));
  });
});

describe('TR5: escaping (falsified by M-D10, M-D11, M-D12, M-D13)', () => {
  it('hostile strings in every field come back decoded and hold no script tag', async () => {
    assertRenderFile();
    const mod = await loadMod();
    const hostile = ['<b>x</b>', '&amp;', '"q"', "'s'", '</td><script>alert(1)</script>', '</pre>'].join(' | ');
    const bookId = 'b"><b>x</b>';
    const pkg = makePkg({
      title: hostile,
      paragraphs: [hostile],
      thaiParagraphs: [[{ en: hostile, th: hostile }]],
      glossary: [{ word: hostile, pos: hostile, definition: hostile, thai: hostile, example: hostile }],
      enSummary: hostile,
      thSummary: hostile,
    });
    const page = mod.renderThaiCheck(makeInput([bk(bookId, [tp(`${bookId}/l01`, pkg)])], { title: hostile }));
    expect(page.rows).toBe(3);
    expect(page.html.toLowerCase()).not.toContain('<script');
    expect(page.html).not.toContain('<b>');
    expect(page.html).toContain('&amp;amp;');
    expect([...page.html.matchAll(/<tr id="[^"]*">/g)]).toHaveLength(page.rows);
    const rows = parseRows(page.html);
    expect(rows).toHaveLength(3);
    for (const row of rows) expect(row.idCell).toBe(row.id);
    expect(rows[0].en).toBe(hostile);
    expect(rows[0].th).toBe(hostile);
    expect(rows[1].en).toBe(`${hostile} (${hostile})\n${hostile}\nExample: ${hostile}`);
    expect(rows[1].th).toBe(hostile);
    expect(rows[2].en).toBe(hostile);
    expect(rows[2].th).toBe(hostile);
    const titleMatch = /<title>([\s\S]*?)<\/title>/.exec(page.html);
    expect(titleMatch).not.toBeNull();
    expect(decodeEntities(titleMatch?.[1] ?? '')).toContain(hostile);
    expect(headings(page.html, 'h1')[0]).toContain(hostile);
    expect(headings(page.html, 'h2')[0]).toContain(bookId);
    expect(headings(page.html, 'h3')[0]).toContain(hostile);
  });
});

describe('TR6: self-contained page (falsified by M-D14, M-D15, M-D16, M-D17)', () => {
  it('the page holds no external reference and the fonts of the stack', async () => {
    assertRenderFile();
    const mod = await loadMod();
    const bare = 'link script flex url grid EN-BARE';
    const pkg = makePkg({
      paragraphs: [bare],
      thaiParagraphs: [[{ en: bare, th: `TH-BARE ${bare}` }]],
    });
    const page = mod.renderThaiCheck(makeInput([bk('quest-5', [tp('quest-5/l01', pkg)])]));
    expect(page.rows).toBe(2);
    expect(parseRows(page.html)[0].en).toBe(bare);
    const banned: RegExp[] = [
      /https?:\/\//, /<script/i, /<link/i, /<img/i, /<iframe/i, /<object/i, /<embed/i,
      / src=/i, /href=/i, /url\(/i, /@import/i, /@font-face/i,
    ];
    for (const re of banned) {
      expect(page.html.match(re) ?? [], String(re)).toHaveLength(0);
    }
    const styleMatch = /<style[^>]*>([\s\S]*?)<\/style>/.exec(page.html);
    expect(styleMatch).not.toBeNull();
    const style = (styleMatch?.[1] ?? '').toLowerCase();
    expect(style).toContain('noto sans thai');
    expect(style).toContain('th sarabun new');
    expect(style).toContain('tahoma');
    expect(style).toContain('sans-serif');
    expect(style).not.toContain('flex');
    expect(style).not.toContain('grid');
    expect(countText(page.html.toLowerCase(), '<table')).toBe(page.packages);
  });
});

describe('TR7: same input, same bytes (falsified by M-D9, M-D18, M-D19)', () => {
  it('two calls agree, a frozen input renders, and the source reads no clock', async () => {
    assertRenderFile();
    const mod = await loadMod();
    const build = (): ThaiCheckInput => makeInput([bk('quest-5', [tp('quest-5/l01', makePkg())])]);
    const first = mod.renderThaiCheck(build());
    const second = mod.renderThaiCheck(build());
    expect(second.html).toBe(first.html);
    const frozen = deepFreeze(build());
    let frozenPage: ThaiCheckPage | undefined;
    expect(() => { frozenPage = mod.renderThaiCheck(frozen); }).not.toThrow();
    expect(frozenPage?.html).toBe(first.html);
    expect(first.html.match(/\d{4}-\d{2}-\d{2}/g) ?? []).toHaveLength(2);
    const source = fs.readFileSync(RENDER_FILE, 'utf8');
    for (const needle of ['new Date', 'Date.now', 'Math.random', 'randomUUID', 'performance.now', 'process.env', 'toLocale', 'Intl.']) {
      expect(countText(source, needle), needle).toBe(0);
    }
  });
});

describe('TR8: gaps (falsified by M-D20, M-D21, M-D22, M-D23)', () => {
  it('each gap case keeps the lesson and counts one gap row', async () => {
    assertRenderFile();
    const mod = await loadMod();
    interface GapCase {
      name: string;
      pkg: LessonPackage;
      gaps: ThaiCheckGap[];
      rows: number;
      gapRow: string;
      keepIds: string[];
    }
    const cases: GapCase[] = [
      {
        name: 'empty sentence thai',
        pkg: makePkg({ thaiParagraphs: [[{ en: 'EN-1', th: '' }]] }),
        gaps: [{ row: 'Q5-L01-T1', reason: 'empty-thai' }],
        rows: 2,
        gapRow: 'Q5-L01-T1',
        keepIds: ['Q5-L01-SUM'],
      },
      {
        name: 'blank sentence thai',
        pkg: makePkg({ thaiParagraphs: [[{ en: 'EN-1', th: '   ' }]] }),
        gaps: [{ row: 'Q5-L01-T1', reason: 'empty-thai' }],
        rows: 2,
        gapRow: 'Q5-L01-T1',
        keepIds: ['Q5-L01-SUM'],
      },
      {
        name: 'empty glossary thai',
        pkg: makePkg({ glossary: [{ word: 'GL-1', pos: 'noun', definition: 'EN-D1', thai: '', example: 'EN-E1' }] }),
        gaps: [{ row: 'Q5-L01-G1', reason: 'empty-thai' }],
        rows: 3,
        gapRow: 'Q5-L01-G1',
        keepIds: ['Q5-L01-T1', 'Q5-L01-SUM'],
      },
      {
        name: 'empty thai summary',
        pkg: makePkg({ thSummary: '' }),
        gaps: [{ row: 'Q5-L01-SUM', reason: 'empty-thai' }],
        rows: 2,
        gapRow: 'Q5-L01-SUM',
        keepIds: ['Q5-L01-T1'],
      },
      {
        name: 'fewer thai paragraphs than text paragraphs',
        pkg: makePkg({
          paragraphs: ['EN-PARA-1', 'EN-PARA-2'],
          thaiParagraphs: [[{ en: 'EN-1', th: 'TH-1' }]],
        }),
        gaps: [{ row: 'Q5-L01-T2', reason: 'no-thai-paragraph' }],
        rows: 3,
        gapRow: 'Q5-L01-T2',
        keepIds: ['Q5-L01-T1', 'Q5-L01-SUM'],
      },
      {
        name: 'paragraph with no pairs',
        pkg: makePkg({ paragraphs: ['EN-PARA-1'], thaiParagraphs: [[]] }),
        gaps: [{ row: 'Q5-L01-T1', reason: 'no-thai-paragraph' }],
        rows: 2,
        gapRow: 'Q5-L01-T1',
        keepIds: ['Q5-L01-SUM'],
      },
    ];
    for (const c of cases) {
      let page: ThaiCheckPage | undefined;
      expect(() => { page = mod.renderThaiCheck(makeInput([bk('quest-5', [tp('quest-5/l01', c.pkg)])])); }, c.name).not.toThrow();
      expect(page?.gaps, c.name).toEqual(c.gaps);
      expect(page?.rows, c.name).toBe(c.rows);
      expect(headings(page?.html ?? '', 'h3'), c.name).toEqual(['Q5-L01 \u2014 Title EN-1']);
      const rows = parseRows(page?.html ?? '');
      for (const id of c.keepIds) expect(rows.map((r) => r.id), `${c.name} ${id}`).toContain(id);
      const gapRow = rows.find((r) => r.id === c.gapRow);
      expect(gapRow, c.name).toBeDefined();
      expect(gapRow?.th, c.name).toBe('[MISSING: no Thai text]');
      if (c.name === 'fewer thai paragraphs than text paragraphs' || c.name === 'paragraph with no pairs') {
        expect(gapRow?.en, c.name).toContain('EN-PARA');
      }
    }
  });
});

describe('TR9: approval-blind render (falsified by M-D24)', () => {
  it('draft, approved, mixed, and db ids give byte-equal html', async () => {
    assertRenderFile();
    const mod = await loadMod();
    const variants: LessonPackage[] = [
      makePkg({ approval: 'draft' }),
      makePkg({ approval: 'approved' }),
      makePkg({ approval: 'mixed' }),
      makePkg({ approval: 'draft', withDb: true }),
    ];
    const htmls = variants.map((pkg) => mod.renderThaiCheck(makeInput([bk('quest-5', [tp('quest-5/l01', pkg)])])).html);
    for (const html of htmls) expect(html).toBe(htmls[0]);
    const source = fs.readFileSync(RENDER_FILE, 'utf8');
    const importLines = source.split('\n').filter((line) => /^\s*import\b/.test(line)).join('\n');
    for (const token of ['store', 'fs', 'path', 'child_process', 'net', 'http', 'https', 'pg']) {
      expect(new RegExp(`\\b${token}\\b`).test(importLines), token).toBe(false);
    }
    // The exact intro sentence holds the word once. A read of the value is a property access.
    expect(countText(source, '.approval')).toBe(0);
    expect(countText(source, 'approval')).toBeLessThanOrEqual(1);
  });
});

describe('TR10: repeated text (falsified by M-D25)', () => {
  it('the same pair and the same glossary entry repeat as separate rows', async () => {
    assertRenderFile();
    const mod = await loadMod();
    const entry: GlossarySpec = { word: 'GL-REPEAT', pos: 'noun', definition: 'EN-DEF-R', thai: 'TH-GLOSS-R', example: 'EN-EX-R' };
    const pkg = makePkg({
      paragraphs: ['EN-PARA-1', 'EN-PARA-2'],
      thaiParagraphs: [
        [{ en: 'EN-REPEAT', th: 'TH-REPEAT' }, { en: 'EN-REPEAT', th: 'TH-REPEAT' }],
        [{ en: 'EN-REPEAT', th: 'TH-REPEAT' }],
      ],
      glossary: [entry, { ...entry }],
    });
    const page = mod.renderThaiCheck(makeInput([bk('quest-5', [tp('quest-5/l01', pkg)])]));
    expect(page.rows).toBe(6);
    expect(page.rowIds).toEqual(['Q5-L01-T1', 'Q5-L01-T2', 'Q5-L01-T3', 'Q5-L01-G1', 'Q5-L01-G2', 'Q5-L01-SUM']);
    const rows = parseRows(page.html);
    expect(rows.slice(0, 3).map((r) => [r.en, r.th])).toEqual([
      ['EN-REPEAT', 'TH-REPEAT'],
      ['EN-REPEAT', 'TH-REPEAT'],
      ['EN-REPEAT', 'TH-REPEAT'],
    ]);
    expect(rows[3].th).toBe('TH-GLOSS-R');
    expect(rows[4].th).toBe('TH-GLOSS-R');
    expect(rows[3].en).toBe(rows[4].en);
  });
});

describe('TR11: nothing to show (falsified by M-D26)', () => {
  it('bad books, date, and rev each throw an error that names the cause', async () => {
    assertRenderFile();
    const mod = await loadMod();
    const goodBook = bk('quest-5', [tp('quest-5/l01', makePkg())]);
    expect(() => mod.renderThaiCheck(makeInput([goodBook]))).not.toThrow();
    expect(() => mod.renderThaiCheck(makeInput([]))).toThrow(/no packages/);
    expect(() => mod.renderThaiCheck(makeInput([bk('quest-5', [])]))).toThrow(/no packages/);
    for (const date of ['2026-1-5', '20261205', '2026-13-01', '2026-12-32']) {
      expect(() => mod.renderThaiCheck(makeInput([goodBook], { date })), date).toThrow(/date/);
    }
    for (const rev of [0, -1, 1.5] as number[]) {
      expect(() => mod.renderThaiCheck(makeInput([goodBook], { rev })), String(rev)).toThrow(/rev/);
    }
    const revString = { ...makeInput([goodBook]), rev: '1' } as unknown as ThaiCheckInput;
    expect(() => mod.renderThaiCheck(revString)).toThrow(/rev/);
  });
});

describe('TR12: the text for Daniel (falsified by M-D27, M-D28)', () => {
  it('headings, intro, and table headers hold the exact prompt text', async () => {
    assertRenderFile();
    const mod = await loadMod();
    const page = mod.renderThaiCheck(makeInput([
      bk('quest-5', [
        tp('quest-5/l01', makePkg({ title: 'Title One' })),
        tp('quest-5/l02', makePkg({ lesson: 'l02', number: 2, title: 'Title Two' })),
      ]),
      bk('bank-5', [tp('bank-5/b001', makePkg({ book: 'bank-5', lesson: 'b001', title: 'Title Three' }))]),
    ], { title: 'My Title', rev: 2 }));
    expect(headings(page.html, 'h1')).toEqual(['Thai check \u2014 My Title \u2014 2026-12-08 (rev 2)']);
    const h2 = headings(page.html, 'h2');
    expect(h2).toHaveLength(2);
    expect(h2[0]).toBe('quest-5 \u2014 2 lessons');
    expect(h2[1]).toContain('bank-5');
    expect(h2[1]).toContain('1 lesson');
    expect(headings(page.html, 'h3')).toEqual([
      'Q5-L01 \u2014 Title One',
      'Q5-L02 \u2014 Title Two',
      'B5-B001 \u2014 Title Three',
    ]);
    const introMatch = /<p class="intro">([\s\S]*?)<\/p>/.exec(page.html);
    expect(introMatch).not.toBeNull();
    expect(decodeEntities(introMatch?.[1] ?? '')).toBe(
      'Check the Thai text of each lesson below. Each row has an ID, the English, and the Thai. Reply in the Tasks item. Write All OK, or write the ID and the fix for each row to change. The approval of this level follows your word.',
    );
    expect(countText(page.html, 'Thai \u2014 OK / change?')).toBe(3);
    expect(countText(page.html, 'OK / change?')).toBe(3);
    expect(countText(page.html, '<table')).toBe(3);
    expect(/[\u0E00-\u0E7F]/.test(page.html)).toBe(false);
  });
});

// Contract for TR13: an extra Thai paragraph gives a gap with reason
// 'no-english-paragraph'. The page shows '[MISSING: no English text]'.
// The extra Thai text stays visible in the output.
describe('TR13: extra Thai paragraph (falsified by M-D47)', () => {
  it('a Thai paragraph with no English paragraph gives a gap and a visible marker', async () => {
    assertRenderFile();
    const mod = await loadMod();
    const pkg = makePkg({
      paragraphs: ['EN-PARA-1'],
      thaiParagraphs: [
        [{ en: 'EN-1', th: 'TH-1' }],
        [{ en: 'EN-EXTRA-1', th: 'TH-EXTRA-1' }, { en: 'EN-EXTRA-2', th: 'TH-EXTRA-2' }],
      ],
    });
    const page = mod.renderThaiCheck(makeInput([bk('quest-5', [tp('quest-5/l01', pkg)])]));
    expect(page.gaps.length).toBeGreaterThanOrEqual(1);
    expect(page.gaps.some((g) => g.reason === 'no-english-paragraph')).toBe(true);
    expect(page.html).toContain('[MISSING: no English text]');
    expect(page.html).toContain('TH-EXTRA-1');
    expect(page.html).toContain('TH-EXTRA-2');
    expect(page.rowIds).toContain('Q5-L01-T1');
    expect(page.rowIds).toContain('Q5-L01-SUM');
    const row = parseRows(page.html).find((r) => r.id === 'Q5-L01-T1');
    expect(row?.en).toBe('EN-1');
    expect(row?.th).toBe('TH-1');
  });
});

// Contract for TR7b: the render function never sorts a caller array in place.
// A frozen input with two packages makes a direct sort throw. The output
// keeps the input order.
describe('TR7b: caller arrays stay in place (falsified by M-D50)', () => {
  it('a frozen input with two packages renders in input order and keeps the order', async () => {
    assertRenderFile();
    const mod = await loadMod();
    const build = (): ThaiCheckInput => makeInput([bk('quest-5', [
      tp('quest-5/l10', makePkg({ lesson: 'l10', number: 10, title: 'Ten' })),
      tp('quest-5/l02', makePkg({ lesson: 'l02', number: 2, title: 'Two' })),
    ])]);
    const frozen = deepFreeze(build());
    const beforeIds = frozen.books[0].packages.map((p) => p.id);
    expect(beforeIds).toEqual(['quest-5/l10', 'quest-5/l02']);
    let page: ThaiCheckPage | undefined;
    expect(() => { page = mod.renderThaiCheck(frozen); }).not.toThrow();
    expect(frozen.books[0].packages.map((p) => p.id)).toEqual(beforeIds);
    expect(headings(page?.html ?? '', 'h3')).toEqual(['Q5-L10 \u2014 Ten', 'Q5-L02 \u2014 Two']);
    expect(page?.rowIds.slice(0, 2)).toEqual(['Q5-L10-T1', 'Q5-L10-SUM']);
    const plain = build();
    mod.renderThaiCheck(plain);
    expect(plain.books[0].packages.map((p) => p.id)).toEqual(['quest-5/l10', 'quest-5/l02']);
  });
});
