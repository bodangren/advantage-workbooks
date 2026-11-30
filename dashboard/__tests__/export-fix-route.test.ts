import { describe, it, expect, afterEach } from 'vitest';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { inflateRawSync } from 'node:zlib';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/projects/[projectId]/export/route';
import {
  fullLesson,
  secondLesson,
} from '../lib/exporters/__tests__/fixtures/digital-lessons';

/**
 * Phase 4 fix round, W-META (adversarial F1).
 *
 * No module is mocked here. The route, the real filesystem and the real
 * exporters all run against a temporary WORKBOOKS_ROOT, so an incomplete
 * project.json reaches the document title and the SCORM manifest exactly as it
 * does in the product. Every fixture is synthetic English; no lesson or project
 * file under primary/, content/ or ~/Desktop/level-tests/ is opened.
 *
 * The unzip helper reads the central directory, never the local-header sizes.
 * Streamed zips write sizes after the data, so local sizes cannot be trusted.
 */

const END_SIG = Buffer.from([0x50, 0x4b, 0x05, 0x06]);
const CENTRAL_SIG = Buffer.from([0x50, 0x4b, 0x01, 0x02]);
const LOCAL_SIG = Buffer.from([0x50, 0x4b, 0x03, 0x04]);

/** Locate the end-of-central-directory record from the tail of the buffer. */
function findEnd(buffer: Buffer): number {
  const floor = Math.max(0, buffer.length - 22 - 0xffff);
  for (let at = buffer.length - 22; at >= floor; at--) {
    if (buffer.subarray(at, at + 4).equals(END_SIG)) return at;
  }
  throw new Error('ZIP end-of-central-directory signature not found');
}

/** Inflate each entry using central-directory sizes and local offsets. */
function unzip(buffer: Buffer): Map<string, Buffer> {
  const entries = new Map<string, Buffer>();
  const end = findEnd(buffer);
  const count = buffer.readUInt16LE(end + 10);
  let at = buffer.readUInt32LE(end + 16);
  for (let i = 0; i < count; i++) {
    if (!buffer.subarray(at, at + 4).equals(CENTRAL_SIG)) {
      throw new Error(`central header ${i} has no signature`);
    }
    const method = buffer.readUInt16LE(at + 10);
    const compressedSize = buffer.readUInt32LE(at + 20);
    const nameLength = buffer.readUInt16LE(at + 28);
    const extraLength = buffer.readUInt16LE(at + 30);
    const commentLength = buffer.readUInt16LE(at + 32);
    const localOffset = buffer.readUInt32LE(at + 42);
    const name = buffer.subarray(at + 46, at + 46 + nameLength).toString('utf8');
    if (!buffer.subarray(localOffset, localOffset + 4).equals(LOCAL_SIG)) {
      throw new Error(`entry ${name} has no local header`);
    }
    const localNameLength = buffer.readUInt16LE(localOffset + 26);
    const localExtraLength = buffer.readUInt16LE(localOffset + 28);
    const dataStart = localOffset + 30 + localNameLength + localExtraLength;
    const data = buffer.subarray(dataStart, dataStart + compressedSize);
    if (data.length !== compressedSize) throw new Error(`entry ${name} is truncated`);
    let content: Buffer;
    if (method === 0) content = Buffer.from(data);
    else if (method === 8) content = inflateRawSync(data);
    else throw new Error(`entry ${name} uses unsupported method ${method}`);
    if (entries.has(name)) throw new Error(`duplicate zip entry ${name}`);
    entries.set(name, content);
    at += 46 + nameLength + extraLength + commentLength;
  }
  if (entries.size !== count) throw new Error('central directory count mismatch');
  return entries;
}

const PROJECT_ID = 'meta-fix-proj';

type Variant = {
  name: string;
  meta: unknown;
  fallbackSeries: boolean;
  series?: string;
};

