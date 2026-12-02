// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { generateCrossword } from '../crossword-generator';
import type { VocabularyItem } from '@/lib/workbook-schema';
import { VOCAB_8, VOCAB_15, defOfLength, hostile, vocab500 } from './fixtures/vocab';
import { isTight, letterGroups, readRuns } from './fixtures/grid-helpers';

type CrosswordClue = { number: number; word: string; clue: string };
type CrosswordResult = {
  grid: string[][];
  clues_across: CrosswordClue[];
  clues_down: CrosswordClue[];
  width: number;
  height: number;
};

const generate: (vocabulary: VocabularyItem[], seed: string) => CrosswordResult =
  generateCrossword;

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

function clueSource(vocabulary: VocabularyItem[]): Map<string, string> {
  const out = new Map<string, string>();
  for (const entry of vocabulary) {
    const upper = entry.word.trim().toUpperCase();
    if (/^[A-Za-z]{2,}$/.test(entry.word.trim()) && !out.has(upper)) {
      out.set(upper, entry.definition);
    }
  }
  return out;
}

function unicodeSeeds(): string[] {
  let thaiA = '';
  for (let i = 0; i < 8; i += 1) {
    thaiA += String.fromCodePoint(0x0e01 + i);
  }
  let thaiB = '';
  for (let i = 0; i < 7; i += 1) {
    thaiB += String.fromCodePoint(0x0e01 + i);
  }
  thaiB += String.fromCodePoint(0x0e09);
  return [
    thaiA,
    thaiB,
    'caf' + String.fromCharCode(0xe9),
    String.fromCodePoint(0x1f600),
    String.fromCharCode(0xd800),
  ];
}

function checkShape(result: CrosswordResult): void {
  expect(Number.isInteger(result.width)).toBe(true);
  expect(Number.isInteger(result.height)).toBe(true);
  expect(result.width >= 1).toBe(true);
  expect(result.height >= 1).toBe(true);
  expect(result.grid.length === result.height).toBe(true);
  let longest = 0;
  let total = 0;
  for (const clue of [...result.clues_across, ...result.clues_down]) {
    if (clue.word.length > longest) {
      longest = clue.word.length;
    }
    total += clue.word.length;
  }
  for (const row of result.grid) {
    expect(row.length === result.width).toBe(true);
    for (const cell of row) {
      expect(cell === '' || /^[A-Z]$/.test(cell)).toBe(true);
    }
  }
  expect(isTight(result.grid)).toBe(true);
  expect(Math.max(result.width, result.height) >= longest).toBe(true);
  expect(result.width <= total).toBe(true);
  expect(result.height <= total).toBe(true);
}

function checkEntriesMatch(result: CrosswordResult): void {
  const runs = readRuns(result.grid);
  const acrossMapped = result.clues_across.map((c) => ({ number: c.number, word: c.word }));
  const downMapped = result.clues_down.map((c) => ({ number: c.number, word: c.word }));
  expect(acrossMapped).toEqual(runs.across);
  expect(downMapped).toEqual(runs.down);
  for (const list of [result.clues_across, result.clues_down]) {
    let prev = 0;
    for (const clue of list) {
      expect(Number.isInteger(clue.number)).toBe(true);
      expect(clue.number >= 1).toBe(true);
      expect(clue.number > prev).toBe(true);
      prev = clue.number;
      expect(typeof clue.word === 'string').toBe(true);
      expect(typeof clue.clue === 'string').toBe(true);
    }
  }
}

