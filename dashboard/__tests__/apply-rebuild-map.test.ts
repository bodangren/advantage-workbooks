// @vitest-environment node
// Red test for Task 5.3 (Phase 5, pair B): dashboard/scripts/apply-rebuild-map.ts.
// The module does not exist yet, so every row fails by itself. Each test
// loads the module with a dynamic import inside the test.
//
// Assumed contract (test-strategy.md section 5.3; Green follows this file):
//   export interface ApplyArgsOptions { map: string; contentRoot: string; inventory: string; write: boolean }
//   export function parseApplyArgs(argv: string[]):
//     { ok: true; options: ApplyArgsOptions } | { ok: false; message: string; usage: string }
//   export interface PackageFact { id: string; level: number; replaces?: string; dbLegacyId?: string; printedId?: string }
//   export function planReplaces(map: RebuildMapJson, facts: PackageFact[], inventoryIds: string[]):
//     { set: string[]; same: string[]; problems: { key: string; subject: string }[] }
//   export function main(argv: string[]): number
// Flags: --map, --content-root, --inventory (each takes a path), --write (a flag).
// Defaults resolve from REPO_ROOT: docs/content-plans/data/rebuild-map-levels-5-9.json,
// content/primary, docs/content-plans/data/legacy-levels-5-9-2026-10-08.json.
// Given paths resolve against the working directory with path.resolve.
// main prints problems with console.error as `problem: <key>: <subject>` and
// the last stdout line with console.log as
// `APPLY mapped=<n> set=<n> same=<n> problems=<n> write=<true|false>`.
// Exit codes: 0 with 0 problems, 1 with problems (nothing written), 2 for
// option or map read errors. Without --write the run changes nothing.
// Problem subjects: conflict, id-conflict, level, repeat-package and
// missing-file name the package id; not-in-inventory and repeat-keep name
// the keep id; bad-path names the raw package value; not-covered names the
// package id that disk and map disagree on; no-packages names the content
// root (empty root) or the map path (empty map), and wins over other checks.
// The inventory file holds { articles: [{ id, level, title }] }; the parser
// may also accept a plain id array. Fixtures are synthetic temp folders only.
import { describe, it, expect, vi, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { REPO_ROOT } from '../lib/lesson-package/files';

type ApplyOptions = { map: string; contentRoot: string; inventory: string; write: boolean };
type ParseResult = { ok: true; options: ApplyOptions } | { ok: false; message: string; usage: string };
type PackageFact = { id: string; level: number; replaces?: string; dbLegacyId?: string; printedId?: string };
type PlanResult = { set: string[]; same: string[]; problems: { key: string; subject: string }[] };
type ApplyModule = {
  parseApplyArgs: (argv: string[]) => ParseResult;
  planReplaces: (map: RebuildMapJson, facts: PackageFact[], inventoryIds: string[]) => PlanResult;
  main: (argv: string[]) => number | Promise<number>;
};
type MapRow = { level: number; keepId: string; package: string };
type NewIdRow = { level: number; package: string };
type RebuildMapJson = { source: string; levels: unknown[]; map: MapRow[]; newIds: NewIdRow[] };
type PkgSpec = { id: string; level: number; replaces?: string; dbLegacyId?: string; printedId?: string };

/** Loads the module under test. Call inside each test so each row fails alone. */
async function loadMod(): Promise<ApplyModule> {
  return (await import('../scripts/apply-rebuild-map')) as unknown as ApplyModule;
}

const tmpDirs: string[] = [];

/** Makes one temp folder and registers it for cleanup. */
function makeTmp(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'apply-rebuild-map-red-'));
  tmpDirs.push(dir);
  return dir;
}

