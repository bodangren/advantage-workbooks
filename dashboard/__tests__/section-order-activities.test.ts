import { afterEach, describe, expect, it, vi } from 'vitest';
import { generateCrossword } from '../lib/activities/crossword-generator';
import { generateWordSearch } from '../lib/activities/word-search-generator';
import { clearTemplateCache, renderLessonTemplate } from '../lib/template-renderer';
import type { WorkbookLesson } from '../lib/workbook-schema';
import {
  numberedCells,
  parseDoc,
  readCells,
  readClues,
  sectionHeaders,
  whiteCellsWithLetters,
  type Cell,
} from './fixtures/section-order-html';
import {
  HOSTILE,
  REORDER,
  REORDER_VOCABULARY,
  TITLE_PAIR,
  VARIANTS,
  titleOf,
  withOrder,
  type Variant,
} from './fixtures/section-order-render-lessons';

/**
 * Render contract of the two new activity pages (test-strategy 6.9, groups T0 to T5). Each test
 * calls the generator itself and compares the page with its result, which also pins the seed
 * (the lesson title). The crossword page prints no answer (P3-D6).
 */

function render(lesson: WorkbookLesson, variant: Variant): Promise<string> {
  return renderLessonTemplate(lesson, variant.options);
}

const key = (row: number, col: number): string => `${row},${col}`;

/** The cell numbers of a crossword table as sorted `row,col=number` strings. */
function printedNumbers(cells: Cell[]): string[] {
  return cells
    .filter((cell) => !cell.black && /^\d+$/.test(cell.text))
    .map((cell) => `${key(cell.row, cell.col)}=${cell.text}`)
    .sort();
}

/** The expected `row,col=number` strings from an independent numbering of the grid. */
function expectedNumbers(grid: string[][]): string[] {
  return [...numberedCells(grid).entries()].map(([position, number]) => `${position}=${number}`).sort();
}

/** The positions of the empty cells of a generated grid. */
function emptyPositions(grid: string[][]): string[] {
  return grid.flatMap((row, r) => row.flatMap((letter, c) => (letter === '' ? [key(r, c)] : [])));
}

/** The one crossword table of a page, with its cells. */
function crosswordTable(html: string): { doc: Document; table: Element; cells: Cell[] } {
  const doc = parseDoc(html);
  const tables = doc.querySelectorAll('table.crossword-grid');
  expect(tables.length, 'one crossword table').toBe(1);
  return { doc, table: tables[0], cells: readCells(tables[0]) };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
  clearTemplateCache();
});

describe('activity helpers (T0 controls)', () => {
  const table = (html: string): Element => parseDoc(`<table class="t">${html}</table>`).querySelector('table.t') as Element;

  it('reads the cells of a hand-written table', () => {
    const cells = readCells(table('<tr><td>1</td><td class="black"></td></tr><tr><td></td><td>C</td></tr>'));
    expect(cells).toEqual([
      { row: 0, col: 0, black: false, text: '1' },
      { row: 0, col: 1, black: true, text: '' },
      { row: 1, col: 0, black: false, text: '' },
      { row: 1, col: 1, black: false, text: 'C' },
    ]);
  });

  it('flags a white cell that holds a letter, and passes digits and empty cells', () => {
    const cells = readCells(table('<tr><td>1</td><td>12</td><td></td><td class="black">X</td></tr><tr><td>C</td><td>1A</td></tr>'));
    expect(whiteCellsWithLetters(cells).map((cell) => cell.text)).toEqual(['C', '1A']);
  });

  it('numbers the start cells of hand-written grids', () => {
    // CAT across with TAR down from the last letter: two starts.
    const crossing = [['C', 'A', 'T'], ['', '', 'A'], ['', '', 'R']];
    expect([...numberedCells(crossing).entries()]).toEqual([['0,0', 1], ['0,2', 2]]);
    // CAT across and CAT down from one cell: one shared number.
    const shared = [['C', 'A', 'T'], ['A', '', ''], ['T', '', '']];
    expect([...numberedCells(shared).entries()]).toEqual([['0,0', 1]]);
    expect(numberedCells([]).size).toBe(0);
  });
});

