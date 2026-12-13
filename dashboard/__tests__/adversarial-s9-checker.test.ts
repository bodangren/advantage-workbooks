// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const proof = resolve('..', 'measure/runs/primary_v2_look_20261020/proof-s5');
const checker = join(proof, 's9f3-scorebox-check.py');
const driver = join(proof, 's9f4-scorebox-recheck.sh');
const pages = Array.from({ length: 14 }, (_, i) => i + 1);
const book = 'synthetic';
const hasWriter = spawnSync('gs', ['--version']).status === 0;
let scratch: string;

function packages(counts: number[]) {
  const folder = join(scratch, book);
  mkdirSync(folder, { recursive: true });
  counts.forEach((count, i) => {
    const mcq = Array.from({ length: count }, (_, j) => `q${j + 1}`);
    writeFileSync(join(folder, `l${String(i + 1).padStart(2, '0')}.json`), JSON.stringify({ print: { mcq } }));
  });
}

function box(n: number) {
  const good = n === 1 ? '' : `Good (${n - 1}/${n})`;
  return `MY SCORE: / ${n} Excellent (${n}/${n}) ${good} Review needed (${Math.max(0, n - 2)} or less)`;
}

function pdf(name: string, lines: string[]) {
  // Use standard input and output. Ghostscript does not need access to the fixture folder.
  const program = lines.map(text => {
    const hex = Buffer.from(text, 'ascii').toString('hex');
    return `/Helvetica findfont 11 scalefont setfont 40 600 moveto <${hex}> show showpage`;
  });
  const run = spawnSync('gs', ['-q', '-dBATCH', '-dNOPAUSE', '-sDEVICE=pdfwrite', '-sOutputFile=-', '-'], {
    input: program.join('\n') + '\n',
    env: { ...process.env, TMPDIR: '/tmp' },
  });
  expect(run.status, 'Generate the synthetic PDF').toBe(0);
  const file = join(scratch, name);
  writeFileSync(file, run.stdout);
  return file;
}

function check(lines: string[], selected = pages) {
  const file = pdf('input.pdf', lines);
  const run = spawnSync('python3', [
    '-I', '-B', checker, '--content', scratch, '--book', book, file, ...selected.map(String),
  ], { cwd: scratch, encoding: 'utf8' });
  expect(run.error).toBeUndefined();
  return run;
}

function incomplete(run: ReturnType<typeof check>, reason: RegExp) {
  expect(run.status).toBe(2);
  expect(run.stderr).toMatch(reason);
  expect(run.stderr.trimEnd().endsWith('exit 2: no verdict')).toBe(true);
  expect(/^lessons \d+, pages /m.test(run.stdout)).toBe(false);
}

function recheck(held: string[], previous: string[]) {
  const out = join(scratch, 'reports');
  pdf('Primary-Advantage-Synthetic_PDFX-1a.pdf', held);
  pdf('Primary-Advantage-Synthetic_PDFX-1a.round2.pdf', previous);
  // The driver fixes the repository path and does not forward --content. Redirect only that
  // invocation to this checkout and the private package folder. Run both Python programs in full.
  const invoke = `
    python3() {
      if [[ "$1 $2 $3" == "-I -B -" ]]; then
        command python3 "$@"
      elif [[ "$1 $2" == "-I -B" && "$3" == */proof-s5/s9f3-scorebox-check.py && "$4" == --book ]]; then
        shift 3
        command python3 -I -B "$CHECKER" --content "$PWD" "$@"
      else
        return 99
      fi
    }
    source "$0" "$@"
  `;
  const run = spawnSync('bash', ['-c', invoke, driver, out], {
    cwd: scratch, encoding: 'utf8',
    env: {
      ...process.env, CHECKER: checker, S9F4_BOOKS: book,
      S9F4_HELD_DIR: scratch, S9F4_SUPERSEDED_DIR: scratch,
    },
  });
  expect(run.error).toBeUndefined();
  const read = (kind: string) => readFileSync(join(out, `${book}-${kind}.txt`), 'utf8');
  return { status: run.status, summary: run.stdout.trimEnd().split('\n').at(-1), held: read('held'), old: read('superseded') };
}

