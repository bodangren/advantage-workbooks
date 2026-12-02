/**
 * Seeded pseudo-random helpers for the printable activity generators.
 *
 * A printed workbook must stay the same for the same lesson. A lesson has no
 * id field, so the renderer passes the lesson title as the seed. Every
 * generator draws from the factory below, never from an unseeded source.
 */

/** The FNV-1a 32-bit offset basis. */
const FNV_OFFSET_BASIS = 2166136261;

/** The FNV-1a 32-bit prime. */
const FNV_PRIME = 16777619;

/** The count of distinct values in a 32-bit unsigned integer. */
const UINT32_RANGE = 4294967296;

/**
 * Hash a string into an unsigned 32-bit integer with FNV-1a.
 * The hash reads the UTF-16 code units of the text, so a string that differs
 * in length or in its last code unit gets another hash.
 * @param text The text to hash.
 * @returns The unsigned 32-bit hash of the text.
 */
export function hashString(text: string): number {
  let hash = FNV_OFFSET_BASIS;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, FNV_PRIME);
  }
  return hash >>> 0;
}

/**
 * Build a mulberry32 generator from a numeric seed.
 * Each call of the returned function gives the next value in the half-open
 * range [0, 1). The state lives in the closure, so two generators with one
 * seed stay independent of each other.
 * @param seed The numeric seed.
 * @returns A function that gives the next value of the stream.
 */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return function next(): number {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / UINT32_RANGE;
  };
}
