import { afterEach, describe, expect, it } from 'vitest';
import { answerKeyEntry, generateAnswerKeySection } from '../lib/document-wrapper/sections/answer-key';
import { clearTemplateCache, renderLessonTemplate } from '../lib/template-renderer';
import { lessonDocument } from '../lib/print/print-export';
import type { WorkbookLesson } from '../lib/workbook-schema';
import { parseDoc, clean } from './fixtures/section-order-html';
import {
  KEY_MARKERS,
  NO_QUESTIONS,
  REORDER,
  SECTION_IDS,
  VARIANTS,
  withOrder,
} from './fixtures/section-order-render-lessons';

/**
 * The answer key follows the printed sections (test-strategy 6.8a; P3-D17 and P3-D18).
 * R13: the secondary key page. AK1 to AK6: `answerKeyEntry`, the book key, and the print path.
 * Markers come from a search of the whole output, so a block that CSS hides still fails.
 */

const SECONDARY = VARIANTS.filter((variant) => variant.name === 'secondary')[0];
const PRIMARY_VARIANTS = VARIANTS.filter((variant) => variant.options.type === 'primary');
const MC = 'Multiple Choice Questions';
const VOCAB = 'Vocabulary Practice';
const SENTENCE = 'Sentence Practice';
const FOUR = [KEY_MARKERS.mc, KEY_MARKERS.vocabMatch, KEY_MARKERS.vocabFill, KEY_MARKERS.sentenceOrder];

const renderSecondary = (lesson: WorkbookLesson): Promise<string> => renderLessonTemplate(lesson, SECONDARY.options);

/** The headings of the key blocks, in document order. */
function blocks(html: string): string[] {
  return Array.from(parseDoc(html).querySelectorAll('.answer-section h4')).map((h4) => clean(h4.textContent));
}

const has = (html: string, marker: string): boolean => html.includes(marker);
const keyEntries = (html: string): number => parseDoc(html).querySelectorAll('.section-answer-key').length;
const keyPage = (html: string): number => parseDoc(html).querySelectorAll('.answer-key').length;

afterEach(() => clearTemplateCache());

describe('R13 secondary answer key page', () => {
  it('(a) shows the three blocks and their markers without section_order, and for the default list', async () => {
    for (const lesson of [REORDER, withOrder(REORDER, undefined), withOrder(REORDER, SECTION_IDS)]) {
      const html = await renderSecondary(lesson);
      expect(blocks(html)).toEqual([MC, VOCAB, SENTENCE]);
      for (const marker of FOUR) expect(has(html, marker), marker).toBe(true);
    }
  });

  it('(b) shows only Multiple Choice for the article and the comprehension check', async () => {
    const html = await renderSecondary(withOrder(REORDER, ['read-the-article', 'comprehension-check']));
    expect(blocks(html)).toEqual([MC]);
    expect(has(html, KEY_MARKERS.mc)).toBe(true);
    for (const marker of [KEY_MARKERS.vocabMatch, KEY_MARKERS.vocabFill, KEY_MARKERS.sentenceOrder]) {
      expect(has(html, marker), `${marker} is absent`).toBe(false);
    }
  });

  it('(c) shows Vocabulary and Sentence for the two practice sections, and no MC marker', async () => {
    const html = await renderSecondary(withOrder(REORDER, ['vocabulary-practice', 'sentence-practice']));
    expect(blocks(html)).toEqual([VOCAB, SENTENCE]);
    expect(has(html, KEY_MARKERS.mc), 'the MC marker is absent').toBe(false);
    for (const marker of [KEY_MARKERS.vocabMatch, KEY_MARKERS.vocabFill, KEY_MARKERS.sentenceOrder]) {
      expect(has(html, marker), marker).toBe(true);
    }
  });

  it('(d) shows only Sentence Practice for the sentence practice section', async () => {
    const html = await renderSecondary(withOrder(REORDER, ['sentence-practice']));
    expect(blocks(html)).toEqual([SENTENCE]);
    expect(has(html, KEY_MARKERS.sentenceOrder)).toBe(true);
    for (const marker of [KEY_MARKERS.mc, KEY_MARKERS.vocabMatch, KEY_MARKERS.vocabFill]) {
      expect(has(html, marker), `${marker} is absent`).toBe(false);
    }
  });

  it('(e) omits the key page when no block remains, and keeps the translation page last', async () => {
    const html = await renderSecondary(withOrder(REORDER, ['read-the-article', 'key-vocabulary', 'crossword']));
    expect(keyPage(html), 'answer-key elements').toBe(0);
    expect(has(html, '<!-- Answer Key -->'), 'answer key comment').toBe(false);
    for (const marker of FOUR) expect(has(html, marker), `${marker} is absent`).toBe(false);
    const translation = html.indexOf('<!-- Translation');
    expect(translation > html.lastIndexOf('section-icon'), 'translation follows the last section').toBe(true);
    expect(parseDoc(html).querySelectorAll('.translation-section').length, 'translation page').toBe(1);
    expect(html.lastIndexOf('translation-section') > translation, 'translation page is the last page').toBe(true);
  });

  it('(f) keeps the fixed block order for the reversed full list', async () => {
    const html = await renderSecondary(withOrder(REORDER, [...SECTION_IDS].reverse()));
    expect(blocks(html)).toEqual([MC, VOCAB, SENTENCE]);
  });

  it('(g) keeps the Multiple Choice block for a listed section with empty answer data', async () => {
    const html = await renderSecondary(withOrder({ ...NO_QUESTIONS, mc_answers: [] }, ['comprehension-check']));
    expect(blocks(html)).toEqual([MC]);
  });

  it.each(PRIMARY_VARIANTS.map((variant) => [variant.name, variant] as const))('(h) leaves the primary template without a per-lesson key: %s', async (_name, variant) => {
    const lists: unknown[] = [undefined, ['comprehension-check'], ['vocabulary-practice', 'sentence-practice'], ['read-the-article']];
    for (const list of lists) {
      const html = await renderLessonTemplate(withOrder(REORDER, list), variant.options);
      expect(keyPage(html), 'answer-key elements').toBe(0);
      for (const marker of FOUR) expect(has(html, marker), `${marker} is absent`).toBe(false);
    }
  });
});

