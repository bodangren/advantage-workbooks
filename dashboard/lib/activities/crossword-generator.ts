/**
 * Seeded crossword generator for the printable activity section.
 *
 * The generator places the longest word across the top row, then interlocks
 * every next word at a shared letter. A word that finds no place is skipped.
 * The grid keeps the rules of a printed crossword: every row of letters and
 * every column of letters is one entry, and no letter touches another entry
 * except at a crossing.
 */

import type { VocabularyItem } from '@/lib/workbook-schema';
import { hashString, mulberry32 } from './seeded-random';

/** One entry of a crossword grid with its clue. */
export type CrosswordClue = {
  /** The number that the template prints in the first cell of the entry. */
  number: number;
  /** The upper-case word of the entry. */
  word: string;
  /** The clue text of the entry. */
  clue: string;
};

/** A crossword grid with the across entries and the down entries. */
export type CrosswordGrid = {
  /** The rows of the grid. An empty cell holds an empty string. */
  grid: string[][];
  /** The across entries, in ascending number order. */
  clues_across: CrosswordClue[];
  /** The down entries, in ascending number order. */
  clues_down: CrosswordClue[];
  /** The count of columns. */
  width: number;
  /** The count of rows. */
  height: number;
}

/** A word is eligible when its trimmed text holds only letters and two or more of them. */
const ELIGIBLE_WORD = /^[A-Za-z]{2,}$/;

/** The longest clue that the grid keeps. */
const MAX_CLUE_LENGTH = 60;

/** The count of placement attempts that one word gets. */
const MAX_PLACEMENT_ATTEMPTS = 50;

/** The value of an empty cell. */
const EMPTY_CELL = '';

/** The direction of one entry. */
type Orientation = 'across' | 'down';

/** One cell of the layout with the entries that own it. */
type LayoutCell = {
  /** The letter of the cell. */
  letter: string;
  /** The index of the across entry that owns the cell, or -1. */
  acrossOwner: number;
  /** The index of the down entry that owns the cell, or -1. */
  downOwner: number;
};

/** One entry that the generator placed. */
type PlacedWord = {
  /** The upper-case word of the entry. */
  word: string;
  /** The clue text of the entry. */
  clue: string;
  /** The direction of the entry. */
  orientation: Orientation;
  /** The row of the first cell. */
  startRow: number;
  /** The column of the first cell. */
  startCol: number;
};

/** The working grid with the anchors that a new entry may cross. */
type Layout = {
  /** Every filled cell, keyed by its row and column. */
  cells: Map<string, LayoutCell>;
  /** The cells that a new across entry may cross, keyed by their letter. */
  anchorForAcross: Map<string, Array<[number, number]>>;
  /** The cells that a new down entry may cross, keyed by their letter. */
  anchorForDown: Map<string, Array<[number, number]>>;
  /** The smallest row that holds a letter. */
  minRow: number;
  /** The largest row that holds a letter. */
  maxRow: number;
  /** The smallest column that holds a letter. */
  minCol: number;
  /** The largest column that holds a letter. */
  maxCol: number;
};

/**
 * Build the key of one cell.
 * @param row The row of the cell.
 * @param col The column of the cell.
 * @returns The key of the cell.
 */
function cellKey(row: number, col: number): string {
  return row + ',' + col;
}

/**
 * Read one cell of the layout.
 * @param layout The working grid.
 * @param row The row of the cell.
 * @param col The column of the cell.
 * @returns The cell, or undefined when the cell holds no letter.
 */
function readCell(layout: Layout, row: number, col: number): LayoutCell | undefined {
  return layout.cells.get(cellKey(row, col));
}

/**
 * Add one cell to an anchor list.
 * @param anchors The anchor list to add to.
 * @param letter The letter of the cell.
 * @param row The row of the cell.
 * @param col The column of the cell.
 */
function addAnchor(
  anchors: Map<string, Array<[number, number]>>,
  letter: string,
  row: number,
  col: number,
): void {
  const list = anchors.get(letter);
  if (list === undefined) {
    anchors.set(letter, [[row, col]]);
    return;
  }
  list.push([row, col]);
}

/**
 * Collect the eligible words of a vocabulary with their clue.
 * A word is trimmed, upper-cased, and kept once. A later copy of a word keeps
 * neither the word nor the clue.
 * @param vocabulary The vocabulary items of the lesson.
 * @returns The eligible words with the clue of their first item.
 */
