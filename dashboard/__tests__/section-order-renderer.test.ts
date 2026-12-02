import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { clearTemplateCache, renderLessonTemplate, renderMultipleLessons } from '../lib/template-renderer';
import { wrapWorkbookDocument } from '../lib/workbook-document-wrapper';
import type { WorkbookLesson } from '../lib/workbook-schema';
import hashes from './fixtures/section-order-hashes.json';
import { GUARD_CASES } from './fixtures/section-order-lessons';
import {
  leadingSpace,
  parseDoc,
  renumber,
  sectionHeaders,
  sectionNumbers,
  sectionTitles,
  splitAnchors,
} from './fixtures/section-order-html';
import {
  ALL_IDS,
  NO_QUESTIONS,
  REORDER,
  SECTION_IDS,
  TITLES,
  VARIANTS,
  titleOf,
  withOrder,
  type Variant,
} from './fixtures/section-order-render-lessons';

/**
 * Renderer contract of `section_order` (test-strategy 6.8, groups R1 to R12). Tests read headings
 * and icons through the DOM. No assertion compares or prints a template-sized string, because the
 * templates hold Thai text. Titles are literals read once from the unsplit templates.
 */

const SUBSET = ['read-the-article', 'comprehension-check'];
const REVERSED = [...SECTION_IDS].reverse();
const FIVE = ['key-vocabulary', 'crossword', 'comprehension-check', 'word-search', 'short-answer'];
const PRIMARY_VARIANTS = VARIANTS.filter((variant) => variant.options.type === 'primary');
/** The text between two blocks in the default render: one blank line. The guard hashes fix it. */
const BLOCK_GAP = '\n\n';
const range = (count: number): number[] => Array.from({ length: count }, (_, index) => index + 1);

function render(lesson: WorkbookLesson, variant: Variant): Promise<string> {
  return renderLessonTemplate(lesson, variant.options);
}

/** The error that a promise rejects with, or null when it resolves. */
async function thrown(promise: Promise<unknown>): Promise<Error | null> {
  try {
    await promise;
    return null;
  } catch (error) {
    return error instanceof Error ? error : new Error(String(error));
  }
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  clearTemplateCache();
});

