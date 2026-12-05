// @vitest-environment node
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildMathPackage,
  makeSyntheticRelease,
  thaiText,
  writeSyntheticPackage,
  writeSyntheticSnapshot,
} from './fixtures/math-fixtures';

const dashboardRoot = path.resolve(__dirname, '..');
const CHECK_SCRIPT = path.join(dashboardRoot, 'scripts', 'check-math-package.ts');
const SNAPSHOT_SCRIPT = path.join(dashboardRoot, 'scripts', 'math-release-snapshot.ts');
const EXPECTED_IDS = [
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

function runCheck(args: string[], root?: string): RunResult {
  const env: NodeJS.ProcessEnv = { ...process.env };
  if (root !== undefined) env['WORKBOOKS_ROOT'] = root;
  const result = spawnSync(process.execPath, ['--import', 'tsx', CHECK_SCRIPT, ...args], {
    cwd: dashboardRoot,
    encoding: 'utf8',
    timeout: 60000,
    env,
  });
  return { exit: result.status ?? 99, out: String(result.stdout ?? ''), err: String(result.stderr ?? '') };
}

function runSnapshot(args: string[], root?: string): RunResult {
  const env: NodeJS.ProcessEnv = { ...process.env };
  if (root !== undefined) env['WORKBOOKS_ROOT'] = root;
  const result = spawnSync(process.execPath, ['--import', 'tsx', SNAPSHOT_SCRIPT, ...args], {
    cwd: dashboardRoot,
    encoding: 'utf8',
    timeout: 120000,
    env,
  });
  return { exit: result.status ?? 99, out: String(result.stdout ?? ''), err: String(result.stderr ?? '') };
}

function makeFakeRepo(): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'math-fake-repo-'));
  fs.mkdirSync(path.join(root, 'dashboard', '__tests__'), { recursive: true });
  return root;
}

function makeCase(): { dir: string; pkg: string; snapshot: string; release: string; fakeRoot: string } {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'math-cli-'));
  const pkg = path.join(dir, 'pkg.json');
  const snapshot = path.join(dir, 'snapshot.json');
  const release = path.join(dir, 'release');
  fs.mkdirSync(release, { recursive: true });
  writeSyntheticPackage(pkg, buildMathPackage());
  const made = makeSyntheticRelease(release);
  const snapshotValue = {
    schema: 1,
    label: made.label,
    source: {
      knowledge_space_file: made.knowledgeFile,
      knowledge_space_sha256: made.sha256,
      source_commit: 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
      release_date: '2099-01-01',
    },
    nodes: [
      { id: 'math.test', kind: 'domain', title_en: 'SYNTH-TITLE-0' },
      { id: 'math.test.indicator.a.p3.1', kind: 'skill', title_en: 'SYNTH-TITLE-1' },
      { id: 'math.test.process.counting', kind: 'skill', title_en: 'SYNTH-TITLE-2' },
      { id: 'math.test.skill.adding', kind: 'skill', title_en: 'SYNTH-TITLE-3' },
      { id: 'math.test.concept.number-line', kind: 'concept', title_en: 'SYNTH-TITLE-4' },
      { id: 'math.test.concept.tens', kind: 'concept', title_en: 'SYNTH-TITLE-5' },
      { id: 'math.test.standard.1', kind: 'standard', title_en: 'SYNTH-TITLE-6' },
      { id: 'math.test.content-group.strand-1', kind: 'content_group', title_en: 'SYNTH-TITLE-7' },
    ],
  };
  fs.writeFileSync(snapshot, JSON.stringify(snapshotValue, null, 2));
  const pkgValue = JSON.parse(fs.readFileSync(pkg, 'utf8')) as Record<string, unknown>;
  (pkgValue['release'] as Record<string, unknown>)['label'] = made.label;
  (pkgValue['release'] as Record<string, unknown>)['knowledge_space_sha256'] = made.sha256;
  (pkgValue['meta'] as Record<string, unknown>)['release_label'] = made.label;
  fs.writeFileSync(pkg, JSON.stringify(pkgValue, null, 2));
  return { dir, pkg, snapshot, release, fakeRoot: makeFakeRepo() };
}

function labeledInt(text: string, name: string): number {
  const match = text.match(new RegExp(`^${name}:\\s*(\\d+)$`, 'm'));
  expect(match, `missing label ${name}`).not.toBeNull();
  return Number((match as RegExpMatchArray)[1]);
}

function rowIds(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.match(/^\s+(?:PASS|WARN|FAIL)\s+([a-z0-9-]+)\s/)?.[1])
    .filter((id): id is string => typeof id === 'string');
}

function isAscii(text: string): boolean {
  return !/[^\x00-\x7F]/.test(text);
}

