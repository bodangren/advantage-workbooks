import { inflateRawSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import type { WorkbookLesson } from '../../workbook-schema';
import { generateStandaloneHtml } from '../html-exporter';
import { generateScormPackage } from '../scorm-exporter';
import { makeLesson, makeProjectMeta } from './fixtures/digital-lessons';

/**
 * The digital exports ignore `section_order` (spec non-goal, test-strategy 6.11, groups E1 to E3).
 * This file passes from the start and pins the non-goal. The SCORM zip entries carry the current
 * time, so the test compares the entry names and the entry contents, not the zip bytes.
 */

const WITH_ORDER = [
  makeLesson({ lesson_title: 'First Ordered Lesson', section_order: ['crossword', 'word-search', 'read-the-article'] }),
  makeLesson({ lesson_title: 'Second Ordered Lesson', section_order: ['comprehension-check', 'read-the-article'], comprehension_questions: [{ number: 1, question: 'Ready?', options: ['yes', 'no'] }] }),
];

/** The same lessons without the field. */
const WITHOUT_ORDER: WorkbookLesson[] = WITH_ORDER.map((lesson) => {
  const copy = { ...lesson };
  delete copy.section_order;
  return copy;
});

const END_SIG = Buffer.from([0x50, 0x4b, 0x05, 0x06]);

/**
 * Inflate every zip entry using the central directory.
 * @param buffer The in-memory zip.
 * @returns A map of entry name to inflated bytes.
 */
function unzip(buffer: Buffer): Map<string, Buffer> {
  const entries = new Map<string, Buffer>();
  let end = buffer.length - 22;
  while (end >= 0 && !buffer.subarray(end, end + 4).equals(END_SIG)) end -= 1;
  if (end < 0) throw new Error('ZIP end-of-central-directory signature not found');
  const count = buffer.readUInt16LE(end + 10);
  let at = buffer.readUInt32LE(end + 16);
  for (let i = 0; i < count; i += 1) {
    const method = buffer.readUInt16LE(at + 10);
    const compressedSize = buffer.readUInt32LE(at + 20);
    const nameLength = buffer.readUInt16LE(at + 28);
    const extraLength = buffer.readUInt16LE(at + 30);
    const commentLength = buffer.readUInt16LE(at + 32);
    const localOffset = buffer.readUInt32LE(at + 42);
    const name = buffer.subarray(at + 46, at + 46 + nameLength).toString('utf8');
    const dataStart = localOffset + 30 + buffer.readUInt16LE(localOffset + 26) + buffer.readUInt16LE(localOffset + 28);
    const data = buffer.subarray(dataStart, dataStart + compressedSize);
    if (method === 0) entries.set(name, Buffer.from(data));
    else if (method === 8) entries.set(name, inflateRawSync(data));
    else throw new Error(`entry ${name} uses unsupported method ${method}`);
    at += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

/** True when a text holds a marker of the print activity pages or the field name. */
function holdsNewType(text: string): boolean {
  return /crossword-grid|word-search-grid|section_order/.test(text);
}

describe('digital exports ignore section_order', () => {
  it('E1 gives the same standalone HTML with and without section_order', () => {
    const meta = makeProjectMeta();
    expect(generateStandaloneHtml([WITH_ORDER[0]], meta) === generateStandaloneHtml([WITHOUT_ORDER[0]], meta), 'one lesson').toBe(true);
    expect(generateStandaloneHtml(WITH_ORDER, meta) === generateStandaloneHtml(WITHOUT_ORDER, meta), 'two lessons').toBe(true);
  });

  it('E2 gives the same SCORM entries with and without section_order', async () => {
    const meta = makeProjectMeta();
    const withOrder = unzip(await generateScormPackage(WITH_ORDER, meta));
    const without = unzip(await generateScormPackage(WITHOUT_ORDER, meta));
    expect(withOrder.size > 0, 'entries found').toBe(true);
    expect([...withOrder.keys()].sort()).toEqual([...without.keys()].sort());
    for (const [name, content] of withOrder) {
      expect(content.equals(without.get(name) ?? Buffer.alloc(0)), `entry ${name}`).toBe(true);
    }
  });

  it('E3 prints no new activity page and no section_order text', async () => {
    const meta = makeProjectMeta();
    expect(holdsNewType(generateStandaloneHtml(WITH_ORDER, meta)), 'standalone html').toBe(false);
    const entries = unzip(await generateScormPackage(WITH_ORDER, meta));
    for (const [name, content] of entries) {
      expect(holdsNewType(content.toString('utf8')), `entry ${name}`).toBe(false);
    }
    // Controls: the detector flags a marker, and the output changes with another title.
    expect(holdsNewType('<table class="crossword-grid"></table>')).toBe(true);
    expect(holdsNewType('{"section_order":[]}')).toBe(true);
    const other = [{ ...WITH_ORDER[0], lesson_title: 'Another Title' }, WITH_ORDER[1]];
    expect(generateStandaloneHtml(other, meta) === generateStandaloneHtml(WITH_ORDER, meta), 'a changed title changes the output').toBe(false);
  });
});
