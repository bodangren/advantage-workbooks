// @vitest-environment node
// Red test for Task 6.1 (Phase 6, pair D): dashboard/scripts/make-thai-check-page.ts.
// The module does not exist yet, so every row fails by itself. Each test
// loads the module with a dynamic import inside the test and starts with a
// file-exists assert on the module under test.
//
// Assumed contract (test-strategy.md Phase 6, section 3.3):
//   export function parseThaiCheckArgs(argv: string[]):
//     { ok: true; options: ThaiCheckOptions } | { ok: false; message: string; usage: string }
//   export interface ThaiCheckOptions { level?: number; books: string[]; date: string; out: string; rev: number; contentRoot: string; maxChars: number }
//   export function levelBooks(level: number): string[]
//   export function main(argv: string[], deps?: { repoRoot?: string }): number
// Packages are built here from ASCII text only, parsed with the schema, and
// written as JSON into a temporary content root. Console output is captured.
import { describe, it, expect, vi, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { LessonPackageSchema, type LessonPackage } from '../lib/lesson-package/schema';

type ThaiCheckOptions = {
  level?: number;
  books: string[];
  date: string;
  out: string;
  rev: number;
  contentRoot: string;
  maxChars: number;
};
type ParseResult = { ok: true; options: ThaiCheckOptions } | { ok: false; message: string; usage: string };
type CliModule = {
  parseThaiCheckArgs: (argv: string[]) => ParseResult;
  levelBooks: (level: number) => string[];
  main: (argv: string[], deps?: { repoRoot?: string }) => number | Promise<number>;
};

const SCRIPT_FILE = fileURLToPath(new URL('../scripts/make-thai-check-page.ts', import.meta.url));
const DASH_DIR = path.resolve(path.dirname(fileURLToPath(new URL(import.meta.url))), '..');

/** Asserts that the script under test exists and holds bytes. */
function assertScriptFile(): void {
  expect(fs.existsSync(SCRIPT_FILE), 'make-thai-check-page.ts exists').toBe(true);
  expect(fs.statSync(SCRIPT_FILE).size, 'script has bytes').toBeGreaterThan(0);
}

/** Loads the module under test. Call inside each test so each row fails alone. */
async function loadMod(): Promise<CliModule> {
  return (await import('../scripts/make-thai-check-page')) as unknown as CliModule;
}

const tmpBases: string[] = [];

/** Makes one temp base folder and registers it for cleanup. */
function makeBase(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'thai-check-'));
  tmpBases.push(dir);
  return dir;
}