describe.each(VARIANTS.map((variant) => [variant.name, variant] as const))('section order renderer: %s', (_name, variant) => {
  it('R1 renders only the listed sections, in the listed order', async () => {
    const html = await render(withOrder(REORDER, SUBSET), variant);
    expect(sectionTitles(html)).toEqual(SUBSET.map((id) => titleOf(variant.name, id)));
    const one = await render(withOrder(REORDER, ['key-vocabulary']), variant);
    expect(sectionTitles(one)).toEqual([titleOf(variant.name, 'key-vocabulary')]);
  });

  it('R2 numbers the sections from 1 in the rendered order', async () => {
    const subset = sectionHeaders(await render(withOrder(REORDER, SUBSET), variant));
    expect(subset.map((header) => header.number)).toEqual([1, 2]);
    const reversed = sectionHeaders(await render(withOrder(REORDER, REVERSED), variant));
    expect(reversed.map((header) => header.title)).toEqual([...TITLES[variant.name]].reverse());
    expect(reversed.map((header) => header.number)).toEqual(range(13));
    const five = sectionHeaders(await render(withOrder(REORDER, FIVE), variant));
    expect(five.map((header) => header.title)).toEqual(FIVE.map((id) => titleOf(variant.name, id)));
    expect(five.map((header) => header.number)).toEqual(range(5));
  });

  it('R2 keeps the slot of a section with empty content', async () => {
    const list = ['key-vocabulary', 'comprehension-check', 'short-answer'];
    const numbers = sectionNumbers(await render(withOrder(NO_QUESTIONS, list), variant));
    // The primary header sits inside the question loop, so no question means no header.
    expect(numbers).toEqual(variant.options.type === 'primary' ? [1, 3] : [1, 2, 3]);
  });

  it('R5 renders the 13 titles in order without a list', async () => {
    const titles = sectionTitles(await render(REORDER, variant));
    expect(titles.length).toBe(13);
    expect(titles).toEqual(TITLES[variant.name]);
    expect(sectionNumbers(await render(REORDER, variant))).toEqual(range(13));
  });

  it('R4 keeps the lesson header and the end pages in place', async () => {
    const results = {
      default: splitAnchors(await render(REORDER, variant)),
      subset: splitAnchors(await render(withOrder(REORDER, SUBSET), variant)),
      reversed: splitAnchors(await render(withOrder(REORDER, REVERSED), variant)),
    };
    for (const [name, anchors] of Object.entries(results)) {
      expect(anchors.headerEnds, `${name} header ends`).toBe(1);
      expect(anchors.translations, `${name} translation starts`).toBe(1);
      expect(anchors.endStarts, `${name} end-page starts`).toBe(1);
    }
    expect(results.subset.head === results.default.head, 'head equal, subset').toBe(true);
    expect(results.reversed.head === results.default.head, 'head equal, reversed').toBe(true);
    expect(results.subset.translation === results.default.translation, 'translation equal, subset').toBe(true);
    expect(results.reversed.translation === results.default.translation, 'translation equal, reversed').toBe(true);
    // Control: the middle really changes with the order.
    expect(results.reversed.middle === results.default.middle, 'middle differs').toBe(false);
    expect(results.subset.middle.length < results.default.middle.length, 'subset middle is shorter').toBe(true);
  });

  it('R6 renders the two new pages only when they are listed', async () => {
    const count = (html: string, selector: string): number => parseDoc(html).querySelectorAll(selector).length;
    const plain = await render(REORDER, variant);
    expect(count(plain, 'table.crossword-grid')).toBe(0);
    expect(count(plain, 'table.word-search-grid')).toBe(0);
    expect(sectionTitles(plain)).not.toContain('Crossword Puzzle');
    expect(sectionTitles(plain)).not.toContain('Word Search');
    const crossword = await render(withOrder(REORDER, ['crossword']), variant);
    expect(count(crossword, 'table.crossword-grid')).toBe(1);
    expect(count(crossword, 'table.word-search-grid')).toBe(0);
    const wordSearch = await render(withOrder(REORDER, ['word-search']), variant);
    expect(count(wordSearch, 'table.word-search-grid')).toBe(1);
    expect(count(wordSearch, 'table.crossword-grid')).toBe(0);
    const both = await render(withOrder(REORDER, ['crossword', 'word-search']), variant);
    expect(count(both, 'table.crossword-grid')).toBe(1);
    expect(count(both, 'table.word-search-grid')).toBe(1);
  });

  it('R8 throws an Error that names an unknown id, before any HTML returns', async () => {
    const hostile = ['intro', '', 'Before-You-Read', 'before_you_read', 'primary/before-you-read', 'shared/crossword', '../shared/crossword', 'constructor', '__proto__', 'toString', 'hasOwnProperty', '1'];
    for (const id of hostile) {
      const error = await thrown(render(withOrder(REORDER, [id]), variant));
      expect(error instanceof Error, `error for id "${id}"`).toBe(true);
      expect(error?.message.includes(id), `message names id "${id}"`).toBe(true);
      // The check runs before any partial lookup, so the error is not the Handlebars missing-partial error.
      expect(/could not be found/i.test(error?.message ?? ''), `id "${id}" fails before the partial lookup`).toBe(false);
    }
    for (const member of [null, {}, 7]) {
      const error = await thrown(render(withOrder(REORDER, [member]), variant));
      expect(error instanceof Error, `error for member ${JSON.stringify(member)}`).toBe(true);
      expect(error?.message.includes('section_order'), 'message names section_order').toBe(true);
    }
    const late = await thrown(render(withOrder(REORDER, [...SUBSET, 'intro']), variant));
    expect(late instanceof Error, 'a bad id last still throws').toBe(true);
    expect(late?.message.includes('intro')).toBe(true);
  });

  it('R8b gives the default order for undefined and null, and throws for an empty list', async () => {
    const plain = await render(REORDER, variant);
    expect((await render(withOrder(REORDER, undefined), variant)) === plain, 'undefined equals default').toBe(true);
    expect((await render(withOrder(REORDER, null), variant)) === plain, 'null equals default').toBe(true);
    const error = await thrown(render(withOrder(REORDER, []), variant));
    expect(error instanceof Error, 'an empty list throws an Error').toBe(true);
    expect(error?.message.includes('section_order'), 'message names section_order').toBe(true);
  });

  it('R12 builds a block of one section for each id, with number 1', async () => {
    for (const id of ALL_IDS) {
      const html = await render(withOrder(REORDER, [id]), variant);
      const { middle } = splitAnchors(html);
      expect(sectionNumbers(html), `numbers of ${id}`).toEqual([1]);
      expect(middle.includes('<section'), `block of ${id} holds a section`).toBe(true);
    }
  });

  it('R12 builds a list from its blocks, joined in order, with the slot number', async () => {
    const blocks = new Map<string, string>();
    const leads = new Set<string>();
    for (const id of ALL_IDS) {
      const { middle } = splitAnchors(await render(withOrder(REORDER, [id]), variant));
      const lead = leadingSpace(middle);
      leads.add(lead);
      blocks.set(id, middle.slice(lead.length).trimEnd());
    }
    expect(leads.size, 'one lead before the first block').toBe(1);
    const lead = [...leads][0];
    const lists = [
      SECTION_IDS,
      REVERSED,
      ['lesson-reflection', 'key-vocabulary', 'crossword', 'before-you-read'],
      ['word-search', 'comprehension-check', 'read-the-article', 'crossword'],
      ['short-answer', 'crossword', 'word-search', 'vocabulary-practice', 'sentence-practice'],
    ];
    for (const list of lists) {
      const { middle } = splitAnchors(await render(withOrder(REORDER, list), variant));
      const expected = lead + list.map((id, index) => renumber(blocks.get(id) as string, index + 1)).join(BLOCK_GAP);
      expect(middle.trimEnd() === expected, `list ${list.join(',')}`).toBe(true);
    }
    const plain = splitAnchors(await render(REORDER, variant)).middle;
    expect(plain.trimEnd() === lead + SECTION_IDS.map((id, index) => renumber(blocks.get(id) as string, index + 1)).join(BLOCK_GAP)).toBe(true);
  });

  it('R11 gives each lesson of one renderMultipleLessons call its own list', async () => {
    const subsetTitles = SUBSET.map((id) => titleOf(variant.name, id));
    const first = await renderMultipleLessons([withOrder(REORDER, SUBSET), REORDER], variant.options);
    expect(sectionTitles(first)).toEqual([...subsetTitles, ...TITLES[variant.name]]);
    const swapped = await renderMultipleLessons([REORDER, withOrder(REORDER, SUBSET)], variant.options);
    expect(sectionTitles(swapped)).toEqual([...TITLES[variant.name], ...subsetTitles]);
  });
});

