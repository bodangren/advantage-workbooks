import { afterEach, describe, expect, it, vi } from 'vitest';
import { generateCrossword } from '../lib/activities/crossword-generator';
import * as generatorModule from '../lib/activities/crossword-generator';
import { clearTemplateCache, clueLineCount, crosswordView, renderLessonTemplate } from '../lib/template-renderer';
import type { WorkbookLesson } from '../lib/workbook-schema';
import { VARIANTS, withOrder, type Variant } from './fixtures/section-order-render-lessons';

/**
 * Crossword fit regression test (review A F7, R1 then R4). A lesson can produce a grid
 * that never fits one page at readable cells, so the renderer drops the last listed
 * eligible word and generates again with the same seed until the block fits. All text
 * is English and synthetic.
 */

const TITLE = 'Synthetic 254';

const WORDS = [
  'internationalization', 'misunderstanding', 'characterization', 'intercommunication',
  'environmentalism', 'responsibility', 'experimentation', 'photosynthesis',
  'transportation', 'disappointment', 'classification', 'multiplication',
  'congratulations', 'pronunciation', 'representation', 'understanding',
  'administration', 'reconstruction', 'investigation', 'interpretation',
];

const SHORT_DEF = 'A word used in an English lesson.';
const LONG_DEF = 'Pupils meet new words in an English lesson each week. Extra.';

const PREFIXES = ['air', 'back', 'book', 'bread', 'break', 'camp', 'car', 'cat', 'cloth', 'day', 'door', 'down', 'earth', 'fire', 'fish', 'forest', 'gold', 'grass', 'green', 'hand', 'head', 'home', 'horse', 'house', 'key', 'light', 'moon', 'night', 'road', 'rain', 'sea', 'snow', 'star', 'sun', 'tooth', 'tree', 'under', 'up', 'water', 'wind', 'wood', 'work', 'world'];
const SUFFIXES = ['ball', 'board', 'box', 'case', 'craft', 'field', 'fish', 'ground', 'house', 'light', 'man', 'mark', 'paper', 'place', 'room', 'ship', 'side', 'stone', 'time', 'town', 'walk', 'way', 'work', 'yard'];

function lessonFor(words: string[], title: string, definition: string): WorkbookLesson {
  return {
    lesson_title: title,
    level_name: 'Fit Check',
    cefr_level: 'C1',
    genre: 'Fit Check',
    vocabulary: words.map((word) => ({ word, definition })),
    article_paragraphs: [{ number: 1, text: 'The harbor was quiet in the morning.' }],
    comprehension_questions: [{ number: 1, question: 'Where?', options: ['Here', 'There'] }],
    short_answer_question: 'Why?',
    writing_prompt: 'Write about words.',
  };
}

function manyWords(): string[] {
  const out: string[] = [];
  for (const pre of PREFIXES) {
    for (const suf of SUFFIXES) {
      out.push(pre + suf);
      if (out.length >= 140) return out;
    }
  }
  return out;
}

afterEach(() => clearTemplateCache());