afterEach(() => {
  vi.restoreAllMocks();
  for (const dir of tmpBases.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

interface PairSpec { en: string; th: string }
interface GlossarySpec { word: string; pos: string; definition: string; thai: string; example: string }
interface PkgOptions {
  book?: string;
  lesson?: string;
  title?: string;
  level?: number;
  thaiParagraphs?: PairSpec[][];
  glossary?: GlossarySpec[];
  enSummary?: string;
  thSummary?: string;
  approval?: 'draft' | 'approved';
}

/** Builds one package from ASCII text. The result passes the package schema. */
function makePkg(opts: PkgOptions = {}): LessonPackage {
  const book = opts.book ?? 'quest-5';
  const lesson = opts.lesson ?? 'l01';
  const digits = lesson.replace(/[^0-9]/g, '');
  const number = digits ? Number(digits) : 1;
  const thaiParagraphs = opts.thaiParagraphs ?? [[{ en: 'EN-1', th: 'TH-1' }]];
  const part = opts.approval === 'approved'
    ? { status: 'approved' as const, date: '2026-12-08' }
    : { status: 'draft' as const };
  const paragraphs = thaiParagraphs.map((unused, i) => `EN-PARA-${i + 1}`);
  const keyBook = book.toLowerCase().replace(/[^a-z0-9-]/g, '-');
  const raw: Record<string, unknown> = {
    version: 1,
    meta: {
      book,
      lesson,
      number,
      key: `${keyBook}/${number}`,
      title: opts.title ?? 'Title EN-1',
      raLevel: opts.level ?? 5,
      cefrLevel: 'A2',
      textType: 'story',
      genre: 'fiction',
      profile: 'fixture',
    },
    text: { paragraphs, summary: opts.enSummary ?? 'EN-SUM', glossed: [] },
    glossary: opts.glossary ?? [],
    bank: { mcq: [], saq: [], laq: [] },
    thai: { paragraphs: thaiParagraphs, summary: opts.thSummary ?? 'TH-SUM' },
    images: [],
    tags: { targetObjectives: [] },
    approval: { text: part, thai: part, bank: part, images: part, audio: part, lesson: part },
    db: {},
  };
  return LessonPackageSchema.parse(raw);
}

/** Writes one package as JSON under a content root. Returns the file path. */
function writePkg(root: string, book: string, stem: string, pkg: LessonPackage): string {
  const file = path.join(root, book, `${stem}.json`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(pkg, null, 2)}\n`);
  return file;
}

/** Writes one default package and returns the parsed package. */
function writeDefault(root: string, book: string, stem: string, opts: PkgOptions = {}): LessonPackage {
  const pkg = makePkg({ book, lesson: stem, ...opts });
  writePkg(root, book, stem, pkg);
  return pkg;
}

/** Counts the rows of valid packages: sentence pairs, glossary entries, summaries. */
function countRows(pkgs: LessonPackage[]): number {
  return pkgs.reduce((sum, pkg) => sum + pkg.thai.paragraphs.reduce((n, para) => n + para.length, 0) + pkg.glossary.length + 1, 0);
}

type RunResult = { code: number; stdout: string; stderr: string };

/** Runs main with console capture. Restores process.exitCode afterwards. */
async function runMain(mod: CliModule, argv: string[], deps?: { repoRoot?: string }): Promise<RunResult> {
  const savedExit = process.exitCode;
  const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
  const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  try {
    const code = await mod.main(argv, deps);
    const stdout = logSpy.mock.calls.map((c) => c.map(String).join(' ')).join('\n');
    const stderr = errSpy.mock.calls.map((c) => c.map(String).join(' ')).join('\n');
    return { code, stdout, stderr };
  } finally {
    process.exitCode = savedExit;
    logSpy.mockRestore();
    errSpy.mockRestore();
  }
}

/** Returns the last non-empty line of a text. */
function lastLine(text: string): string {
  const lines = text.split('\n').filter((line) => line.length > 0);
  return lines.length > 0 ? lines[lines.length - 1] : '';
}

interface PageLine { level?: number; book?: string; books: number; packages: number; rows: number; gaps: number; chars: number }

/** Parses the labeled integers of the PAGE line. */
function parsePage(line: string): PageLine {
  const match = /^PAGE (?:level=(\d+)|book=([^\s]+)) books=(\d+) packages=(\d+) rows=(\d+) gaps=(\d+) chars=(\d+)$/.exec(line);
  if (!match) throw new Error(`not a PAGE line: ${line}`);
  const out: PageLine = {
    books: Number(match[3]),
    packages: Number(match[4]),
    rows: Number(match[5]),
    gaps: Number(match[6]),
    chars: Number(match[7]),
  };
  if (match[1] !== undefined) out.level = Number(match[1]);
  if (match[2] !== undefined) out.book = match[2];
  return out;
}

/** Returns the sha256 hex of a file. */
function shaOf(file: string): string {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

/** Decodes the five entities that the page uses. The amp entity decodes last. */
function decodeEntities(text: string): string {
  return text
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&amp;', '&');
}

/** Computes the body text length from a page, with tags removed and entities decoded. */
function computeChars(html: string): number {
  const match = /<body[^>]*>([\s\S]*)<\/body>/.exec(html);
  if (!match) throw new Error('page holds no body');
  return decodeEntities(match[1].replace(/<[^>]*>/g, '')).length;
}

/** Returns the decoded texts of each heading of one tag, in page order. */
function headings(html: string, tag: string): string[] {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'g');
  return [...html.matchAll(re)].map((m) => decodeEntities(m[1].replace(/<[^>]*>/g, '')));
}

/** Lists the entries of a folder, or an empty list when it does not exist. */
function listOut(out: string): string[] {
  return fs.existsSync(out) ? fs.readdirSync(out).sort() : [];
}

/** Lists every file under a folder, relative to it, in sorted order. */
function listFiles(root: string): string[] {
  if (!fs.existsSync(root)) return [];
  const found: string[] = [];
  const walk = (dir: string): void => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else found.push(path.relative(root, full));
    }
  };
  walk(root);
  return found.sort();
}

/** Maps every file under a folder to its sha256, keyed by relative path. */
function shasUnder(root: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const rel of listFiles(root)) map.set(rel, shaOf(path.join(root, rel)));
  return map;
}

/** Builds the common argv tail for a run. */
function tail(date = '2026-12-08'): string[] {
  return ['--date', date];
}

describe('TC1: arguments and levelBooks (falsified by M-D29, M-D30, M-D31, M-D32)', () => {
  it('valid forms parse with defaults and bad forms fail with usage', async () => {
    assertScriptFile();
    const mod = await loadMod();
    const outPath = path.join(makeBase(), 'out');
    const parsed = mod.parseThaiCheckArgs(['--level', '5', ...tail(), '--out', outPath]);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) throw new Error('level form failed');
    expect(parsed.options.level).toBe(5);
    expect(parsed.options.books).toEqual([]);
    expect(parsed.options.date).toBe('2026-12-08');
    expect(parsed.options.out).toBe(path.resolve(outPath));
    expect(path.isAbsolute(parsed.options.contentRoot)).toBe(true);
    expect(parsed.options.contentRoot.endsWith(path.join('content', 'primary'))).toBe(true);
    expect(parsed.options.rev).toBe(1);
    expect(parsed.options.maxChars).toBe(800000);

    for (const level of [5, 6, 7, 8, 9]) {
      const p = mod.parseThaiCheckArgs(['--level', String(level), ...tail(), '--out', outPath]);
      expect(p.ok, `level ${level}`).toBe(true);
      if (p.ok) expect(p.options.level).toBe(level);
    }

    const bookForm = mod.parseThaiCheckArgs(['--book', 'quest-5', '--book', 'bank-5', '--rev', '3', '--max-chars', '12345', '--content-root', 'tmp-root', ...tail(), '--out', 'tmp-out']);
    expect(bookForm.ok).toBe(true);
    if (!bookForm.ok) throw new Error('book form failed');
    expect(bookForm.options.level).toBeUndefined();
    expect(bookForm.options.books).toEqual(['quest-5', 'bank-5']);
    expect(bookForm.options.rev).toBe(3);
    expect(bookForm.options.maxChars).toBe(12345);
    expect(bookForm.options.contentRoot).toBe(path.resolve('tmp-root'));
    expect(bookForm.options.out).toBe(path.resolve('tmp-out'));

    const bad: string[][] = [
      ['--level', '5', '--book', 'quest-5', ...tail(), '--out', outPath],
      [...tail(), '--out', outPath],
      ['--level', '4', ...tail(), '--out', outPath],
      ['--level', '10', ...tail(), '--out', outPath],
      ['--level', 'x', ...tail(), '--out', outPath],
      ['--level', '5.5', ...tail(), '--out', outPath],
      ['--book', '../x', ...tail(), '--out', outPath],
      ['--book', 'a/b', ...tail(), '--out', outPath],
      ['--book', '.x', ...tail(), '--out', outPath],
      ['--level', '5', '--out', outPath],
      ['--level', '5', '--date', '2026-1-5', '--out', outPath],
      ['--level', '5', '--date', '20261205', '--out', outPath],
      ['--level', '5', '--date', '2026-13-01', '--out', outPath],
      ['--level', '5', '--date', '2026-12-32', '--out', outPath],
      ['--level', '5', ...tail()],
      ['--level', '5', ...tail(), '--out', outPath, '--rev', '0'],
      ['--level', '5', ...tail(), '--out', outPath, '--rev', '-1'],
      ['--level', '5', ...tail(), '--out', outPath, '--rev', '1.5'],
      ['--level', '5', ...tail(), '--out', outPath, '--rev', 'x'],
      ['--level', '5', ...tail(), '--out', outPath, '--max-chars', '0'],
      ['--level', '5', ...tail(), '--out', outPath, '--max-chars', '-5'],
      ['--level', '5', ...tail(), '--out', outPath, '--max-chars', '1.5'],
      ['--level', '5', ...tail(), '--out', outPath, '--nope', 'x'],
      ['--level'],
      ['--level', '5', '--date'],
    ];
    for (const argv of bad) {
      const p = mod.parseThaiCheckArgs(argv);
      expect(p.ok, argv.join(' ')).toBe(false);
      if (p.ok) continue;
      expect(p.message.length, argv.join(' ')).toBeGreaterThan(0);
      expect(p.usage, argv.join(' ')).toContain('Usage');
    }

    expect(mod.levelBooks(5)).toEqual(['quest-5', 'bank-5']);
    expect(mod.levelBooks(6)).toEqual(['quest-6.1', 'quest-6.2', 'bank-6']);
    expect(mod.levelBooks(7)).toEqual(['adventure-7.1', 'adventure-7.2', 'bank-7']);
    expect(mod.levelBooks(8)).toEqual(['adventure-8.1', 'adventure-8.2', 'adventure-8.3', 'bank-8']);
    expect(mod.levelBooks(9)).toEqual(['adventure-9.1', 'adventure-9.2', 'adventure-9.3', 'bank-9']);
    expect(() => mod.levelBooks(4)).toThrow();
    expect(() => mod.levelBooks(10)).toThrow();

    for (const argv of [['--nope', 'x'], ['--level'], ['--level', '5', '--book', 'quest-5', ...tail(), '--out', outPath]]) {
      const run = await runMain(mod, argv);
      expect(run.code, argv.join(' ')).toBe(2);
      expect(run.stdout, argv.join(' ')).toBe('');
      expect(run.stderr, argv.join(' ')).toContain('Usage');
    }
  });
});

describe('TC2: level page (falsified by M-D32, M-D44, M-D45)', () => {
  it('level 5 writes one file with the WROTE and PAGE lines of the fixture', async () => {
    assertScriptFile();
    const mod = await loadMod();
    const base = makeBase();
    const root = path.join(base, 'root');
    const gloss: GlossarySpec = { word: 'GL-1', pos: 'noun', definition: 'EN-D1', thai: 'TH-G1', example: 'EN-E1' };
    const pkgs = [
      writeDefault(root, 'quest-5', 'l01', { glossary: [gloss] }),
      writeDefault(root, 'quest-5', 'l02'),
      writeDefault(root, 'bank-5', 'b001', { glossary: [gloss] }),
      writeDefault(root, 'bank-5', 'b002'),
    ];
    const out = path.join(base, 'out');
    const run = await runMain(mod, ['--level', '5', ...tail(), '--content-root', root, '--out', out]);
    expect(run.code).toBe(0);
    expect(run.stderr).toBe('');
    const lines = run.stdout.split('\n').filter((line) => line.length > 0);
    expect(lines).toHaveLength(2);
    const fileName = '2026-12-08-primary-level-5-thai-check-rev1.html';
    expect(listOut(out)).toEqual([fileName]);
    const file = path.join(out, fileName);
    const wrote = /^WROTE (.+) sha256=([0-9a-f]{64}) bytes=(\d+)$/.exec(lines[0]);
    expect(wrote).not.toBeNull();
    expect(wrote?.[1]).toBe(file);
    expect(wrote?.[2]).toBe(shaOf(file));
    expect(Number(wrote?.[3])).toBe(fs.statSync(file).size);
    const html = fs.readFileSync(file, 'utf8');
    const page = parsePage(lines[lines.length - 1]);
    expect(page).toEqual({ level: 5, books: 2, packages: 4, rows: countRows(pkgs), gaps: 0, chars: computeChars(html) });
    expect(headings(html, 'h2')).toEqual(['quest-5 \u2014 2 lessons', 'bank-5 \u2014 2 lessons']);
    expect(headings(html, 'h3').map((h) => h.split(' ')[0])).toEqual(['Q5-L01', 'Q5-L02', 'B5-B001', 'B5-B002']);
  });
});

describe('TC3: level books (falsified by M-D32)', () => {
  it('levels 6 to 9 keep the book order of levelBooks', async () => {
    assertScriptFile();
    const mod = await loadMod();
    const base = makeBase();
    const expected: Record<number, string[]> = {
      6: ['quest-6.1', 'quest-6.2', 'bank-6'],
      7: ['adventure-7.1', 'adventure-7.2', 'bank-7'],
      8: ['adventure-8.1', 'adventure-8.2', 'adventure-8.3', 'bank-8'],
      9: ['adventure-9.1', 'adventure-9.2', 'adventure-9.3', 'bank-9'],
    };
    for (const level of [6, 7, 8, 9]) {
      const root = path.join(base, `root-${level}`);
      for (const book of expected[level]) {
        const stem = book.startsWith('bank') ? 'b001' : 'l01';
        writeDefault(root, book, stem, { book, lesson: stem, level });
      }
      const out = path.join(base, `out-${level}`);
      const run = await runMain(mod, ['--level', String(level), ...tail(), '--content-root', root, '--out', out]);
      expect(run.code, `level ${level}`).toBe(0);
      const page = parsePage(lastLine(run.stdout));
      expect(page.level, `level ${level}`).toBe(level);
      expect(page.books, `level ${level}`).toBe(expected[level].length);
      expect(page.packages, `level ${level}`).toBe(expected[level].length);
      const html = fs.readFileSync(path.join(out, listOut(out)[0]), 'utf8');
      expect(headings(html, 'h2').map((h) => h.split(' ')[0]), `level ${level}`).toEqual(expected[level]);
    }
  });
});

describe('TC4: the book form (falsified by M-D32)', () => {
  it('one book, two books, and rev 2 give the PAGE line and name of the form', async () => {
    assertScriptFile();
    const mod = await loadMod();
    const base = makeBase();
    const root = path.join(base, 'root');
    writeDefault(root, 'quest-5', 'l01');
    writeDefault(root, 'bank-5', 'b001');
    const oneOut = path.join(base, 'out-one');
    const one = await runMain(mod, ['--book', 'quest-5', ...tail(), '--content-root', root, '--out', oneOut]);
    expect(one.code).toBe(0);
    expect(parsePage(lastLine(one.stdout)).book).toBe('quest-5');
    expect(parsePage(lastLine(one.stdout)).books).toBe(1);
    expect(listOut(oneOut)).toEqual(['2026-12-08-primary-quest-5-thai-check-rev1.html']);

    const twoOut = path.join(base, 'out-two');
    const two = await runMain(mod, ['--book', 'quest-5', '--book', 'bank-5', ...tail(), '--content-root', root, '--out', twoOut]);
    expect(two.code).toBe(0);
    const twoPage = parsePage(lastLine(two.stdout));
    expect(twoPage.book).toBe('quest-5,bank-5');
    expect(twoPage.books).toBe(2);
    expect(listOut(twoOut)).toEqual(['2026-12-08-primary-quest-5+bank-5-thai-check-rev1.html']);
    const twoHtml = fs.readFileSync(path.join(twoOut, listOut(twoOut)[0]), 'utf8');
    expect(headings(twoHtml, 'h2').map((h) => h.split(' ')[0])).toEqual(['quest-5', 'bank-5']);

    const revOut = path.join(base, 'out-rev');
    const revRun = await runMain(mod, ['--book', 'quest-5', '--rev', '2', ...tail(), '--content-root', root, '--out', revOut]);
    expect(revRun.code).toBe(0);
    expect(listOut(revOut)).toEqual(['2026-12-08-primary-quest-5-thai-check-rev2.html']);
    const revHtml = fs.readFileSync(path.join(revOut, listOut(revOut)[0]), 'utf8');
    expect(revHtml).toContain('(rev 2)');
    expect(revHtml).not.toContain('(rev 1)');
  });
});

describe('TC5: gaps (falsified by M-D33)', () => {
  it('one empty thai gives exit 1, the gap line, and no file', async () => {
    assertScriptFile();
    const mod = await loadMod();
    const base = makeBase();
    const root = path.join(base, 'root');
    writeDefault(root, 'quest-5', 'l01');
    writeDefault(root, 'quest-5', 'l02', { thaiParagraphs: [[{ en: 'EN-1', th: '' }]] });
    writeDefault(root, 'quest-5', 'l03');
    const out = path.join(base, 'out');
    const run = await runMain(mod, ['--book', 'quest-5', ...tail(), '--content-root', root, '--out', out]);
    expect(run.code).toBe(1);
    expect(run.stdout.trim().split('\n')).toHaveLength(1);
    const page = parsePage(lastLine(run.stdout));
    expect(page.book).toBe('quest-5');
    expect(page.packages).toBe(3);
    expect(page.rows).toBe(6);
    expect(page.gaps).toBe(1);
    expect(run.stderr).toContain('gap: Q5-L02-T1: empty-thai');
    expect(listOut(out)).toEqual([]);
  });
});

describe('TC6: parse failure (falsified by M-D34)', () => {
  it('broken JSON and a schema failure each give one failed line and no file', async () => {
    assertScriptFile();
    const mod = await loadMod();
    const base = makeBase();
    const root = path.join(base, 'root');
    writeDefault(root, 'quest-5', 'l01');
    const dir = path.join(root, 'quest-5');
    fs.writeFileSync(path.join(dir, 'l02.json'), '{not json\n');
    fs.writeFileSync(path.join(dir, 'l03.json'), `${JSON.stringify({ version: 2 })}\n`);
    const out = path.join(base, 'out');
    const run = await runMain(mod, ['--book', 'quest-5', ...tail(), '--content-root', root, '--out', out]);
    expect(run.code).toBe(1);
    expect(run.stdout).toBe('');
    const lines = run.stderr.split('\n').filter((line) => line.length > 0);
    expect(lines).toHaveLength(2);
    expect(lines).toContain('failed: quest-5/l02');
    expect(lines).toContain('failed: quest-5/l03');
    expect(listOut(out)).toEqual([]);
  });
});

describe('TC7: nothing found (falsified by M-D35)', () => {
  it('a missing or empty book folder gives exit 2 and no file', async () => {
    assertScriptFile();
    const mod = await loadMod();
    const base = makeBase();

    const rootA = path.join(base, 'root-a');
    writeDefault(rootA, 'quest-5', 'l01');
    const outA = path.join(base, 'out-a');
    const runA = await runMain(mod, ['--level', '5', ...tail(), '--content-root', rootA, '--out', outA]);
    expect(runA.code).toBe(2);
    expect(runA.stdout).toBe('');
    expect(runA.stderr).toContain('missing book: bank-5');
    expect(listOut(outA)).toEqual([]);

    const rootB = path.join(base, 'root-b');
    fs.mkdirSync(path.join(rootB, 'quest-5'), { recursive: true });
    const outB = path.join(base, 'out-b');
    const runB = await runMain(mod, ['--book', 'quest-5', ...tail(), '--content-root', rootB, '--out', outB]);
    expect(runB.code).toBe(2);
    expect(runB.stderr).toContain('missing book: quest-5');
    expect(listOut(outB)).toEqual([]);

    const rootC = path.join(base, 'root-c');
    fs.mkdirSync(rootC, { recursive: true });
    const outC = path.join(base, 'out-c');
    const runC = await runMain(mod, ['--book', 'nope', ...tail(), '--content-root', rootC, '--out', outC]);
    expect(runC.code).toBe(2);
    expect(runC.stderr).toContain('missing book: nope');
    expect(listOut(outC)).toEqual([]);
  });
});

describe('TC8: the out folder rule (falsified by M-D36, M-D37)', () => {
  it('folders inside the repository fail by segment and by symlink, outside folders work', async () => {
    assertScriptFile();
    const mod = await loadMod();
    const base = makeBase();
    const fakeRoot = path.join(base, 'repo');
    fs.mkdirSync(fakeRoot, { recursive: true });
    const root = path.join(base, 'root');
    writeDefault(root, 'quest-5', 'l01');
    const argsFor = (out: string, contentRoot = root): string[] =>
      ['--book', 'quest-5', ...tail(), '--content-root', contentRoot, '--out', out];

    const insideAbs = path.join(fakeRoot, 'out-abs');
    const runAbs = await runMain(mod, argsFor(insideAbs), { repoRoot: fakeRoot });
    expect(runAbs.code).toBe(2);
    expect(runAbs.stdout).toBe('');
    expect(runAbs.stderr).toMatch(/repository/i);
    expect(fs.existsSync(insideAbs)).toBe(false);

    const insideRelTarget = path.join(fakeRoot, 'out-rel');
    const rel = path.relative(process.cwd(), insideRelTarget);
    const runRel = await runMain(mod, argsFor(rel), { repoRoot: fakeRoot });
    expect(runRel.code).toBe(2);
    expect(runRel.stderr).toMatch(/repository/i);
    expect(fs.existsSync(insideRelTarget)).toBe(false);

    const insideContent = path.join(fakeRoot, 'content', 'primary');
    const runContent = await runMain(mod, argsFor(insideContent), { repoRoot: fakeRoot });
    expect(runContent.code).toBe(2);
    expect(runContent.stderr).toMatch(/repository/i);
    expect(fs.existsSync(insideContent)).toBe(false);

    const linkDir = path.join(base, 'link-in');
    fs.symlinkSync(fakeRoot, linkDir, 'dir');
    const insideLink = path.join(fakeRoot, 'out-link');
    const runLink = await runMain(mod, argsFor(path.join(linkDir, 'out-link')), { repoRoot: fakeRoot });
    expect(runLink.code).toBe(2);
    expect(runLink.stderr).toMatch(/repository/i);
    expect(fs.existsSync(insideLink)).toBe(false);

    const missingRoot = path.join(base, 'no-such-root');
    const insideEarly = path.join(fakeRoot, 'out-early');
    const runEarly = await runMain(mod, argsFor(insideEarly, missingRoot), { repoRoot: fakeRoot });
    expect(runEarly.code).toBe(2);
    expect(runEarly.stderr).toMatch(/repository/i);
    expect(runEarly.stderr).not.toContain('missing book');
    expect(fs.existsSync(insideEarly)).toBe(false);

    const sibling = `${fakeRoot}-sibling`;
    const runSibling = await runMain(mod, argsFor(sibling), { repoRoot: fakeRoot });
    expect(runSibling.code).toBe(0);
    expect(listOut(sibling)).toHaveLength(1);

    const deep = path.join(base, 'deep-1', 'deep-2');
    const runDeep = await runMain(mod, argsFor(deep), { repoRoot: fakeRoot });
    expect(runDeep.code).toBe(0);
    expect(listOut(deep)).toHaveLength(1);
  });
});

describe('TC9: the page file only (falsified by M-D38)', () => {
  it('packages stay unchanged and approval values do not change the page', async () => {
    assertScriptFile();
    const mod = await loadMod();
    const base = makeBase();
    const fakeRoot = path.join(base, 'repo');
    fs.mkdirSync(fakeRoot, { recursive: true });
    const root = path.join(base, 'root');
    writeDefault(root, 'quest-5', 'l01');
    writeDefault(root, 'bank-5', 'b001');
    const cwdBefore = fs.readdirSync(process.cwd()).sort();
    const before = shasUnder(root);
    const out = path.join(base, 'out');
    const run = await runMain(mod, ['--level', '5', ...tail(), '--content-root', root, '--out', out], { repoRoot: fakeRoot });
    expect(run.code).toBe(0);
    expect(listOut(out)).toHaveLength(1);
    const pageShaDraft = shaOf(path.join(out, listOut(out)[0]));
    expect(shasUnder(root)).toEqual(before);
    expect(listFiles(fakeRoot)).toEqual([]);
    expect(fs.readdirSync(process.cwd()).sort()).toEqual(cwdBefore);

    writeDefault(root, 'quest-5', 'l01', { approval: 'approved' });
    writeDefault(root, 'bank-5', 'b001', { approval: 'approved' });
    const approvedShas = shasUnder(root);
    const out2 = path.join(base, 'out2');
    const run2 = await runMain(mod, ['--level', '5', ...tail(), '--content-root', root, '--out', out2], { repoRoot: fakeRoot });
    expect(run2.code).toBe(0);
    expect(listOut(out2)).toHaveLength(1);
    expect(shaOf(path.join(out2, listOut(out2)[0]))).toBe(pageShaDraft);
    expect(shasUnder(root)).toEqual(approvedShas);
    expect(listFiles(fakeRoot)).toEqual([]);
    expect(fs.readdirSync(process.cwd()).sort()).toEqual(cwdBefore);
  });
});

describe('TC10: same bytes (falsified by M-D9, M-D18)', () => {
  it('repeat runs give the same sha256 and rev changes the title only', async () => {
    assertScriptFile();
    const mod = await loadMod();
    const base = makeBase();
    const root = path.join(base, 'root');
    writeDefault(root, 'quest-5', 'l01');
    const argvFor = (out: string, rev?: string): string[] => {
      const argv = ['--book', 'quest-5', ...tail(), '--content-root', root, '--out', out];
      return rev ? [...argv, '--rev', rev] : argv;
    };
    const outA = path.join(base, 'out-a');
    const outB = path.join(base, 'out-b');
    const runA = await runMain(mod, argvFor(outA));
    const runB = await runMain(mod, argvFor(outB));
    expect(runA.code).toBe(0);
    expect(runB.code).toBe(0);
    const fileA = path.join(outA, listOut(outA)[0]);
    const fileB = path.join(outB, listOut(outB)[0]);
    expect(shaOf(fileB)).toBe(shaOf(fileA));
    const textA = fs.readFileSync(fileA, 'utf8');
    const runAgain = await runMain(mod, argvFor(outA));
    expect(runAgain.code).toBe(0);
    expect(listOut(outA)).toHaveLength(1);
    expect(shaOf(fileA)).toBe(shaOf(fileB));

    const outC = path.join(base, 'out-c');
    const runC = await runMain(mod, argvFor(outC, '2'));
    expect(runC.code).toBe(0);
    expect(listOut(outC)).toEqual(['2026-12-08-primary-quest-5-thai-check-rev2.html']);
    const textC = fs.readFileSync(path.join(outC, listOut(outC)[0]), 'utf8');
    expect(textA.replaceAll('(rev 1)', '(rev 2)')).toBe(textC);
  });
});

describe('TC11: encoding (falsified by M-D39)', () => {
  it('the file is UTF-8 with no BOM and holds each multi-byte character', async () => {
    assertScriptFile();
    const mod = await loadMod();
    const base = makeBase();
    const root = path.join(base, 'root');
    const marks = ['\u00e9', '\u2014', '\u2019', '\u20ac', '\u{1F600}'];
    const joined = marks.join(' ');
    writeDefault(root, 'quest-5', 'l01', {
      thaiParagraphs: [[{ en: 'EN-1', th: `TH-1 ${joined}` }]],
      glossary: [{ word: 'GL-1', pos: 'noun', definition: 'EN-D1', thai: `TH-G ${joined}`, example: 'EN-E1' }],
      thSummary: `TH-SUM ${joined}`,
    });
    const out = path.join(base, 'out');
    const run = await runMain(mod, ['--book', 'quest-5', ...tail(), '--content-root', root, '--out', out]);
    expect(run.code).toBe(0);
    const buffer = fs.readFileSync(path.join(out, listOut(out)[0]));
    expect([buffer[0], buffer[1], buffer[2]]).not.toEqual([0xEF, 0xBB, 0xBF]);
    const text = new TextDecoder('utf-8', { fatal: true }).decode(buffer);
    for (const mark of marks) expect(text).toContain(mark);
    expect(text.startsWith('<!DOCTYPE html>')).toBe(true);
    expect(text).toContain('<meta charset="utf-8">');
    expect(buffer.indexOf(Buffer.from([0xC3, 0xA9]))).toBeGreaterThanOrEqual(0);
  });
});

describe('TC12: size guard (falsified by M-D40)', () => {
  it('one below chars fails, equal chars passes, and the default passes', async () => {
    assertScriptFile();
    const mod = await loadMod();
    const base = makeBase();
    const root = path.join(base, 'root');
    writeDefault(root, 'quest-5', 'l01');
    const argvFor = (out: string, maxChars?: number): string[] => {
      const argv = ['--book', 'quest-5', ...tail(), '--content-root', root, '--out', out];
      return maxChars === undefined ? argv : [...argv, '--max-chars', String(maxChars)];
    };
    const outOk = path.join(base, 'out-ok');
    const okRun = await runMain(mod, argvFor(outOk));
    expect(okRun.code).toBe(0);
    const html = fs.readFileSync(path.join(outOk, listOut(outOk)[0]), 'utf8');
    const chars = computeChars(html);
    expect(parsePage(lastLine(okRun.stdout)).chars).toBe(chars);

    const outSmall = path.join(base, 'out-small');
    const smallRun = await runMain(mod, argvFor(outSmall, chars - 1));
    expect(smallRun.code).toBe(1);
    const smallPage = parsePage(lastLine(smallRun.stdout));
    expect(smallPage.chars).toBe(chars);
    expect(smallPage.gaps).toBe(0);
    expect(smallRun.stderr).toContain(`too large: chars=${chars} max=${chars - 1}; split the page with --book`);
    expect(listOut(outSmall)).toEqual([]);

    const outEqual = path.join(base, 'out-equal');
    const equalRun = await runMain(mod, argvFor(outEqual, chars));
    expect(equalRun.code).toBe(0);
    expect(parsePage(lastLine(equalRun.stdout)).chars).toBe(chars);
    expect(listOut(outEqual)).toHaveLength(1);
  });
});

describe('TC13: output discipline (falsified by M-D41, M-D43)', () => {
  it('no run prints package text and the script imports no store or network', async () => {
    assertScriptFile();
    const mod = await loadMod();
    const base = makeBase();
    const outputs: string[] = [];
    const collect = (run: RunResult): RunResult => {
      outputs.push(`${run.stdout}\n${run.stderr}`);
      return run;
    };

    const rootWritten = path.join(base, 'root-written');
    writeDefault(rootWritten, 'quest-5', 'l01', {
      thaiParagraphs: [[{ en: 'EN-HOSTILE <script>alert(1)</script>', th: 'TH-HOSTILE </pre>' }]],
    });
    const written = collect(await runMain(mod, ['--book', 'quest-5', ...tail(), '--content-root', rootWritten, '--out', path.join(base, 'out-written')]));
    expect(written.code).toBe(0);

    const rootGap = path.join(base, 'root-gap');
    writeDefault(rootGap, 'quest-5', 'l01', { thaiParagraphs: [[{ en: 'EN-GAPMARKER', th: '' }]] });
    const gap = collect(await runMain(mod, ['--book', 'quest-5', ...tail(), '--content-root', rootGap, '--out', path.join(base, 'out-gap')]));
    expect(gap.code).toBe(1);

    const rootBad = path.join(base, 'root-bad');
    writeDefault(rootBad, 'quest-5', 'l01');
    fs.writeFileSync(path.join(rootBad, 'quest-5', 'l02.json'), '{"en":"EN-BROKENMARKER" broken\n');
    const bad = collect(await runMain(mod, ['--book', 'quest-5', ...tail(), '--content-root', rootBad, '--out', path.join(base, 'out-bad')]));
    expect(bad.code).toBe(1);

    const large = collect(await runMain(mod, ['--book', 'quest-5', ...tail(), '--content-root', rootWritten, '--out', path.join(base, 'out-large'), '--max-chars', '1']));
    expect(large.code).toBe(1);
    expect(large.stderr).toContain('too large:');

    const missing = collect(await runMain(mod, ['--book', 'nope', ...tail(), '--content-root', rootWritten, '--out', path.join(base, 'out-missing')]));
    expect(missing.code).toBe(2);

    for (const output of outputs) {
      expect(output).not.toContain('EN-');
      expect(output).not.toContain('TH-');
      expect(output).not.toContain('EN-HOSTILE');
      expect(output).not.toContain('TH-HOSTILE');
      expect(output).not.toContain('EN-GAPMARKER');
      expect(output).not.toContain('EN-BROKENMARKER');
      expect(output).not.toContain('<script');
      expect(output).not.toContain('alert(1)');
      expect(output).not.toContain('</pre>');
    }

    const source = fs.readFileSync(SCRIPT_FILE, 'utf8');
    const stripped = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    const specifiers = [...stripped.matchAll(/import\s+(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]/g)].map((m) => m[1]);
    expect(specifiers.length).toBeGreaterThan(0);
    for (const token of ['pg', 'child_process', 'net', 'http', 'https', '@google-cloud/', '../lesson-package/store', '../inject/']) {
      expect(specifiers.some((s) => s === token || s.includes(token)), token).toBe(false);
    }
    for (const needle of ['process.env', 'fetch(', 'gcloud', 'gws', 'approveBook']) {
      expect(stripped, needle).not.toContain(needle);
    }
    expect(stripped.split('approval').length - 1).toBe(0);
    expect(/[\u0E00-\u0E7F]/.test(stripped)).toBe(false);
  });
});

describe('TC14: subprocess (falsified by M-D42)', () => {
  it('tsx runs the script with exit 2, exit 0, and exit 1', async () => {
    assertScriptFile();
    const mod = await loadMod();
    expect(mod).toBeDefined();
    const base = makeBase();
    const root = path.join(base, 'root');
    writeDefault(root, 'quest-5', 'l01');
    const tsxBin = path.join(DASH_DIR, 'node_modules', '.bin', 'tsx');
    const runChild = (args: string[]) => spawnSync(tsxBin, ['scripts/make-thai-check-page.ts', ...args], {
      cwd: DASH_DIR,
      encoding: 'utf8',
      timeout: 120000,
    });

    const noArgs = runChild([]);
    expect(noArgs.error).toBeUndefined();
    expect(noArgs.status).toBe(2);
    expect(noArgs.stdout ?? '').toBe('');
    expect(noArgs.stderr ?? '').toContain('Usage');

    const out = path.join(base, 'out');
    const good = runChild(['--book', 'quest-5', ...tail(), '--content-root', root, '--out', out]);
    expect(good.error).toBeUndefined();
    expect(good.status).toBe(0);
    expect(parsePage(lastLine(good.stdout ?? '')).gaps).toBe(0);
    expect(listOut(out)).toHaveLength(1);

    const rootGap = path.join(base, 'root-gap');
    writeDefault(rootGap, 'quest-5', 'l01', { thaiParagraphs: [[{ en: 'EN-1', th: '' }]] });
    const gapOut = path.join(base, 'out-gap');
    const gapRun = runChild(['--book', 'quest-5', ...tail(), '--content-root', rootGap, '--out', gapOut]);
    expect(gapRun.error).toBeUndefined();
    expect(gapRun.status).toBe(1);
    expect(parsePage(lastLine(gapRun.stdout ?? '')).gaps).toBe(1);
    expect(gapRun.stderr ?? '').toContain('gap: Q5-L01-T1: empty-thai');
    expect(listOut(gapOut)).toEqual([]);
  });
});

// Contract for TC15: a repeated --book exits 2 and names the duplicate.
// The render function throws an error that names a duplicate package id
// or a duplicate row id. Row ids stay unique.
describe('TC15: duplicate selection and duplicate ids (falsified by M-D46)', () => {
  it('duplicate books exit 2 and duplicate packages throw', async () => {
    assertScriptFile();
    const mod = await loadMod();
    const base = makeBase();
    const root = path.join(base, 'root');
    writeDefault(root, 'quest-5', 'l01');
    writeDefault(root, 'bank-5', 'b001');

    const outDup = path.join(base, 'out-dup');
    const dup = await runMain(mod, ['--book', 'quest-5', '--book', 'quest-5', ...tail(), '--content-root', root, '--out', outDup]);
    expect(dup.code).toBe(2);
    expect(dup.stdout).toBe('');
    expect(dup.stderr).toMatch(/duplicate/i);
    expect(dup.stderr).toContain('quest-5');
    expect(dup.stderr).toContain('Usage');
    expect(listOut(outDup)).toEqual([]);

    const outOverlap = path.join(base, 'out-overlap');
    const overlap = await runMain(mod, ['--level', '5', '--book', 'quest-5', ...tail(), '--content-root', root, '--out', outOverlap]);
    expect(overlap.code).toBe(2);
    expect(overlap.stdout).toBe('');
    expect(overlap.stderr).toContain('Usage');
    expect(listOut(outOverlap)).toEqual([]);

    type RenderInput = {
      title: string;
      date: string;
      rev: number;
      books: { id: string; packages: { id: string; pkg: LessonPackage }[] }[];
    };
    const renderMod = (await import('../lib/thai-check/render')) as unknown as {
      renderThaiCheck: (input: RenderInput) => unknown;
    };
    const pkg = makePkg({ book: 'quest-5', lesson: 'l01' });
    const entry = { id: 'quest-5/l01', pkg };
    const dupPackage: RenderInput = {
      title: 'T',
      date: '2026-12-08',
      rev: 1,
      books: [{ id: 'quest-5', packages: [entry, entry] }],
    };
    expect(() => renderMod.renderThaiCheck(dupPackage)).toThrow(/duplicate/i);
    const dupBook: RenderInput = {
      title: 'T',
      date: '2026-12-08',
      rev: 1,
      books: [
        { id: 'quest-5', packages: [entry] },
        { id: 'quest-5', packages: [entry] },
      ],
    };
    expect(() => renderMod.renderThaiCheck(dupBook)).toThrow(/duplicate/i);
  });
});

// Contract for TC16: a symbolic link at the page file name is refused.
// The link target keeps its bytes. A regular existing file is replaced.
describe('TC16: final destination links (falsified by M-D48)', () => {
  it('a link at the page file name is refused and a regular file is replaced', async () => {
    assertScriptFile();
    const mod = await loadMod();
    const base = makeBase();
    const fakeRoot = path.join(base, 'repo');
    fs.mkdirSync(fakeRoot, { recursive: true });
    const root = path.join(base, 'root');
    writeDefault(root, 'quest-5', 'l01');
    const fileName = '2026-12-08-primary-quest-5-thai-check-rev1.html';
    const argsFor = (out: string): string[] => ['--book', 'quest-5', ...tail(), '--content-root', root, '--out', out];

    const targetIn = path.join(fakeRoot, 'packages', 'quest-5', 'victim.txt');
    fs.mkdirSync(path.dirname(targetIn), { recursive: true });
    fs.writeFileSync(targetIn, 'INSIDE-TARGET-BYTES\n');
    const shaIn = shaOf(targetIn);
    const outIn = path.join(base, 'out-in');
    fs.mkdirSync(outIn, { recursive: true });
    fs.symlinkSync(targetIn, path.join(outIn, fileName));
    const runIn = await runMain(mod, argsFor(outIn), { repoRoot: fakeRoot });
    expect(runIn.code).not.toBe(0);
    expect(runIn.stdout).not.toContain('WROTE');
    expect(shaOf(targetIn)).toBe(shaIn);
    expect(fs.lstatSync(path.join(outIn, fileName)).isSymbolicLink()).toBe(true);

    const targetOut = path.join(base, 'outside-target.txt');
    fs.writeFileSync(targetOut, 'OUTSIDE-TARGET-BYTES\n');
    const shaOut = shaOf(targetOut);
    const outOut = path.join(base, 'out-out');
    fs.mkdirSync(outOut, { recursive: true });
    fs.symlinkSync(targetOut, path.join(outOut, fileName));
    const runOut = await runMain(mod, argsFor(outOut), { repoRoot: fakeRoot });
    expect(runOut.code).not.toBe(0);
    expect(runOut.stdout).not.toContain('WROTE');
    expect(shaOf(targetOut)).toBe(shaOut);
    expect(fs.lstatSync(path.join(outOut, fileName)).isSymbolicLink()).toBe(true);

    const outReg = path.join(base, 'out-reg');
    fs.mkdirSync(outReg, { recursive: true });
    const destReg = path.join(outReg, fileName);
    fs.writeFileSync(destReg, 'OLD-REGULAR\n');
    const shaReg = shaOf(destReg);
    const runReg = await runMain(mod, argsFor(outReg), { repoRoot: fakeRoot });
    expect(runReg.code).toBe(0);
    expect(fs.readFileSync(destReg, 'utf8').startsWith('<!DOCTYPE html>')).toBe(true);
    expect(shaOf(destReg)).not.toBe(shaReg);
  });
});

// Contract for TC17: the repository guard binds to the actual checkout.
// It does not read the environment and it does not depend on the cwd.
describe('TC17: repository root binding (falsified by M-D49)', () => {
  it('the out guard does not depend on the environment or the working directory', async () => {
    assertScriptFile();
    const mod = await loadMod();
    expect(mod).toBeDefined();
    const base = makeBase();
    const root = path.join(base, 'root');
    writeDefault(root, 'quest-5', 'l01');
    const otherRoot = path.join(base, 'other-root');
    const otherCwd = path.join(base, 'other-cwd');
    fs.mkdirSync(otherRoot, { recursive: true });
    fs.mkdirSync(otherCwd, { recursive: true });
    const fileName = '2026-12-08-primary-quest-5-thai-check-rev1.html';
    const outDirs = [
      path.join(DASH_DIR, `tc17-out-${process.pid}`),
      path.join(DASH_DIR, `tc17-out2-${process.pid}`),
    ];
    const tsxBin = path.join(DASH_DIR, 'node_modules', '.bin', 'tsx');
    const runChild = (out: string, env: NodeJS.ProcessEnv) => spawnSync(
      tsxBin,
      [path.join(DASH_DIR, 'scripts', 'make-thai-check-page.ts'), '--book', 'quest-5', ...tail(), '--content-root', root, '--out', out],
      { cwd: otherCwd, encoding: 'utf8', timeout: 120000, env },
    );
    try {
      for (const outDir of outDirs) fs.mkdirSync(outDir, { recursive: true });
      const envWith: NodeJS.ProcessEnv = { ...process.env, WORKBOOKS_ROOT: otherRoot };
      const withEnv = runChild(outDirs[0], envWith);
      expect(withEnv.error).toBeUndefined();
      expect(withEnv.status).not.toBe(0);
      expect(withEnv.stdout ?? '').not.toContain('WROTE');
      expect(withEnv.stderr ?? '').toMatch(/repository/i);
      expect(fs.existsSync(path.join(outDirs[0], fileName))).toBe(false);

      const envWithout: NodeJS.ProcessEnv = { ...process.env };
      delete envWithout.WORKBOOKS_ROOT;
      const withoutEnv = runChild(outDirs[1], envWithout);
      expect(withoutEnv.error).toBeUndefined();
      expect(withoutEnv.status).not.toBe(0);
      expect(withoutEnv.stdout ?? '').not.toContain('WROTE');
      expect(withoutEnv.stderr ?? '').toMatch(/repository/i);
      expect(fs.existsSync(path.join(outDirs[1], fileName))).toBe(false);
    } finally {
      for (const outDir of outDirs) fs.rmSync(outDir, { recursive: true, force: true });
    }
  });
});
