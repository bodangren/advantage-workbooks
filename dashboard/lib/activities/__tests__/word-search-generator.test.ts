// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { generateWordSearch } from '../word-search-generator';
import type { VocabularyItem } from '@/lib/workbook-schema';
import { VOCAB_8, VOCAB_15, hostile, vocab500 } from './fixtures/vocab';
import { findForward } from './fixtures/grid-helpers';

type WordSearchResult = { grid: string[][]; words: string[] };

const generate: (
  vocabulary: VocabularyItem[],
  seed: string,
  gridSize?: number,
) => WordSearchResult = generateWordSearch;

const SEEDS: string[] = [];
for (let i = 0; i < 25; i += 1) {
  SEEDS.push('seed-' + String(i));
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === 'object') {
    Object.freeze(value);
    for (const v of Object.values(value)) {
      deepFreeze(v);
    }
  }
  return value;
}

function eligibleSet(vocabulary: VocabularyItem[]): Set<string> {
  const seen = new Set<string>();
  for (const entry of vocabulary) {
    const upper = entry.word.trim().toUpperCase();
    if (/^[A-Za-z]{2,}$/.test(entry.word.trim()) && !seen.has(upper)) {
      seen.add(upper);
    }
  }
  return seen;
}

function checkLetterGrid(result: WordSearchResult, size: number): void {
  expect(result.grid.length === size).toBe(true);
  for (const row of result.grid) {
    expect(row.length === size).toBe(true);
    for (const cell of row) {
      expect(/^[A-Z]$/.test(cell)).toBe(true);
    }
  }
}

function thaiTitle(start: number, length: number): string {
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += String.fromCodePoint(start + i);
  }
  return out;
}

describe('word search WS0 helper control', () => {
  it('finds forward words and rejects reversed and diagonal words', () => {
    const grid = [
      ['C', 'A', 'T'],
      ['X', 'R', 'X'],
      ['X', 'T', 'X'],
    ];
    expect(findForward(grid, 'CAT')).toBe(true);
    expect(findForward(grid, 'ART')).toBe(true);
    expect(findForward(grid, 'TAC')).toBe(false);
    expect(findForward(grid, 'CRT')).toBe(false);
  });
});

describe('word search WS1 shape', () => {
  it('defaults to fifteen by fifteen letters', () => {
    expect(VOCAB_8.length > 0).toBe(true);
    expect(SEEDS.length === 25).toBe(true);
    for (const seed of SEEDS) {
      checkLetterGrid(generate(VOCAB_8, seed), 15);
    }
  });

  it('honours the grid size including zero', () => {
    checkLetterGrid(generate(VOCAB_8, 'seed-0', 10), 10);
    checkLetterGrid(generate(VOCAB_8, 'seed-0', 1), 1);
    const zero = generate(VOCAB_8, 'seed-0', 0);
    expect(zero.grid).toEqual([]);
    expect(zero.words).toEqual([]);
  });
});

describe('word search WS2 words read forward', () => {
  it('reads every listed word forward at sizes fifteen and ten', () => {
    expect(VOCAB_8.length > 0).toBe(true);
    expect(SEEDS.length === 25).toBe(true);
    for (const vocab of [VOCAB_8, VOCAB_15]) {
      for (const seed of SEEDS) {
        const result = generate(vocab, seed);
        expect(result.words.length > 0).toBe(true);
        for (const word of result.words) {
          expect(findForward(result.grid, word)).toBe(true);
        }
      }
    }
    for (const seed of SEEDS) {
      const result = generate(VOCAB_8, seed, 10);
      for (const word of result.words) {
        expect(findForward(result.grid, word)).toBe(true);
      }
    }
  });
});

