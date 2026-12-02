import { afterEach, describe, expect, it } from 'vitest';
import { generateCrossword } from '../lib/activities/crossword-generator';
import { clearTemplateCache, clueLineCount, crosswordFit, renderLessonTemplate } from '../lib/template-renderer';
import type { WorkbookLesson } from '../lib/workbook-schema';
import { VARIANTS, withOrder, type Variant } from './fixtures/section-order-render-lessons';

/**
 * Crossword fit regression test (review A F7, R1). A 20-word lesson can produce a tall
 * grid; the computed header, grid, and clue block must still fit one 170 by 245 mm page.
 * All text is English and synthetic.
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

function lesson(title: string, definition: string): WorkbookLesson {
  return {
    lesson_title: title,
    level_name: 'Fit Check',
    cefr_level: 'C1',
    genre: 'Fit Check',
    vocabulary: WORDS.map((word) => ({ word, definition })),
    article_paragraphs: [{ number: 1, text: 'The harbor was quiet in the morning.' }],
    comprehension_questions: [{ number: 1, question: 'Where?', options: ['Here', 'There'] }],
    short_answer_question: 'Why?',
    writing_prompt: 'Write about words.',
  };
}

function fitOf(definition: string): { width: number; height: number; cell: number; clue: number; total: number; gridW: number } {
  const generated = generateCrossword(lesson(TITLE, definition).vocabulary, TITLE);
  const across = clueLineCount(generated.clues_across);
  const down = clueLineCount(generated.clues_down);
  const fit = crosswordFit(generated.width, generated.height, across, down);
  return { width: generated.width, height: generated.height, cell: fit.cell_mm, clue: fit.clue_pt, total: fit.total_mm, gridW: fit.grid_w_mm };
}

afterEach(() => clearTemplateCache());

describe('crossword fit', () => {
  it('fits the review input on one page', () => {
    const { width, height, total, gridW } = fitOf(SHORT_DEF);
    expect(width).toBe(26);
    expect(height).toBe(59);
    expect(gridW).toBeLessThanOrEqual(170);
    expect(total).toBeLessThanOrEqual(245 + 1e-6);
  });

  it('fits the same input with long clues on one page', () => {
    expect(LONG_DEF.length).toBe(60);
    const { total, gridW } = fitOf(LONG_DEF);
    expect(gridW).toBeLessThanOrEqual(170);
    expect(total).toBeLessThanOrEqual(245 + 1e-6);
  });

  it.each(VARIANTS.map((variant) => [variant.name, variant] as const))('passes the computed size to the partial: %s', async (_name, variant: Variant) => {
    for (const definition of [SHORT_DEF, LONG_DEF]) {
      const html = await renderLessonTemplate(withOrder(lesson(TITLE, definition), ['crossword']), variant.options);
      const match = /<table class="crossword-grid" style="--cw-cell: ([0-9.]+)mm;">/.exec(html);
      expect(match, 'the table carries its cell size').not.toBeNull();
      const generated = generateCrossword(lesson(TITLE, definition).vocabulary, TITLE);
      const expected = crosswordFit(
        generated.width,
        generated.height,
        clueLineCount(generated.clues_across),
        clueLineCount(generated.clues_down),
      );
      expect(Number.parseFloat(match![1])).toBeCloseTo(expected.cell_mm, 6);
      expect(html.includes(`font-size: ${expected.clue_pt}pt;`), 'the clue block carries its text size').toBe(true);
    }
  });
});