describe('crossword CW0 helper control', () => {
  it('reads a hand grid with one across and one down entry', () => {
    const grid = [
      ['C', 'A', 'T'],
      ['', 'R', ''],
      ['', 'T', ''],
    ];
    const runs = readRuns(grid);
    expect(runs.across).toEqual([{ number: 1, word: 'CAT' }]);
    expect(runs.down).toEqual([{ number: 2, word: 'ART' }]);
  });

  it('finds no down run in parallel words', () => {
    const grid = [
      ['C', 'A', 'T'],
      ['', '', ''],
      ['D', 'O', 'G'],
    ];
    const runs = readRuns(grid);
    expect(runs.across).toEqual([
      { number: 1, word: 'CAT' },
      { number: 2, word: 'DOG' },
    ]);
    expect(runs.down).toEqual([]);
  });

  it('counts two letter groups and rejects a loose grid', () => {
    expect(letterGroups([['A', '', 'B']]) === 2).toBe(true);
    expect(isTight([['A', 'B', ''], ['C', 'D', '']])).toBe(false);
    expect(isTight([['A', 'B'], ['C', 'D']])).toBe(true);
  });
});

describe('crossword CW1 shape', () => {
  it('holds the shape contract on both vocabularies', () => {
    expect(VOCAB_8.length > 0).toBe(true);
    expect(VOCAB_15.length > 0).toBe(true);
    expect(SEEDS.length === 25).toBe(true);
    for (const vocab of [VOCAB_8, VOCAB_15]) {
      for (const seed of SEEDS) {
        checkShape(generate(vocab, seed));
      }
    }
  });
});

describe('crossword CW2 entries match the grid', () => {
  it('lists exactly the maximal runs in order', () => {
    expect(VOCAB_8.length > 0).toBe(true);
    expect(SEEDS.length === 25).toBe(true);
    for (const vocab of [VOCAB_8, VOCAB_15]) {
      for (const seed of SEEDS) {
        checkEntriesMatch(generate(vocab, seed));
      }
    }
  });
});

describe('crossword CW3 vocabulary only', () => {
  it('lists eligible words once with the longest word across', () => {
    expect(VOCAB_8.length > 0).toBe(true);
    expect(SEEDS.length === 25).toBe(true);
    const allowed = eligibleSet(VOCAB_8);
    let total = 0;
    let acrossHasLongest = 0;
    for (const seed of SEEDS) {
      const result = generate(VOCAB_8, seed);
      const words = [...result.clues_across, ...result.clues_down].map((c) => c.word);
      expect(words.length >= 2).toBe(true);
      total += words.length;
      const seen = new Set<string>();
      for (const w of words) {
        expect(allowed.has(w)).toBe(true);
        expect(seen.has(w)).toBe(false);
        seen.add(w);
      }
      const acrossWords = result.clues_across.map((c) => c.word);
      expect(acrossWords.indexOf('TELESCOPE') >= 0).toBe(true);
      acrossHasLongest += 1;
      if (words.length >= 2) {
        expect(result.clues_down.length >= 1).toBe(true);
      }
    }
    expect(total / SEEDS.length >= 4).toBe(true);
    expect(acrossHasLongest === SEEDS.length).toBe(true);
  });

  it('rejects a clue word outside the vocabulary', () => {
    const result = generate(VOCAB_8, SEEDS[0] ?? 'seed-0');
    for (const clue of [...result.clues_across, ...result.clues_down]) {
      expect(/^[A-Z]{2,}$/.test(clue.word)).toBe(true);
    }
  });
});

describe('crossword CW4 connected', () => {
  it('keeps one connected letter group', () => {
    expect(VOCAB_8.length > 0).toBe(true);
    expect(SEEDS.length === 25).toBe(true);
    for (const vocab of [VOCAB_8, VOCAB_15]) {
      for (const seed of SEEDS) {
        expect(letterGroups(generate(vocab, seed).grid) === 1).toBe(true);
      }
    }
  });
});