function eligibleEntries(
  vocabulary: VocabularyItem[],
): Array<{ word: string; clue: string }> {
  const seen = new Set<string>();
  const entries: Array<{ word: string; clue: string }> = [];
  for (const item of vocabulary) {
    const trimmed = item.word.trim();
    if (!ELIGIBLE_WORD.test(trimmed)) {
      continue;
    }
    const word = trimmed.toUpperCase();
    if (seen.has(word)) {
      continue;
    }
    seen.add(word);
    const definition = typeof item.definition === 'string' ? item.definition : '';
    entries.push({ word, clue: definition.slice(0, MAX_CLUE_LENGTH) });
  }
  return entries;
}

/**
 * Check that one word fits into the layout at a place.
 * The cell before the first cell and the cell after the last cell must be
 * empty, so the entry is a whole run. A cell that holds a letter must carry
 * the same letter and must belong to an entry of the other direction. A new
 * cell must have no letter beside it, so no second entry grows beside it.
 * @param layout The working grid.
 * @param word The word to place.
 * @param orientation The direction of the word.
 * @param startRow The row of the first cell.
 * @param startCol The column of the first cell.
 * @returns True when the word fits.
 */
function fitsWord(
  layout: Layout,
  word: string,
  orientation: Orientation,
  startRow: number,
  startCol: number,
): boolean {
  const length = word.length;
  const stepRow = orientation === 'down' ? 1 : 0;
  const stepCol = orientation === 'across' ? 1 : 0;
  const sideRow = orientation === 'across' ? 1 : 0;
  const sideCol = orientation === 'across' ? 0 : 1;
  if (readCell(layout, startRow - stepRow, startCol - stepCol) !== undefined) {
    return false;
  }
  if (readCell(layout, startRow + stepRow * length, startCol + stepCol * length) !== undefined) {
    return false;
  }
  for (let index = 0; index < length; index += 1) {
    const row = startRow + stepRow * index;
    const col = startCol + stepCol * index;
    const cell = readCell(layout, row, col);
    if (cell === undefined) {
      if (readCell(layout, row - sideRow, col - sideCol) !== undefined) {
        return false;
      }
      if (readCell(layout, row + sideRow, col + sideCol) !== undefined) {
        return false;
      }
      continue;
    }
    if (cell.letter !== word[index]) {
      return false;
    }
    if (orientation === 'across') {
      if (cell.downOwner === -1 || cell.acrossOwner !== -1) {
        return false;
      }
    } else if (cell.acrossOwner === -1 || cell.downOwner !== -1) {
      return false;
    }
  }
  return true;
}

/**
 * Write one word into the layout.
 * @param layout The working grid.
 * @param placed The entry to write.
 * @param owner The index that the entry takes in the list of entries.
 */
function placeWord(layout: Layout, placed: PlacedWord, owner: number): void {
  const stepRow = placed.orientation === 'down' ? 1 : 0;
  const stepCol = placed.orientation === 'across' ? 1 : 0;
  for (let index = 0; index < placed.word.length; index += 1) {
    const row = placed.startRow + stepRow * index;
    const col = placed.startCol + stepCol * index;
    const existing = readCell(layout, row, col);
    if (existing === undefined) {
      layout.cells.set(cellKey(row, col), {
        letter: placed.word[index],
        acrossOwner: placed.orientation === 'across' ? owner : -1,
        downOwner: placed.orientation === 'down' ? owner : -1,
      });
      if (row < layout.minRow) {
        layout.minRow = row;
      }
      if (row > layout.maxRow) {
        layout.maxRow = row;
      }
      if (col < layout.minCol) {
        layout.minCol = col;
      }
      if (col > layout.maxCol) {
        layout.maxCol = col;
      }
      if (placed.orientation === 'across') {
        addAnchor(layout.anchorForDown, placed.word[index], row, col);
      } else {
        addAnchor(layout.anchorForAcross, placed.word[index], row, col);
      }
      continue;
    }
    if (placed.orientation === 'across') {
      existing.acrossOwner = owner;
    } else {
      existing.downOwner = owner;
    }
  }
}