afterEach(() => {
  vi.restoreAllMocks();
  for (const dir of tmpDirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

type RunResult = { code: number; stdout: string; stderr: string };

/** Runs main with console capture. Restores process.exitCode afterwards. */
async function runMain(mod: ApplyModule, argv: string[]): Promise<RunResult> {
  const savedExit = process.exitCode;
  const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
  const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  try {
    const code = await mod.main(argv);
    const stdout = logSpy.mock.calls.map((c) => c.map(String).join(' ')).join('\n');
    const stderr = errSpy.mock.calls.map((c) => c.map(String).join(' ')).join('\n');
    return { code, stdout, stderr };
  } finally {
    process.exitCode = savedExit;
    logSpy.mockRestore();
    errSpy.mockRestore();
  }
}

/** Returns the last non-empty stdout line. */
function lastLine(text: string): string {
  const lines = text.split('\n').filter((line) => line.length > 0);
  return lines.length > 0 ? lines[lines.length - 1] : '';
}

const APPLY_RE = /^APPLY mapped=(\d+) set=(\d+) same=(\d+) problems=(\d+) write=(true|false)$/;

/** Parses the labeled integers of the APPLY line. */
function parseApply(line: string): { mapped: number; set: number; same: number; problems: number; write: boolean } {
  const match = APPLY_RE.exec(line);
  if (!match) throw new Error(`not an APPLY line: ${line}`);
  return {
    mapped: Number(match[1]),
    set: Number(match[2]),
    same: Number(match[3]),
    problems: Number(match[4]),
    write: match[5] === 'true',
  };
}

/** Returns the sha256 hex of a file. */
function shaOf(file: string): string {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

/** Counts added and deleted lines between two texts (LCS on lines). */
function lineDiff(oldText: string, newText: string): { added: number; deleted: number } {
  const a = oldText.split('\n');
  const b = newText.split('\n');
  const dp: number[][] = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i -= 1) {
    for (let j = b.length - 1; j >= 0; j -= 1) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const common = dp[0][0];
  return { added: b.length - common, deleted: a.length - common };
}

/** Builds one synthetic minimal package object for a fixture file. */
function pkgObject(spec: PkgSpec): Record<string, unknown> {
  const slash = spec.id.indexOf('/');
  const book = spec.id.slice(0, slash);
  const lesson = spec.id.slice(slash + 1);
  const number = Number(lesson.replace(/^[lb]/, ''));
  const meta: Record<string, unknown> = {
    book,
    lesson,
    number,
    key: `${book}/${number}`,
    title: 'Fixture Title',
    raLevel: spec.level,
    cefrLevel: 'A1',
    textType: 'story',
    genre: 'fiction',
    profile: 'fixture',
  };
  if (spec.printedId) {
    meta.printed = { file: 'fixture.json', articleId: spec.printedId, thaiParagraphs: [], imageUrls: [], lock: {} };
  }
  if (spec.replaces) meta.replaces = spec.replaces;
  const draft = { status: 'draft' };
  return {
    version: 1,
    meta,
    text: { paragraphs: ['Fixture text.'], summary: 'Fixture summary.', glossed: [] },
    glossary: [],
    bank: { mcq: [], saq: [], laq: [] },
    thai: { paragraphs: [[]], summary: '' },
    images: [],
    tags: { targetObjectives: [] },
    approval: { text: draft, thai: draft, bank: draft, images: draft, audio: draft, lesson: draft },
    db: spec.dbLegacyId ? { legacy: { articleId: spec.dbLegacyId } } : {},
  };
}

type Scenario = {
  contentRoot: string;
  mapPath: string;
  inventoryPath: string;
  files: Map<string, string>;
};

/** Writes a synthetic content root, map file, and inventory file in one temp folder. */
function makeScenario(specs: PkgSpec[], mapRows: MapRow[], newIdRows: NewIdRow[], inventoryIds: string[]): Scenario {
  const dir = makeTmp();
  const contentRoot = path.join(dir, 'content');
  const files = new Map<string, string>();
  for (const spec of specs) {
    const slash = spec.id.indexOf('/');
    const file = path.join(contentRoot, spec.id.slice(0, slash), `${spec.id.slice(slash + 1)}.json`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, `${JSON.stringify(pkgObject(spec), null, 2)}\n`);
    files.set(spec.id, file);
  }
  const mapPath = path.join(dir, 'map.json');
  fs.writeFileSync(mapPath, `${JSON.stringify({ source: 'fixture', levels: [], map: mapRows, newIds: newIdRows }, null, 2)}\n`);
  const inventoryPath = path.join(dir, 'inventory.json');
  const articles = inventoryIds.map((id, i) => ({ id, level: 5, title: `Old ${i}` }));
  fs.writeFileSync(inventoryPath, `${JSON.stringify({ articles }, null, 2)}\n`);
  return { contentRoot, mapPath, inventoryPath, files };
}

/** Builds the argv for a scenario. */
function scenarioArgs(s: Scenario, write: boolean): string[] {
  const argv = ['--map', s.mapPath, '--content-root', s.contentRoot, '--inventory', s.inventoryPath];
  return write ? [...argv, '--write'] : argv;
}

/** Maps package ids to their current file sha256 values. */
function shasOf(s: Scenario): Map<string, string> {
  return new Map([...s.files.entries()].map(([id, file]) => [id, shaOf(file)]));
}

describe('M1: option parsing (falsified by M-B8)', () => {
  it('defaults are absolute paths; --write is a flag; bad options exit 2', async () => {
    const mod = await loadMod();
    const parsed = mod.parseApplyArgs([]);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) throw new Error('default parse failed');
    expect(path.isAbsolute(parsed.options.map)).toBe(true);
    expect(path.isAbsolute(parsed.options.contentRoot)).toBe(true);
    expect(path.isAbsolute(parsed.options.inventory)).toBe(true);
    expect(parsed.options.map.endsWith('rebuild-map-levels-5-9.json')).toBe(true);
    expect(parsed.options.contentRoot.endsWith(path.join('content', 'primary'))).toBe(true);
    expect(parsed.options.inventory.endsWith('legacy-levels-5-9-2026-10-08.json')).toBe(true);
    expect(parsed.options.write).toBe(false);

    const withWrite = mod.parseApplyArgs(['--write']);
    expect(withWrite.ok).toBe(true);
    if (!withWrite.ok) throw new Error('write parse failed');
    expect(withWrite.options.write).toBe(true);

    const relative = mod.parseApplyArgs(['--map', 'tmp/map.json']);
    expect(relative.ok).toBe(true);
    if (!relative.ok) throw new Error('relative parse failed');
    expect(relative.options.map).toBe(path.resolve('tmp/map.json'));

    const unknown = mod.parseApplyArgs(['--nope', 'x']);
    expect(unknown.ok).toBe(false);
    if (unknown.ok) throw new Error('unknown flag parsed');
    expect(unknown.usage).toContain('Usage');

    const missing = mod.parseApplyArgs(['--map']);
    expect(missing.ok).toBe(false);
    if (missing.ok) throw new Error('missing value parsed');
    expect(missing.usage).toContain('Usage');

    const badFlag = await runMain(mod, ['--nope', 'x']);
    expect(badFlag.code).toBe(2);
    expect(badFlag.stderr).toContain('Usage');
    const badValue = await runMain(mod, ['--map']);
    expect(badValue.code).toBe(2);
    expect(badValue.stderr).toContain('Usage');
  });
});

describe('M2: planReplaces sets only mapped packages (falsified by M-B5, M-B8)', () => {
  it('set has 2, same has 0, the third package gets no key', async () => {
    const mod = await loadMod();
    const map: RebuildMapJson = {
      source: 'fixture',
      levels: [],
      map: [
        { level: 5, keepId: 'keep-a', package: 'quest-5/l01' },
        { level: 5, keepId: 'keep-b', package: 'quest-5/l02' },
      ],
      newIds: [{ level: 5, package: 'quest-5/l03' }],
    };
    const facts: PackageFact[] = [
      { id: 'quest-5/l01', level: 5 },
      { id: 'quest-5/l02', level: 5 },
      { id: 'quest-5/l03', level: 5 },
    ];
    const plan = mod.planReplaces(map, facts, ['keep-a', 'keep-b']);
    expect([...plan.set].sort()).toEqual(['quest-5/l01', 'quest-5/l02']);
    expect(plan.same).toEqual([]);
    expect(plan.problems).toEqual([]);
    expect(plan.set).not.toContain('quest-5/l03');
    expect(plan.same).not.toContain('quest-5/l03');
  });
});

describe('M3: the real committed files (falsified by M-B10)', () => {
  it('a dry run on the committed map prints mapped=229 and problems=0', async () => {
    const mod = await loadMod();
    const { code, stdout, stderr } = await runMain(mod, [
      '--map',
      path.join(REPO_ROOT, 'docs/content-plans/data/rebuild-map-levels-5-9.json'),
      '--content-root',
      path.join(REPO_ROOT, 'content/primary'),
      '--inventory',
      path.join(REPO_ROOT, 'docs/content-plans/data/legacy-levels-5-9-2026-10-08.json'),
    ]);
    const apply = parseApply(lastLine(stdout));
    expect(code).toBe(0);
    expect(stderr).toBe('');
    expect(apply.mapped).toBe(229);
    expect(apply.problems).toBe(0);
    expect(apply.set + apply.same).toBe(229);
    expect(apply.write).toBe(false);
  }, 60000);
});

describe('M4: --write edits only meta.replaces (falsified by M-B3, M-B7)', () => {
  it('adds one key per mapped file with a 2-added 1-deleted line diff', async () => {
    const mod = await loadMod();
    const s = makeScenario(
      [
        { id: 'quest-5/l01', level: 5 },
        { id: 'quest-5/l02', level: 5 },
        { id: 'quest-5/l03', level: 5 },
      ],
      [
        { level: 5, keepId: 'keep-a', package: 'quest-5/l01' },
        { level: 5, keepId: 'keep-b', package: 'quest-5/l02' },
      ],
      [{ level: 5, package: 'quest-5/l03' }],
      ['keep-a', 'keep-b'],
    );
    const before = shasOf(s);
    const beforeText = new Map([...s.files.entries()].map(([id, f]) => [id, fs.readFileSync(f, 'utf8')]));
    const beforeJson = new Map([...s.files.entries()].map(([id, f]) => [id, JSON.parse(fs.readFileSync(f, 'utf8')) as Record<string, unknown>]));
    const { code, stdout, stderr } = await runMain(mod, scenarioArgs(s, true));
    expect(code).toBe(0);
    expect(stderr).toBe('');
    expect(parseApply(lastLine(stdout))).toEqual({ mapped: 2, set: 2, same: 0, problems: 0, write: true });

    const keepOf = new Map([
      ['quest-5/l01', 'keep-a'],
      ['quest-5/l02', 'keep-b'],
    ]);
    for (const [id, keepId] of keepOf) {
      const file = s.files.get(id) as string;
      const oldObj = beforeJson.get(id) as Record<string, unknown>;
      const newObj = JSON.parse(fs.readFileSync(file, 'utf8')) as Record<string, unknown>;
      const meta = newObj.meta as Record<string, unknown>;
      expect(meta.replaces).toBe(keepId);
      expect(newObj.approval).toEqual(oldObj.approval);
      expect(newObj.db).toEqual(oldObj.db);
      const expected = { ...oldObj, meta: { ...(oldObj.meta as Record<string, unknown>), replaces: keepId } };
      expect(newObj).toEqual(expected);
      expect(lineDiff(beforeText.get(id) as string, fs.readFileSync(file, 'utf8'))).toEqual({ added: 2, deleted: 1 });
      expect(shaOf(file)).not.toBe(before.get(id));
    }
    expect(shaOf(s.files.get('quest-5/l03') as string)).toBe(before.get('quest-5/l03'));
  });
});

describe('M5: a second --write changes nothing (falsified by M-B6)', () => {
  it('reports set=0 same=2 and keeps bytes and mtimes', async () => {
    const mod = await loadMod();
    const s = makeScenario(
      [
        { id: 'quest-5/l01', level: 5 },
        { id: 'quest-5/l02', level: 5 },
        { id: 'quest-5/l03', level: 5 },
      ],
      [
        { level: 5, keepId: 'keep-a', package: 'quest-5/l01' },
        { level: 5, keepId: 'keep-b', package: 'quest-5/l02' },
      ],
      [{ level: 5, package: 'quest-5/l03' }],
      ['keep-a', 'keep-b'],
    );
    const first = await runMain(mod, scenarioArgs(s, true));
    expect(first.code).toBe(0);
    const past = new Date('2020-01-01T00:00:00.000Z');
    for (const file of s.files.values()) fs.utimesSync(file, past, past);
    const before = shasOf(s);
    const second = await runMain(mod, scenarioArgs(s, true));
    expect(second.code).toBe(0);
    expect(parseApply(lastLine(second.stdout))).toEqual({ mapped: 2, set: 0, same: 2, problems: 0, write: true });
    for (const [id, file] of s.files) {
      expect(shaOf(file)).toBe(before.get(id));
      expect(fs.statSync(file).mtimeMs).toBe(past.getTime());
    }
  });
});

describe('M6: a conflict blocks every write (falsified by M-B1, M-B2)', () => {
  it('exits 1, names the conflict, and writes no file', async () => {
    const mod = await loadMod();
    const s = makeScenario(
      [
        { id: 'quest-5/l01', level: 5, replaces: 'other-id' },
        { id: 'quest-5/l02', level: 5 },
        { id: 'quest-5/l03', level: 5 },
      ],
      [
        { level: 5, keepId: 'keep-a', package: 'quest-5/l01' },
        { level: 5, keepId: 'keep-b', package: 'quest-5/l02' },
      ],
      [{ level: 5, package: 'quest-5/l03' }],
      ['keep-a', 'keep-b'],
    );
    const before = shasOf(s);
    const { code, stderr } = await runMain(mod, scenarioArgs(s, true));
    expect(code).toBe(1);
    expect(stderr).toContain('problem: conflict: quest-5/l01');
    expect(shasOf(s)).toEqual(before);
  });
});

describe('M7: an id conflict blocks every write (falsified by M-B2)', () => {
  it('db.legacy or meta.printed differs from the keep id', async () => {
    const mod = await loadMod();
    const cases: PkgSpec[] = [
      { id: 'quest-5/l01', level: 5, dbLegacyId: 'wrong-id' },
      { id: 'quest-5/l01', level: 5, printedId: 'wrong-id' },
    ];
    for (const spec of cases) {
      const s = makeScenario(
        [spec, { id: 'quest-5/l02', level: 5 }],
        [{ level: 5, keepId: 'keep-a', package: 'quest-5/l01' }],
        [{ level: 5, package: 'quest-5/l02' }],
        ['keep-a'],
      );
      const before = shasOf(s);
      const { code, stderr } = await runMain(mod, scenarioArgs(s, true));
      expect(code).toBe(1);
      expect(stderr).toContain('problem: id-conflict: quest-5/l01');
      expect(shasOf(s)).toEqual(before);
    }
  });
});

describe('M8: one problem per case (falsified by M-B9)', () => {
  it('missing-file, level, not-in-inventory, repeat-keep, repeat-package', async () => {
    const mod = await loadMod();
    type Case = {
      name: string;
      specs: PkgSpec[];
      mapRows: MapRow[];
      newIdRows: NewIdRow[];
      inventoryIds: string[];
      line: string;
    };
    const cases: Case[] = [
      {
        name: 'missing-file',
        specs: [
          { id: 'quest-5/l01', level: 5 },
          { id: 'quest-5/l02', level: 5 },
        ],
        mapRows: [
          { level: 5, keepId: 'keep-a', package: 'quest-5/l01' },
          { level: 5, keepId: 'keep-x', package: 'quest-5/l99' },
        ],
        newIdRows: [{ level: 5, package: 'quest-5/l02' }],
        inventoryIds: ['keep-a', 'keep-x'],
        line: 'problem: missing-file: quest-5/l99',
      },
      {
        name: 'level',
        specs: [
          { id: 'quest-5/l01', level: 6 },
          { id: 'quest-5/l02', level: 5 },
        ],
        mapRows: [{ level: 5, keepId: 'keep-a', package: 'quest-5/l01' }],
        newIdRows: [{ level: 5, package: 'quest-5/l02' }],
        inventoryIds: ['keep-a'],
        line: 'problem: level: quest-5/l01',
      },
      {
        name: 'not-in-inventory',
        specs: [
          { id: 'quest-5/l01', level: 5 },
          { id: 'quest-5/l02', level: 5 },
        ],
        mapRows: [{ level: 5, keepId: 'keep-x', package: 'quest-5/l01' }],
        newIdRows: [{ level: 5, package: 'quest-5/l02' }],
        inventoryIds: ['keep-a'],
        line: 'problem: not-in-inventory: keep-x',
      },
      {
        name: 'repeat-keep',
        specs: [
          { id: 'quest-5/l01', level: 5 },
          { id: 'quest-5/l02', level: 5 },
        ],
        mapRows: [
          { level: 5, keepId: 'keep-a', package: 'quest-5/l01' },
          { level: 5, keepId: 'keep-a', package: 'quest-5/l02' },
        ],
        newIdRows: [],
        inventoryIds: ['keep-a'],
        line: 'problem: repeat-keep: keep-a',
      },
      {
        name: 'repeat-package',
        specs: [
          { id: 'quest-5/l01', level: 5 },
          { id: 'quest-5/l02', level: 5 },
        ],
        mapRows: [
          { level: 5, keepId: 'keep-a', package: 'quest-5/l01' },
          { level: 5, keepId: 'keep-b', package: 'quest-5/l01' },
        ],
        newIdRows: [{ level: 5, package: 'quest-5/l02' }],
        inventoryIds: ['keep-a', 'keep-b'],
        line: 'problem: repeat-package: quest-5/l01',
      },
    ];
    for (const c of cases) {
      const s = makeScenario(c.specs, c.mapRows, c.newIdRows, c.inventoryIds);
      const before = shasOf(s);
      const { code, stderr } = await runMain(mod, scenarioArgs(s, true));
      expect(code, c.name).toBe(1);
      expect(stderr, c.name).toContain(c.line);
      expect(shasOf(s), c.name).toEqual(before);
    }
  });
});

describe('M9: a bad path never leaves the content root (falsified by M-B4)', () => {
  it('../outside/l01, bank-5/../../x, and an absolute path', async () => {
    const mod = await loadMod();
    const badValues = ['../outside/l01', 'bank-5/../../x'];
    for (const bad of badValues) {
      const s = makeScenario(
        [
          { id: 'quest-5/l01', level: 5 },
          { id: 'quest-5/l02', level: 5 },
        ],
        [
          { level: 5, keepId: 'keep-a', package: 'quest-5/l01' },
          { level: 5, keepId: 'keep-bad', package: bad },
        ],
        [{ level: 5, package: 'quest-5/l02' }],
        ['keep-a', 'keep-bad'],
      );
      const sentinel = path.join(path.dirname(s.contentRoot), 'outside', 'l01.json');
      fs.mkdirSync(path.dirname(sentinel), { recursive: true });
      fs.writeFileSync(sentinel, '{"sentinel":true}\n');
      const sentinelSha = shaOf(sentinel);
      const before = shasOf(s);
      const { code, stderr } = await runMain(mod, scenarioArgs(s, true));
      expect(code).toBe(1);
      expect(stderr).toContain(`problem: bad-path: ${bad}`);
      expect(shaOf(sentinel)).toBe(sentinelSha);
      expect(shasOf(s)).toEqual(before);
    }

    const s = makeScenario(
      [
        { id: 'quest-5/l01', level: 5 },
        { id: 'quest-5/l02', level: 5 },
      ],
      [{ level: 5, keepId: 'keep-a', package: 'quest-5/l01' }],
      [{ level: 5, package: 'quest-5/l02' }],
      ['keep-a'],
    );
    const absValue = path.join(path.dirname(s.contentRoot), 'outside', 'l01');
    const sentinel = `${absValue}.json`;
    fs.mkdirSync(path.dirname(sentinel), { recursive: true });
    fs.writeFileSync(sentinel, '{"sentinel":true}\n');
    const sentinelSha = shaOf(sentinel);
    const mapWithAbs: RebuildMapJson = {
      source: 'fixture',
      levels: [],
      map: [
        { level: 5, keepId: 'keep-a', package: 'quest-5/l01' },
        { level: 5, keepId: 'keep-bad', package: absValue },
      ],
      newIds: [{ level: 5, package: 'quest-5/l02' }],
    };
    fs.writeFileSync(s.mapPath, `${JSON.stringify(mapWithAbs, null, 2)}\n`);
    const { code, stderr } = await runMain(mod, scenarioArgs(s, true));
    expect(code).toBe(1);
    expect(stderr).toContain(`problem: bad-path: ${absValue}`);
    expect(shaOf(sentinel)).toBe(sentinelSha);
  });
});

describe('M10: incomplete coverage is a problem (falsified by M-B10)', () => {
  it('the map lists 2 of 3 files, or lists a file that is not there', async () => {
    const mod = await loadMod();
    const partial = makeScenario(
      [
        { id: 'quest-5/l01', level: 5 },
        { id: 'quest-5/l02', level: 5 },
        { id: 'quest-5/l03', level: 5 },
      ],
      [{ level: 5, keepId: 'keep-a', package: 'quest-5/l01' }],
      [{ level: 5, package: 'quest-5/l02' }],
      ['keep-a'],
    );
    const beforePartial = shasOf(partial);
    const first = await runMain(mod, scenarioArgs(partial, true));
    expect(first.code).toBe(1);
    expect(first.stderr).toContain('problem: not-covered: quest-5/l03');
    expect(shasOf(partial)).toEqual(beforePartial);

    const extra = makeScenario(
      [
        { id: 'quest-5/l01', level: 5 },
        { id: 'quest-5/l02', level: 5 },
      ],
      [
        { level: 5, keepId: 'keep-a', package: 'quest-5/l01' },
        { level: 5, keepId: 'keep-x', package: 'quest-5/l99' },
      ],
      [{ level: 5, package: 'quest-5/l02' }],
      ['keep-a', 'keep-x'],
    );
    const second = await runMain(mod, scenarioArgs(extra, true));
    expect(second.code).toBe(1);
    expect(second.stderr).toContain('problem: not-covered: quest-5/l99');
  });
});

describe('M11: approval never changes (falsified by M-B3)', () => {
  it('approval.lesson.status stays draft before and after --write', async () => {
    const mod = await loadMod();
    const s = makeScenario(
      [
        { id: 'quest-5/l01', level: 5 },
        { id: 'quest-5/l02', level: 5 },
        { id: 'quest-5/l03', level: 5 },
      ],
      [
        { level: 5, keepId: 'keep-a', package: 'quest-5/l01' },
        { level: 5, keepId: 'keep-b', package: 'quest-5/l02' },
      ],
      [{ level: 5, package: 'quest-5/l03' }],
      ['keep-a', 'keep-b'],
    );
    const statusOf = (file: string): string => {
      const obj = JSON.parse(fs.readFileSync(file, 'utf8')) as { approval: { lesson: { status: string } } };
      return obj.approval.lesson.status;
    };
    for (const file of s.files.values()) expect(statusOf(file)).toBe('draft');
    const { code } = await runMain(mod, scenarioArgs(s, true));
    expect(code).toBe(0);
    for (const file of s.files.values()) expect(statusOf(file)).toBe('draft');
  });
});

describe('M12 (PIN): the APPLY line shape and labeled counts (falsified by M-B8)', () => {
  it('matches the labeled pattern and the fixture counts', async () => {
    const mod = await loadMod();
    const s = makeScenario(
      [
        { id: 'quest-5/l01', level: 5 },
        { id: 'quest-5/l02', level: 5 },
        { id: 'quest-5/l03', level: 5 },
      ],
      [
        { level: 5, keepId: 'keep-a', package: 'quest-5/l01' },
        { level: 5, keepId: 'keep-b', package: 'quest-5/l02' },
      ],
      [{ level: 5, package: 'quest-5/l03' }],
      ['keep-a', 'keep-b'],
    );
    const { code, stdout } = await runMain(mod, scenarioArgs(s, false));
    expect(code).toBe(0);
    const line = lastLine(stdout);
    expect(line).toMatch(APPLY_RE);
    expect(parseApply(line)).toEqual({ mapped: 2, set: 2, same: 0, problems: 0, write: false });
  });
});

describe('M13: zero packages is an error (falsified by M-B11)', () => {
  it('an empty root or an empty map exits 1 with no-packages', async () => {
    const mod = await loadMod();
    const empty = makeScenario(
      [{ id: 'quest-5/l01', level: 5 }],
      [{ level: 5, keepId: 'keep-a', package: 'quest-5/l01' }],
      [],
      ['keep-a'],
    );
    fs.rmSync(empty.files.get('quest-5/l01') as string);
    const first = await runMain(mod, scenarioArgs(empty, false));
    expect(first.code).toBe(1);
    expect(first.stderr).toContain(`problem: no-packages: ${empty.contentRoot}`);

    const noMap = makeScenario(
      [{ id: 'quest-5/l01', level: 5 }],
      [],
      [],
      ['keep-a'],
    );
    const second = await runMain(mod, scenarioArgs(noMap, false));
    expect(second.code).toBe(1);
    expect(second.stderr).toContain(`problem: no-packages: ${noMap.mapPath}`);
  });
});

describe('M14: a dry run writes nothing (falsified by M-B8 variant)', () => {
  it('without --write, sha256 and mtime stay, and no temp file remains', async () => {
    const mod = await loadMod();
    const s = makeScenario(
      [
        { id: 'quest-5/l01', level: 5 },
        { id: 'quest-5/l02', level: 5 },
        { id: 'quest-5/l03', level: 5 },
      ],
      [
        { level: 5, keepId: 'keep-a', package: 'quest-5/l01' },
        { level: 5, keepId: 'keep-b', package: 'quest-5/l02' },
      ],
      [{ level: 5, package: 'quest-5/l03' }],
      ['keep-a', 'keep-b'],
    );
    const past = new Date('2020-01-01T00:00:00.000Z');
    for (const file of s.files.values()) fs.utimesSync(file, past, past);
    const before = shasOf(s);
    const { code, stdout, stderr } = await runMain(mod, scenarioArgs(s, false));
    expect(code).toBe(0);
    expect(stderr).toBe('');
    expect(parseApply(lastLine(stdout))).toEqual({ mapped: 2, set: 2, same: 0, problems: 0, write: false });
    for (const [id, file] of s.files) {
      expect(shaOf(file), id).toBe(before.get(id));
      expect(fs.statSync(file).mtimeMs, id).toBe(past.getTime());
    }
    const found: string[] = [];
    const walk = (dir: string): void => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else found.push(full);
      }
    };
    walk(s.contentRoot);
    expect(found.sort()).toEqual([...s.files.values()].sort());
  });
});

describe('M15: a rename failure leaves every package unchanged (falsified by M-B12)', () => {
  it('when the second or the first rename fails, all bytes stay and no staged file stays', async () => {
    const mod = await loadMod();
    for (const failAt of [2, 1]) {
      const s = makeScenario(
        [
          { id: 'quest-5/l01', level: 5 },
          { id: 'quest-5/l02', level: 5 },
          { id: 'quest-5/l03', level: 5 },
        ],
        [
          { level: 5, keepId: 'keep-a', package: 'quest-5/l01' },
          { level: 5, keepId: 'keep-b', package: 'quest-5/l02' },
          { level: 5, keepId: 'keep-c', package: 'quest-5/l03' },
        ],
        [],
        ['keep-a', 'keep-b', 'keep-c'],
      );
      const before = shasOf(s);
      const origRename = fs.renameSync;
      let calls = 0;
      vi.spyOn(fs, 'renameSync').mockImplementation((...args: Parameters<typeof origRename>) => {
        calls += 1;
        if (calls === failAt) throw new Error('rename failed in test');
        return origRename(...args);
      });
      const { code, stderr } = await runMain(mod, scenarioArgs(s, true));
      vi.restoreAllMocks();
      expect(code, `failAt=${failAt}`).toBe(2);
      expect(stderr, `failAt=${failAt}`).not.toContain('Fixture Title');
      expect(shasOf(s), `failAt=${failAt}`).toEqual(before);
      const found: string[] = [];
      const walk = (dir: string): void => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) walk(full);
          else found.push(full);
        }
      };
      walk(s.contentRoot);
      expect(found.sort(), `failAt=${failAt}`).toEqual([...s.files.values()].sort());
    }
  });
});

