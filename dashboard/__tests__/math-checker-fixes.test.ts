// @vitest-environment node
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkMathPackage } from '../lib/math/checks';
import {
  buildMathPackage,
  buildStyledLesson,
  makeSyntheticSnapshot,
  thaiText,
  writeSyntheticPackage,
} from './fixtures/math-fixtures';

const dashboardRoot = path.resolve(__dirname, '..');
const CHECK_SCRIPT = path.join(dashboardRoot, 'scripts', 'check-math-package.ts');

type Report = {
  checks: Array<{ id: string; label: string; status: string; detail?: string }>;
  counts: { steps: number; unknown_ids: number | null; thai_chars: number; slots: number };
  fails: number;
  warns: number;
};

type RunResult = { exit: number; out: string; err: string };

function snapshotOf() {
  return makeSyntheticSnapshot() as unknown as {
    label: string;
    source: { knowledge_space_sha256: string };
    nodes: Array<{ id: string; kind: string }>;
  };
}

function clonePackage(): Record<string, unknown> {
  return JSON.parse(JSON.stringify(buildMathPackage())) as Record<string, unknown>;
}

function styledPackage(): Record<string, unknown> {
  const pkg = clonePackage();
  (pkg['lesson'] as Record<string, unknown>)['steps'] = buildStyledLesson()['steps'];
  return pkg;
}

function stepsOf(pkg: Record<string, unknown>): Array<Record<string, unknown>> {
  return (pkg['lesson'] as Record<string, unknown>)['steps'] as Array<Record<string, unknown>>;
}

function rowOf(report: Report, id: string): { id: string; status: string; detail?: string } {
  const found = report.checks.find((check) => check.id === id);
  expect(found, `missing row ${id}`).toBeDefined();
  return found as { id: string; status: string; detail?: string };
}

function checkOf(pkg: Record<string, unknown>): Report {
  return checkMathPackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
}

function makeFakeRepo(): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'math-fix-fake-repo-'));
  fs.mkdirSync(path.join(root, 'dashboard', '__tests__'), { recursive: true });
  return root;
}

function runCheck(args: string[], root: string): RunResult {
  const env: NodeJS.ProcessEnv = { ...process.env, WORKBOOKS_ROOT: root };
  const result = spawnSync(process.execPath, ['--import', 'tsx', CHECK_SCRIPT, ...args], {
    cwd: dashboardRoot,
    encoding: 'utf8',
    timeout: 60000,
    env,
  });
  return { exit: result.status ?? 99, out: String(result.stdout ?? ''), err: String(result.stderr ?? '') };
}

function words(count: number): string {
  return Array.from({ length: count }, () => 'word').join(' ');
}

describe('review fix: answer-refs reads every graded reference', () => {
  it('fails answer-refs when the Learn worked example is missing', () => {
    const pkg = clonePackage();
    delete stepsOf(pkg)[2]['worked_example'];
    const report = checkOf(pkg);
    expect(rowOf(report, 'answer-refs').status).toBe('fail');
    expect(rowOf(report, 'answer-refs').detail).toContain('worked_example');
  });

  it('fails answer-refs when the model answer text is an empty object', () => {
    const pkg = clonePackage();
    stepsOf(pkg)[6]['answer'] = { kind: 'model', text: {} };
    const report = checkOf(pkg);
    expect(rowOf(report, 'answer-refs').status).toBe('fail');
  });

  it('fails answer-refs when the model answer text holds no English text', () => {
    const pkg = clonePackage();
    stepsOf(pkg)[6]['answer'] = { kind: 'model', text: { th: '[TH: hint]', en: '' } };
    const report = checkOf(pkg);
    expect(rowOf(report, 'answer-refs').status).toBe('fail');
  });
});

describe('review fix: style-paragraphs counts the English paragraph', () => {
  it('passes style-paragraphs for four paragraphs of 40 words', () => {
    const report = checkOf(styledPackage());
    expect(rowOf(report, 'style-paragraphs').status).toBe('pass');
  });

  it('warns with the real count for a paragraph of 20 words', () => {
    const pkg = styledPackage();
    const learnSteps = stepsOf(pkg)[2]['steps'] as Array<Record<string, unknown>>;
    (learnSteps[0]['en'] as string) = words(20);
    const report = checkOf(pkg);
    const row = rowOf(report, 'style-paragraphs');
    expect(row.status).toBe('warn');
    expect(row.detail).toContain('.en: 20 words');
    expect(row.detail).not.toContain('-1 words');
  });
});

describe('review fix: slot output stays ASCII', () => {
  it('escapes non-ASCII English text and keeps three columns', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'math-fix-slots-'));
    const fakeRoot = makeFakeRepo();
    try {
      const pkg = clonePackage();
      const prompt = stepsOf(pkg)[0]['prompt'] as Record<string, unknown>;
      prompt['en'] = `Count ${String.fromCodePoint(0x00d7)} marks ${String.fromCodePoint(0x00e9)} now.`;
      const file = path.join(dir, 'pkg.json');
      writeSyntheticPackage(file, pkg);
      const run = runCheck([file, '--slots'], fakeRoot);
      expect(run.exit).toBe(0);
      expect(/[^\x00-\x7F]/.test(run.out)).toBe(false);
      expect(run.out).toContain('\\u00d7');
      expect(run.out).toContain('\\u00e9');
      const lines = run.out.split('\n').filter((line) => line.length > 0);
      expect(lines.length).toBeGreaterThan(10);
      for (const line of lines) expect(line.split('\t').length).toBe(3);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
      fs.rmSync(fakeRoot, { recursive: true, force: true });
    }
  });

  it('exits 1 with empty stdout when a Thai code point is present', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'math-fix-thai-'));
    const fakeRoot = makeFakeRepo();
    try {
      const pkg = clonePackage();
      const title = (pkg['lesson'] as Record<string, unknown>)['lesson_title'] as Record<string, unknown>;
      title['th'] = thaiText(0x0e01);
      const file = path.join(dir, 'pkg.json');
      writeSyntheticPackage(file, pkg);
      const run = runCheck([file, '--slots'], fakeRoot);
      expect(run.exit).toBe(1);
      expect(run.out).toBe('');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
      fs.rmSync(fakeRoot, { recursive: true, force: true });
    }
  });
});

describe('review fix: snapshot errors print no node id', () => {
  it('prints a fixed message for a duplicate snapshot id', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'math-fix-dup-'));
    const fakeRoot = makeFakeRepo();
    try {
      const file = path.join(dir, 'pkg.json');
      writeSyntheticPackage(file, buildMathPackage());
      const snapshot = makeSyntheticSnapshot() as unknown as {
        nodes: Array<{ id: string; kind: string; title_en: string }>;
      };
      const dup = { id: 'math.test.dup.node', kind: 'skill', title_en: 'SYNTH-TITLE-9' };
      snapshot.nodes = [...snapshot.nodes, dup, { ...dup }];
      const snapFile = path.join(dir, 'snapshot.json');
      fs.writeFileSync(snapFile, JSON.stringify(snapshot, null, 2));
      const run = runCheck([file, '--snapshot', snapFile], fakeRoot);
      expect(run.exit).toBe(2);
      expect(`${run.out}\n${run.err}`).not.toContain('math.test.dup.node');
      expect(run.err).toContain('file_error');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
      fs.rmSync(fakeRoot, { recursive: true, force: true });
    }
  });
});