describe.skipIf(!hasWriter)('S9: synthetic score pages (requires Ghostscript)', () => {
  beforeEach(() => {
    scratch = mkdtempSync(join(tmpdir(), 's9-score-'));
  });
  afterEach(() => {
    rmSync(scratch, { recursive: true, force: true });
  });

  it('checks 14 lessons with different counts, including the two-band scale', () => {
    const counts = pages.map(n => (n - 1) % 7 + 1);
    packages(counts);
    const run = check(counts.map(box));
    expect(run.status).toBe(0);
    expect(run.stdout.match(/ rule_ok True$/gm)).toHaveLength(14);
    expect(run.stdout.trimEnd().split('\n').at(-1)).toBe('lessons 14, pages 14, matches 14, mismatches 0');
  });

  it.each([13, 15])('refuses %i packages even with 14 matching pages', count => {
    packages(Array(count).fill(4));
    incomplete(check(pages.map(() => box(4))), /^INCOMPLETE: the book synthetic needs the lesson packages /);
  });

  it.each([
    ['short', pages.slice(0, 13), /holds 13 pages/],
    ['long', [...pages, 15], /holds 15 pages/],
    ['duplicate', [...pages.slice(0, 13), 13], /page 13 is given twice/],
    ['zero', [0, ...pages.slice(1)], /page 0 is not a positive page number/],
    ['outside', [...pages.slice(0, 13), 15], /page 15 is outside the PDF \(14 pages\)/],
    ['reversed', [2, 1, ...pages.slice(2)], /not in strictly increasing order/],
  ] as const)('refuses a %s page list', (_, selected, reason) => {
    packages(pages.map(() => 4));
    incomplete(check(pages.map(() => box(4)), [...selected]), reason);
  });

  it('gives no verdict for an empty lesson, even if its PDF carries a scale', () => {
    packages(pages.map(n => n === 14 ? 0 : 4));
    incomplete(check(pages.map(() => box(4))), /lessons 14 of synthetic hold no scored item/);
  });

  it.each([0, 2])('rejects a final page with %i score boxes', count => {
    packages(pages.map(() => 4));
    const lines = pages.map(n => n === 14 ? `End ${'MY SCORE: / 4 '.repeat(count)}` : box(4));
    incomplete(check(lines), new RegExp(`page 14 holds ${count} score box blocks`));
  });

  it.each([
    ['wrong scale', box(5)],
    ['wrong denominator', box(4).replace('/ 4', '/ 5')],
    ['wrong Good band', box(4).replace('3/4', '2/4')],
    ['overlap', box(4).replace('2 or less', '3 or less')],
  ])('reports one mismatch for a %s on page 14', (_, last) => {
    packages(pages.map(() => 4));
    const run = check(pages.map(n => n === 14 ? last : box(4)));
    expect(run.status).toBe(1);
    expect(/^lesson 14 page 14: expected 4, .* rule_ok False$/m.test(run.stdout)).toBe(true);
    expect(run.stdout.trimEnd().split('\n').at(-1)).toBe('lessons 14, pages 14, matches 13, mismatches 1');
  });

  it('rejects a Good band that duplicates the review score for one item', () => {
    packages(pages.map(() => 1));
    const run = check(pages.map(n => n === 1 ? `${box(1)} Good (0/1)` : box(1)));
    expect(run.status).toBe(1);
    expect(/^lesson 1 page 1: expected 1, .* rule_ok False$/m.test(run.stdout)).toBe(true);
    expect(run.stdout.trimEnd().split('\n').at(-1)).toBe('lessons 14, pages 14, matches 13, mismatches 1');
  });

  it('discovers nonconsecutive pages and requires opposite verdicts in both records', () => {
    packages(pages.map(() => 4));
    const file = (n: number) => pages.flatMap(() => ['Reading', box(n)]);
    const result = recheck(file(4), file(5));
    expect(result.status).toBe(0);
    expect(result.summary).toBe('runs: 2, unexpected results: 0');
    for (const record of [result.held, result.old]) {
      expect(/^the score box pages: 2 4 6 8 10 12 14 16 18 20 22 24 26 28 \(count 14\)$/m.test(record)).toBe(true);
      expect(record.match(/^lesson \d+ page /gm)).toHaveLength(14);
    }
    expect(result.held.trimEnd().split('\n').at(-1)).toBe('RESULT AS EXPECTED: exit 0, lessons 14, pages 14, matches 14, mismatches 0');
    expect(result.old.trimEnd().split('\n').at(-1)).toBe('RESULT AS EXPECTED: exit 1, lessons 14, pages 14, matches 0, mismatches 14');
  });

  it.each(['held mismatch', 'old match', 'missing old page'] as const)('rejects a pair with one %s', fault => {
    packages(pages.map(() => 4));
    const held = pages.map(n => box(n === 14 && fault === 'held mismatch' ? 5 : 4));
    const old = pages.map(n => box(n === 14 && fault === 'old match' ? 4 : 5));
    if (fault === 'missing old page') old.pop();
    const result = recheck(held, old);
    expect(result.status).toBe(1);
    expect(result.summary).toBe('runs: 2, unexpected results: 1');
    const failed = fault === 'held mismatch' ? result.held : result.old;
    const code = fault === 'missing old page' ? 2 : 1;
    expect(failed.trimEnd().split('\n').at(-1)?.startsWith(`UNEXPECTED RESULT: exit '${code}' `)).toBe(true);
  });
});
