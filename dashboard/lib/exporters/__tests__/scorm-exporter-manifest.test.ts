import { inflateRawSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { generateScormPackage } from '../scorm-exporter';
import { fullLesson, makeProjectMeta, secondLesson } from './fixtures/digital-lessons';

/**
 * Task 4 guards N1 and N2. The identifiers and organization titles are already
 * pinned by Task 1 group Z6, so these rows pass after Green. At Red every row
 * fails on the unresolved ../scorm-exporter import, the same first reason as
 * the main test file. No product file is written by this role.
 */

const END_SIG = Buffer.from([0x50, 0x4b, 0x05, 0x06]);
const CENTRAL_SIG = Buffer.from([0x50, 0x4b, 0x01, 0x02]);
const LOCAL_SIG = Buffer.from([0x50, 0x4b, 0x03, 0x04]);

/** Test-only reader: central-directory sizes, never local-header sizes. */
function unzip(buffer: Buffer): Map<string, Buffer> {
  const entries = new Map<string, Buffer>();
  let end = -1;
  for (let at = buffer.length - 22; at >= Math.max(0, buffer.length - 22 - 0xffff); at--) {
    if (buffer.subarray(at, at + 4).equals(END_SIG)) { end = at; break; }
  }
  if (end < 0) { throw new Error('ZIP end-of-central-directory signature not found'); }
  const count = buffer.readUInt16LE(end + 10);
  let at = buffer.readUInt32LE(end + 16);
  for (let i = 0; i < count; i++) {
    if (!buffer.subarray(at, at + 4).equals(CENTRAL_SIG)) { throw new Error('bad central header'); }
    const method = buffer.readUInt16LE(at + 10);
    const size = buffer.readUInt32LE(at + 20);
    const nameLength = buffer.readUInt16LE(at + 28);
    const extraLength = buffer.readUInt16LE(at + 30);
    const commentLength = buffer.readUInt16LE(at + 32);
    const local = buffer.readUInt32LE(at + 42);
    const name = buffer.subarray(at + 46, at + 46 + nameLength).toString('utf8');
    if (!buffer.subarray(local, local + 4).equals(LOCAL_SIG)) { throw new Error('bad local header'); }
    const start = local + 30 + buffer.readUInt16LE(local + 26) + buffer.readUInt16LE(local + 28);
    const raw = buffer.subarray(start, start + size);
    if (raw.length !== size) { throw new Error('truncated entry'); }
    if (method !== 0 && method !== 8) { throw new Error('unsupported compression method'); }
    const content = method === 0 ? Buffer.from(raw) : inflateRawSync(raw);
    if (entries.has(name)) { throw new Error(`duplicate entry ${name}`); }
    entries.set(name, content);
    at += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

function parseManifest(source: string): Document {
  const doc = new DOMParser().parseFromString(source, 'application/xml');
  if (doc.getElementsByTagName('parsererror').length > 0) {
    throw new Error('manifest parsererror');
  }
  return doc;
}

async function manifestFor(seriesName: string, levelNumber: string): Promise<Document> {
  const meta = makeProjectMeta({ seriesName, levelNumber });
  const buffer = await generateScormPackage([fullLesson, secondLesson], meta);
  const manifest = unzip(buffer).get('imsmanifest.xml');
  if (!manifest) { throw new Error('imsmanifest.xml missing'); }
  return parseManifest(manifest.toString('utf8'));
}

describe('scorm-exporter manifest names', () => {
  it('N1: the identifier joins seriesName and levelNumber with spaces as hyphens', async () => {
    const shortName = await manifestFor('Origins', '3.1');
    expect(shortName.documentElement.getAttribute('identifier')).toBe('Origins-3.1');
    const twoWord = await manifestFor('Origins Advanced', '4.2');
    expect(twoWord.documentElement.getAttribute('identifier')).toBe('Origins-Advanced-4.2');
    expect(twoWord.documentElement.getAttribute('identifier')).not.toContain(' ');
  });

  it('N2: the organization title equals seriesName, including a two-word name', async () => {
    for (const name of ['Origins', 'Origins Advanced']) {
      const doc = await manifestFor(name, '4.2');
      const organization = doc.getElementsByTagName('organization')[0];
      expect(organization).toBeTruthy();
      expect(organization.getElementsByTagName('title')[0]?.textContent).toBe(name);
    }
  });
});