describe('section order renderer: primary comprehension header', () => {
  it.each(PRIMARY_VARIANTS.map((variant) => [variant.name, variant] as const))('R3 prints the section number, not the question number: %s', async (_name, variant) => {
    const title = titleOf(variant.name, 'comprehension-check');
    const cases: Array<[string, unknown, number]> = [
      ['default order', undefined, 7],
      ['two sections', ['key-vocabulary', 'comprehension-check'], 2],
      ['one section', ['comprehension-check'], 1],
    ];
    for (const [label, order, expected] of cases) {
      const headers = sectionHeaders(await render(withOrder(REORDER, order), variant)).filter((header) => header.title === title);
      expect(headers.length, `${label}: one comprehension header`).toBe(1);
      expect(headers[0].number, label).toBe(expected);
      expect([9, 4].includes(headers[0].number), `${label}: not a question number`).toBe(false);
    }
  });
});

describe('section order renderer: determinism and cache', () => {
  it('R7 renders the same output twice, and again after a cache clear', async () => {
    const variant = VARIANTS[0];
    const lesson = withOrder(REORDER, ['crossword', 'read-the-article', 'word-search']);
    const first = await render(lesson, variant);
    const second = await render(lesson, variant);
    clearTemplateCache();
    const third = await render(lesson, variant);
    expect(first === second, 'two renders equal').toBe(true);
    expect(third === first, 'render after clearTemplateCache equal').toBe(true);
  });

  it('R7 reloads partials in development, keeps them in production, and clears them', async () => {
    const marker = '<!--R7-MARK-->';
    const variant = VARIANTS[0];
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'section-order-r7-'));
    try {
      fs.cpSync(path.join(process.cwd(), 'templates'), path.join(tmp, 'templates'), { recursive: true });
      const partial = path.join(tmp, 'templates', 'partials', 'primary', 'before-you-read.html');
      expect(fs.existsSync(partial), 'the temp copy holds the before-you-read partial').toBe(true);
      const original = fs.readFileSync(partial, 'utf8');
      const cwd = vi.spyOn(process, 'cwd').mockReturnValue(tmp);

      clearTemplateCache();
      vi.stubEnv('NODE_ENV', 'development');
      expect((await render(REORDER, variant)).includes(marker), 'no marker yet').toBe(false);
      fs.appendFileSync(partial, marker);
      expect((await render(REORDER, variant)).includes(marker), 'development reload shows the marker').toBe(true);

      fs.writeFileSync(partial, original);
      vi.stubEnv('NODE_ENV', 'production');
      clearTemplateCache();
      expect((await render(REORDER, variant)).includes(marker), 'first production render').toBe(false);
      fs.appendFileSync(partial, marker);
      expect((await render(REORDER, variant)).includes(marker), 'production keeps the cached partial').toBe(false);

      cwd.mockRestore();
      vi.unstubAllEnvs();
      clearTemplateCache();
      const guard = GUARD_CASES.find((candidate) => candidate.key === 'FULL/primary');
      expect(guard, 'guard case FULL/primary').toBeDefined();
      const html = await renderLessonTemplate(guard!.lessons[0], guard!.options);
      const digest = createHash('sha256').update(html, 'utf8').digest('hex');
      expect(digest, 'render after the clear equals the guard hash').toBe((hashes as Record<string, string>)['FULL/primary']);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});

describe('section order renderer: partial files', () => {
  const templates = path.join(process.cwd(), 'templates');
  const names = (group: string): string[] => fs.readdirSync(path.join(templates, 'partials', group)).sort();

  it('R9 holds the expected partial files', () => {
    expect(fs.existsSync(path.join(templates, 'partials')), 'partials folder exists').toBe(true);
    const expectedLesson = SECTION_IDS.map((id) => `${id}.html`).sort();
    expect(names('primary')).toEqual(expectedLesson);
    expect(names('secondary')).toEqual(expectedLesson);
    expect(names('shared')).toEqual(['crossword.html', 'word-search.html']);
    const files: string[] = [];
    for (const group of ['primary', 'secondary', 'shared']) {
      for (const name of names(group)) files.push(path.join(templates, 'partials', group, name));
    }
    expect(files.length > 0, 'files found').toBe(true);
    for (const file of files) {
      const text = fs.readFileSync(file, 'utf8');
      expect(text.length > 0, `${path.basename(file)} is not empty`).toBe(true);
      expect(text.includes('<section'), `${path.basename(file)} holds a section`).toBe(true);
      expect(/<html|<body/i.test(text), `${path.basename(file)} holds no html or body tag`).toBe(false);
      const styles = (text.match(/<style/gi) ?? []).length;
      expect(styles <= (file.includes(`${path.sep}shared${path.sep}`) ? 1 : 0), `${path.basename(file)} style tags`).toBe(true);
    }
    const walk = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? walk(path.join(dir, entry.name)) : [entry.name]));
    expect(walk(templates).filter((name) => name.endsWith('.hbs'))).toEqual([]);
  });
});