describe('word search WS3 the words list', () => {
  it('lists eligible placed words once with a floor of five', () => {
    expect(VOCAB_8.length > 0).toBe(true);
    expect(SEEDS.length === 25).toBe(true);
    const allowed = eligibleSet(VOCAB_8);
    for (const seed of SEEDS) {
      const result = generate(VOCAB_8, seed);
      expect(result.words.length >= 5).toBe(true);
      const seen = new Set<string>();
      for (const word of result.words) {
        expect(allowed.has(word)).toBe(true);
        expect(seen.has(word)).toBe(false);
        seen.add(word);
      }
    }
  });

  it('skips a word longer than the grid', () => {
    const vocab: VocabularyItem[] = [
      ...VOCAB_8,
      { word: 'extraordinary', definition: 'Very unusual event' },
    ];
    const result = generate(vocab, 'seed-0', 10);
    expect(result.grid.length === 10).toBe(true);
    expect(result.words.indexOf('EXTRAORDINARY') === -1).toBe(true);
    let long = '';
    for (let i = 0; i < 200; i += 1) {
      long += 'a';
    }
    const upper = long.toUpperCase();
    const second = generate([{ word: long, definition: 'long definition' }], 'seed-0');
    expect(second.grid.length === 15).toBe(true);
    expect(second.words.indexOf(upper) === -1).toBe(true);
  });
});

describe('word search WS4 filler', () => {
  it('holds ten or more distinct letters per grid', () => {
    expect(VOCAB_8.length > 0).toBe(true);
    expect(SEEDS.length === 25).toBe(true);
    for (const seed of SEEDS) {
      const result = generate(VOCAB_8, seed);
      const seen = new Set<string>();
      for (const row of result.grid) {
        for (const cell of row) {
          seen.add(cell);
        }
      }
      expect(seen.size >= 10).toBe(true);
    }
  });

  it('fills around one word with varied letters', () => {
    const result = generate([{ word: 'planet', definition: 'A large body' }], 'seed-0');
    const seen = new Set<string>();
    for (const row of result.grid) {
      for (const cell of row) {
        seen.add(cell);
      }
    }
    expect(seen.size >= 10).toBe(true);
  });
});

describe('word search WS5 determinism and seeds', () => {
  it('gives equal output for two calls, a clone, and a repeated call', () => {
    const first = generate(VOCAB_8, 'lesson-a');
    expect(generate(VOCAB_8, 'lesson-a')).toEqual(first);
    expect(generate(clone(VOCAB_8), 'lesson-a')).toEqual(first);
    const other = generate(VOCAB_8, 'lesson-b');
    expect(JSON.stringify(other) === JSON.stringify(first)).toBe(false);
    expect(generate(VOCAB_8, 'lesson-a')).toEqual(first);
  });

  it('gives equal output under two fake system times', () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date('2001-01-01T00:00:00Z'));
      const early = generate(VOCAB_8, 'lesson-a');
      vi.setSystemTime(new Date('2041-06-15T00:00:00Z'));
      const late = generate(VOCAB_8, 'lesson-a');
      expect(late).toEqual(early);
    } finally {
      vi.useRealTimers();
    }
  });

  it('never calls the global random source and tolerates frozen input', () => {
    const spy = vi.spyOn(Math, 'random').mockImplementation(() => {
      throw new Error('unseeded source used');
    });
    try {
      const result = generate(VOCAB_8, 'lesson-a');
      expect(result.words.length > 0).toBe(true);
      expect(spy).not.toHaveBeenCalled();
    } finally {
      spy.mockRestore();
    }
    const frozen = deepFreeze(clone(VOCAB_8));
    const before = JSON.stringify(frozen);
    const result = generate(frozen, 'lesson-a');
    expect(JSON.stringify(frozen) === before).toBe(true);
    expect(result.words.length > 0).toBe(true);
  });

  it('varies the grid across seeds', () => {
    expect(VOCAB_8.length > 0).toBe(true);
    expect(SEEDS.length === 25).toBe(true);
    const first = JSON.stringify(generate(VOCAB_8, 'lesson-a').grid);
    const second = JSON.stringify(generate(VOCAB_8, 'lesson-b').grid);
    expect(first === second).toBe(false);
    const third = JSON.stringify(generate(VOCAB_8, '').grid);
    const fourth = JSON.stringify(generate(VOCAB_8, 'x').grid);
    expect(third === fourth).toBe(false);
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      seen.add(JSON.stringify(generate(VOCAB_8, seed).grid));
    }
    expect(seen.size >= 20).toBe(true);
  });
});