// Rule asserted here: every restore is attempted even when a restore or a
// cleanup step fails. After all attempts, stderr names exactly the packages
// whose restore failed. A restore temp file may stay only for such a package
// (its cleanup failed); every other staged or restore file is removed.
describe('M16: a cleanup error does not stop the other restores (falsified by M-B13)', () => {
  it('the third forward rename, the first restore rename, and its cleanup fail', async () => {
    const mod = await loadMod();
    const s = makeScenario(
      [
        { id: 'quest-5/l01', level: 5 },
        { id: 'quest-5/l02', level: 5 },
        { id: 'quest-5/l03', level: 5 },
        { id: 'quest-5/l04', level: 5 },
      ],
      [
        { level: 5, keepId: 'keep-a', package: 'quest-5/l01' },
        { level: 5, keepId: 'keep-b', package: 'quest-5/l02' },
        { level: 5, keepId: 'keep-c', package: 'quest-5/l03' },
        { level: 5, keepId: 'keep-d', package: 'quest-5/l04' },
      ],
      [],
      ['keep-a', 'keep-b', 'keep-c', 'keep-d'],
    );
    const before = shasOf(s);
    const origRename = fs.renameSync;
    const origRm = fs.rmSync;
    let renameCalls = 0;
    vi.spyOn(fs, 'renameSync').mockImplementation((...args: Parameters<typeof origRename>) => {
      renameCalls += 1;
      if (renameCalls === 3) throw new Error('forward rename failed in test');
      if (renameCalls === 4) throw new Error('restore rename failed in test');
      return origRename(...args);
    });
    let rmCalls = 0;
    vi.spyOn(fs, 'rmSync').mockImplementation((...args: Parameters<typeof origRm>) => {
      rmCalls += 1;
      if (rmCalls === 1) throw new Error('cleanup failed in test');
      return origRm(...args);
    });
    const { code, stderr } = await runMain(mod, scenarioArgs(s, true));
    vi.restoreAllMocks();
    expect(code).toBe(2);
    expect(stderr).toContain('cannot restore packages: quest-5/l01');
    expect(stderr).not.toContain('Fixture Title');
    expect(stderr).not.toContain('keep-a');
    expect(shaOf(s.files.get('quest-5/l01') as string)).not.toBe(before.get('quest-5/l01'));
    for (const id of ['quest-5/l02', 'quest-5/l03', 'quest-5/l04']) {
      expect(shaOf(s.files.get(id) as string), id).toBe(before.get(id));
    }
    const found: string[] = [];
    const walk = (dir: string): void => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else found.push(full);
      }
    };
    walk(s.contentRoot);
    const allowed = new Set([
      ...s.files.values(),
      `${s.files.get('quest-5/l01') as string}.restore-${process.pid}`,
    ]);
    for (const file of found) {
      expect(allowed.has(file), file).toBe(true);
      expect(file, file).not.toContain('.tmp-');
    }
  });
});
