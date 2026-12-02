// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { hashString, mulberry32 } from '../seeded-random';

const hash: (text: string) => number = hashString;
const factory: (seed: number) => () => number = mulberry32;

function referenceMulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function thaiTitle(start: number, length: number): string {
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += String.fromCodePoint(start + i);
  }
  return out;
}

describe('seeded-random SR1 stream and isolation', () => {
  it('gives the same sequence for two generators with one seed', () => {
    const seeds = [0, 1, 42, 4294967295];
    expect(seeds.length > 0).toBe(true);
    for (const s of seeds) {
      const first = factory(s);
      const second = factory(s);
      for (let i = 0; i < 20; i += 1) {
        expect(first() === second()).toBe(true);
      }
    }
  });

  it('keeps generators independent when drawn in turn', () => {
    const fresh = factory(7);
    const left = factory(7);
    const right = factory(7);
    const expected: number[] = [];
    for (let i = 0; i < 10; i += 1) {
      expected.push(fresh());
    }
    const leftValues: number[] = [];
    const rightValues: number[] = [];
    for (let i = 0; i < 10; i += 1) {
      leftValues.push(left());
      rightValues.push(right());
    }
    expect(leftValues).toEqual(expected);
    expect(rightValues).toEqual(expected);
  });
});

describe('seeded-random SR2 seeds differ', () => {
  it('gives different sequences for different seeds', () => {
    const pairs: Array<[number, number]> = [
      [0, 1],
      [1, 2],
      [42, 43],
      [2147483648, 2147483649],
    ];
    expect(pairs.length > 0).toBe(true);
    for (const [aSeed, bSeed] of pairs) {
      const a = factory(aSeed);
      const b = factory(bSeed);
      expect(a() === b()).toBe(false);
      let differs = false;
      const aAgain = factory(aSeed);
      const bAgain = factory(bSeed);
      for (let i = 0; i < 20; i += 1) {
        if (aAgain() !== bAgain()) {
          differs = true;
        }
      }
      expect(differs).toBe(true);
    }
  });
});

describe('seeded-random SR3 range and spread', () => {
  it('draws numbers in range with spread', () => {
    const gen = factory(7);
    const seen = new Set<number>();
    for (let i = 0; i < 1000; i += 1) {
      const v = gen();
      expect(typeof v === 'number').toBe(true);
      expect(v >= 0 && v < 1).toBe(true);
      seen.add(v);
    }
    expect(seen.size >= 990).toBe(true);
  });

  it('has a mean near one half over many draws', () => {
    const gen = factory(8);
    let total = 0;
    const count = 10000;
    for (let i = 0; i < count; i += 1) {
      total += gen();
    }
    const mean = total / count;
    expect(mean > 0.45 && mean < 0.55).toBe(true);
  });
});

describe('seeded-random SR4 known values', () => {
  it('matches the inline reference for one hundred values', () => {
    const seeds = [0, 1, 42, 7, 4294967295];
    expect(seeds.length > 0).toBe(true);
    for (const s of seeds) {
      const real = factory(s);
      const ref = referenceMulberry32(s);
      for (let i = 0; i < 100; i += 1) {
        expect(real() === ref()).toBe(true);
      }
    }
  });

  it('matches the literal anchors', () => {
    const scale = 4294967296;
    const gen0 = factory(0);
    expect(Math.round(gen0() * scale) === 1144304738).toBe(true);
    expect(Math.round(gen0() * scale) === 1416247).toBe(true);
    expect(Math.round(gen0() * scale) === 958946056).toBe(true);
    const gen1 = factory(1);
    expect(Math.round(gen1() * scale) === 2693262067).toBe(true);
    expect(Math.round(gen1() * scale) === 11749833).toBe(true);
    expect(Math.round(gen1() * scale) === 2265367787).toBe(true);
    const genMax = factory(4294967295);
    expect(Math.round(genMax() * scale) === 3850105811).toBe(true);
    expect(Math.round(genMax() * scale) === 813802916).toBe(true);
    expect(Math.round(genMax() * scale) === 3073704848).toBe(true);
  });
});

describe('seeded-random SR5 hash contract', () => {
  it('returns an unsigned integer in range', () => {
    for (const text of ['', 'a', 'foobar', 'Lesson 1']) {
      const h = hash(text);
      expect(Number.isInteger(h)).toBe(true);
      expect(h >= 0 && h <= 4294967295).toBe(true);
    }
  });

  it('matches the three known vectors', () => {
    expect(hash('') === 2166136261).toBe(true);
    expect(hash('a') === 3826002220).toBe(true);
    expect(hash('foobar') === 3214735720).toBe(true);
  });

  it('differs for near pairs and repeats for one input', () => {
    expect(hash('ab') === hash('ba')).toBe(false);
    expect(hash('a') === hash('b')).toBe(false);
    expect(hash('Lesson 1') === hash('lesson 1')).toBe(false);
    expect(hash('Lesson 1') === hash('Lesson 1 ')).toBe(false);
    const longA = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaX';
    const longB = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaY';
    expect(longA.length === 40).toBe(true);
    expect(longB.length === 40).toBe(true);
    expect(hash(longA) === hash(longB)).toBe(false);
    expect(hash('repeat-me') === hash('repeat-me')).toBe(true);
  });
});

describe('seeded-random SR6 unicode seeds', () => {
  it('hashes non-ascii seeds from numbers without throwing', () => {
    const thaiA = thaiTitle(0x0e01, 8);
    const thaiB = thaiTitle(0x0e01, 7) + String.fromCodePoint(0x0e09);
    const withAccent = 'caf' + String.fromCharCode(0xe9);
    const emojiA = String.fromCodePoint(0x1f600);
    const emojiB = String.fromCodePoint(0x1f601);
    const lone = String.fromCharCode(0xd800);
    const inputs = [thaiA, thaiB, withAccent, emojiA, emojiB, lone, ''];
    expect(inputs.length > 0).toBe(true);
    for (const text of inputs) {
      const h = hash(text);
      expect(Number.isInteger(h)).toBe(true);
      expect(h >= 0 && h <= 4294967295).toBe(true);
      expect(hash(text) === h).toBe(true);
    }
  });

  it('differs across unicode pairs', () => {
    const thaiA = thaiTitle(0x0e01, 8);
    const thaiB = thaiTitle(0x0e01, 7) + String.fromCodePoint(0x0e09);
    expect(hash(thaiA) === hash(thaiB)).toBe(false);
    expect(hash(thaiA) === hash('')).toBe(false);
    const withAccent = 'caf' + String.fromCharCode(0xe9);
    expect(hash(withAccent) === hash('cafi')).toBe(false);
    expect(hash(withAccent) === hash('caf')).toBe(false);
    const emojiA = String.fromCodePoint(0x1f600);
    const emojiB = String.fromCodePoint(0x1f601);
    expect(hash(emojiA) === hash(emojiB)).toBe(false);
  });
});

describe('seeded-random SR7 no hidden source', () => {
  it('never calls the global random source', () => {
    expect(typeof Math.random).toBe('function');
    const spy = vi.spyOn(Math, 'random').mockImplementation(() => {
      throw new Error('unseeded source used');
    });
    try {
      hash('probe-value');
      const gen = factory(99);
      for (let i = 0; i < 100; i += 1) {
        gen();
      }
      expect(spy).not.toHaveBeenCalled();
    } finally {
      spy.mockRestore();
    }
  });
});
