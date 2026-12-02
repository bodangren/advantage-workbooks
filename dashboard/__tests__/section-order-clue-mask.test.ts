import { afterEach, describe, expect, it } from 'vitest';
import { clearTemplateCache, renderLessonTemplate } from '../lib/template-renderer';
import type { WorkbookLesson } from '../lib/workbook-schema';
import { parseDoc, readCells, readClues } from './fixtures/section-order-html';
import { VARIANTS, withOrder, type Variant } from './fixtures/section-order-render-lessons';

/**
 * Clue masking regression test (review A F1, W1). A definition that contains its own
 * answer word must print blanks instead of the word. The grid depends only on the words,
 * so the masked grid equals the unmasked grid. All text is English and synthetic.
 */

const TITLE = 'Mask Title One';

function baseLesson(title: string, vocabulary: WorkbookLesson['vocabulary']): WorkbookLesson {
  return {
    lesson_title: title,
    level_name: 'Mask Check',
    cefr_level: 'A1',
    genre: 'Mask Check',
    vocabulary,
    article_paragraphs: [{ number: 1, text: 'The harbor was quiet in the morning.' }],
    comprehension_questions: [{ number: 1, question: 'Where?', options: ['Here', 'There'] }],
    short_answer_question: 'Why?',
    writing_prompt: 'Write about an animal.',
  };
}

const WORDS = ['dog', 'cat', 'harbor', 'lantern', 'voyage', 'anchor'];
const CLEAN: Record<string, string> = {
  dog: 'a loyal animal that barks',
  cat: 'a small animal that naps',
  harbor: 'a place where ships stay safe',
  lantern: 'a light that you can carry',
  voyage: 'a long trip by sea',
  anchor: 'a heavy tool that holds a ship',
};
/** Every definition names its own word: plain, capitalised, upper case, and inflected. */
const DIRTY: Record<string, string> = {
  dog: 'A dog is a domesticated animal. Dogs bark.',
  cat: 'A Cat naps all day. Many cats play.',
  harbor: 'The HARBOR was quiet in the morning.',
  lantern: 'She lit the lantern; the Lanterns glowed.',
  voyage: 'Their voyage took weeks. Voyages are long.',
  anchor: 'He dropped the anchor. Anchors hold ships.',
};

const maskedLesson = (): WorkbookLesson =>
  baseLesson(TITLE, WORDS.map((word) => ({ word, definition: DIRTY[word] })));
const plainLesson = (): WorkbookLesson =>
  baseLesson(TITLE, WORDS.map((word) => ({ word, definition: CLEAN[word] })));

function clueTexts(html: string): string[] {
  const doc = parseDoc(html);
  return [
    ...readClues(doc, '.crossword-clues-across'),
    ...readClues(doc, '.crossword-clues-down'),
  ].map((entry) => entry.clue);
}

const cellKey = (row: number, col: number): string => `${row},${col}`;

function cellMaps(html: string): { black: string[]; numbers: string[] } {
  const tables = parseDoc(html).querySelectorAll('table.crossword-grid');
  expect(tables.length, 'one crossword table').toBe(1);
  const cells = readCells(tables[0]);
  return {
    black: cells.filter((cell) => cell.black).map((cell) => cellKey(cell.row, cell.col)).sort(),
    numbers: cells
      .filter((cell) => !cell.black && /^\d+$/.test(cell.text))
      .map((cell) => `${cellKey(cell.row, cell.col)}=${cell.text}`)
      .sort(),
  };
}

afterEach(() => clearTemplateCache());

describe.each(VARIANTS.map((variant) => [variant.name, variant] as const))('clue masking: %s', (_name, variant: Variant) => {
  it('prints blanks instead of the answer word', async () => {
    const html = await renderLessonTemplate(withOrder(maskedLesson(), ['crossword']), variant.options);
    const clues = clueTexts(html);
    expect(clues.length > 0, 'clues printed').toBe(true);
    for (const word of WORDS) {
      const pattern = new RegExp(`\\b${word}`, 'i');
      for (const clue of clues) {
        expect(pattern.test(clue), `"${word}" absent from "${clue.slice(0, 40)}"`).toBe(false);
      }
    }
    expect(clues.some((clue) => clue.includes('____')), 'masked clues hold blanks').toBe(true);
  });

  it('keeps the grid of the unmasked lesson', async () => {
    const masked = cellMaps(await renderLessonTemplate(withOrder(maskedLesson(), ['crossword']), variant.options));
    const plain = cellMaps(await renderLessonTemplate(withOrder(plainLesson(), ['crossword']), variant.options));
    expect(masked.black.length > 0, 'the grid has black cells').toBe(true);
    expect(masked.black).toEqual(plain.black);
    expect(masked.numbers).toEqual(plain.numbers);
  });
});