describe('MC8 check CLI pass', () => {
  it('exits 0 with exact labels and row order', () => {
    const { pkg, snapshot, release, fakeRoot } = makeCase();
    try {
      const run = runCheck([pkg, '--snapshot', snapshot, '--release', release], fakeRoot);
      expect(run.exit).toBe(0);
      expect(labeledInt(run.out, 'steps')).toBe(12);
      expect(labeledInt(run.out, 'unknown_ids')).toBe(0);
      expect(labeledInt(run.out, 'thai_chars')).toBe(0);
      const slots = labeledInt(run.out, 'slots');
      expect(slots).toBeGreaterThan(10);
      expect(labeledInt(run.out, 'fails')).toBe(0);
      expect(run.out).toMatch(/^result:\s*pass$/m);
      expect(rowIds(run.out)).toEqual([...EXPECTED_IDS]);
      expect(EXPECTED_IDS.length).toBe(25);
      expect(isAscii(run.out)).toBe(true);
    } finally {
      fs.rmSync(path.dirname(pkg), { recursive: true, force: true });
      fs.rmSync(fakeRoot, { recursive: true, force: true });
    }
  });
  it('prints fails and warns as labeled integers', () => {
    const { pkg, snapshot, fakeRoot } = makeCase();
    try {
      const run = runCheck([pkg, '--snapshot', snapshot], fakeRoot);
      expect(run.exit).toBe(0);
      const fails = labeledInt(run.out, 'fails');
      const warns = labeledInt(run.out, 'warns');
      expect(fails).toBe(0);
      expect(warns).toBeGreaterThanOrEqual(0);
    } finally {
      fs.rmSync(path.dirname(pkg), { recursive: true, force: true });
      fs.rmSync(fakeRoot, { recursive: true, force: true });
    }
  });
});

describe('MC8 check CLI fail and usage', () => {
  it('exits 1 on a FAIL row', () => {
    const { pkg, snapshot, fakeRoot } = makeCase();
    try {
      const bad = JSON.parse(fs.readFileSync(pkg, 'utf8')) as Record<string, unknown>;
      const steps = (bad['lesson'] as Record<string, unknown>)['steps'] as Array<Record<string, unknown>>;
      (steps[0]['objectives'] as Array<string>)[0] = 'math.test.unknown.node';
      fs.writeFileSync(pkg, JSON.stringify(bad, null, 2));
      const run = runCheck([pkg, '--snapshot', snapshot], fakeRoot);
      expect(run.exit).toBe(1);
      expect(run.out).toMatch(/^result:\s*fail$/m);
    } finally {
      fs.rmSync(path.dirname(pkg), { recursive: true, force: true });
      fs.rmSync(fakeRoot, { recursive: true, force: true });
    }
  });
  it('exits 2 on a usage error', () => {
    const { fakeRoot } = makeCase();
    try {
      const run = runCheck(['--snapshot'], fakeRoot);
      expect(run.exit).toBe(2);
    } finally {
      fs.rmSync(fakeRoot, { recursive: true, force: true });
    }
  });
  it('exits 2 on a missing file', () => {
    const { snapshot, fakeRoot } = makeCase();
    try {
      const run = runCheck([path.join(os.tmpdir(), 'math-never-exists-12345.json'), '--snapshot', snapshot], fakeRoot);
      expect(run.exit).toBe(2);
    } finally {
      fs.rmSync(fakeRoot, { recursive: true, force: true });
    }
  });
  it('exits 2 when check mode has no snapshot', () => {
    const { pkg, fakeRoot } = makeCase();
    try {
      const run = runCheck([pkg], fakeRoot);
      expect(run.exit).toBe(2);
    } finally {
      fs.rmSync(path.dirname(pkg), { recursive: true, force: true });
      fs.rmSync(fakeRoot, { recursive: true, force: true });
    }
  });
});