describe('crossword CW5 clues', () => {
  it('cuts long clues at sixty characters', () => {
    const cases: Array<[number, number]> = [
      [59, 59],
      [60, 60],
      [61, 60],
      [120, 60],
    ];
    for (const [n, expectedLength] of cases) {
      const definition = defOfLength(n);
      const vocab: VocabularyItem[] = [{ word: 'planet', definition }];
      const result = generate(vocab, 'seed-0');
      const clue = result.clues_across[0]?.clue;
      expect(clue === definition.slice(0, 60)).toBe(true);
      expect((clue ?? '').length === expectedLength).toBe(true);
    }
  });

  it('keeps clue text raw and complete', () => {
    const special = '<b>"A" & \'B\'</b>';
    const first = generate([{ word: 'planet', definition: special }], 'seed-0');
    expect(first.clues_across[0]?.clue === special).toBe(true);
    const padded = '  padded  ';
    const second = generate([{ word: 'planet', definition: padded }], 'seed-0');
    expect(second.clues_across[0]?.clue === padded).toBe(true);
    const empty = generate([{ word: 'planet', definition: '' }], 'seed-0');
    expect(empty.clues_across[0]?.clue === '').toBe(true);
  });

  it('takes each clue from its own definition cut at sixty', () => {
    expect(VOCAB_8.length > 0).toBe(true);
    const sources = clueSource(VOCAB_8);
    const result = generate(VOCAB_8, 'seed-3');
    expect(result.clues_across.length + result.clues_down.length > 0).toBe(true);
    for (const clue of [...result.clues_across, ...result.clues_down]) {
      const source = sources.get(clue.word) ?? '';
      expect(clue.clue === source.slice(0, 60)).toBe(true);
      expect(clue.clue === 'not-a-clue-marker').toBe(false);
    }
  });
});

describe('crossword CW6 empty and tiny', () => {
  it('returns an empty grid for empty input', () => {
    const result = generate([], 'seed-0');
    expect(result).toEqual({ grid: [], clues_across: [], clues_down: [], width: 0, height: 0 });
  });

  it('returns an empty grid when every word is skipped', () => {
    const vocab: VocabularyItem[] = [
      { word: '', definition: 'd1' },
      { word: 'a', definition: 'd2' },
      { word: 'ice cream', definition: 'd3' },
    ];
    const result = generate(vocab, 'seed-0');
    expect(result).toEqual({ grid: [], clues_across: [], clues_down: [], width: 0, height: 0 });
  });

  it('places one word across with number one', () => {
    const result = generate([{ word: 'planet', definition: 'A large body' }], 'seed-0');
    expect(result.grid).toEqual([['P', 'L', 'A', 'N', 'E', 'T']]);
    expect(result.width === 6).toBe(true);
    expect(result.height === 1).toBe(true);
    expect(result.clues_across.length === 1).toBe(true);
    expect(result.clues_across[0]?.word === 'PLANET').toBe(true);
    expect(result.clues_across[0]?.number === 1).toBe(true);
    expect(result.clues_down).toEqual([]);
  });

  it('skips a word with no shared letter', () => {
    const vocab: VocabularyItem[] = [
      { word: 'planet', definition: 'A large body' },
      { word: 'fudgy', definition: 'Like soft chocolate' },
    ];
    const result = generate(vocab, 'seed-0');
    const words = [...result.clues_across, ...result.clues_down].map((c) => c.word);
    expect(words.indexOf('FUDGY') === -1).toBe(true);
    expect(words.indexOf('PLANET') >= 0).toBe(true);
    const allowed = new Set(['P', 'L', 'A', 'N', 'E', 'T']);
    for (const row of result.grid) {
      for (const cell of row) {
        if (cell !== '') {
          expect(allowed.has(cell)).toBe(true);
        }
      }
    }
  });
});