/**
 * List the positions of every letter of a word.
 * @param word The word to read.
 * @returns The positions of each letter, keyed by the letter.
 */
function letterPositions(word: string): Map<string, number[]> {
  const positions = new Map<string, number[]>();
  for (let index = 0; index < word.length; index += 1) {
    const letter = word[index];
    const list = positions.get(letter);
    if (list === undefined) {
      positions.set(letter, [index]);
      continue;
    }
    list.push(index);
  }
  return positions;
}

/**
 * Check that an anchor list holds a cell that a new entry may cross.
 * @param anchors The anchor list to read.
 * @param letters The letters of the word.
 * @returns True when one anchor list holds a cell.
 */
function hasAnchor(
  anchors: Map<string, Array<[number, number]>>,
  letters: string[],
): boolean {
  for (const letter of letters) {
    const list = anchors.get(letter);
    if (list !== undefined && list.length > 0) {
      return true;
    }
  }
  return false;
}

/**
 * Pick a cell that a new entry may cross.
 * @param layout The working grid.
 * @param orientation The direction of the new entry.
 * @param letters The letters of the word.
 * @param rand The seeded source of values.
 * @returns The cell and its letter, or null when no cell fits.
 */
function pickAnchor(
  layout: Layout,
  orientation: Orientation,
  letters: string[],
  rand: () => number,
): { row: number; col: number; letter: string } | null {
  const anchors = orientation === 'across' ? layout.anchorForAcross : layout.anchorForDown;
  const start = Math.floor(rand() * letters.length);
  for (let offset = 0; offset < letters.length; offset += 1) {
    const letter = letters[(start + offset) % letters.length];
    const list = anchors.get(letter);
    if (list === undefined || list.length === 0) {
      continue;
    }
    const pick = Math.floor(rand() * list.length);
    for (let attempt = 0; attempt < list.length; attempt += 1) {
      const entry = list[(pick + attempt) % list.length];
      const cell = readCell(layout, entry[0], entry[1]);
      if (cell === undefined) {
        continue;
      }
      if (orientation === 'across') {
        if (cell.downOwner === -1 || cell.acrossOwner !== -1) {
          continue;
        }
      } else if (cell.acrossOwner === -1 || cell.downOwner !== -1) {
        continue;
      }
      return { row: entry[0], col: entry[1], letter };
    }
  }
  return null;
}

/**
 * Place every word of the vocabulary into a fresh layout.
 * @param entries The eligible words with their clue.
 * @param rand The seeded source of values.
 * @returns The working grid and the entries that it holds.
 */
function placeEntries(
  entries: Array<{ word: string; clue: string }>,
  rand: () => number,
): { layout: Layout; placed: PlacedWord[] } {
  const layout: Layout = {
    cells: new Map<string, LayoutCell>(),
    anchorForAcross: new Map<string, Array<[number, number]>>(),
    anchorForDown: new Map<string, Array<[number, number]>>(),
    minRow: 0,
    maxRow: 0,
    minCol: 0,
    maxCol: 0,
  };
  const placed: PlacedWord[] = [];
  const first = entries[0];
  const firstPlaced: PlacedWord = {
    word: first.word,
    clue: first.clue,
    orientation: 'across',
    startRow: 0,
    startCol: 0,
  };
  placeWord(layout, firstPlaced, 0);
  placed.push(firstPlaced);
  for (let entryIndex = 1; entryIndex < entries.length; entryIndex += 1) {
    const entry = entries[entryIndex];
    const positions = letterPositions(entry.word);
    const letters = Array.from(positions.keys());
    for (let attempt = 0; attempt < MAX_PLACEMENT_ATTEMPTS; attempt += 1) {
      const acrossReady = hasAnchor(layout.anchorForAcross, letters);
      const downReady = hasAnchor(layout.anchorForDown, letters);
      if (!acrossReady && !downReady) {
        break;
      }
      let orientation: Orientation;
      if (acrossReady && downReady) {
        orientation = rand() < 0.5 ? 'across' : 'down';
      } else {
        orientation = acrossReady ? 'across' : 'down';
      }
      const anchor = pickAnchor(layout, orientation, letters, rand);
      if (anchor === null) {
        continue;
      }
      const indexList = positions.get(anchor.letter) ?? [];
      if (indexList.length === 0) {
        continue;
      }
      const wordIndex = indexList[Math.floor(rand() * indexList.length)];
      const startRow = orientation === 'down' ? anchor.row - wordIndex : anchor.row;
      const startCol = orientation === 'across' ? anchor.col - wordIndex : anchor.col;
      if (!fitsWord(layout, entry.word, orientation, startRow, startCol)) {
        continue;
      }
      const placedWord: PlacedWord = {
        word: entry.word,
        clue: entry.clue,
        orientation,
        startRow,
        startCol,
      };
      placeWord(layout, placedWord, placed.length);
      placed.push(placedWord);
      break;
    }
  }
  return { layout, placed };
}