/** A lesson with no answer field. */
const BARE: WorkbookLesson = {
  ...REORDER,
  mc_answers: undefined,
  vocab_match_answer_string: undefined,
  vocab_fill_answer_string: undefined,
  sentence_order_answers: undefined,
  short_answer_hint: undefined,
};

describe('AK answerKeyEntry', () => {
  const todaysEntry = {
    lessonTitle: 'Lesson 3: Seed Title One',
    mcAnswers: REORDER.mc_answers,
    vocabMatchAnswerString: 'VMKEY 1-B',
    vocabFillAnswerString: 'VFKEY a-c',
    sentenceOrderAnswers: REORDER.sentence_order_answers,
    shortAnswerHint: 'SAKEY hint',
  };

  it('AK1 gives today\'s entry without a list, and for undefined and null', () => {
    expect(answerKeyEntry(REORDER, 3)).toStrictEqual(todaysEntry);
    expect(answerKeyEntry(withOrder(REORDER, undefined), 3)).toStrictEqual(todaysEntry);
    expect(answerKeyEntry(withOrder(REORDER, null), 3)).toStrictEqual(todaysEntry);
    expect(answerKeyEntry(withOrder(REORDER, SECTION_IDS), 3)).toStrictEqual(todaysEntry);
  });

  it('AK2 gives null when no answer of a printed section remains', () => {
    expect(answerKeyEntry(withOrder(REORDER, ['read-the-article']), 3)).toBeNull();
    expect(answerKeyEntry(withOrder(REORDER, ['key-vocabulary', 'crossword', 'word-search']), 3)).toBeNull();
    expect(answerKeyEntry(BARE, 3)).toBeNull();
  });

  it('AK3 keeps one answer group for each section', () => {
    const fields = ['mcAnswers', 'vocabMatchAnswerString', 'vocabFillAnswerString', 'sentenceOrderAnswers', 'shortAnswerHint'] as const;
    const cases: Array<[string, Array<(typeof fields)[number]>]> = [
      ['comprehension-check', ['mcAnswers']],
      ['vocabulary-practice', ['vocabMatchAnswerString', 'vocabFillAnswerString']],
      ['sentence-practice', ['sentenceOrderAnswers']],
      ['short-answer', ['shortAnswerHint']],
    ];
    for (const [id, kept] of cases) {
      const entry = answerKeyEntry(withOrder(REORDER, [id]), 3);
      expect(entry, `entry for ${id}`).not.toBeNull();
      for (const field of fields) {
        expect(entry?.[field] !== undefined, `${id} keeps ${field}`).toBe(kept.includes(field));
      }
      expect(entry?.lessonTitle).toBe('Lesson 3: Seed Title One');
    }
    expect(answerKeyEntry(withOrder(REORDER, [...SECTION_IDS].reverse()), 3)).toStrictEqual(todaysEntry);
  });

  it('AK4 leaves unprinted answers out of the book key', () => {
    const other: WorkbookLesson = {
      ...REORDER,
      lesson_title: 'Other Lesson',
      mc_answers: [{ number: 58, letter: 'Y', text: 'MCKEY-TWO' }],
      vocab_match_answer_string: 'VMKEY 2-C',
      vocab_fill_answer_string: 'VFKEY b-d',
      sentence_order_answers: [{ number: 1, sentence: 'SOKEY other' }],
      short_answer_hint: 'SAKEY other hint',
    };
    const lessons = [withOrder(REORDER, ['comprehension-check']), other, withOrder(REORDER, ['read-the-article'])];
    const entries = lessons
      .map((lesson, index) => answerKeyEntry(lesson, index + 1))
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
    const html = generateAnswerKeySection(entries);
    expect(entries.length, 'a lesson with no answer left has no entry').toBe(2);
    expect((html.match(/class="ak-lesson-entry"/g) ?? []).length, 'lesson entries').toBe(2);
    expect(has(html, KEY_MARKERS.mcBook), 'MC answer of the first lesson').toBe(true);
    for (const marker of [KEY_MARKERS.vocabMatch, KEY_MARKERS.vocabFill, KEY_MARKERS.sentenceOrder, KEY_MARKERS.shortAnswer]) {
      expect(has(html, marker), `${marker} of the first lesson is absent`).toBe(false);
    }
    for (const marker of ['58. Y', 'VMKEY 2-C', 'VFKEY b-d', 'SOKEY other', 'SAKEY other hint']) {
      expect(has(html, marker), `${marker} of the lesson without a list`).toBe(true);
    }
  });

  it('AK5 leaves unprinted answers out of the print path', async () => {
    const none = await lessonDocument(withOrder(REORDER, ['read-the-article']), 1, 'Test Book', 'A1');
    expect(keyEntries(none), 'no key page').toBe(0);
    for (const marker of [...FOUR, KEY_MARKERS.mcBook, KEY_MARKERS.shortAnswer]) expect(has(none, marker), `${marker} is absent`).toBe(false);
    const mc = await lessonDocument(withOrder(REORDER, ['comprehension-check']), 1, 'Test Book', 'A1');
    expect(keyEntries(mc), 'key page').toBe(1);
    expect(has(mc, KEY_MARKERS.mcBook)).toBe(true);
    for (const marker of [KEY_MARKERS.vocabMatch, KEY_MARKERS.vocabFill, KEY_MARKERS.sentenceOrder, KEY_MARKERS.shortAnswer]) {
      expect(has(mc, marker), `${marker} is absent`).toBe(false);
    }
  });

  it('AK6 does not throw on a bad list', () => {
    expect(() => answerKeyEntry(withOrder(REORDER, []), 3)).not.toThrow();
    expect(answerKeyEntry(withOrder(REORDER, []), 3)).toStrictEqual(todaysEntry);
    expect(answerKeyEntry(withOrder(REORDER, 'comprehension-check'), 3)).toStrictEqual(todaysEntry);
    expect(answerKeyEntry(withOrder(REORDER, { 0: 'comprehension-check' }), 3)).toStrictEqual(todaysEntry);
    for (const list of [['intro'], ['constructor'], ['__proto__', 'toString']]) {
      expect(() => answerKeyEntry(withOrder(REORDER, list), 3)).not.toThrow();
      expect(answerKeyEntry(withOrder(REORDER, list), 3), `unknown ids ${list.join(',')}`).toBeNull();
    }
  });
});
