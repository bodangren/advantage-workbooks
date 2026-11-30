import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { inflateRawSync } from 'node:zlib';
import Handlebars from 'handlebars';
import { chromium } from 'playwright-core';
import { describe, expect, it, vi } from 'vitest';
import type { WorkbookLesson } from '../../workbook-schema';
import { generateScormPackage } from '../scorm-exporter';
import { getDigitalExportCss } from '../shared-styles';
import {
  HOSTILE_TEXT,
  fullLesson,
  hostileLesson,
  hostileMeta,
  makeLesson,
  makeProjectMeta,
  secondLesson,
} from './fixtures/digital-lessons';
import { loadPage, must, type LoadedPage, type PageWindow } from './fixtures/load-page';

/**
 * Whole contract of generateScormPackage. The module is absent at Red, so
 * every test fails on the unresolved ../scorm-exporter import. Green builds
 * against this file and must not change it.
 *
 * The zip is read with a test-only helper that walks the end-of-central-
 * directory and the central headers. Streamed zips write sizes after the data,
 * so local-header sizes are not trusted. No npm dependency is added.
 */

const END_SIG = Buffer.from([0x50, 0x4b, 0x05, 0x06]);
const CENTRAL_SIG = Buffer.from([0x50, 0x4b, 0x01, 0x02]);
const LOCAL_SIG = Buffer.from([0x50, 0x4b, 0x03, 0x04]);
const CSS = getDigitalExportCss();
const THIRD_LESSON = makeLesson({
  lesson_title: 'A Third Lesson',
  comprehension_questions: [{ number: 1, question: 'Ready?', options: ['yes', 'no'] }],
});
const THREE_LESSONS = [fullLesson, secondLesson, THIRD_LESSON];
const FIXED_ENTRIES = ['imsmanifest.xml', 'shared/scorm-api.js', 'shared/styles.css'];

/** Find the end-of-central-directory record from the tail of the buffer. */
function findEnd(buffer: Buffer): number {
  const floor = Math.max(0, buffer.length - 22 - 0xffff);
  for (let at = buffer.length - 22; at >= floor; at--) {
    if (buffer.subarray(at, at + 4).equals(END_SIG)) { return at; }
  }
  throw new Error('ZIP end-of-central-directory signature not found');
}

/**
 * Inflate every zip entry using central-directory sizes and local offsets.
 * @param buffer The in-memory zip.
 * @returns A map of entry name to inflated bytes.
 */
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
    if (data.length !== compressedSize) { throw new Error(`entry ${name} is truncated`); }
    let content: Buffer;
    if (method === 0) { content = Buffer.from(data); }
    else if (method === 8) { content = inflateRawSync(data); }
    else { throw new Error(`entry ${name} uses unsupported method ${method}`); }
    if (entries.has(name)) { throw new Error(`duplicate zip entry ${name}`); }
    entries.set(name, content);
    at += 46 + nameLength + extraLength + commentLength;
  }
  if (entries.size !== count) { throw new Error('central directory count mismatch'); }
  return entries;
}

/** Read uncompressed sizes independently, to prove sizes come from the central directory. */
function centralSizes(buffer: Buffer): Map<string, number> {
  const sizes = new Map<string, number>();
  const end = findEnd(buffer);
  const count = buffer.readUInt16LE(end + 10);
  let at = buffer.readUInt32LE(end + 16);
  for (let i = 0; i < count; i++) {
    const nameLength = buffer.readUInt16LE(at + 28);
    const name = buffer.subarray(at + 46, at + 46 + nameLength).toString('utf8');
    sizes.set(name, buffer.readUInt32LE(at + 24));
    at += 46 + nameLength + buffer.readUInt16LE(at + 30) + buffer.readUInt16LE(at + 32);
  }
  return sizes;
}