describe('MC8 slots and json', () => {
  it('prints one line per slot with path, hint, and English', () => {
    const { pkg, fakeRoot } = makeCase();
    try {
      const run = runCheck([pkg, '--slots'], fakeRoot);
      expect(run.exit).toBe(0);
      const lines = run.out.split('\n').filter((l) => l.length > 0);
      expect(lines.length).toBeGreaterThan(10);
      for (const line of lines) {
        expect(line.split('\t').length).toBe(3);
      }
      expect(isAscii(run.out)).toBe(true);
    } finally {
      fs.rmSync(path.dirname(pkg), { recursive: true, force: true });
      fs.rmSync(fakeRoot, { recursive: true, force: true });
    }
  });
  it('exits 1 with empty output when Thai is present', () => {
    const { pkg, fakeRoot } = makeCase();
    try {
      const bad = JSON.parse(fs.readFileSync(pkg, 'utf8')) as Record<string, unknown>;
      ((bad['lesson'] as Record<string, unknown>)['lesson_title'] as Record<string, string>)['th'] = thaiText(0x0e01);
      fs.writeFileSync(pkg, JSON.stringify(bad, null, 2));
      const run = runCheck([pkg, '--slots'], fakeRoot);
      expect(run.exit).toBe(1);
      expect(run.out).toBe('');
      expect(run.err).toMatch(/thai_chars/);
    } finally {
      fs.rmSync(path.dirname(pkg), { recursive: true, force: true });
      fs.rmSync(fakeRoot, { recursive: true, force: true });
    }
  });
  it('rejects --slots with another flag', () => {
    const { pkg, snapshot, fakeRoot } = makeCase();
    try {
      const run = runCheck([pkg, '--slots', '--snapshot', snapshot], fakeRoot);
      expect(run.exit).toBe(2);
    } finally {
      fs.rmSync(path.dirname(pkg), { recursive: true, force: true });
      fs.rmSync(fakeRoot, { recursive: true, force: true });
    }
  });
  it('holds the same labels in json', () => {
    const { pkg, snapshot, fakeRoot } = makeCase();
    try {
      const run = runCheck([pkg, '--snapshot', snapshot, '--json'], fakeRoot);
      expect(run.exit).toBe(0);
      const parsed = JSON.parse(run.out) as Record<string, unknown>;
      expect(typeof parsed['fails']).toBe('number');
      expect(typeof parsed['warns']).toBe('number');
      expect((parsed['counts'] as Record<string, number>)['steps']).toBe(12);
      expect(isAscii(run.out)).toBe(true);
    } finally {
      fs.rmSync(path.dirname(pkg), { recursive: true, force: true });
      fs.rmSync(fakeRoot, { recursive: true, force: true });
    }
  });
});

describe('MC8 snapshot script', () => {
  it('writes and verifies a synthetic release', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'math-snap-cli-'));
    const fakeRoot = makeFakeRepo();
    try {
      const release = path.join(dir, 'release');
      const out = path.join(dir, 'snapshot.json');
      makeSyntheticRelease(release);
      const written = runSnapshot(['--write', release, '--out', out], fakeRoot);
      expect(written.exit).toBe(0);
      expect(written.out).toMatch(/^result:\s*written$/m);
      expect(fs.existsSync(out)).toBe(true);
      const verified = runSnapshot(['--verify', release, '--snapshot', out], fakeRoot);
      expect(verified.exit).toBe(0);
      expect(verified.out).toMatch(/^result:\s*ok$/m);
      expect(isAscii(verified.out)).toBe(true);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
      fs.rmSync(fakeRoot, { recursive: true, force: true });
    }
  });
  it('refuses an out path inside the repository', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'math-snap-refuse-'));
    const fakeRoot = makeFakeRepo();
    try {
      const release = path.join(dir, 'release');
      makeSyntheticRelease(release);
      const inside = path.join(fakeRoot, 'dashboard', '__tests__', 'math-never-written.json');
      const run = runSnapshot(['--write', release, '--out', inside], fakeRoot);
      expect(run.exit).toBe(2);
      expect(fs.existsSync(inside)).toBe(false);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
      fs.rmSync(fakeRoot, { recursive: true, force: true });
    }
  });
  it('exits 1 on a changed id list and on a label mismatch', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'math-snap-hostile-'));
    const fakeRoot = makeFakeRepo();
    try {
      const release = path.join(dir, 'release');
      const out = path.join(dir, 'snapshot.json');
      makeSyntheticRelease(release);
      runSnapshot(['--write', release, '--out', out], fakeRoot);
      const snap = JSON.parse(fs.readFileSync(out, 'utf8')) as { nodes: Array<{ id: string; kind: string; title_en: string }> };
      snap.nodes.push({ id: 'math.test.extra.node', kind: 'skill', title_en: 'SYNTH-TITLE-9' });
      fs.writeFileSync(out, JSON.stringify(snap, null, 2));
      const badIds = runSnapshot(['--verify', release, '--snapshot', out], fakeRoot);
      expect(badIds.exit).toBe(1);
      const release2 = path.join(dir, 'release2');
      makeSyntheticRelease(release2, { labelMismatch: true });
      const out2 = path.join(dir, 'snapshot2.json');
      writeSyntheticSnapshot(out2);
      const badLabel = runSnapshot(['--verify', release2, '--snapshot', out2], fakeRoot);
      expect(badLabel.exit).toBe(1);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
      fs.rmSync(fakeRoot, { recursive: true, force: true });
    }
  });
});
