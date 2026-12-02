/**
 * Seeded word search generator for the printable activity section.
 *
 * The generator places every word across or down a square grid, then fills the
 * cells that no word covers with letters from the seeded source. The seed
 * decides the placement and the filler, so the same lesson prints the same
 * grid.
 */

import type { VocabularyItem } from '@/lib/workbook-schema';
import { hashString, mulberry32 } from './seeded-random';

/** A word search grid with the words that it holds. */
export type WordSearchGrid = {
  /** The rows of the grid. Every cell holds one upper-case letter. */
  grid: string[][];
  /** The placed words, in upper case. */
  words: string[];
}

/** A word is eligible when its trimmed text holds only letters and two or more of them. */
const ELIGIBLE_WORD = /^[A-Za-z]{2,}$/;

/** The count of positions that one word gets. */
const MAX_PLACEMENT_ATTEMPTS = 20;

/** The value of a cell that no word covers. */
const EMPTY_CELL = '';

/** The letters that the filler uses. */
const FILLER_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * Collect the eligible words of a vocabulary.
 * A word is trimmed, upper-cased, and kept once.
 * @param vocabulary The vocabulary items of the lesson.
 * @returns The eligible words.
 */
function eligibleWords(vocabulary: VocabularyItem[]): string[] {
  const seen = new Set<string>();
  const words: string[] = [];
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
    words.push(word);
  }
  return words;
}

/**
 * Check that one word fits into the grid at a place.
 * The word runs from the left to the right or from the top to the bottom. A
 * cell that holds a letter must carry the same letter.
 * @param grid The rows of the grid.
 * @param word The word to place.
 * @param row The row of the first cell.
 * @param col The column of the first cell.
 * @param horizontal True when the word runs across the row.
 * @param size The count of rows and columns.
 * @returns True when the word fits.
 */
function fitsWord(
  grid: string[][],
  word: string,
  row: number,
  col: number,
  horizontal: boolean,
  size: number,
): boolean {
  for (let index = 0; index < word.length; index += 1) {
    const wordRow = horizontal ? row : row + index;
    const wordCol = horizontal ? col + index : col;
    if (wordRow >= size || wordCol >= size) {
      return false;
    }
    const cell = grid[wordRow][wordCol];
    if (cell !== EMPTY_CELL && cell !== word[index]) {
      return false;
    }
  }
  return true;
}

/**
 * Write one word into the grid.
 * @param grid The rows of the grid.
 * @param word The word to write.
 * @param row The row of the first cell.
 * @param col The column of the first cell.
 * @param horizontal True when the word runs across the row.
 */
function writeWord(
  grid: string[][],
  word: string,
  row: number,
  col: number,
  horizontal: boolean,
): void {
  for (let index = 0; index < word.length; index += 1) {
    const wordRow = horizontal ? row : row + index;
    const wordCol = horizontal ? col + index : col;
    grid[wordRow][wordCol] = word[index];
  }
}

/**
 * Place one word into the grid.
 * @param grid The rows of the grid.
 * @param word The word to place.
 * @param size The count of rows and columns.
 * @param rand The seeded source of values.
 * @returns True when the word found a place.
 */
function placeWord(
  grid: string[][],
  word: string,
  size: number,
  rand: () => number,
): boolean {
  for (let attempt = 0; attempt < MAX_PLACEMENT_ATTEMPTS; attempt += 1) {
    const row = Math.floor(rand() * size);
    const col = Math.floor(rand() * size);
    const horizontal = rand() < 0.5;
    if (!fitsWord(grid, word, row, col, horizontal, size)) {
      continue;
    }
    writeWord(grid, word, row, col, horizontal);
    return true;
  }
  return false;
}

/**
 * Fill every cell that no word covers with a letter.
 * @param grid The rows of the grid.
 * @param rand The seeded source of values.
 */
function fillGrid(grid: string[][], rand: () => number): void {
  for (let row = 0; row < grid.length; row += 1) {
    for (let col = 0; col < grid[row].length; col += 1) {
      if (grid[row][col] === EMPTY_CELL) {
        grid[row][col] = FILLER_LETTERS[Math.floor(rand() * FILLER_LETTERS.length)];
      }
    }
  }
}

/**
 * Build a word search grid from the vocabulary of a lesson.
 * The seed decides the placement and the filler, so the same lesson prints the
 * same grid. A word that finds no place is skipped. A size of zero gives an
 * empty grid and no word.
 * @param vocabulary The vocabulary items of the lesson.
 * @param seed The seed string of the lesson.
 * @param gridSize The count of rows and columns of the grid.
 * @returns The word search grid with the words that it holds.
 */
export function generateWordSearch(
  vocabulary: VocabularyItem[],
  seed: string,
  gridSize = 15,
): WordSearchGrid {
  const size = Math.floor(gridSize);
  if (!Number.isFinite(size) || size <= 0) {
    return { grid: [], words: [] };
  }
  const rand = mulberry32(hashString(seed));
  const words = eligibleWords(vocabulary);
  words.sort((left, right) => right.length - left.length);
  const grid: string[][] = [];
  for (let row = 0; row < size; row += 1) {
    const line: string[] = [];
    for (let col = 0; col < size; col += 1) {
      line.push(EMPTY_CELL);
    }
    grid.push(line);
  }
  const placed: string[] = [];
  for (const word of words) {
    if (word.length > size) {
      continue;
    }
    if (placeWord(grid, word, size, rand)) {
      placed.push(word);
    }
  }
  fillGrid(grid, rand);
  return { grid, words: placed };
}