/** The deterministic path-safe folder id of a lesson title (strategy D9). */
function slug(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** Expected entry names for a lesson list, in declaration order. */
function expectedNames(lessons: WorkbookLesson[]): string[] {
  return [...FIXED_ENTRIES, ...lessons.map(item => `lessons/${slug(item.lesson_title)}/index.html`)];
}

/** Parse XML and fail on a parsererror document rather than returning an empty tree. */
function parseXml(source: string): Document {
  const doc = new DOMParser().parseFromString(source, 'application/xml');
  if (doc.getElementsByTagName('parsererror').length > 0) {
    throw new Error(`manifest parsererror: ${doc.textContent ?? ''}`);
  }
  return doc;
}

/** Parse a lesson page as HTML without running its scripts. */
function parseHtml(source: string): Document {
  const doc = new DOMParser().parseFromString(source, 'text/html');
  if (doc.querySelector('parsererror')) { throw new Error('page parsererror'); }
  return doc;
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

async function makePackage(lessons: WorkbookLesson[], meta = makeProjectMeta()): Promise<Buffer> {
  return generateScormPackage(lessons, meta);
}

function entryText(entries: Map<string, Buffer>, name: string): string {
  const value = entries.get(name);
  if (!value) { throw new Error(`missing zip entry ${name}`); }
  return value.toString('utf8');
}

function pageText(entries: Map<string, Buffer>, title: string): string {
  return entryText(entries, `lessons/${slug(title)}/index.html`);
}

interface PairKeyEntry { number: string; letter: string }
interface FillKeyEntry { number: string; answer: string }

/** Parse the shipped match-key grammar (for example '1. c, 2. a'). */
function pairKey(raw: string): PairKeyEntry[] {
  const found: PairKeyEntry[] = [];
  const matcher = /(\d+)\s*[.:-]\s*([a-z])/gi;
  let result = matcher.exec(raw);
  while (result) {
    found.push({ number: result[1], letter: result[2].toLowerCase() });
    result = matcher.exec(raw);
  }
  return found;
}

/** Parse the shipped fill-key grammar (for example '1. cat, 2. dog'). */
function fillKey(raw: string): FillKeyEntry[] {
  const found: FillKeyEntry[] = [];
  const matcher = /(\d+)\s*[.:-]\s*([^,\s]+)/g;
  let result = matcher.exec(raw);
  while (result) {
    found.push({ number: result[1], answer: result[2] });
    result = matcher.exec(raw);
  }
  return found;
}

function answerMc(page: LoadedPage, lesson: WorkbookLesson): void {
  for (const answer of lesson.mc_answers ?? []) {
    const index = answer.letter.charCodeAt(0) - 97;
    const input = must<HTMLInputElement>(
      page.document,
      `[data-mc-section] .mc-question[data-number="${answer.number}"] input[type="radio"][value="${index}"]`,
    );
    input.checked = true;
  }
}

function pairMatch(page: LoadedPage, lesson: WorkbookLesson): void {
  for (const entry of pairKey(lesson.vocab_match_answer_string ?? '')) {
    const word = must<HTMLButtonElement>(
      page.document, `[data-match-section] .match-word[data-number="${entry.number}"]`,
    );
    const definition = must<HTMLButtonElement>(
      page.document, `[data-match-section] .match-definition[data-letter="${entry.letter}"]`,
    );
    word.dispatchEvent(new page.window.MouseEvent('click', { bubbles: true }));
    definition.dispatchEvent(new page.window.MouseEvent('click', { bubbles: true }));
  }
}

function fillBlanks(page: LoadedPage, lesson: WorkbookLesson): void {
  for (const entry of fillKey(lesson.vocab_fill_answer_string ?? '')) {
    const input = must<HTMLInputElement>(
      page.document, `[data-fill-section] .fill-input[data-number="${entry.number}"]`,
    );
    input.value = entry.answer;
  }
}

function submit(page: LoadedPage): void {
  must<HTMLButtonElement>(page.document, '.submit-button')
    .dispatchEvent(new page.window.MouseEvent('click', { bubbles: true }));
}

interface LmsCall { method: string; args: unknown[] }

/** A recording stand-in for the SCORM 1.2 LMS API, with no network code. */
function lmsRecorder(): { calls: LmsCall[]; install: (window: PageWindow) => void } {
  const calls: LmsCall[] = [];
  const record = (method: string) => (...args: unknown[]): string => {
    calls.push({ method, args });
    return 'true';
  };
  return {
    calls,
    install: window => {
      window.API = {
        LMSInitialize: record('LMSInitialize'),
        LMSGetValue: record('LMSGetValue'),
        LMSSetValue: record('LMSSetValue'),
        LMSCommit: record('LMSCommit'),
        LMSFinish: record('LMSFinish'),
        LMSGetLastError: record('LMSGetLastError'),
        LMSGetErrorString: record('LMSGetErrorString'),
        LMSGetDiagnostic: record('LMSGetDiagnostic'),
      };
    },
  };
}

function setvalues(calls: LmsCall[]): Array<{ key: string; value: string }> {
  return calls
    .filter(call => call.method === 'LMSSetValue')
    .map(call => ({ key: String(call.args[0]), value: String(call.args[1]) }));
}

function setvalueIndex(calls: LmsCall[], key: string, value: string): number {
  return calls.findIndex(
    call => call.method === 'LMSSetValue' && call.args[0] === key && call.args[1] === value,
  );
}

/**
 * jsdom does not fetch a relative script src, so the wrapper bytes from the
 * zip are inlined before the page runs. The relative tag itself is checked in Z9.
 */
function loadScormPage(
  html: string,
  wrapper: string,
  beforeParse?: (window: PageWindow) => void,
): LoadedPage {
  const pattern = /<script\b[^>]*\bsrc=["']\.\.\/\.\.\/shared\/scorm-api\.js["'][^>]*>\s*<\/script>/i;
  if (!pattern.test(html)) { throw new Error('relative scorm-api.js script tag not found'); }
  return loadPage(html.replace(pattern, () => `<script>${wrapper}</script>`), beforeParse);
}

describe('scorm-exporter contract', () => {
  it('Z1: returns a Buffer that starts with the local-file zip magic bytes', async () => {
    const result = await makePackage([fullLesson]);
    expect(Buffer.isBuffer(result)).toBe(true);
    expect(result.length).toBeGreaterThan(4);
    expect(result.subarray(0, 4)).toEqual(Buffer.from([0x50, 0x4b, 0x03, 0x04]));
  });

  it('Z2: the test-only reader inflates every entry to its central-directory size', async () => {
    const buffer = await makePackage(THREE_LESSONS);
    const entries = unzip(buffer);
    const sizes = centralSizes(buffer);
    expect(entries.size).toBeGreaterThan(0);
    expect([...sizes.keys()].sort()).toEqual([...entries.keys()].sort());
    for (const [name, content] of entries) {
      expect(Buffer.isBuffer(content)).toBe(true);
      expect(content.length).toBeGreaterThan(0);
      expect(content.length).toBe(sizes.get(name));
    }
  });

  it('Z3: three lessons give exactly the expected path-safe unique entries', async () => {
    const entries = unzip(await makePackage(THREE_LESSONS));
    expect([...entries.keys()].sort()).toEqual(expectedNames(THREE_LESSONS).sort());
    expect(new Set(entries.keys()).size).toBe(entries.size);
    for (const name of entries.keys()) {
      expect(name.startsWith('/')).toBe(false);
      expect(name.includes('\\')).toBe(false);
      expect(name.split('/').includes('..')).toBe(false);
    }
  });

  it('Z4: two calls agree and duplicate titles get a numeric suffix', async () => {
    const first = unzip(await makePackage(THREE_LESSONS));
    const second = unzip(await makePackage(THREE_LESSONS));
    expect([...first.keys()].sort()).toEqual([...second.keys()].sort());
    for (const name of first.keys()) {
      expect(first.get(name)?.equals(second.get(name) ?? Buffer.alloc(0))).toBe(true);
    }
    const twins = [fullLesson, makeLesson({ lesson_title: fullLesson.lesson_title })];
    const twinNames = [...unzip(await makePackage(twins)).keys()].sort();
    expect(twinNames).toContain(`lessons/${slug(fullLesson.lesson_title)}/index.html`);
    expect(twinNames).toContain(`lessons/${slug(fullLesson.lesson_title)}-2/index.html`);
  });

  describe('Z5 manifest structure', () => {
    it('parses as XML with every required SCORM 1.2 element and attribute', async () => {
      const entries = unzip(await makePackage(THREE_LESSONS));
      const doc = parseXml(entryText(entries, 'imsmanifest.xml'));
      expect(structureViolations(doc)).toEqual([]);
    });
  });

  describe('Z6 counts and names', () => {
    it('has one item and one SCO resource per lesson, a derived identifier and the series title', async () => {
      const meta = makeProjectMeta({ seriesName: 'Origins', levelNumber: '3.1' });
      const entries = unzip(await makePackage(THREE_LESSONS, meta));
      const doc = parseXml(entryText(entries, 'imsmanifest.xml'));
      expect(doc.documentElement.getAttribute('identifier')).toBe('Origins-3.1');
      const organization = doc.getElementsByTagName('organization')[0];
      expect(organization).toBeTruthy();
      expect((organization.getElementsByTagName('title')[0]?.textContent ?? '')).toBe(meta.seriesName);
      expect(doc.getElementsByTagName('item').length).toBe(THREE_LESSONS.length);
      expect(doc.getElementsByTagName('resource').length).toBe(THREE_LESSONS.length);
    });
  });

  describe('Z7 references', () => {
    it('names only real zip entries and lists every non-manifest entry once', async () => {
      const entries = unzip(await makePackage(THREE_LESSONS));
      const doc = parseXml(entryText(entries, 'imsmanifest.xml'));
      const names = new Set(entries.keys());
      const resources = Array.from(doc.getElementsByTagName('resource'));
      const resourceIds = new Set(resources.map(resource => resource.getAttribute('identifier')));
      expect(resources.length).toBeGreaterThan(0);
      for (const resource of resources) {
        expect(names.has(resource.getAttribute('href') ?? '')).toBe(true);
      }
      for (const item of Array.from(doc.getElementsByTagName('item'))) {
        expect(resourceIds.has(item.getAttribute('identifierref') ?? '')).toBe(true);
      }
      const files = Array.from(doc.getElementsByTagName('file')).map(
        file => file.getAttribute('href') ?? '',
      );
      expect(files.length).toBe(new Set(files).size);
      expect([...files].sort()).toEqual(
        [...names].filter(name => name !== 'imsmanifest.xml').sort(),
      );
    });
  });

  describe('Z8 hostile names', () => {
    it('keeps the manifest well formed and round-trips escaped titles into safe ids', async () => {
      const meta = makeProjectMeta({ seriesName: `A&B <C> "D" 'E'`, levelNumber: '1.0' });
      const first = makeLesson({ lesson_title: `Pets & Dogs <at> "park" 'day'` });
      const second = makeLesson({ lesson_title: `A. B & C` });
      const entries = unzip(await makePackage([first, second], meta));
      const doc = parseXml(entryText(entries, 'imsmanifest.xml'));
      expect(structureViolations(doc)).toEqual([]);
      const titles = Array.from(doc.getElementsByTagName('item')).map(
        item => item.getElementsByTagName('title')[0]?.textContent ?? '',
      );
      expect(titles).toContain(first.lesson_title);
      expect(titles).toContain(second.lesson_title);
      expect((doc.getElementsByTagName('title')[0]?.textContent ?? '')).toBe(meta.seriesName);
      for (const name of entries.keys()) {
        expect(name.includes('..')).toBe(false);
        expect(name.includes('\\')).toBe(false);
        expect(/^lessons\/[a-z0-9-]+\/index\.html$/.test(name) || FIXED_ENTRIES.includes(name))
          .toBe(true);
      }
    });
  });

  describe('Z9 page shell', () => {
    it('gives every lesson a document, one style, a main wrapper and a relative wrapper script', async () => {
      const entries = unzip(await makePackage(THREE_LESSONS));
      for (const lesson of THREE_LESSONS) {
        const html = pageText(entries, lesson.lesson_title);
        expect(html.startsWith('<!DOCTYPE html>')).toBe(true);
        const doc = parseHtml(html);
        expect(doc.querySelectorAll('html[lang="en"]').length).toBe(1);
        const head = doc.getElementsByTagName('head')[0];
        expect(head).toBeTruthy();
        expect(head.firstElementChild?.tagName.toLowerCase()).toBe('meta');
        expect(head.firstElementChild?.getAttribute('charset')?.toLowerCase()).toBe('utf-8');
        expect(doc.querySelectorAll('head meta[name="viewport"]').length).toBe(1);
        const styles = doc.querySelectorAll('head style');
        expect(styles.length).toBe(1);
        expect(styles[0].textContent).toBe(CSS);
        expect(doc.querySelectorAll('body style').length).toBe(0);
        expect(doc.querySelectorAll('main').length).toBe(1);
        expect(doc.querySelectorAll('script[src="../../shared/scorm-api.js"]').length).toBe(1);
        expect(html).toContain('SCORM.setvalue');
        for (const attribute of ['src', 'href', 'action', 'srcset']) {
          for (const element of Array.from(doc.querySelectorAll(`[${attribute}]`))) {
            expect(element.getAttribute(attribute) ?? '').not.toMatch(/https?:|\/\//);
          }
        }
      }
    });
  });

  describe('Z10 lifecycle with a local mock LMS', () => {
    it('initialises, writes score range, writes status and percent, commits, then finishes on unload', async () => {
      const entries = unzip(await makePackage([fullLesson]));
      const lms = lmsRecorder();
      const page = loadScormPage(
        pageText(entries, fullLesson.lesson_title),
        entryText(entries, 'shared/scorm-api.js'),
        lms.install,
      );
      try {
        expect(page.errors).toEqual([]);
        expect(lms.calls.filter(call => call.method === 'LMSInitialize').length).toBe(1);
        expect(lms.calls.find(call => call.method === 'LMSInitialize')?.args[0]).toBe('');
        answerMc(page, fullLesson);
        pairMatch(page, fullLesson);
        fillBlanks(page, fullLesson);
        submit(page);
        const scoreable =
          (fullLesson.mc_answers ?? []).length
          + pairKey(fullLesson.vocab_match_answer_string ?? '').length
          + fillKey(fullLesson.vocab_fill_answer_string ?? '').length;
        expect(scoreable).toBeGreaterThan(0);
        expect(must(page.document, '.score-box').textContent)
          .toBe(`Score: ${scoreable} / ${scoreable}`);
        const writes = setvalues(lms.calls);
        expect(writes).toContainEqual({ key: 'cmi.core.score.min', value: '0' });
        expect(writes).toContainEqual({ key: 'cmi.core.score.max', value: '100' });
        expect(writes).toContainEqual({ key: 'cmi.core.lesson_status', value: 'completed' });
        expect(writes).toContainEqual({ key: 'cmi.core.score.raw', value: '100' });
        const rawIndex = setvalueIndex(lms.calls, 'cmi.core.score.raw', '100');
        expect(rawIndex).toBeGreaterThanOrEqual(0);
        expect(lms.calls.findIndex(
          (call, index) => call.method === 'LMSCommit' && index > rawIndex,
        )).toBeGreaterThan(rawIndex);
        const win = page.window as PageWindow & { dispatchEvent: (event: Event) => void };
        win.dispatchEvent(new page.window.Event('beforeunload'));
        expect(lms.calls.filter(call => call.method === 'LMSFinish').length).toBe(1);
        expect(lms.calls.filter(call => call.method === 'LMSCommit').length).toBeGreaterThan(0);
      } finally {
        page.close();
      }
    });

    it('writes an integer percent, not the raw point score', async () => {
      const entries = unzip(await makePackage([fullLesson]));
      const lms = lmsRecorder();
      const page = loadScormPage(
        pageText(entries, fullLesson.lesson_title),
        entryText(entries, 'shared/scorm-api.js'),
        lms.install,
      );
      try {
        answerMc(page, fullLesson);
        submit(page);
        const mcCount = (fullLesson.mc_answers ?? []).length;
        const scoreable =
          mcCount
          + pairKey(fullLesson.vocab_match_answer_string ?? '').length
          + fillKey(fullLesson.vocab_fill_answer_string ?? '').length;
        const expectedPercent = String(Math.round((mcCount / scoreable) * 100));
        expect(must(page.document, '.score-box').textContent)
          .toBe(`Score: ${mcCount} / ${scoreable}`);
        expect(setvalues(lms.calls)).toContainEqual({
          key: 'cmi.core.score.raw',
          value: expectedPercent,
        });
      } finally {
        page.close();
      }
    });

    it('scores locally without an LMS and raises no script error', async () => {
      const entries = unzip(await makePackage([fullLesson]));
      const page = loadScormPage(
        pageText(entries, fullLesson.lesson_title),
        entryText(entries, 'shared/scorm-api.js'),
      );
      try {
        answerMc(page, fullLesson);
        pairMatch(page, fullLesson);
        fillBlanks(page, fullLesson);
        submit(page);
        expect(page.errors).toEqual([]);
        expect(must(page.document, '.score-box').textContent).toMatch(/^Score: \d+ \/ \d+$/);
        expect(page.window.__pwned).toBeUndefined();
      } finally {
        page.close();
      }
    });
  });

  describe('Z11 preserved rendering and isolation', () => {
    it('escapes hostile lesson text and adds no global Handlebars helper', async () => {
      const before = Object.keys(Handlebars.helpers).sort();
      const entries = unzip(await makePackage([hostileLesson], hostileMeta));
      expect(Object.keys(Handlebars.helpers).sort()).toEqual(before);
      const html = pageText(entries, hostileLesson.lesson_title);
      // The loader replaces the relative script with inline wrapper bytes, so
      // the relative tag is checked on the original page and Z9 keeps its own contract.
      expect(parseHtml(html).querySelectorAll('script[src="../../shared/scorm-api.js"]').length)
        .toBe(1);
      const page = loadScormPage(
        html,
        entryText(entries, 'shared/scorm-api.js'),
      );
      try {
        expect(page.errors).toEqual([]);
        expect(page.window.__pwned).toBeUndefined();
        expect(must(page.document, 'h1').textContent).toBe(HOSTILE_TEXT);
        expect(must(page.document, '.article-text').textContent).toBe(HOSTILE_TEXT);
        for (const script of Array.from(page.document.querySelectorAll('script:not([src])'))) {
          expect(script.textContent ?? '').not.toContain(HOSTILE_TEXT);
          expect(script.textContent ?? '').not.toContain('window.__pwned');
        }
        expect(page.document.querySelectorAll('script[src]').length).toBe(0);
        expect(page.document.querySelectorAll('img').length).toBe(0);
        for (const element of Array.from(page.document.querySelectorAll('*'))) {
          for (const attribute of Array.from(element.attributes)) {
            expect(attribute.name.toLowerCase().startsWith('on')).toBe(false);
          }
        }
      } finally {
        page.close();
      }
    });

    it('keeps two lesson pages with separate radios and separate scores', async () => {
      const entries = unzip(await makePackage([fullLesson, secondLesson]));
      const secondFragment = must(
        parseHtml(pageText(entries, secondLesson.lesson_title)),
        '.digital-export',
      ).outerHTML;
      const combined = pageText(entries, fullLesson.lesson_title)
        .replace('</body>', `${secondFragment}</body>`);
      expect(combined).toContain(secondLesson.lesson_title);
      const page = loadScormPage(
        combined,
        entryText(entries, 'shared/scorm-api.js'),
      );
      try {
        expect(page.errors).toEqual([]);
        const groups = new Set(
          Array.from(page.document.querySelectorAll('input[type="radio"]')).map(
            input => input.getAttribute('name') ?? '',
          ),
        );
        expect(groups.size).toBe(
          fullLesson.comprehension_questions.length + secondLesson.comprehension_questions.length,
        );
        const second = page.document.querySelectorAll('.digital-export')[1];
        must<HTMLButtonElement>(second, '.submit-button')
          .dispatchEvent(new page.window.MouseEvent('click', { bubbles: true }));
        expect(second.querySelector('.score-box')?.hasAttribute('hidden')).toBe(false);
        const first = page.document.querySelectorAll('.digital-export')[0];
        expect(first.querySelector('.score-box')?.hasAttribute('hidden')).toBe(true);
      } finally {
        page.close();
      }
    });
  });

  it('Z12: a missing template throws an error that names lesson-interactive.html', async () => {
    const cwdSpy = vi.spyOn(process, 'cwd');
    vi.resetModules();
    const fresh = await import('../scorm-exporter');
    const emptyDir = mkdtempSync(path.join(os.tmpdir(), 'ide-p3-z12-'));
    cwdSpy.mockReturnValue(emptyDir);
    try {
      await expect(fresh.generateScormPackage([fullLesson], makeProjectMeta()))
        .rejects.toThrow(/lesson-interactive\.html/);
    } finally {
      cwdSpy.mockRestore();
      vi.resetModules();
      rmSync(emptyDir, { recursive: true, force: true });
    }
  });

  it('Z13: the zip wrapper is byte identical to the static scorm-api.js file', async () => {
    const entries = unzip(await makePackage([fullLesson]));
    const disk = readFileSync(path.join(process.cwd(), 'lib', 'exporters', 'scorm-api.js'));
    const zipped = entries.get('shared/scorm-api.js');
    expect(zipped).toBeTruthy();
    expect(zipped?.equals(disk)).toBe(true);
    const text = disk.toString('utf8');
    for (const method of ['init', 'setvalue', 'getvalue', 'commit', 'finish']) {
      expect(text).toContain(method);
    }
    expect(text).toContain('window.API');
  });

  /**
   * W1: a real browser must resolve the relative wrapper tag. The page is
   * written to disk as an ordinary extracted package and no wrapper bytes are
   * inlined, so a wrong relative path fails to load just as it does in an LMS.
   * The LMS stub is a plain recording object with no network code.
   */
  it('W1: an offline file:// page loads the relative wrapper and reports to a local LMS', async () => {
    const entries = unzip(await makePackage([fullLesson, secondLesson]));
    const tempDir = mkdtempSync(path.join(os.tmpdir(), 'ide-p3-w1-browser-'));
    try {
      for (const [name, content] of entries) {
        const target = path.join(tempDir, name);
        mkdirSync(path.dirname(target), { recursive: true });
        writeFileSync(target, content);
      }
      const pagePath = path.join(tempDir, 'lessons', slug(fullLesson.lesson_title), 'index.html');
      const browser = await chromium.launch({
        executablePath: '/usr/bin/google-chrome',
        headless: true,
        args: ['--no-sandbox', '--disable-dev-shm-usage'],
      });
      try {
        const context = await browser.newContext();
        await context.route('**/*', route => {
          const url = route.request().url();
          if (url.startsWith('http:') || url.startsWith('https:')) { return route.abort(); }
          return route.continue();
        });
        const page = await context.newPage();
        const failed: string[] = [];
        const pageErrors: string[] = [];
        page.on('requestfailed', request => { failed.push(request.url()); });
        page.on('pageerror', error => { pageErrors.push(String(error)); });
        await page.addInitScript(`
          (function () {
            var calls = [];
            function record(method) {
              return function () {
                calls.push({ method: method, args: Array.prototype.slice.call(arguments) });
                return 'true';
              };
            }
            window.__lmsCalls = calls;
            window.API = {
              LMSInitialize: record('LMSInitialize'),
              LMSGetValue: record('LMSGetValue'),
              LMSSetValue: record('LMSSetValue'),
              LMSCommit: record('LMSCommit'),
              LMSFinish: record('LMSFinish'),
              LMSGetLastError: record('LMSGetLastError'),
              LMSGetErrorString: record('LMSGetErrorString'),
              LMSGetDiagnostic: record('LMSGetDiagnostic')
            };
          })();
        `);
        await page.goto(`file://${pagePath}`);

        expect(await page.evaluate(
          () => typeof (window as unknown as Record<string, unknown>).SCORM,
        )).toBe('object');
        expect(failed.filter(url => url.includes('scorm-api.js'))).toEqual([]);
        expect(pageErrors).toEqual([]);

        const loaded = await page.evaluate(
          () => (window as unknown as Record<string, unknown>).__lmsCalls as LmsCall[],
        );
        expect(loaded.filter(call => call.method === 'LMSInitialize').length).toBe(1);
        expect(loaded.find(call => call.method === 'LMSInitialize')?.args[0]).toBe('');
        const initialWrites = loaded
          .filter(call => call.method === 'LMSSetValue')
          .map(call => ({ key: String(call.args[0]), value: String(call.args[1]) }));
        expect(initialWrites).toContainEqual({ key: 'cmi.core.score.min', value: '0' });
        expect(initialWrites).toContainEqual({ key: 'cmi.core.score.max', value: '100' });

        const mcCount = (fullLesson.mc_answers ?? []).length;
        const scoreable = mcCount
          + pairKey(fullLesson.vocab_match_answer_string ?? '').length
          + fillKey(fullLesson.vocab_fill_answer_string ?? '').length;
        await page.evaluate((answers: Array<{ number: number; letter: string }>) => {
          for (const answer of answers) {
            const index = answer.letter.charCodeAt(0) - 97;
            const input = document.querySelector(
              `[data-mc-section] .mc-question[data-number="${answer.number}"] input[type="radio"][value="${index}"]`,
            ) as HTMLInputElement | null;
            if (input) { input.checked = true; }
          }
          const button = document.querySelector('.submit-button') as HTMLButtonElement | null;
          if (button) { button.click(); }
        }, fullLesson.mc_answers ?? []);

        expect(await page.evaluate(
          () => document.querySelector('.score-box')?.textContent ?? '',
        )).toBe(`Score: ${mcCount} / ${scoreable}`);
        const submitted = await page.evaluate(
          () => (window as unknown as Record<string, unknown>).__lmsCalls as LmsCall[],
        );
        expect(submitted).toContainEqual({
          method: 'LMSSetValue',
          args: ['cmi.core.lesson_status', 'completed'],
        });
        const expectedPercent = String(Math.round((mcCount / scoreable) * 100));
        expect(submitted).toContainEqual({
          method: 'LMSSetValue',
          args: ['cmi.core.score.raw', expectedPercent],
        });
        const rawIndex = submitted.findIndex(
          call => call.method === 'LMSSetValue' && call.args[0] === 'cmi.core.score.raw',
        );
        expect(rawIndex).toBeGreaterThanOrEqual(0);
        expect(submitted.findIndex(
          (call, index) => call.method === 'LMSCommit' && index > rawIndex,
        )).toBeGreaterThan(rawIndex);

        await page.evaluate(() => window.dispatchEvent(new Event('beforeunload')));
        const finished = await page.evaluate(
          () => (window as unknown as Record<string, unknown>).__lmsCalls as LmsCall[],
        );
        expect(finished.filter(call => call.method === 'LMSFinish').length).toBe(1);
      } finally {
        await browser.close();
      }
    } finally {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });

  /**
   * W2: a later title that collides with an earlier suffixed id must still get
   * its own zip path, resource and item. Each item is followed to its page and
   * checked against its own ordinary English content.
   */
  it('W2: Unit, Unit and Unit 2 keep unique zip paths and manifest links', async () => {
    const first = makeLesson({
      lesson_title: 'Unit',
      article_paragraphs: [{ number: 1, text: 'UNIT ONE BODY TEXT' }],
      writing_prompt: 'UNIT ONE WRITING PROMPT',
    });
    const second = makeLesson({
      lesson_title: 'Unit',
      article_paragraphs: [{ number: 1, text: 'UNIT TWO BODY TEXT' }],
      writing_prompt: 'UNIT TWO WRITING PROMPT',
    });
    const third = makeLesson({
      lesson_title: 'Unit 2',
      article_paragraphs: [{ number: 1, text: 'UNIT THREE BODY TEXT' }],
      writing_prompt: 'UNIT THREE WRITING PROMPT',
    });
    const lessons = [first, second, third];

    const entries = unzip(await makePackage(lessons));
    const names = [...entries.keys()];
    const lessonPaths = names.filter(name => name.startsWith('lessons/'));
    expect(lessonPaths.length).toBe(lessons.length);
    expect(new Set(lessonPaths).size).toBe(lessonPaths.length);
    for (const name of lessonPaths) {
      expect(name).toMatch(/^lessons\/[a-z0-9-]+\/index\.html$/);
    }
    expect(lessonPaths[0]).toBe('lessons/unit/index.html');
    expect(lessonPaths[1]).toBe('lessons/unit-2/index.html');
    expect(lessonPaths[2]).not.toBe('lessons/unit/index.html');
    expect(lessonPaths[2]).not.toBe('lessons/unit-2/index.html');

    const again = unzip(await makePackage(lessons));
    expect([...again.keys()].sort()).toEqual([...names].sort());
    for (const name of names) {
      expect(again.get(name)?.equals(entries.get(name) ?? Buffer.alloc(0))).toBe(true);
    }

    const doc = parseXml(entryText(entries, 'imsmanifest.xml'));
    expect(structureViolations(doc)).toEqual([]);
    const items = Array.from(doc.getElementsByTagName('item'));
    const resources = Array.from(doc.getElementsByTagName('resource'));
    expect(items.length).toBe(lessons.length);
    expect(resources.length).toBe(lessons.length);
    const identifiers = resources.map(resource => resource.getAttribute('identifier') ?? '');
    const hrefs = resources.map(resource => resource.getAttribute('href') ?? '');
    expect(new Set(identifiers).size).toBe(lessons.length);
    expect(new Set(hrefs).size).toBe(lessons.length);
    expect([...hrefs].sort()).toEqual([...lessonPaths].sort());
    const files = Array.from(doc.getElementsByTagName('file')).map(
      file => file.getAttribute('href') ?? '',
    );
    expect(files.length).toBe(new Set(files).size);
    expect([...files].sort()).toEqual(
      [...names].filter(name => name !== 'imsmanifest.xml').sort(),
    );

    for (let index = 0; index < lessons.length; index++) {
      const ref = items[index].getAttribute('identifierref') ?? '';
      const resource = resources.find(item => item.getAttribute('identifier') === ref);
      expect(resource).toBeTruthy();
      const href = resource?.getAttribute('href') ?? '';
      expect(lessonPaths).toContain(href);
      expect(items[index].getElementsByTagName('title')[0]?.textContent)
        .toBe(lessons[index].lesson_title);
      const page = parseHtml(entryText(entries, href));
      expect(must(page, 'h1').textContent).toBe(lessons[index].lesson_title);
      expect(page.body.textContent).toContain(lessons[index].article_paragraphs[0].text);
      for (const other of lessons.filter((_, otherIndex) => otherIndex !== index)) {
        expect(page.body.textContent).not.toContain(other.article_paragraphs[0].text);
      }
    }

    const twins = [fullLesson, makeLesson({ lesson_title: fullLesson.lesson_title })];
    const twinNames = [...unzip(await makePackage(twins)).keys()].sort();
    expect(twinNames).toContain(`lessons/${slug(fullLesson.lesson_title)}/index.html`);
    expect(twinNames).toContain(`lessons/${slug(fullLesson.lesson_title)}-2/index.html`);
  });
});