/** Six project.json shapes. The last one is a guard that already holds at base. */
const VARIANTS: Variant[] = [
  { name: 'missing seriesName and levelNumber', meta: { cefrLevel: 'A1' }, fallbackSeries: true },
  { name: 'missing levelNumber', meta: { seriesName: 'Origins', cefrLevel: 'A1' }, fallbackSeries: false, series: 'Origins' },
  { name: 'missing seriesName', meta: { levelNumber: '3.1', cefrLevel: 'A1' }, fallbackSeries: true },
  { name: 'non-string seriesName', meta: { seriesName: 2026, levelNumber: '3.1', cefrLevel: 'A1' }, fallbackSeries: true },
  { name: 'array project.json', meta: [], fallbackSeries: true },
  { name: 'numeric levelNumber guard', meta: { seriesName: 'Origins', levelNumber: 3, cefrLevel: 'A1' }, fallbackSeries: false, series: 'Origins' },
];

/** Build a POST request for one format. */
function makeRequest(format: 'html' | 'scorm'): NextRequest {
  return new NextRequest(`http://localhost/api/projects/${PROJECT_ID}/export`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ format }),
  });
}

/** Next.js 16 passes dynamic params as a promise. */
function context() {
  return { params: Promise.resolve({ projectId: PROJECT_ID }) };
}

describe('Phase 4 fix round: incomplete project metadata', () => {
  const roots: string[] = [];
  const savedRoot = process.env.WORKBOOKS_ROOT;

  afterEach(async () => {
    if (savedRoot === undefined) delete process.env.WORKBOOKS_ROOT;
    else process.env.WORKBOOKS_ROOT = savedRoot;
    for (const root of roots.splice(0)) {
      await fs.rm(root, { recursive: true, force: true });
    }
  });

  it('W-META: both formats return 200 with no undefined name for incomplete or wrong-typed metadata', async () => {
    for (const variant of VARIANTS) {
      const root = await fs.mkdtemp(path.join(os.tmpdir(), 'export-meta-fix-'));
      roots.push(root);
      const projectDir = path.join(root, 'primary', PROJECT_ID);
      await fs.mkdir(projectDir, { recursive: true });
      await fs.writeFile(path.join(projectDir, 'project.json'), JSON.stringify(variant.meta));
      await fs.writeFile(path.join(projectDir, '01-First _workbook.json'), JSON.stringify(fullLesson));
      await fs.writeFile(path.join(projectDir, '02-Second _workbook.json'), JSON.stringify(secondLesson));
      process.env.WORKBOOKS_ROOT = root;

      const htmlRes = await POST(makeRequest('html'), context());
      expect(htmlRes.status, `${variant.name}: html status`).toBe(200);
      const html = await htmlRes.text();
      const titleMatch = /<title>([\s\S]*?)<\/title>/.exec(html);
      const title = titleMatch === null ? '' : titleMatch[1];
      expect(title.length, `${variant.name}: non-empty title`).toBeGreaterThan(0);
      expect(title, `${variant.name}: html title`).not.toContain('undefined');
      if (variant.fallbackSeries) {
        expect(title, `${variant.name}: per-field series fallback`).toContain('Reading Advantage');
      } else if (variant.series !== undefined) {
        expect(title, `${variant.name}: series in title`).toContain(variant.series);
      }

      const zipRes = await POST(makeRequest('scorm'), context());
      expect(zipRes.status, `${variant.name}: scorm status`).toBe(200);
      const zip = Buffer.from(await zipRes.arrayBuffer());
      expect(zip.subarray(0, 4), `${variant.name}: zip magic`).toEqual(Buffer.from('PK\x03\x04'));
      const manifest = unzip(zip).get('imsmanifest.xml');
      if (manifest === undefined) throw new Error(`${variant.name}: imsmanifest.xml missing`);
      const manifestText = manifest.toString('utf8');
      expect(manifestText, `${variant.name}: manifest`).not.toContain('undefined');
      expect(manifestText, `${variant.name}: manifest identifier`).toMatch(/identifier="[^"]+"/);
    }
  });
});