describe('word search WS6 empty and tiny', () => {
  it('returns a full filler grid with no words for empty input', () => {
    const empty = generate([], 'seed-0');
    checkLetterGrid(empty, 15);
    expect(empty.words).toEqual([]);
    const skipped: VocabularyItem[] = [
      { word: '', definition: 'd1' },
      { word: 'a', definition: 'd2' },
      { word: 'ice cream', definition: 'd3' },
    ];
    const second = generate(skipped, 'seed-0');
    checkLetterGrid(second, 15);
    expect(second.words).toEqual([]);
  });

  it('places one word and handles object key words', () => {
    const one = generate([{ word: 'planet', definition: 'A large body' }], 'seed-0');
    expect(one.words).toEqual(['PLANET']);
    expect(findForward(one.grid, 'PLANET')).toBe(true);
    const first = generate([{ word: 'valueOf', definition: 'd1' }], 'seed-0');
    expect(first.words).toEqual(['VALUEOF']);
    const second = generate([{ word: 'toString', definition: 'd2' }], 'seed-0');
    expect(second.words).toEqual(['TOSTRING']);
  });
});

describe('word search WS7 hostile', () => {
  it('keeps only eligible words once', () => {
    const vocab = hostile();
    expect(vocab.length > 0).toBe(true);
    const result = generate(vocab, 'seed-0');
    checkLetterGrid(result, 15);
    const allowed = new Set(['STAR', 'PLANET', 'MOON']);
    const seen = new Set<string>();
    for (const word of result.words) {
      expect(allowed.has(word)).toBe(true);
      expect(seen.has(word)).toBe(false);
      seen.add(word);
      expect(findForward(result.grid, word)).toBe(true);
    }
    expect(result.words.indexOf('STAR') >= 0).toBe(true);
  });

  it('trims words before matching', () => {
    const result = generate([{ word: '  comet  ', definition: 'An icy body' }], 'seed-0');
    expect(result.words).toEqual(['COMET']);
    expect(findForward(result.grid, 'COMET')).toBe(true);
  });
});

describe('word search WS8 scale', () => {
  it('handles five hundred words inside the default timeout', () => {
    const vocab = vocab500();
    expect(vocab.length === 500).toBe(true);
    const result = generate(vocab, 'seed-0');
    checkLetterGrid(result, 15);
    for (const word of result.words) {
      expect(findForward(result.grid, word)).toBe(true);
    }
  });
});

describe('word search WS9 unicode seed', () => {
  it('repeats equal grids and varies filler across thai titles', () => {
    const thaiA = thaiTitle(0x0e01, 8);
    const thaiB = thaiTitle(0x0e01, 7) + String.fromCodePoint(0x0e09);
    const seeds = [
      thaiA,
      thaiB,
      'caf' + String.fromCharCode(0xe9),
      String.fromCodePoint(0x1f600),
      String.fromCharCode(0xd800),
    ];
    expect(seeds.length > 0).toBe(true);
    for (const seed of seeds) {
      const first = generate(VOCAB_8, seed);
      const second = generate(VOCAB_8, seed);
      expect(JSON.stringify(first) === JSON.stringify(second)).toBe(true);
    }
    const gridA = JSON.stringify(generate(VOCAB_8, thaiA).grid);
    const gridB = JSON.stringify(generate(VOCAB_8, thaiB).grid);
    expect(gridA === gridB).toBe(false);
  });
});