describe('crossword CW7 determinism', () => {
  it('gives equal output for two calls, a clone, and a repeated call', () => {
    const first = generate(VOCAB_8, 'seed-5');
    const second = generate(VOCAB_8, 'seed-5');
    expect(second).toEqual(first);
    expect(generate(clone(VOCAB_8), 'seed-5')).toEqual(first);
    const other = generate(VOCAB_8, 'seed-6');
    expect(other === first).toBe(false);
    expect(generate(VOCAB_8, 'seed-5')).toEqual(first);
    expect(JSON.stringify(other) === JSON.stringify(first)).toBe(false);
  });

  it('gives equal output under two fake system times', () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date('2001-01-01T00:00:00Z'));
      const early = generate(VOCAB_8, 'seed-5');
      vi.setSystemTime(new Date('2041-06-15T00:00:00Z'));
      const late = generate(VOCAB_8, 'seed-5');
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
      const result = generate(VOCAB_8, 'seed-5');
      expect(result.clues_across.length + result.clues_down.length > 0).toBe(true);
      expect(spy).not.toHaveBeenCalled();
    } finally {
      spy.mockRestore();
    }
    const frozen = deepFreeze(clone(VOCAB_8));
    const before = JSON.stringify(frozen);
    const result = generate(frozen, 'seed-5');
    expect(JSON.stringify(frozen) === before).toBe(true);
    expect(result.clues_across.length > 0).toBe(true);
  });
});

describe('crossword CW8 seeds vary', () => {
  it('gives two or more distinct grids over the seed set', () => {
    expect(VOCAB_8.length > 0).toBe(true);
    expect(SEEDS.length === 25).toBe(true);
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      seen.add(JSON.stringify(generate(VOCAB_8, seed).grid));
    }
    expect(seen.size >= 2).toBe(true);
  });
});

describe('crossword CW9 hostile', () => {
  it('keeps only eligible words once', () => {
    const vocab = hostile();
    expect(vocab.length > 0).toBe(true);
    const result = generate(vocab, 'seed-0');
    checkShape(result);
    checkEntriesMatch(result);
    expect(letterGroups(result.grid) === 1).toBe(true);
    const allowed = new Set(['STAR', 'PLANET', 'MOON']);
    const words = [...result.clues_across, ...result.clues_down].map((c) => c.word);
    const seen = new Set<string>();
    for (const w of words) {
      expect(allowed.has(w)).toBe(true);
      expect(seen.has(w)).toBe(false);
      seen.add(w);
    }
    expect(words.indexOf('STAR') >= 0).toBe(true);
    const starClue = [...result.clues_across, ...result.clues_down].find((c) => c.word === 'STAR');
    expect(starClue?.clue === 'first star definition').toBe(true);
  });

  it('handles object key words and a long word', () => {
    const first = generate([{ word: 'valueOf', definition: 'd1' }], 'seed-0');
    const firstWords = [...first.clues_across, ...first.clues_down].map((c) => c.word);
    expect(firstWords.indexOf('VALUEOF') >= 0).toBe(true);
    const second = generate([{ word: 'toString', definition: 'd2' }], 'seed-0');
    const secondWords = [...second.clues_across, ...second.clues_down].map((c) => c.word);
    expect(secondWords.indexOf('TOSTRING') >= 0).toBe(true);
    let long = '';
    for (let i = 0; i < 200; i += 1) {
      long += 'a';
    }
    const third = generate([{ word: long, definition: 'long definition' }], 'seed-0');
    expect(third.width >= 1).toBe(true);
    for (const row of third.grid) {
      expect(row.length === third.width).toBe(true);
    }
  });
});

describe('crossword CW10 scale', () => {
  it('handles five hundred words inside the default timeout', () => {
    const vocab = vocab500();
    expect(vocab.length === 500).toBe(true);
    const result = generate(vocab, 'seed-0');
    checkShape(result);
    checkEntriesMatch(result);
  });
});

describe('crossword CW11 unicode seed', () => {
  it('gives equal grids for two calls with each unicode seed', () => {
    const seeds = unicodeSeeds();
    expect(seeds.length > 0).toBe(true);
    for (const seed of seeds) {
      const first = generate(VOCAB_8, seed);
      const second = generate(VOCAB_8, seed);
      expect(JSON.stringify(second) === JSON.stringify(first)).toBe(true);
    }
  });
});