/**
 * Build the rows of the grid from the working layout.
 * @param layout The working grid.
 * @returns The rows of the grid and the empty cells.
 */
function buildGrid(layout: Layout): string[][] {
  const rows: string[][] = [];
  for (let row = layout.minRow; row <= layout.maxRow; row += 1) {
    const line: string[] = [];
    for (let col = layout.minCol; col <= layout.maxCol; col += 1) {
      const cell = readCell(layout, row, col);
      line.push(cell === undefined ? EMPTY_CELL : cell.letter);
    }
    rows.push(line);
  }
  return rows;
}

/**
 * Number the cells that start an entry.
 * The scan runs row by row, from the left to the right. A cell that starts an
 * across entry or a down entry takes the next number. A cell that starts both
 * entries shares one number.
 * @param grid The rows of the grid.
 * @returns The number of every start cell, keyed by its row and column.
 */
function numberStartCells(grid: string[][]): Map<string, number> {
  const numbers = new Map<string, number>();
  let next = 1;
  for (let row = 0; row < grid.length; row += 1) {
    for (let col = 0; col < grid[row].length; col += 1) {
      if (grid[row][col] === EMPTY_CELL) {
        continue;
      }
      const leftEmpty = col === 0 || grid[row][col - 1] === EMPTY_CELL;
      const rightLetter = col + 1 < grid[row].length && grid[row][col + 1] !== EMPTY_CELL;
      const aboveEmpty = row === 0 || grid[row - 1][col] === EMPTY_CELL;
      const belowLetter = row + 1 < grid.length && grid[row + 1][col] !== EMPTY_CELL;
      if ((leftEmpty && rightLetter) || (aboveEmpty && belowLetter)) {
        numbers.set(cellKey(row, col), next);
        next += 1;
      }
    }
  }
  return numbers;
}

/**
 * Build a crossword grid from the vocabulary of a lesson.
 * The seed decides the placement, so the same lesson prints the same puzzle.
 * A word that finds no place is skipped. An empty vocabulary gives an empty
 * grid and no clue.
 * @param vocabulary The vocabulary items of the lesson.
 * @param seed The seed string of the lesson.
 * @returns The crossword grid with its across and down entries.
 */
export function generateCrossword(vocabulary: VocabularyItem[], seed: string): CrosswordGrid {
  const entries = eligibleEntries(vocabulary);
  if (entries.length === 0) {
    return { grid: [], clues_across: [], clues_down: [], width: 0, height: 0 };
  }
  entries.sort((left, right) => right.word.length - left.word.length);
  const rand = mulberry32(hashString(seed));
  const { layout, placed } = placeEntries(entries, rand);
  const grid = buildGrid(layout);
  const numbers = numberStartCells(grid);
  const cluesAcross: CrosswordClue[] = [];
  const cluesDown: CrosswordClue[] = [];
  for (const placedWord of placed) {
    const row = placedWord.startRow - layout.minRow;
    const col = placedWord.startCol - layout.minCol;
    const number = numbers.get(cellKey(row, col));
    if (number === undefined) {
      continue;
    }
    const clue: CrosswordClue = {
      number,
      word: placedWord.word,
      clue: placedWord.clue,
    };
    if (placedWord.orientation === 'across') {
      cluesAcross.push(clue);
    } else {
      cluesDown.push(clue);
    }
  }
  cluesAcross.sort((left, right) => left.number - right.number);
  cluesDown.sort((left, right) => left.number - right.number);
  return {
    grid,
    clues_across: cluesAcross,
    clues_down: cluesDown,
    width: grid.length === 0 ? 0 : grid[0].length,
    height: grid.length,
  };
}