describe('section order renderer: book-level pages', () => {
  it('R10 leaves the book pages unchanged by section_order', async () => {
    const options = {
      seriesName: 'Test Series',
      seriesLevel: 'A1',
      seriesTagline: 'Test tagline',
      type: 'primary' as const,
      includeFlashcards: true,
      includeProgressTracker: true,
      includeCertificate: true,
      includeTeacherGuide: true,
      includeSelfAssessment: true,
      includeSpellingPractice: true,
      includeGoalSetting: true,
      glossary: [{ word: 'harbor', phonetic: '', definition: 'a place where ships stay safe' }],
      answerKey: [{ lessonTitle: 'Lesson 1: Seed Title One', mcAnswers: [{ number: 1, letter: 'A', text: 'one' }] }],
      teacherGuide: [{ lessonTitle: 'Lesson 1: Seed Title One', vocabulary: [{ word: 'harbor', phonetic: '', definition: 'a place where ships stay safe' }] }],
      spellingPractice: [{ lessonTitle: 'Lesson 1: Seed Title One', vocabulary: [{ word: 'harbor', phonetic: '', definition: 'a place where ships stay safe' }] }],
    };
    const toc = [{ id: 'lesson-0', title: 'Lesson 1: Seed Title One' }];
    const wrapAndCut = async (lesson: WorkbookLesson): Promise<string> => {
      const lessonHtml = await renderMultipleLessons([lesson], { type: 'primary' });
      const wrapped = wrapWorkbookDocument(lessonHtml, toc, options);
      expect(wrapped.includes(lessonHtml), 'the wrapper holds the lesson html').toBe(true);
      for (const marker of ['cover-page', 'section-glossary', 'section-answer-key', 'section-progress-tracker', 'section-spelling-practice', 'section-certificate']) {
        expect(wrapped.includes(marker), `book page ${marker}`).toBe(true);
      }
      return wrapped.replace(lessonHtml, '');
    };
    const withList = await wrapAndCut(withOrder(REORDER, ['crossword', 'read-the-article']));
    const without = await wrapAndCut(REORDER);
    expect(without.length > 1000, 'the book pages are not empty').toBe(true);
    expect(withList === without, 'book pages equal with and without section_order').toBe(true);
  });
});
