import { spawnSync } from 'node:child_process';
import { accessSync, constants as fsConstants, readFileSync } from 'node:fs';
import path from 'node:path';
import { inflateRawSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { generateScormPackage } from '../scorm-exporter';
import { fullLesson, makeProjectMeta, secondLesson } from './fixtures/digital-lessons';

/**
 * Task 5 guards S1 to S3. The DOMParser structure rows are the always-on
 * well-formedness and structure floor. xmllint is absent on this host; its row
 * records "not run (absent)" and never skips (strategy Q3 / D15). The external
 * ADL XSD or SCORM Cloud check is manual and stays "not run".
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

/** All required SCORM 1.2 content-package structure faults in one document. */
function structureViolations(doc: Document): string[] {
  const problems: string[] = [];
  const root = doc.documentElement;
  if (!root || root.tagName !== 'manifest') { problems.push('manifest root'); return problems; }
  if (!root.getAttribute('identifier')) { problems.push('manifest identifier'); }
  if (!root.getAttribute('xmlns')) { problems.push('xmlns'); }
  if (!root.getAttribute('xmlns:adlcp')) { problems.push('xmlns:adlcp'); }
  const schema = doc.getElementsByTagName('schema')[0];
  if (!schema || !(schema.textContent ?? '').trim()) { problems.push('schema'); }
  const version = doc.getElementsByTagName('schemaversion')[0];
  if (!version || (version.textContent ?? '').trim() !== '1.2') { problems.push('schemaversion'); }
  const organizations = doc.getElementsByTagName('organizations');
  const organization = organizations.length
    ? organizations[0].getElementsByTagName('organization')
    : [];
  const items = organization.length ? organization[0].getElementsByTagName('item') : [];
  if (!organizations.length || !organization.length || !items.length) {
    problems.push('organizations/organization/item');
  }
  for (const item of Array.from(items)) {
    if (!item.getAttribute('identifierref')) { problems.push('item identifierref'); }
  }
  const resources = doc.getElementsByTagName('resource');
  if (!resources.length) { problems.push('resources/resource'); }
  for (const resource of Array.from(resources)) {
    if (resource.getAttribute('adlcp:scormtype') !== 'sco') { problems.push('resource scormtype'); }
    if (!resource.getAttribute('href')) { problems.push('resource href'); }
  }
  return problems;
}

/** A parser error counts as a structure violation instead of an empty tree. */
function violationsFor(source: string): string[] {
  const doc = new DOMParser().parseFromString(source, 'application/xml');
  if (doc.getElementsByTagName('parsererror').length > 0) { return ['parsererror']; }
  return structureViolations(doc);
}

async function validManifest(): Promise<string> {
  const buffer = await generateScormPackage(
    [fullLesson, secondLesson],
    makeProjectMeta(),
  );
  const manifest = unzip(buffer).get('imsmanifest.xml');
  if (!manifest) { throw new Error('imsmanifest.xml missing'); }
  return manifest.toString('utf8');
}

/** Read-only executable lookup; no install and no write to the host. */
function findXmllint(): { executable: string | null; reason: string | null } {
  let blocked = '';
  for (const dir of (process.env.PATH ?? '').split(path.delimiter).filter(Boolean)) {
    const candidate = path.join(dir, 'xmllint');
    try {
      accessSync(candidate, fsConstants.F_OK);
    } catch {
      continue;
    }
    try {
      accessSync(candidate, fsConstants.X_OK);
      return { executable: candidate, reason: null };
    } catch (error) {
      blocked = `${(error as NodeJS.ErrnoException).code ?? 'EACCES'}: ${candidate}`;
    }
  }
  if (blocked) { return { executable: null, reason: `xmllint: not run (${blocked})` }; }
  return { executable: null, reason: 'xmllint: not run (absent)' };
}

describe('scorm-exporter manifest structure', () => {
  it('S1: the DOMParser rows reject each of three broken manifests', async () => {
    const good = await validManifest();
    expect(violationsFor(good)).toEqual([]);

    const noAdlcp = good.replace(/\s+xmlns:adlcp="[^"]*"/, '');
    expect(noAdlcp).not.toBe(good);
    expect(violationsFor(noAdlcp).length).toBeGreaterThan(0);

    const noVersion = good.replace(/<schemaversion>[^<]*<\/schemaversion>/, '');
    expect(noVersion).not.toBe(good);
    expect(violationsFor(noVersion)).toContain('schemaversion');

    const noRef = good.replace(/\s+identifierref="[^"]*"/, '');
    expect(noRef).not.toBe(good);
    expect(violationsFor(noRef).length).toBeGreaterThan(0);
  });

  it('S2: checks xmllint read only and keeps the DOMParser rows always on', async () => {
    const good = await validManifest();
    expect(violationsFor(good)).toEqual([]);
    const found = findXmllint();
    if (!found.executable) {
      console.log(found.reason ?? 'xmllint: not run (absent)');
      expect(violationsFor(good)).toEqual([]);
      return;
    }
    const check = spawnSync(found.executable, ['--noout'], { input: good, encoding: 'utf8' });
    if (check.error) {
      const code = (check.error as NodeJS.ErrnoException).code;
      if (code === 'EACCES') {
        console.log(`xmllint: not run (${code}: ${found.executable})`);
        expect(violationsFor(good)).toEqual([]);
        return;
      }
      throw check.error;
    }
    expect(check.status).toBe(0);
  });

  it('S3: records the manual XSD check as not run and allows no skipped unit test', () => {
    console.log('ADL XSD / SCORM Cloud: not run');
    const folder = path.join(process.cwd(), 'lib', 'exporters', '__tests__');
    const files = [
      'scorm-exporter.test.ts',
      'scorm-exporter-manifest.test.ts',
      'scorm-exporter-structure.test.ts',
    ];
    // Build tokens at run time. Literal tokens in this file would scan themselves.
    const disabledCalls = [
      ['it', 'skip'].join('.') + '(',
      ['it', 'todo'].join('.') + '(',
      ['describe', 'skip'].join('.') + '(',
      ['skip', 'If'].join('') + '(',
    ];
    const falseClaim = ['SCORM', 'compliant'].join(' ');
    for (const file of files) {
      const source = readFileSync(path.join(folder, file), 'utf8');
      for (const token of [...disabledCalls, falseClaim]) {
        expect(source.includes(token), `${file} must not contain ${token}`).toBe(false);
      }
    }
  });
});