describe.each(VARIANTS.map((variant) => [variant.name, variant] as const))('activity pages: %s', (_name, variant) => {
  it('T1 prints the crossword as numbered cells, black cells, and clues, with no answer', async () => {
    const generated = generateCrossword(REORDER.vocabulary, REORDER.lesson_title);
    expect(generated.width > 0 && generated.height > 0, 'the fixture makes a grid').toBe(true);
    const { doc, table, cells } = crosswordTable(await render(withOrder(REORDER, ['crossword']), variant));
    const rows = Array.from(table.querySelectorAll('tr'));
    expect(rows.length, 'row count').toBe(generated.height);
    for (const row of rows) expect(row.querySelectorAll('td').length, 'cells in a row').toBe(generated.width);
    const black = cells.filter((cell) => cell.black).map((cell) => key(cell.row, cell.col));
    expect(black.length > 0, 'at least one black cell').toBe(true);
    expect(black).toEqual(emptyPositions(generated.grid));
    expect(whiteCellsWithLetters(cells), 'white cells hold no letter').toEqual([]);
    expect(printedNumbers(cells)).toEqual(expectedNumbers(generated.grid));

    const across = readClues(doc, '.crossword-clues-across');
    const down = readClues(doc, '.crossword-clues-down');
    expect(across.length > 0 && down.length > 0, 'both clue lists hold clues').toBe(true);
    expect(across).toEqual(generated.clues_across.map(({ number, clue }) => ({ number, clue })));
    expect(down).toEqual(generated.clues_down.map(({ number, clue }) => ({ number, clue })));
    for (const [list, printed] of [[generated.clues_across, across], [generated.clues_down, down]] as const) {
      list.forEach((entry, index) => {
        expect(printed[index].clue.toLowerCase().includes(entry.word.toLowerCase()), `clue ${entry.number} holds its answer`).toBe(false);
      });
    }
  });

  it('T2 prints the word search as a 15 by 15 grid with its word list', async () => {
    const generated = generateWordSearch(REORDER.vocabulary, REORDER.lesson_title);
    const long = REORDER_VOCABULARY.filter((item) => item.word.length > 15).map((item) => item.word.toUpperCase());
    expect(long.length > 0, 'the fixture holds a word that cannot be placed').toBe(true);
    for (const word of long) expect(generated.words.includes(word), `${word} is not placed`).toBe(false);

    const doc = parseDoc(await render(withOrder(REORDER, ['word-search']), variant));
    const tables = doc.querySelectorAll('table.word-search-grid');
    expect(tables.length, 'one word search table').toBe(1);
    const rows = Array.from(tables[0].querySelectorAll('tr'));
    expect(rows.length, 'row count').toBe(15);
    for (const row of rows) expect(row.querySelectorAll('td').length, 'cells in a row').toBe(15);
    const cells = readCells(tables[0]);
    for (const cell of cells) expect(/^[A-Z]$/.test(cell.text), `cell ${key(cell.row, cell.col)} is one capital letter`).toBe(true);
    expect(cells.map((cell) => cell.text)).toEqual(generated.grid.flat());

    const lists = doc.querySelectorAll('.word-search-words');
    expect(lists.length, 'one word list').toBe(1);
    const words = Array.from(lists[0].querySelectorAll('li')).map((li) => (li.textContent ?? '').trim());
    expect(words.length > 0, 'the list holds words').toBe(true);
    expect(words).toEqual(generated.words);
    for (const word of long) expect(words.includes(word), `${word} is not listed`).toBe(false);
    expect((tables[0].compareDocumentPosition(lists[0]) & 4) !== 0, 'the list follows the table').toBe(true);
  });

  it('T3 keeps hostile clue text as text', async () => {
    const plain = parseDoc(await render(HOSTILE, variant));
    const html = await render(withOrder(HOSTILE, ['crossword', 'word-search']), variant);
    const doc = parseDoc(html);
    const eventAttributes = (d: Document): number => Array.from(d.querySelectorAll('*')).filter((el) => Array.from(el.attributes).some((a) => /^on/i.test(a.name))).length;
    expect(doc.querySelectorAll('script').length, 'script elements').toBe(plain.querySelectorAll('script').length);
    expect(eventAttributes(doc), 'event attributes').toBe(eventAttributes(plain));

    const generated = generateCrossword(HOSTILE.vocabulary, HOSTILE.lesson_title);
    const definition = (word: string): string => HOSTILE.vocabulary.find((item) => item.word.toUpperCase() === word)?.definition ?? '';
    const across = readClues(doc, '.crossword-clues-across');
    const down = readClues(doc, '.crossword-clues-down');
    expect(across.length + down.length, 'clue count').toBe(generated.clues_across.length + generated.clues_down.length);
    for (const [list, printed] of [[generated.clues_across, across], [generated.clues_down, down]] as const) {
      list.forEach((entry, index) => {
        expect(printed[index].clue === definition(entry.word).slice(0, 60), `clue of ${entry.word} equals the definition cut to 60`).toBe(true);
      });
    }
    expect([...across, ...down].some((entry) => entry.clue.includes('{{>x}}')), 'the literal {{>x}} prints').toBe(true);
    const { table, cells } = crosswordTable(html);
    expect(table.querySelectorAll('tr').length, 'row count').toBe(generated.height);
    expect(cells.length, 'cell count').toBe(generated.width * generated.height);
    expect(doc.querySelectorAll('table.word-search-grid td').length, 'word search cells').toBe(225);
  });

  it('T5 prints a header and no grid for an empty vocabulary, and keeps the number slot', async () => {
    const lesson = withOrder({ ...REORDER, vocabulary: [] }, ['crossword', 'word-search', 'short-answer']);
    const html = await render(lesson, variant);
    const headers = sectionHeaders(html);
    expect(headers.map((header) => header.title)).toEqual(['Crossword Puzzle', 'Word Search', titleOf(variant.name, 'short-answer')]);
    expect(headers.map((header) => header.number)).toEqual([1, 2, 3]);
    const doc = parseDoc(html);
    expect(doc.querySelectorAll('table.crossword-grid').length, 'crossword tables').toBe(0);
    expect(doc.querySelectorAll('table.word-search-grid').length, 'word search tables').toBe(0);
    expect(doc.querySelectorAll('.crossword-clues-across li, .crossword-clues-down li').length, 'clue items').toBe(0);
    expect(doc.querySelectorAll('.word-search-words li').length, 'word items').toBe(0);
  });

  it('T4 gives the same pages for the same lesson, whatever the time or the lesson number', async () => {
    const lesson = withOrder(REORDER, ['crossword', 'word-search']);
    const first = await render(lesson, variant);
    expect((await render(lesson, variant)) === first, 'two renders equal').toBe(true);

    const random = vi.spyOn(Math, 'random').mockImplementation(() => {
      throw new Error('Math.random was called');
    });
    expect((await render(lesson, variant)) === first, 'render with a throwing Math.random').toBe(true);
    expect(random).not.toHaveBeenCalled();
    random.mockRestore();

    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2020-01-02T03:04:05Z'));
    const early = await render(lesson, variant);
    vi.setSystemTime(new Date('2031-12-30T23:59:59Z'));
    const late = await render(lesson, variant);
    vi.useRealTimers();
    expect(early === first && late === first, 'equal at two system times').toBe(true);

    const numbered = await renderLessonTemplate({ ...lesson, lesson_number: 'Lesson 9' }, { ...variant.options, firstLessonNumber: 9 });
    expect(crosswordTable(numbered).cells).toEqual(crosswordTable(first).cells);
  });
});

describe('activity pages: the seed is the exact lesson title', () => {
  it('T4 gives each title its own puzzle, equal to its own generator call', async () => {
    const [one, two] = TITLE_PAIR;
    const variant = VARIANTS[0];
    const gridOne = generateCrossword(one.vocabulary, one.lesson_title);
    const gridTwo = generateCrossword(two.vocabulary, two.lesson_title);
    expect(JSON.stringify(gridOne.grid) === JSON.stringify(gridTwo.grid), 'the fixture titles give two grids').toBe(false);
    for (const [lesson, generated] of [[one, gridOne], [two, gridTwo]] as const) {
      const html = await render(withOrder(lesson, ['crossword', 'word-search']), variant);
      const { cells } = crosswordTable(html);
      expect(cells.filter((cell) => cell.black).map((cell) => key(cell.row, cell.col))).toEqual(emptyPositions(generated.grid));
      expect(printedNumbers(cells)).toEqual(expectedNumbers(generated.grid));
      const search = generateWordSearch(lesson.vocabulary, lesson.lesson_title);
      const letters = readCells(parseDoc(html).querySelector('table.word-search-grid') as Element).map((cell) => cell.text);
      expect(letters).toEqual(search.grid.flat());
    }
  });
});
