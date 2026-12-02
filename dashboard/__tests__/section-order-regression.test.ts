import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderLessonTemplate, renderMultipleLessons } from '../lib/template-renderer';
import type { WorkbookLesson } from '../lib/workbook-schema';
import { ABSENT, GUARD_CASES, type GuardCase } from './fixtures/section-order-lessons';

/**
 * Byte-equality guard of Phase 3 (track advanced_layout_component_customization_20260408).
 * Each case renders through the real renderer, and the sha256 of the exact output string must equal
 * the stored hash. The guard passes before the partial split and after it. A failure shows the key
 * and two hex digests, never the HTML (the templates hold Thai text). Nothing here writes the hash file.
 */

const HASH_FILE = path.join(process.cwd(), '__tests__', 'fixtures', 'section-order-hashes.json');

/** The output must be longer than this, so a thrown message or an empty page cannot pass. */
const MIN_LENGTH = 10000;

const STORED: Record<string, string> = JSON.parse(fs.readFileSync(HASH_FILE, 'utf8'));

function sha256(text: string): string {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

/** Render one case with the options that the case holds. */
async function renderCase(guard: GuardCase): Promise<string> {
  if (guard.kind === 'multi') {
    return renderMultipleLessons(guard.lessons, guard.options);
  }
  return renderLessonTemplate(guard.lessons[0], guard.options);
}

/** A lesson with no `section_order` key at all. */
function withoutKey(lesson: WorkbookLesson): WorkbookLesson {
  const copy = { ...lesson };
  delete copy.section_order;
  return copy;
}

describe('section-order byte-equality guard', () => {
  it('has a stored hash for every case and a case for every stored hash', () => {
    const caseKeys = GUARD_CASES.map((guard) => guard.key);
    expect(caseKeys.length, 'case count').toBeGreaterThan(0);
    expect(new Set(caseKeys).size, 'case keys are unique').toBe(caseKeys.length);
    expect(Object.keys(STORED).sort()).toEqual([...caseKeys].sort());
    for (const key of caseKeys) {
      expect(STORED[key], `stored hash of ${key}`).toMatch(/^[0-9a-f]{64}$/);
    }
  });

  it('keeps the lesson that has no section_order as an own property set to undefined', () => {
    expect(Object.prototype.hasOwnProperty.call(ABSENT, 'section_order')).toBe(true);
    expect(ABSENT.section_order).toBeUndefined();
  });

  it('renders every case to the stored bytes, in one process and in table order', async () => {
    const mismatched: string[] = [];
    for (const guard of GUARD_CASES) {
      const html = await renderCase(guard);
      expect(html.length > MIN_LENGTH, `${guard.key} output length`).toBe(true);
      for (const lesson of guard.lessons) {
        expect(html.includes(lesson.lesson_title), `${guard.key} holds the title of ${lesson.lesson_title}`).toBe(true);
      }
      const digest = sha256(html);
      if (digest !== STORED[guard.key]) {
        mismatched.push(`${guard.key} expected ${STORED[guard.key]} actual ${digest}`);
      }
    }
    expect(mismatched).toEqual([]);
  });

  it.each(GUARD_CASES.map((guard) => [guard.key, guard] as const))('matches the stored hash: %s', async (key, guard) => {
    const digest = sha256(await renderCase(guard));
    expect(digest, key).toBe(STORED[key]);
  });

  it.each([['primary'], ['secondary'], ['chibi-quest']] as const)('renders the lesson with an undefined section_order like the lesson without the key: %s', async (variant) => {
    const guard = GUARD_CASES.find((candidate) => candidate.key === `ABSENT/${variant}`);
    expect(guard, `case ABSENT/${variant}`).toBeDefined();
    const withUndefined = await renderLessonTemplate(ABSENT, guard!.options);
    const withoutIt = await renderLessonTemplate(withoutKey(ABSENT), guard!.options);
    expect(withUndefined === withoutIt, `ABSENT/${variant} equal without the key`).toBe(true);
    expect(sha256(withoutIt), `ABSENT/${variant}`).toBe(STORED[`ABSENT/${variant}`]);
  });
});