describe('crossword fit', () => {
  it('places the review input on a 26 by 59 grid', () => {
    const generated = generateCrossword(lessonFor(WORDS, TITLE, SHORT_DEF).vocabulary, TITLE);
    expect(generated.width).toBe(26);
    expect(generated.height).toBe(59);
  });

  it.each(VARIANTS.map((variant) => [variant.name, variant] as const))('fits Synthetic 254 on one page: %s', async (_name, variant: Variant) => {
    for (const definition of [SHORT_DEF, LONG_DEF]) {
      const view = crosswordView(withOrder(lessonFor(WORDS, TITLE, definition), ['crossword']));
      expect(view.cell_mm, 'cells stay readable').toBeGreaterThanOrEqual(4.5);
      expect(view.grid_w_mm, 'grid fits the width').toBeLessThanOrEqual(170);
      expect(view.total_mm, 'header, grid, and clues fit the page').toBeLessThanOrEqual(245 + 1e-6);
      const html = await renderLessonTemplate(withOrder(lessonFor(WORDS, TITLE, definition), ['crossword']), variant.options);
      const match = /<table class="crossword-grid" style="--cw-cell: ([0-9.]+)mm;">/.exec(html);
      expect(match, 'the table carries its cell size').not.toBeNull();
      expect(Number.parseFloat(match![1])).toBeCloseTo(view.cell_mm, 6);
      expect(html.includes(`font-size: ${view.clue_pt}pt;`), 'the clue block carries its text size').toBe(true);
    }
  });

  it('fits the 140-word input on one page', { timeout: 300000 }, () => {
    const words = manyWords();
    expect(words.length).toBe(140);
    const view = crosswordView(lessonFor(words, 'Many English compound words', LONG_DEF));
    expect(view.cell_mm, 'cells stay readable').toBeGreaterThanOrEqual(4.5);
    expect(view.grid_w_mm, 'grid fits the width').toBeLessThanOrEqual(170);
    expect(view.total_mm, 'header, grid, and clues fit the page').toBeLessThanOrEqual(245 + 1e-6);
    expect(view.across.length + view.down.length, 'unplaced words are left out').toBeLessThan(140);
  });

  it('counts a 38-char wide-letter clue as 2 lines', () => {
    expect('WWW '.repeat(9) + 'WW').toHaveLength(38);
    expect(clueLineCount([{ number: 12, clue: 'WWW '.repeat(9) + 'WW' }])).toBe(2);
  });

  it('counts unbroken 60-char clues as at least 3 lines', () => {
    expect('W'.repeat(60)).toHaveLength(60);
    expect(clueLineCount([{ number: 4, clue: 'W'.repeat(60) }])).toBeGreaterThanOrEqual(3);
    expect('M'.repeat(60)).toHaveLength(60);
    expect(clueLineCount([{ number: 4, clue: 'M'.repeat(60) }])).toBeGreaterThanOrEqual(3);
  });

  it('leaves out words longer than the grid admits', () => {
    const longLesson = (word: string): WorkbookLesson =>
      lessonFor([word], 'Long Word Lesson', 'A word used in an English lesson.');
    for (const length of [800, 38, 37, 36]) {
      const view = crosswordView(longLesson('W'.repeat(length)));
      expect(view.width, `${length}-char word gives an empty grid`).toBe(0);
      expect(view.cell_mm, 'never below the minimum').toBeGreaterThanOrEqual(4.5);
    }
    const kept = crosswordView(longLesson('W'.repeat(35)));
    expect(kept.width, 'a 35-char word is kept').toBe(35);
    expect(kept.cell_mm, 'never below the minimum').toBeGreaterThanOrEqual(4.5);
    expect(kept.total_mm, 'a kept single word fits one page').toBeLessThanOrEqual(245 + 1e-6);
  });

  it('bounds the work for adversarial lists', { timeout: 300000 }, () => {
    const alphaWord = (i: number): string => {
      let n = i;
      let s = '';
      do {
        s = String.fromCharCode(97 + (n % 26)) + s;
        n = Math.floor(n / 26);
      } while (n > 0);
      return `w${s}z`;
    };
    const words = Array.from({ length: 10000 }, (_, i) => alphaWord(i));
    expect(new Set(words).size, 'distinct eligible words').toBe(10000);
    const wordsStart = Date.now();
    const capped = crosswordView(lessonFor(words, 'Many Word Lesson', 'A word used in an English lesson.'));
    expect(Date.now() - wordsStart, 'ten thousand words render in under 3 seconds').toBeLessThan(3000);
    expect(capped.across.length + capped.down.length, 'never more than 40 clue entries').toBeLessThanOrEqual(40);
    expect(capped.cell_mm, 'never below the minimum').toBeGreaterThanOrEqual(4.5);
    expect(capped.total_mm, 'a capped list still fits one page').toBeLessThanOrEqual(245 + 1e-6);
    const longDef = lessonFor(['harbor'], 'Long Definition Lesson', 'D'.repeat(100000));
    const defStart = Date.now();
    const longView = crosswordView(longDef);
    expect(Date.now() - defStart, 'a 100,000-char definition renders in under 3 seconds').toBeLessThan(3000);
    expect(longView.cell_mm, 'never below the minimum').toBeGreaterThanOrEqual(4.5);
    expect(longView.total_mm, 'a long definition still fits one page').toBeLessThanOrEqual(245 + 1e-6);
  });

  it('passes only the first 40 candidates to the first generate call', () => {
    const words = PREFIXES.slice(0, 41);
    expect(words.length).toBe(41);
    const spy = vi.spyOn(generatorModule, 'generateCrossword');
    try {
      const view = crosswordView(lessonFor(words, 'Forty One Spy Lesson', SHORT_DEF));
      expect(spy.mock.calls.length, 'the generator runs at least once').toBeGreaterThan(0);
      const firstWords = (spy.mock.calls[0][0] as Array<{ word: string }>).map((item) => item.word);
      expect(firstWords, 'the first call receives the first 40 candidates').toEqual(words.slice(0, 40));
      expect(view.across.length + view.down.length, 'at most 40 clue entries').toBeLessThanOrEqual(40);
    } finally {
      spy.mockRestore();
    }
  });

  it('keeps the meaningful text after a long masked token', () => {
    const definition = 'ha'.repeat(260) + ' is the sound of laughter.';
    expect(definition).toHaveLength(546);
    const view = crosswordView(lessonFor(['ha'], 'Ha Lesson', definition));
    const clues = [...view.across, ...view.down].map((entry) => entry.clue);
    expect(clues, 'the masked clue keeps the text after the blank').toContain('____ is the sound of laughter.');
    expect(view.cell_mm, 'never below the minimum').toBeGreaterThanOrEqual(4.5);
    expect(view.total_mm, 'a one-word lesson still fits one page').toBeLessThanOrEqual(245 + 1e-6);
  });

  it('keeps the tail text in the first 60 characters for a very long token', () => {
    const tail = ' sailors tell this tale at sea.';
    const definition = 'ha'.repeat(49980) + tail;
    const view = crosswordView(lessonFor(['ha'], 'Long Token Lesson', definition));
    const clues = [...view.across, ...view.down].map((entry) => entry.clue);
    expect(clues.length, 'the word is placed').toBeGreaterThan(0);
    expect(clues[0].slice(0, 60), 'the first 60 chars keep the text after the blank').toContain('sailors tell this tale at sea.');
    expect(clues[0].startsWith('____'), 'the token collapses to the blank').toBe(true);
    expect(view.cell_mm, 'never below the minimum').toBeGreaterThanOrEqual(4.5);
  });

  it('keeps at most the first 40 candidates', () => {
    const words = PREFIXES.slice(0, 41);
    expect(words.length).toBe(41);
    const view = crosswordView(lessonFor(words, 'Forty One Lesson', 'A word used in an English lesson.'));
    expect(view.across.length + view.down.length, 'at most 40 clue entries').toBeLessThanOrEqual(40);
    expect(view.cell_mm, 'never below the minimum').toBeGreaterThanOrEqual(4.5);
  });

  it('masks the same first 60 characters at 500 and 501 definition characters', () => {
    const base = 'A harbor word used in an English lesson. ';
    const def500 = base.repeat(20).slice(0, 500);
    const def501 = base.repeat(20).slice(0, 501);
    expect(def500).toHaveLength(500);
    expect(def501).toHaveLength(501);
    const view500 = crosswordView(lessonFor(['harbor'], 'Harbor Lesson', def500));
    const view501 = crosswordView(lessonFor(['harbor'], 'Harbor Lesson', def501));
    expect(view500.across.length).toBeGreaterThan(0);
    expect(view501.across.map((entry) => entry.clue)).toEqual(view500.across.map((entry) => entry.clue));
    expect(view500.cell_mm, 'never below the minimum').toBeGreaterThanOrEqual(4.5);
  });
});
