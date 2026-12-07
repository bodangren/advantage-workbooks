// @vitest-environment node
/**
 * Phase 1 Red test for the shared lesson batch harness.
 *
 * Track: science_p3_book1_lessons_2_14 (lessons 2 to 14).
 * Design: test-strategy.md section 3. Decisions P1-D1 to P1-D16.
 * Rows: B1 to B9. Mutants: MB1 to MB16 (each mutant must fail its row).
 * Proof protocol: Red commit holds only this file; RED_TEST_COMMAND fails here;
 * a scratch reference implementation outside the repo passes every row; each
 * mutant MB1 to MB11 fails its matching row; the file is byte-equal at Green.
 * Commands: RED_TEST_COMMAND and GREEN_TEST_COMMAND run only this file.
 * Excludes: Red adds only this file; Green adds only the two new scripts;
 * no change to the contract files, package files, or another track.
 *
 * Mutant map: MB1,MB2,MB3 -> B1; MB4,MB5,MB6 -> B3; MB7 -> B4; MB8 -> B5;
 * MB9,MB10 -> B6; MB11 -> B7; MB12,MB13,MB14,MB15,MB16 -> B8,B9.
 *
 * Phase 2 adds B8 and B9 with the --order flag (P1-D14 to P1-D16). The order
 * file holds synthetic ids of the sci.test. grammar only, one per line, in a
 * temp folder. Lesson N takes the Nth line of the file (1-based).
 *
 * All fixtures are synthetic with made-up ids. No real node id, no lesson
 * text, no Thai. Plan mode only: no Chrome, no PDF, no release.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { SCIENCE_LESSON_NUMBERS } from '../scripts/print/make-science-lessons-pdf';
import {
  buildSciencePackage,
  writeSyntheticPackage,
  writeSyntheticSnapshot,
} from './fixtures/science-fixtures';

const dashboardRoot = path.resolve(__dirname, '..');
const BATCH_SCRIPT = path.join(dashboardRoot, 'scripts', 'print', 'make-science-lessons-pdf.ts');
const LOOK_SCRIPT = path.join(dashboardRoot, 'scripts', 'print', 'science-look-inputs.ts');
const CHECK_SCRIPT = path.join(dashboardRoot, 'scripts', 'check-science-package.ts');

const EXPECTED_NUMBERS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

const EXPECTED_CHECK_IDS = [
  'schema',
  'steps',
  'kinds',
  'objectives',
  'node-ids',
  'meta-agree',
  'indicator-tagged',
  'release-pin',
  'answer-refs',
  'en-text',
  'th-slots',
  'thai-chars',
  'pictures',
  'raw-keys',
  'release-verify',
  'style-words',
  'style-paragraphs',
  'style-mcq',
  'style-match',
  'style-fill',
  'style-language',
  'style-reflection',
  'style-pictures',
  'style-order',
  'style-numbering',
];

type RunResult = { exit: number; out: string; err: string };

function runCli(script: string, args: string[]): RunResult {
  const result = spawnSync(process.execPath, ['--import', 'tsx', script, ...args], {
    cwd: dashboardRoot,
    encoding: 'utf8',
    timeout: 60000,
  });
  return { exit: result.status ?? 99, out: String(result.stdout ?? ''), err: String(result.stderr ?? '') };
}

function parseLabelInt(text: string, label: string): number {
  const match = new RegExp(`^${label}:\\s*(\\d+)`, 'm').exec(text);
  expect(match, `${label} line is present`).not.toBeNull();
  return Number((match as RegExpExecArray)[1]);
}

function parseLabelWord(text: string, label: string): string {
  const match = new RegExp(`^${label}:\\s*(\\S+)`, 'm').exec(text);
  expect(match, `${label} line is present`).not.toBeNull();
  return String((match as RegExpExecArray)[1]);
}

function parseCheckIds(text: string): string[] {
  const ids: string[] = [];
  for (const line of text.split('\n')) {
    const m = /^\s+(PASS|FAIL|WARN)\s+(\S+)/.exec(line);
    if (m) ids.push(m[2]);
  }
  return ids;
}

function makeTemp(prefix: string): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function removeForce(p: string): void {
  fs.rmSync(p, { recursive: true, force: true });
}

function dirIsEmptyOrMissing(p: string): boolean {
  if (!fs.existsSync(p)) return true;
  return fs.readdirSync(p).length === 0;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function writeLessonPackage(file: string, n: number): void {
  const pkg = buildSciencePackage();
  const meta = pkg['meta'] as Record<string, unknown>;
  const lesson = pkg['lesson'] as Record<string, unknown>;
  meta['lesson_number'] = n;
  lesson['lesson_number'] = n;
  writeSyntheticPackage(file, pkg);
}

function writeCheckedPackage(pkgFile: string, snapshotFile: string, n: number): void {
  const snapshot = writeSyntheticSnapshot(snapshotFile) as unknown as {
    label: string;
    source: { knowledge_space_sha256: string };
  };
  const pkg = buildSciencePackage();
  const meta = pkg['meta'] as Record<string, unknown>;
  const lesson = pkg['lesson'] as Record<string, unknown>;
  meta['lesson_number'] = n;
  lesson['lesson_number'] = n;
  meta['release_label'] = snapshot.label;
  const release = pkg['release'] as Record<string, unknown>;
  release['label'] = snapshot.label;
  release['knowledge_space_sha256'] = snapshot.source.knowledge_space_sha256;
  writeSyntheticPackage(pkgFile, pkg);
}

describe('B1 lesson list from 2 to 14 in order', () => {
  it('prints 13 numbers with no gap and no repeat', { timeout: 120000 }, () => {
    expect(SCIENCE_LESSON_NUMBERS).toEqual(EXPECTED_NUMBERS);
    const result = runCli(BATCH_SCRIPT, ['--list']);
    expect(result.exit).toBe(0);
    const lines = result.out
      .split('\n')
      .map((s) => s.trim())
      .filter((s) => s !== '');
    expect(lines).toEqual(EXPECTED_NUMBERS.map(String));
    const lineCount = lines.length;
    expect(lineCount).toBe(13);
    const listedNumbers = lines.map((s) => Number(s));
    expect(listedNumbers).toEqual(EXPECTED_NUMBERS);
  });
});

describe('B2 synthetic package passes the checker', () => {
  it.each([2, 8, 14])('lesson %i exits 0 with 0 FAIL and 25 rows in order', { timeout: 120000 }, (n) => {
    const dir = makeTemp('sci-batch-b2-');
    try {
      const pkgFile = path.join(dir, 'pkg.json');
      const snapshotFile = path.join(dir, 'snapshot.json');
      writeCheckedPackage(pkgFile, snapshotFile, n);
      const result = runCli(CHECK_SCRIPT, [pkgFile, '--snapshot', snapshotFile]);
      expect(result.exit).toBe(0);
      const steps = parseLabelInt(result.out, 'steps');
      expect(steps).toBe(12);
      const unknownIds = parseLabelInt(result.out, 'unknown_ids');
      expect(unknownIds).toBe(0);
      const thaiChars = parseLabelInt(result.out, 'thai_chars');
      expect(thaiChars).toBe(0);
      const fails = parseLabelInt(result.out, 'fails');
      expect(fails).toBe(0);
      const resultWord = parseLabelWord(result.out, 'result');
      expect(resultWord).toBe('pass');
      const slots = parseLabelInt(result.out, 'slots');
      expect(slots).toBeGreaterThan(0);
      const ids = parseCheckIds(result.out);
      expect(ids).toEqual(EXPECTED_CHECK_IDS);
      const rowCount = ids.length;
      expect(rowCount).toBe(25);
    } finally {
      removeForce(dir);
    }
  });
});

describe('B3 batch plan names one PDF per package in lesson order', () => {
  it('plans s02 s08 s14 in order with the lesson in each output name', { timeout: 120000 }, () => {
    const pkgsDir = makeTemp('sci-batch-pkgs-');
    const outDir = makeTemp('sci-batch-out-');
    try {
      writeLessonPackage(path.join(pkgsDir, 's14.json'), 14);
      writeLessonPackage(path.join(pkgsDir, 's02.json'), 2);
      writeLessonPackage(path.join(pkgsDir, 's08.json'), 8);
      const result = runCli(BATCH_SCRIPT, ['--packages', pkgsDir, '--out', outDir, '--dry-run']);
      expect(result.exit).toBe(0);
      const lines = result.out
        .split('\n')
        .map((s) => s.trim())
        .filter((s) => s !== '');
      expect(lines.length).toBe(3);
      const lessons: number[] = [];
      for (const line of lines) {
        const m = /lesson:\s*(\d+).*package:\s*(\S+).*chrome_out:\s*(\S+).*pdfx_out:\s*(\S+)/.exec(line);
        expect(m, `planned line shape: ${line}`).not.toBeNull();
        const g = m as RegExpMatchArray;
        const lesson = Number(g[1]);
        lessons.push(lesson);
        expect(path.basename(g[2])).toBe(`s${pad2(lesson)}.json`);
        expect(path.basename(g[3])).toBe(`s${pad2(lesson)}.pdf`);
        expect(path.basename(g[4])).toBe(`Science-Advantage-P3-Book-1-Lesson-${lesson}_PDFX-1a.pdf`);
      }
      expect(lessons).toEqual([2, 8, 14]);
      expect(dirIsEmptyOrMissing(outDir)).toBe(true);
    } finally {
      removeForce(pkgsDir);
      removeForce(outDir);
    }
  });
});

describe('B4 batch plan refuses an output path inside the repository', () => {
  it('exits non-zero, names the refusal, and writes nothing', { timeout: 120000 }, () => {
    const pkgsDir = makeTemp('sci-batch-b4pkgs-');
    const outInside = path.join(dashboardRoot, 'batch-out-red-probe');
    removeForce(outInside);
    try {
      writeLessonPackage(path.join(pkgsDir, 's02.json'), 2);
      const result = runCli(BATCH_SCRIPT, ['--packages', pkgsDir, '--out', outInside, '--dry-run']);
      expect(result.exit).not.toBe(0);
      const combined = `${result.out}\n${result.err}`;
      expect(combined).toContain('inside the repository');
      expect(fs.existsSync(outInside)).toBe(false);
    } finally {
      removeForce(pkgsDir);
      removeForce(outInside);
    }
  });
});

describe('B5 batch plan refuses a file number that differs from meta', () => {
  it('exits non-zero and writes nothing', { timeout: 120000 }, () => {
    const pkgsDir = makeTemp('sci-batch-b5pkgs-');
    const outDir = makeTemp('sci-batch-b5out-');
    try {
      writeLessonPackage(path.join(pkgsDir, 's02.json'), 2);
      const bad = buildSciencePackage();
      const badMeta = bad['meta'] as Record<string, unknown>;
      const badLesson = bad['lesson'] as Record<string, unknown>;
      badMeta['lesson_number'] = 4;
      badLesson['lesson_number'] = 4;
      writeSyntheticPackage(path.join(pkgsDir, 's03.json'), bad);
      const result = runCli(BATCH_SCRIPT, ['--packages', pkgsDir, '--out', outDir, '--dry-run']);
      expect(result.exit).not.toBe(0);
      const combined = `${result.out}\n${result.err}`;
      expect(combined).toContain('s03.json');
      expect(dirIsEmptyOrMissing(outDir)).toBe(true);
    } finally {
      removeForce(pkgsDir);
      removeForce(outDir);
    }
  });
});

describe('B6 look inputs list one image per page in order', () => {
  it('plans page-1 to page-3 and refuses an output path inside the repository', { timeout: 120000 }, () => {
    const dir = makeTemp('sci-batch-b6-');
    const outDir = path.join(dir, 'images');
    const outInside = path.join(dashboardRoot, 'look-out-red-probe');
    removeForce(outInside);
    try {
      const pdf = path.join(dir, 'dummy.pdf');
      fs.writeFileSync(pdf, 'dummy');
      const planned = runCli(LOOK_SCRIPT, [pdf, '--out', outDir, '--pages', '3', '--dry-run']);
      expect(planned.exit).toBe(0);
      const lines = planned.out
        .split('\n')
        .map((s) => s.trim())
        .filter((s) => s !== '');
      expect(lines.length).toBe(3);
      const pages: number[] = [];
      const names: string[] = [];
      for (const line of lines) {
        const m = /page:\s*(\d+).*image:\s*(\S+)/.exec(line);
        expect(m, `look line shape: ${line}`).not.toBeNull();
        const g = m as RegExpMatchArray;
        pages.push(Number(g[1]));
        names.push(path.basename(g[2]));
      }
      expect(pages).toEqual([1, 2, 3]);
      expect(names).toEqual(['page-1.png', 'page-2.png', 'page-3.png']);
      expect(dirIsEmptyOrMissing(outDir)).toBe(true);
      const refused = runCli(LOOK_SCRIPT, [pdf, '--out', outInside, '--pages', '3', '--dry-run']);
      expect(refused.exit).not.toBe(0);
      const combined = `${refused.out}\n${refused.err}`;
      expect(combined).toContain('inside the repository');
      expect(fs.existsSync(outInside)).toBe(false);
    } finally {
      removeForce(dir);
      removeForce(outInside);
    }
  });
});

describe('B7 harness holds no real node id', () => {
  it('finds only the synthetic grammar in this file and the two new scripts', { timeout: 120000 }, () => {
    const selfFile = path.join(dashboardRoot, '__tests__', 'science-lesson-batch.test.ts');
    const files = [selfFile, BATCH_SCRIPT, LOOK_SCRIPT];
    const pattern = /\bsci\.[a-z0-9-]+\.[a-z0-9-]+/g;
    const bad: string[] = [];
    for (const file of files) {
      const text = fs.readFileSync(file, 'utf8');
      const found = text.match(pattern) ?? [];
      for (const id of found) {
        if (!id.startsWith('sci.test.')) bad.push(`${file}: ${id}`);
      }
    }
    expect(bad).toEqual([]);
  });
});

const ORDER_IND_2 = 'sci.test.order.lesson2';
const ORDER_IND_8 = 'sci.test.order.lesson8';
const ORDER_IND_14 = 'sci.test.order.lesson14';
const ORDER_FILL_PREFIX = 'sci.test.order.fill';

function setPackageIndicator(pkg: Record<string, unknown>, id: string): void {
  const meta = pkg['meta'] as Record<string, unknown>;
  const lesson = pkg['lesson'] as Record<string, unknown>;
  meta['indicator'] = id;
  lesson['indicator'] = id;
}

function writeOrderedPackage(file: string, n: number, id: string): void {
  const pkg = buildSciencePackage();
  const meta = pkg['meta'] as Record<string, unknown>;
  const lesson = pkg['lesson'] as Record<string, unknown>;
  meta['lesson_number'] = n;
  lesson['lesson_number'] = n;
  setPackageIndicator(pkg, id);
  writeSyntheticPackage(file, pkg);
}

function writeOrderFile(file: string, entries: Record<number, string>, lines = 14): void {
  const out: string[] = [];
  for (let i = 1; i <= lines; i += 1) {
    out.push(entries[i] ?? `${ORDER_FILL_PREFIX}.${i}`);
  }
  fs.writeFileSync(file, `${out.join('\n')}\n`);
}

function listFiles(dir: string): string[] {
  return fs.readdirSync(dir).sort();
}

function countLabel(text: string, label: string): number {
  return text.split('\n').filter((line) => line.includes(label)).length;
}

describe('B8 order check passes on the matching entry', () => {
  it('exits 0 with indicator_order ok for lessons 2, 8 and 14', { timeout: 120000 }, () => {
    const pkgsDir = makeTemp('sci-batch-b8pkgs-');
    try {
      writeOrderedPackage(path.join(pkgsDir, 's02.json'), 2, ORDER_IND_2);
      writeOrderedPackage(path.join(pkgsDir, 's08.json'), 8, ORDER_IND_8);
      writeOrderedPackage(path.join(pkgsDir, 's14.json'), 14, ORDER_IND_14);
      const orderFile = path.join(pkgsDir, 'order.txt');
      writeOrderFile(orderFile, { 2: ORDER_IND_2, 8: ORDER_IND_8, 14: ORDER_IND_14 });
      const before = listFiles(pkgsDir);
      const result = runCli(BATCH_SCRIPT, ['--packages', pkgsDir, '--order', orderFile]);
      expect(result.exit).toBe(0);
      expect(result.out).toContain('lesson: 2');
      expect(result.out).toContain('lesson: 8');
      expect(result.out).toContain('lesson: 14');
      expect(countLabel(result.out, 'indicator_order: ok')).toBe(3);
      expect(result.out).toContain('indicator_order_result: pass');
      expect(listFiles(pkgsDir)).toEqual(before);
    } finally {
      removeForce(pkgsDir);
    }
  });
});

describe('B9 order check refuses a wrong, repeated or missing entry', () => {
  it('a wrong indicator exits non-zero with mismatch and writes nothing', { timeout: 120000 }, () => {
    const pkgsDir = makeTemp('sci-batch-b9mis-');
    try {
      writeOrderedPackage(path.join(pkgsDir, 's02.json'), 2, ORDER_IND_2);
      writeOrderedPackage(path.join(pkgsDir, 's08.json'), 8, ORDER_IND_8);
      const orderFile = path.join(pkgsDir, 'order.txt');
      writeOrderFile(orderFile, { 2: ORDER_IND_2, 8: 'sci.test.order.wrong' });
      const before = listFiles(pkgsDir);
      const result = runCli(BATCH_SCRIPT, ['--packages', pkgsDir, '--order', orderFile]);
      expect(result.exit).not.toBe(0);
      expect(`${result.out}\n${result.err}`).toContain('indicator_order: mismatch');
      expect(result.out).not.toContain('indicator_order_result: pass');
      expect(listFiles(pkgsDir)).toEqual(before);
    } finally {
      removeForce(pkgsDir);
    }
  });
  it('a repeated indicator exits non-zero with repeated and writes nothing', { timeout: 120000 }, () => {
    const pkgsDir = makeTemp('sci-batch-b9rep-');
    try {
      writeOrderedPackage(path.join(pkgsDir, 's02.json'), 2, ORDER_IND_2);
      writeOrderedPackage(path.join(pkgsDir, 's08.json'), 8, ORDER_IND_2);
      const orderFile = path.join(pkgsDir, 'order.txt');
      writeOrderFile(orderFile, { 2: ORDER_IND_2, 8: ORDER_IND_2 });
      const before = listFiles(pkgsDir);
      const result = runCli(BATCH_SCRIPT, ['--packages', pkgsDir, '--order', orderFile]);
      expect(result.exit).not.toBe(0);
      expect(`${result.out}\n${result.err}`).toContain('indicator_order: repeated');
      expect(result.out).not.toContain('indicator_order_result: pass');
      expect(listFiles(pkgsDir)).toEqual(before);
    } finally {
      removeForce(pkgsDir);
    }
  });
  it('a missing entry exits non-zero with missing and writes nothing', { timeout: 120000 }, () => {
    const pkgsDir = makeTemp('sci-batch-b9miss-');
    try {
      writeOrderedPackage(path.join(pkgsDir, 's02.json'), 2, ORDER_IND_2);
      writeOrderedPackage(path.join(pkgsDir, 's08.json'), 8, ORDER_IND_8);
      const orderFile = path.join(pkgsDir, 'order.txt');
      writeOrderFile(orderFile, { 2: ORDER_IND_2 }, 2);
      const before = listFiles(pkgsDir);
      const result = runCli(BATCH_SCRIPT, ['--packages', pkgsDir, '--order', orderFile]);
      expect(result.exit).not.toBe(0);
      expect(`${result.out}\n${result.err}`).toContain('indicator_order: missing');
      expect(result.out).not.toContain('indicator_order_result: pass');
      expect(listFiles(pkgsDir)).toEqual(before);
    } finally {
      removeForce(pkgsDir);
    }
  });
});
