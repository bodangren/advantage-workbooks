// @vitest-environment node
/**
 * Phase 1 Red test of the Math batch harness.
 *
 * Track: math_p3_book1_lessons_2_14_20261207. Phase 1, the batch harness and
 * the indicator order. Design: test-strategy.md section 3 (decisions P1-D1
 * to P1-D17, rows B1 to B16, mutants MB1 to MB34, proof protocol section 3.6).
 * Model: the Science twin dashboard/scripts/print/make-science-lessons-pdf.ts
 * and its test dashboard/__tests__/science-lesson-batch.test.ts (labels only,
 * read as source; no Science file is imported here).
 *
 * The script under test is dashboard/scripts/print/make-math-lessons-pdf.ts.
 * Row B1 loads its export with a dynamic import inside the row, so the file
 * collects at the Red base and each row fails on its own (P1-D13). No static
 * import of the script stands in this file.
 *
 * Every fixture is synthetic ASCII with made-up ids of the math.test. grammar
 * (P1-D12). No real node id, no lesson text, no Thai code point stands in
 * this file. A Thai input is built from code points in memory only.
 *
 * Mutant map: MB1 to MB4 -> B1; MB5 to MB8 -> B3; MB9 to MB11 -> B4;
 * MB12 to MB15 -> B5; MB16 to MB17 -> B6; MB18 to MB19 -> B7;
 * MB20 to MB23 -> B8 and B9; MB24 to MB26 -> B10 and B11; MB27 to MB30 -> B12
 * and B13; MB31 -> B14; MB32 to MB33 -> B15; MB34 -> B16.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import {
    MATH_CONCEPT,
    MATH_CONCEPT_TWO,
    MATH_DOMAIN,
    MATH_GROUP,
    MATH_INDICATOR,
    MATH_PROCESS,
    MATH_SKILL,
    MATH_STANDARD,
    buildMathPackage,
    thaiText,
    writeSyntheticPackage,
    writeSyntheticSnapshot,
} from './fixtures/math-fixtures';

const dashboardRoot = path.resolve(__dirname, '..');
const SCRIPT = path.join(dashboardRoot, 'scripts', 'print', 'make-math-lessons-pdf.ts');
const CHECK_SCRIPT = path.join(dashboardRoot, 'scripts', 'check-math-package.ts');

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

const ORDER_2 = 'math.test.batch2';
const ORDER_8 = 'math.test.batch8';
const ORDER_14 = 'math.test.batch14';
const WRONG_8 = 'math.test.wrong8';
const DUP_ID = 'math.test.dup';
const FILL_ID = 'math.test.fill';
const LESSON_TITLE = 'Counting Pebbles To Ten';
const SLOT_MARKER = '[TH:';

const ONE_MIB = 1048576;

type RunResult = { exit: number; out: string; err: string };

type RunRecord = {
    row: string;
    mode: string;
    exit: number;
    out: string;
    err: string;
    before: string[];
    after: string[];
};

/** Every spawned output of this file, for the B15 hygiene row. */
const SEEN: Array<{ out: string; err: string }> = [];

/** One record per batch-script run of rows B3 to B13, for the B14 row. */
const RUNS: RunRecord[] = [];

/** The one parent of every temp folder of this file. */
const ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'math-batch-red-'));

afterAll(() => {
    fs.rmSync(ROOT, { recursive: true, force: true });
});

function pad2(n: number): string {
    return String(n).padStart(2, '0');
}

function makeCase(prefix: string): string {
    return fs.mkdtempSync(path.join(ROOT, `${prefix}-`));
}

function spawnCli(script: string, args: string[], workbooksRoot?: string): RunResult {
    const env: NodeJS.ProcessEnv = { ...process.env };
    if (workbooksRoot === undefined) {
        delete env['WORKBOOKS_ROOT'];
    } else {
        env['WORKBOOKS_ROOT'] = workbooksRoot;
    }
    const result = spawnSync(process.execPath, ['--import', 'tsx', script, ...args], {
        cwd: dashboardRoot,
        encoding: 'utf8',
        timeout: 60000,
        env,
    });
    const run = { exit: result.status ?? 99, out: String(result.stdout ?? ''), err: String(result.stderr ?? '') };
    SEEN.push({ out: run.out, err: run.err });
    return run;
}

function listTree(root: string): string[] {
    const out: string[] = [];
    const walk = (dir: string): void => {
        for (const name of fs.readdirSync(dir).sort()) {
            const full = path.join(dir, name);
            const rel = path.relative(root, full);
            const st = fs.lstatSync(full);
            if (st.isDirectory()) {
                out.push(`${rel}/`);
                walk(full);
            } else if (st.isSymbolicLink()) {
                out.push(`${rel}@link`);
            } else {
                out.push(`${rel}:${st.size}`);
            }
        }
    };
    if (fs.existsSync(root)) walk(root);
    return out;
}

function runBatch(row: string, mode: string, args: string[], workbooksRoot?: string): RunResult {
    const before = listTree(ROOT);
    const run = spawnCli(SCRIPT, args, workbooksRoot);
    const after = listTree(ROOT);
    // B14 covers every run of rows B3 to B13 (test-strategy.md section 3.3).
    if (/^B(3|4|5|6|7|8|9|10|11|12|13)$/.test(row)) {
        RUNS.push({ row, mode, exit: run.exit, out: run.out, err: run.err, before, after });
    }
    return run;
}

function writeBatchPackage(file: string, n: number, indicator: string = MATH_INDICATOR): void {
    const pkg = buildMathPackage() as Record<string, unknown>;
    const meta = pkg['meta'] as Record<string, unknown>;
    const lesson = pkg['lesson'] as Record<string, unknown>;
    meta['lesson_number'] = n;
    lesson['lesson_number'] = n;
    meta['indicator'] = indicator;
    lesson['indicator'] = indicator;
    writeSyntheticPackage(file, pkg);
}

function writeOrderFile(file: string, entries: Record<number, string>, lines = 14, crlf = false): void {
    const out: string[] = [];
    for (let i = 1; i <= lines; i += 1) out.push(entries[i] ?? FILL_ID);
    if (crlf) {
        fs.writeFileSync(file, `${out.join('\r\n')}\r\n`);
    } else {
        fs.writeFileSync(file, `${out.join('\n')}\n`);
    }
}

function stdoutLines(out: string): string[] {
    return out
        .split('\n')
        .map((s) => s.trim())
        .filter((s) => s !== '');
}

function isAscii(text: string): boolean {
    return !/[^\x00-\x7F]/.test(text);
}

describe('B1 lesson list 2 to 14 in order', () => {
    it('exports MATH_LESSON_NUMBERS and prints nothing on import', { timeout: 120000 }, async () => {
        const outLines: string[] = [];
        const errLines: string[] = [];
        const origLog = console.log;
        const origError = console.error;
        const origExit = process.exitCode;
        console.log = (...args: unknown[]) => {
            outLines.push(args.map(String).join(' '));
        };
        console.error = (...args: unknown[]) => {
            errLines.push(args.map(String).join(' '));
        };
        try {
            const mod = (await import('../scripts/print/make-math-lessons-pdf')) as {
                MATH_LESSON_NUMBERS: readonly number[];
            };
            expect(mod.MATH_LESSON_NUMBERS).toEqual(EXPECTED_NUMBERS);
        } finally {
            console.log = origLog;
            console.error = origError;
            process.exitCode = origExit;
        }
        expect(outLines).toEqual([]);
        expect(errLines).toEqual([]);
        expect(process.exitCode).toBe(origExit);
    });
    it('--list prints the 13 numbers in order', { timeout: 120000 }, () => {
        const result = runBatch('B1', 'list', ['--list']);
        expect(result.exit).toBe(0);
        expect(stdoutLines(result.out)).toEqual(EXPECTED_NUMBERS.map(String));
        expect(isAscii(result.out)).toBe(true);
        expect(isAscii(result.err)).toBe(true);
    });
});

describe('B2 synthetic packages pass the checker', () => {
    it.each([2, 8, 14])('lesson %i exits 0 with 0 fails and 25 rows in order', { timeout: 120000 }, (n) => {
        const dir = makeCase('math-batch-b2');
        const pkgFile = path.join(dir, 'pkg.json');
        const snapshotFile = path.join(dir, 'snapshot.json');
        writeSyntheticSnapshot(snapshotFile);
        const pkg = buildMathPackage() as Record<string, unknown>;
        const meta = pkg['meta'] as Record<string, unknown>;
        const lesson = pkg['lesson'] as Record<string, unknown>;
        meta['lesson_number'] = n;
        lesson['lesson_number'] = n;
        writeSyntheticPackage(pkgFile, pkg);
        const result = spawnCli(CHECK_SCRIPT, [pkgFile, '--snapshot', snapshotFile, '--json']);
        expect(result.exit).toBe(0);
        const parsed = JSON.parse(result.out) as {
            counts: { steps: number; unknown_ids: number; thai_chars: number; slots: number };
            fails: number;
            result: string;
            checks: Array<{ id: string }>;
        };
        expect(parsed.counts.steps).toBe(12);
        expect(parsed.counts.unknown_ids).toBe(0);
        expect(parsed.counts.thai_chars).toBe(0);
        expect(parsed.counts.slots).toBeGreaterThan(0);
        expect(parsed.fails).toBe(0);
        expect(parsed.result).toBe('pass');
        expect(parsed.checks.map((c) => c.id)).toEqual(EXPECTED_CHECK_IDS);
    });
});

describe('B3 plan names one PDF per package in lesson order', () => {
    it('plans m02 m08 m14 in order with the lesson in each output name', { timeout: 120000 }, () => {
        const pkgsDir = makeCase('math-batch-b3pkgs');
        const outDir = path.join(ROOT, 'math-batch-b3out');
        writeBatchPackage(path.join(pkgsDir, 'm14.json'), 14, ORDER_14);
        writeBatchPackage(path.join(pkgsDir, 'm02.json'), 2, ORDER_2);
        writeBatchPackage(path.join(pkgsDir, 'm08.json'), 8, ORDER_8);
        const result = runBatch('B3', 'plan', ['--packages', pkgsDir, '--out', outDir, '--dry-run']);
        expect(result.exit).toBe(0);
        const lines = stdoutLines(result.out);
        expect(lines.length).toBe(3);
        const lessons: number[] = [];
        for (const line of lines) {
            const m = /lesson:\s*(\d+).*package:\s*(\S+).*chrome_out:\s*(\S+).*pdfx_out:\s*(\S+)/.exec(line);
            expect(m, `planned line shape: ${line}`).not.toBeNull();
            const g = m as RegExpMatchArray;
            const lesson = Number(g[1]);
            lessons.push(lesson);
            expect(path.basename(g[2])).toBe(`m${pad2(lesson)}.json`);
            expect(path.basename(g[3])).toBe(`m${pad2(lesson)}.pdf`);
            expect(path.basename(g[4])).toBe(`Math-Advantage-P3-Book-1-Lesson-${lesson}_PDFX-1a.pdf`);
        }
        expect(lessons).toEqual([2, 8, 14]);
        expect(fs.existsSync(outDir)).toBe(false);
        expect(isAscii(result.out)).toBe(true);
        expect(isAscii(result.err)).toBe(true);
    });
});

describe('B4 plan and print refuse an output path inside the repository', () => {
    it.each([
        ['root', 'plan'],
        ['root', 'print'],
        ['child', 'plan'],
        ['child', 'print'],
        ['dotdot', 'plan'],
        ['dotdot', 'print'],
        ['symlink', 'plan'],
        ['symlink', 'print'],
    ])('%s refused in %s mode with error out_in_repo and no write', { timeout: 120000 }, (place, mode) => {
        const pkgsDir = makeCase(`math-batch-b4-${place}-${mode}`);
        const fakeRoot = path.join(ROOT, `math-batch-b4root-${place}-${mode}`);
        fs.mkdirSync(fakeRoot, { recursive: true });
        writeBatchPackage(path.join(pkgsDir, 'm02.json'), 2, ORDER_2);
        let out: string;
        if (place === 'root') out = fakeRoot;
        else if (place === 'child') out = path.join(fakeRoot, 'child');
        else if (place === 'dotdot') out = path.join(fakeRoot, 'sub', '..', 'inside');
        else {
            const link = path.join(ROOT, `math-batch-b4link-${mode}`);
            try {
                fs.unlinkSync(link);
            } catch {
                /* missing link is fine */
            }
            fs.symlinkSync(fakeRoot, link);
            out = link;
        }
        const before = fs.readdirSync(fakeRoot).sort();
        const args =
            mode === 'plan'
                ? ['--packages', pkgsDir, '--out', out, '--dry-run']
                : ['--packages', pkgsDir, '--out', out];
        const result = runBatch('B4', mode, args, fakeRoot);
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toContain('error: out_in_repo');
        expect(fs.readdirSync(fakeRoot).sort()).toEqual(before);
        expect(isAscii(result.err)).toBe(true);
    });
    it('a sibling of the root passes plan mode with exit 0', { timeout: 120000 }, () => {
        const pkgsDir = makeCase('math-batch-b4sib-pkgs');
        const fakeRoot = path.join(ROOT, 'math-batch-b4sib-root');
        fs.mkdirSync(fakeRoot, { recursive: true });
        writeBatchPackage(path.join(pkgsDir, 'm02.json'), 2, ORDER_2);
        const sibling = `${fakeRoot}-sibling`;
        const result = runBatch('B4', 'plan', ['--packages', pkgsDir, '--out', sibling, '--dry-run'], fakeRoot);
        expect(result.exit).toBe(0);
        expect(stdoutLines(result.out).length).toBe(1);
        expect(fs.existsSync(sibling)).toBe(false);
    });
});

describe('B5 a file number that differs from the lesson number is refused', () => {
    it.each(['plan', 'print', 'order'])('%s mode refuses meta 6 in m05.json', { timeout: 120000 }, (mode) => {
        const pkgsDir = makeCase(`math-batch-b5meta-${mode}`);
        writeBatchPackage(path.join(pkgsDir, 'm02.json'), 2, ORDER_2);
        writeBatchPackage(path.join(pkgsDir, 'm05.json'), 6, ORDER_8);
        const orderFile = path.join(pkgsDir, 'order.txt');
        writeOrderFile(orderFile, { 2: ORDER_2, 8: ORDER_8, 14: ORDER_14 });
        const outDir = path.join(ROOT, `math-batch-b5meta-out-${mode}`);
        const args =
            mode === 'order'
                ? ['--packages', pkgsDir, '--order', orderFile]
                : ['--packages', pkgsDir, '--out', outDir, ...(mode === 'plan' ? ['--dry-run'] : [])];
        const result = runBatch('B5', mode, args);
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toContain('error: file_number_mismatch');
        expect(result.err).toContain('lesson: 5');
        expect(isAscii(result.err)).toBe(true);
    });
    it.each(['plan', 'print', 'order'])('%s mode refuses lesson.lesson_number 6 in m05.json', { timeout: 120000 }, (mode) => {
        const pkgsDir = makeCase(`math-batch-b5lesson-${mode}`);
        writeBatchPackage(path.join(pkgsDir, 'm02.json'), 2, ORDER_2);
        const pkgFile = path.join(pkgsDir, 'm05.json');
        writeBatchPackage(pkgFile, 5, ORDER_8);
        const raw = JSON.parse(fs.readFileSync(pkgFile, 'utf8')) as Record<string, unknown>;
        ((raw['lesson'] as Record<string, unknown>)['lesson_number'] as unknown) = 6;
        fs.writeFileSync(pkgFile, JSON.stringify(raw, null, 2));
        const orderFile = path.join(pkgsDir, 'order.txt');
        writeOrderFile(orderFile, { 2: ORDER_2, 8: ORDER_8, 14: ORDER_14 });
        const outDir = path.join(ROOT, `math-batch-b5lesson-out-${mode}`);
        const args =
            mode === 'order'
                ? ['--packages', pkgsDir, '--order', orderFile]
                : ['--packages', pkgsDir, '--out', outDir, ...(mode === 'plan' ? ['--dry-run'] : [])];
        const result = runBatch('B5', mode, args);
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toContain('error: file_number_mismatch');
        expect(result.err).toContain('lesson: 5');
        expect(isAscii(result.err)).toBe(true);
    });
});

describe('B6 bad names and bad files are refused', () => {
    it.each([
        ['m2.json', 'bad_name'],
        ['m002.json', 'bad_name'],
        ['lesson-02.json', 'bad_name'],
    ])('plan mode refuses %s with %s', { timeout: 120000 }, (name, kind) => {
        const pkgsDir = makeCase(`math-batch-b6plan-${name.replace(/[^a-z0-9]/gi, '')}`);
        writeBatchPackage(path.join(pkgsDir, name), 2, ORDER_2);
        const outDir = path.join(ROOT, `math-batch-b6plan-out-${name.replace(/[^a-z0-9]/gi, '')}`);
        const result = runBatch('B6', 'plan', ['--packages', pkgsDir, '--out', outDir, '--dry-run']);
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toContain(`error: ${kind}`);
    });
    it.each([
        ['m2.json', 'bad_name'],
        ['m002.json', 'bad_name'],
        ['lesson-02.json', 'bad_name'],
    ])('order mode refuses %s with %s', { timeout: 120000 }, (name, kind) => {
        const pkgsDir = makeCase(`math-batch-b6order-${name.replace(/[^a-z0-9]/gi, '')}`);
        writeBatchPackage(path.join(pkgsDir, name), 2, ORDER_2);
        const orderFile = path.join(pkgsDir, 'order.txt');
        writeOrderFile(orderFile, { 2: ORDER_2, 8: ORDER_8, 14: ORDER_14 });
        const result = runBatch('B6', 'order', ['--packages', pkgsDir, '--order', orderFile]);
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toContain(`error: ${kind}`);
    });
    it.each(['plan', 'order'])('%s mode refuses a folder named m04.json with bad_file', { timeout: 120000 }, (mode) => {
        const pkgsDir = makeCase(`math-batch-b6dir-${mode}`);
        fs.mkdirSync(path.join(pkgsDir, 'm04.json'));
        const orderFile = path.join(pkgsDir, 'order.txt');
        writeOrderFile(orderFile, { 2: ORDER_2, 8: ORDER_8, 14: ORDER_14 });
        const outDir = path.join(ROOT, `math-batch-b6dir-out-${mode}`);
        const args =
            mode === 'order'
                ? ['--packages', pkgsDir, '--order', orderFile]
                : ['--packages', pkgsDir, '--out', outDir, '--dry-run'];
        const result = runBatch('B6', mode, args);
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toContain('error: bad_file');
    });
    it.each(['plan', 'order'])('%s mode refuses malformed JSON with bad_json', { timeout: 120000 }, (mode) => {
        const pkgsDir = makeCase(`math-batch-b6json-${mode}`);
        fs.writeFileSync(path.join(pkgsDir, 'm02.json'), '{nope');
        const orderFile = path.join(pkgsDir, 'order.txt');
        writeOrderFile(orderFile, { 2: ORDER_2, 8: ORDER_8, 14: ORDER_14 });
        const outDir = path.join(ROOT, `math-batch-b6json-out-${mode}`);
        const args =
            mode === 'order'
                ? ['--packages', pkgsDir, '--order', orderFile]
                : ['--packages', pkgsDir, '--out', outDir, '--dry-run'];
        const result = runBatch('B6', mode, args);
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toContain('error: bad_json');
    });
    it.each(['plan', 'order'])('%s mode refuses an object non-package with bad_package', { timeout: 120000 }, (mode) => {
        const pkgsDir = makeCase(`math-batch-b6pkg-${mode}`);
        fs.writeFileSync(path.join(pkgsDir, 'm02.json'), '{}');
        const orderFile = path.join(pkgsDir, 'order.txt');
        writeOrderFile(orderFile, { 2: ORDER_2, 8: ORDER_8, 14: ORDER_14 });
        const outDir = path.join(ROOT, `math-batch-b6pkg-out-${mode}`);
        const args =
            mode === 'order'
                ? ['--packages', pkgsDir, '--order', orderFile]
                : ['--packages', pkgsDir, '--out', outDir, '--dry-run'];
        const result = runBatch('B6', mode, args);
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toContain('error: bad_package');
    });
    it.each(['plan', 'order'])('%s mode refuses an array package with bad_package', { timeout: 120000 }, (mode) => {
        const pkgsDir = makeCase(`math-batch-b6arr-${mode}`);
        fs.writeFileSync(path.join(pkgsDir, 'm02.json'), '[]');
        const orderFile = path.join(pkgsDir, 'order.txt');
        writeOrderFile(orderFile, { 2: ORDER_2, 8: ORDER_8, 14: ORDER_14 });
        const outDir = path.join(ROOT, `math-batch-b6arr-out-${mode}`);
        const args =
            mode === 'order'
                ? ['--packages', pkgsDir, '--order', orderFile]
                : ['--packages', pkgsDir, '--out', outDir, '--dry-run'];
        const result = runBatch('B6', mode, args);
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toContain('error: bad_package');
    });
    it.each(['plan', 'order'])('%s mode refuses an empty folder with packages_empty', { timeout: 120000 }, (mode) => {
        const pkgsDir = makeCase(`math-batch-b6empty-${mode}`);
        const orderFile = path.join(pkgsDir, 'order.txt');
        writeOrderFile(orderFile, { 2: ORDER_2, 8: ORDER_8, 14: ORDER_14 });
        const outDir = path.join(ROOT, `math-batch-b6empty-out-${mode}`);
        const args =
            mode === 'order'
                ? ['--packages', pkgsDir, '--order', orderFile]
                : ['--packages', pkgsDir, '--out', outDir, '--dry-run'];
        const result = runBatch('B6', mode, args);
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toContain('error: packages_empty');
    });
    it.each(['plan', 'order'])('%s mode refuses a missing folder with packages_unreadable', { timeout: 120000 }, (mode) => {
        const pkgsDir = makeCase(`math-batch-b6missing-${mode}`);
        const missing = path.join(pkgsDir, 'never-there');
        const orderFile = path.join(pkgsDir, 'order.txt');
        writeOrderFile(orderFile, { 2: ORDER_2, 8: ORDER_8, 14: ORDER_14 });
        const outDir = path.join(ROOT, `math-batch-b6missing-out-${mode}`);
        const args =
            mode === 'order'
                ? ['--packages', missing, '--order', orderFile]
                : ['--packages', missing, '--out', outDir, '--dry-run'];
        const result = runBatch('B6', mode, args);
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toContain('error: packages_unreadable');
    });
});

describe('B7 the 1 MiB limit is pinned at the byte', () => {
    it.each(['plan', 'order'])('%s mode refuses a package of 1048577 bytes with bad_file', { timeout: 120000 }, (mode) => {
        const pkgsDir = makeCase(`math-batch-b7pkg-${mode}`);
        const pkgFile = path.join(pkgsDir, 'm02.json');
        writeBatchPackage(pkgFile, 2, ORDER_2);
        const text = fs.readFileSync(pkgFile, 'utf8');
        expect(text.length).toBeLessThan(ONE_MIB + 1);
        fs.writeFileSync(pkgFile, `${text}${' '.repeat(ONE_MIB + 1 - text.length)}`);
        expect(fs.statSync(pkgFile).size).toBe(ONE_MIB + 1);
        const orderFile = path.join(pkgsDir, 'order.txt');
        writeOrderFile(orderFile, { 2: ORDER_2, 8: ORDER_8, 14: ORDER_14 });
        const outDir = path.join(ROOT, `math-batch-b7pkg-out-${mode}`);
        const args =
            mode === 'order'
                ? ['--packages', pkgsDir, '--order', orderFile]
                : ['--packages', pkgsDir, '--out', outDir, '--dry-run'];
        const result = runBatch('B7', mode, args);
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toContain('error: bad_file');
    });
    it('order mode refuses an order file of 1048577 bytes with order_too_large', { timeout: 120000 }, () => {
        const pkgsDir = makeCase('math-batch-b7order-big');
        writeBatchPackage(path.join(pkgsDir, 'm02.json'), 2, ORDER_2);
        writeBatchPackage(path.join(pkgsDir, 'm08.json'), 8, ORDER_8);
        writeBatchPackage(path.join(pkgsDir, 'm14.json'), 14, ORDER_14);
        const orderFile = path.join(pkgsDir, 'order.txt');
        fs.writeFileSync(orderFile, `${'A'.repeat(ONE_MIB + 1)}`);
        expect(fs.statSync(orderFile).size).toBe(ONE_MIB + 1);
        const result = runBatch('B7', 'order', ['--packages', pkgsDir, '--order', orderFile]);
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toContain('error: order_too_large');
    });
    it('order mode passes an order file of exactly 1048576 bytes', { timeout: 120000 }, () => {
        const pkgsDir = makeCase('math-batch-b7order-exact');
        writeBatchPackage(path.join(pkgsDir, 'm02.json'), 2, ORDER_2);
        writeBatchPackage(path.join(pkgsDir, 'm08.json'), 8, ORDER_8);
        writeBatchPackage(path.join(pkgsDir, 'm14.json'), 14, ORDER_14);
        const orderFile = path.join(pkgsDir, 'order.txt');
        const base: string[] = [];
        for (let i = 1; i <= 14; i += 1) base.push(FILL_ID);
        base[1] = ORDER_2;
        base[7] = ORDER_8;
        base[13] = ORDER_14;
        let text = `${base.join('\n')}\n`;
        let k = 0;
        while (text.length + 'math.test.pad0\n'.length <= ONE_MIB) {
            text += `math.test.pad${k % 10}\n`;
            k += 1;
        }
        const rest = ONE_MIB - text.length;
        expect(rest).toBeGreaterThan(0);
        text += `${'q'.repeat(rest - 1)}\n`;
        fs.writeFileSync(orderFile, text);
        expect(fs.statSync(orderFile).size).toBe(ONE_MIB);
        const result = runBatch('B7', 'order', ['--packages', pkgsDir, '--order', orderFile]);
        expect(result.exit).toBe(0);
        expect(stdoutLines(result.out)).toEqual([
            'lesson: 2 indicator_order: ok',
            'lesson: 8 indicator_order: ok',
            'lesson: 14 indicator_order: ok',
            'indicator_order_result: pass',
        ]);
    });
});

describe('B8 order check passes on the matching entry', () => {
    it('exits 0 with ok lines for lessons 2, 8 and 14 and a pass result', { timeout: 120000 }, () => {
        const pkgsDir = makeCase('math-batch-b8pkgs');
        writeBatchPackage(path.join(pkgsDir, 'm02.json'), 2, ORDER_2);
        writeBatchPackage(path.join(pkgsDir, 'm08.json'), 8, ORDER_8);
        writeBatchPackage(path.join(pkgsDir, 'm14.json'), 14, ORDER_14);
        const orderFile = path.join(pkgsDir, 'order.txt');
        writeOrderFile(orderFile, { 2: ORDER_2, 8: ORDER_8, 14: ORDER_14 });
        const result = runBatch('B8', 'order', ['--packages', pkgsDir, '--order', orderFile]);
        expect(result.exit).toBe(0);
        expect(stdoutLines(result.out)).toEqual([
            'lesson: 2 indicator_order: ok',
            'lesson: 8 indicator_order: ok',
            'lesson: 14 indicator_order: ok',
            'indicator_order_result: pass',
        ]);
    });
    it('a CRLF copy of the order file gives the same result', { timeout: 120000 }, () => {
        const pkgsDir = makeCase('math-batch-b8crlf');
        writeBatchPackage(path.join(pkgsDir, 'm02.json'), 2, ORDER_2);
        writeBatchPackage(path.join(pkgsDir, 'm08.json'), 8, ORDER_8);
        writeBatchPackage(path.join(pkgsDir, 'm14.json'), 14, ORDER_14);
        const orderFile = path.join(pkgsDir, 'order.txt');
        writeOrderFile(orderFile, { 2: ORDER_2, 8: ORDER_8, 14: ORDER_14 }, 14, true);
        const result = runBatch('B8', 'order', ['--packages', pkgsDir, '--order', orderFile]);
        expect(result.exit).toBe(0);
        expect(stdoutLines(result.out)).toEqual([
            'lesson: 2 indicator_order: ok',
            'lesson: 8 indicator_order: ok',
            'lesson: 14 indicator_order: ok',
            'indicator_order_result: pass',
        ]);
    });
});

describe('B9 order check refuses a wrong entry', () => {
    it('line 8 with a different id exits 1 with mismatch on lesson 8', { timeout: 120000 }, () => {
        const pkgsDir = makeCase('math-batch-b9mis');
        writeBatchPackage(path.join(pkgsDir, 'm02.json'), 2, ORDER_2);
        writeBatchPackage(path.join(pkgsDir, 'm08.json'), 8, ORDER_8);
        writeBatchPackage(path.join(pkgsDir, 'm14.json'), 14, ORDER_14);
        const orderFile = path.join(pkgsDir, 'order.txt');
        writeOrderFile(orderFile, { 2: ORDER_2, 8: WRONG_8, 14: ORDER_14 });
        const result = runBatch('B9', 'order', ['--packages', pkgsDir, '--order', orderFile]);
        expect(result.exit).toBe(1);
        expect(stdoutLines(result.out)).toEqual([
            'lesson: 2 indicator_order: ok',
            'lesson: 8 indicator_order: mismatch',
            'lesson: 14 indicator_order: ok',
            'indicator_order_result: fail',
        ]);
    });
});

describe('B10 order check refuses a repeated entry', () => {
    it('two packages with the same indicator exit 1 with repeated on the later lesson', { timeout: 120000 }, () => {
        const pkgsDir = makeCase('math-batch-b10dup-pkg');
        writeBatchPackage(path.join(pkgsDir, 'm02.json'), 2, DUP_ID);
        writeBatchPackage(path.join(pkgsDir, 'm08.json'), 8, DUP_ID);
        const orderFile = path.join(pkgsDir, 'order.txt');
        writeOrderFile(orderFile, { 2: DUP_ID });
        const result = runBatch('B10', 'order', ['--packages', pkgsDir, '--order', orderFile]);
        expect(result.exit).toBe(1);
        expect(stdoutLines(result.out)).toEqual([
            'lesson: 2 indicator_order: ok',
            'lesson: 8 indicator_order: repeated',
            'indicator_order_result: fail',
        ]);
    });
    it('one id on lines 2 and 8 exits 1 with repeated on the later lesson', { timeout: 120000 }, () => {
        const pkgsDir = makeCase('math-batch-b10dup-order');
        writeBatchPackage(path.join(pkgsDir, 'm02.json'), 2, ORDER_2);
        writeBatchPackage(path.join(pkgsDir, 'm08.json'), 8, ORDER_8);
        const orderFile = path.join(pkgsDir, 'order.txt');
        writeOrderFile(orderFile, { 2: ORDER_2, 8: ORDER_2 });
        const result = runBatch('B10', 'order', ['--packages', pkgsDir, '--order', orderFile]);
        expect(result.exit).toBe(1);
        expect(stdoutLines(result.out)).toEqual([
            'lesson: 2 indicator_order: ok',
            'lesson: 8 indicator_order: repeated',
            'indicator_order_result: fail',
        ]);
    });
});

describe('B11 order check refuses a missing entry', () => {
    it('an order file that ends at line 13 exits 1 with missing on lesson 14', { timeout: 120000 }, () => {
        const pkgsDir = makeCase('math-batch-b11short');
        writeBatchPackage(path.join(pkgsDir, 'm02.json'), 2, ORDER_2);
        writeBatchPackage(path.join(pkgsDir, 'm08.json'), 8, ORDER_8);
        writeBatchPackage(path.join(pkgsDir, 'm14.json'), 14, ORDER_14);
        const orderFile = path.join(pkgsDir, 'order.txt');
        writeOrderFile(orderFile, { 2: ORDER_2, 8: ORDER_8 }, 13);
        const result = runBatch('B11', 'order', ['--packages', pkgsDir, '--order', orderFile]);
        expect(result.exit).toBe(1);
        expect(stdoutLines(result.out)).toEqual([
            'lesson: 2 indicator_order: ok',
            'lesson: 8 indicator_order: ok',
            'lesson: 14 indicator_order: missing',
            'indicator_order_result: fail',
        ]);
    });
    it('a blank line 8 exits 1 with missing on lesson 8', { timeout: 120000 }, () => {
        const pkgsDir = makeCase('math-batch-b11blank');
        writeBatchPackage(path.join(pkgsDir, 'm02.json'), 2, ORDER_2);
        writeBatchPackage(path.join(pkgsDir, 'm08.json'), 8, ORDER_8);
        writeBatchPackage(path.join(pkgsDir, 'm14.json'), 14, ORDER_14);
        const orderFile = path.join(pkgsDir, 'order.txt');
        writeOrderFile(orderFile, { 2: ORDER_2, 8: '', 14: ORDER_14 });
        const result = runBatch('B11', 'order', ['--packages', pkgsDir, '--order', orderFile]);
        expect(result.exit).toBe(1);
        expect(stdoutLines(result.out)).toEqual([
            'lesson: 2 indicator_order: ok',
            'lesson: 8 indicator_order: missing',
            'lesson: 14 indicator_order: ok',
            'indicator_order_result: fail',
        ]);
    });
    it('an empty order file exits 1 with missing on every lesson', { timeout: 120000 }, () => {
        const pkgsDir = makeCase('math-batch-b11empty');
        writeBatchPackage(path.join(pkgsDir, 'm02.json'), 2, ORDER_2);
        writeBatchPackage(path.join(pkgsDir, 'm08.json'), 8, ORDER_8);
        writeBatchPackage(path.join(pkgsDir, 'm14.json'), 14, ORDER_14);
        const orderFile = path.join(pkgsDir, 'order.txt');
        fs.writeFileSync(orderFile, '');
        const result = runBatch('B11', 'order', ['--packages', pkgsDir, '--order', orderFile]);
        expect(result.exit).toBe(1);
        expect(stdoutLines(result.out)).toEqual([
            'lesson: 2 indicator_order: missing',
            'lesson: 8 indicator_order: missing',
            'lesson: 14 indicator_order: missing',
            'indicator_order_result: fail',
        ]);
    });
});

describe('B12 order mode refusals', () => {
    it('a folder order path exits 2 with order_unreadable and empty stdout', { timeout: 120000 }, () => {
        const pkgsDir = makeCase('math-batch-b12dir');
        writeBatchPackage(path.join(pkgsDir, 'm02.json'), 2, ORDER_2);
        const orderDir = path.join(pkgsDir, 'orderdir');
        fs.mkdirSync(orderDir);
        const result = runBatch('B12', 'order', ['--packages', pkgsDir, '--order', orderDir]);
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toContain('error: order_unreadable');
    });
    it('a missing order path exits 2 with order_unreadable and empty stdout', { timeout: 120000 }, () => {
        const pkgsDir = makeCase('math-batch-b12missing');
        writeBatchPackage(path.join(pkgsDir, 'm02.json'), 2, ORDER_2);
        const result = runBatch('B12', 'order', ['--packages', pkgsDir, '--order', path.join(pkgsDir, 'never-there.txt')]);
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toContain('error: order_unreadable');
    });
    it('a non-ASCII order file exits 2 with order_not_ascii and empty stdout', { timeout: 120000 }, () => {
        const pkgsDir = makeCase('math-batch-b12ascii');
        writeBatchPackage(path.join(pkgsDir, 'm02.json'), 2, ORDER_2);
        const orderFile = path.join(pkgsDir, 'order.txt');
        const lines: string[] = [];
        for (let i = 1; i <= 14; i += 1) lines.push(FILL_ID);
        lines[1] = ORDER_2;
        const head = Buffer.from(`${lines.slice(0, 8).join('\n')}\n`, 'utf8');
        const bad = Buffer.from([0xe9]);
        const tail = Buffer.from(`\n${lines.slice(8).join('\n')}\n`, 'utf8');
        fs.writeFileSync(orderFile, Buffer.concat([head, bad, tail]));
        const result = runBatch('B12', 'order', ['--packages', pkgsDir, '--order', orderFile]);
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toContain('error: order_not_ascii');
        expect(isAscii(result.err)).toBe(true);
    });
    it('order mode with --out exits 2 with usage and empty stdout', { timeout: 120000 }, () => {
        const pkgsDir = makeCase('math-batch-b12out');
        writeBatchPackage(path.join(pkgsDir, 'm02.json'), 2, ORDER_2);
        const orderFile = path.join(pkgsDir, 'order.txt');
        writeOrderFile(orderFile, { 2: ORDER_2 });
        const result = runBatch('B12', 'order', [
            '--packages',
            pkgsDir,
            '--order',
            orderFile,
            '--out',
            path.join(ROOT, 'math-batch-b12out-dir'),
        ]);
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toContain('error: usage');
    });
    it('order mode with --dry-run exits 2 with usage and empty stdout', { timeout: 120000 }, () => {
        const pkgsDir = makeCase('math-batch-b12dry');
        writeBatchPackage(path.join(pkgsDir, 'm02.json'), 2, ORDER_2);
        const orderFile = path.join(pkgsDir, 'order.txt');
        writeOrderFile(orderFile, { 2: ORDER_2 });
        const result = runBatch('B12', 'order', ['--packages', pkgsDir, '--order', orderFile, '--dry-run']);
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toContain('error: usage');
    });
});

describe('B13 usage errors and help', () => {
    it.each([
        ['no-argument', []],
        ['unknown-flag', ['--wat']],
        ['list-with-packages', ['--list', '--packages', 'x']],
        ['flag-with-no-value', ['--packages']],
        ['repeated-packages', ['--packages', 'a', '--packages', 'b', '--out', 'o', '--dry-run']],
        ['plan-with-no-out', ['--packages', 'x', '--dry-run']],
    ])('%s exits 2 with usage and empty stdout', { timeout: 120000 }, (_name, args) => {
        const result = runBatch('B13', 'usage', args);
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toContain('error: usage');
        expect(isAscii(result.err)).toBe(true);
    });
    it('--help exits 0 with ASCII usage naming the modes and the three exit codes', { timeout: 120000 }, () => {
        const result = runBatch('B13', 'help', ['--help']);
        expect(result.exit).toBe(0);
        expect(isAscii(result.out)).toBe(true);
        expect(isAscii(result.err)).toBe(true);
        expect(result.out).toContain('Usage');
        expect(result.out).toContain('--list');
        expect(result.out).toContain('--packages');
        expect(result.out).toContain('--order');
        expect(result.out).toContain('--out');
        expect(result.out).toContain('--dry-run');
        expect(result.out).toContain('0');
        expect(result.out).toContain('1');
        expect(result.out).toContain('2');
    });
});

describe('B14 nothing is written and order mode prints no print labels', () => {
    it('every run of B3 to B13 leaves the tree unchanged and no order stdout holds a print label', { timeout: 120000 }, () => {
        const rows = [...new Set(RUNS.map((r) => r.row))].sort();
        expect(rows).toEqual(['B10', 'B11', 'B12', 'B13', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9']);
        expect(RUNS.length).toBeGreaterThan(0);
        expect(RUNS.some((r) => r.exit === 0)).toBe(true);
        for (const record of RUNS) {
            expect(record.after, `tree changed in row ${record.row}`).toEqual(record.before);
        }
        const printLabel = /^(pages|sha256|pdfx_out):/m;
        for (const record of RUNS) {
            if (record.mode === 'order') {
                expect(printLabel.test(record.out), `print label in row ${record.row}`).toBe(false);
            }
        }
    });
});

describe('B15 hygiene: ASCII only and no id, title or slot marker in any output', () => {
    it('every spawned stdout and stderr is ASCII and holds no id, title or marker', { timeout: 120000 }, () => {
        expect(SEEN.length).toBeGreaterThan(0);
        expect(SEEN.some((s) => s.out.includes('indicator_order: ok'))).toBe(true);
        const absent = [
            MATH_DOMAIN,
            MATH_INDICATOR,
            MATH_PROCESS,
            MATH_SKILL,
            MATH_CONCEPT,
            MATH_CONCEPT_TWO,
            MATH_STANDARD,
            MATH_GROUP,
            ORDER_2,
            ORDER_8,
            ORDER_14,
            WRONG_8,
            DUP_ID,
            FILL_ID,
            LESSON_TITLE,
            SLOT_MARKER,
        ];
        for (const seen of SEEN) {
            expect(isAscii(seen.out)).toBe(true);
            expect(isAscii(seen.err)).toBe(true);
            for (const token of absent) {
                expect(seen.out.includes(token), `stdout holds ${token}`).toBe(false);
                expect(seen.err.includes(token), `stderr holds ${token}`).toBe(false);
            }
        }
    });
    it('a package file with a non-ASCII name is refused without echoing the name', { timeout: 120000 }, () => {
        const pkgsDir = makeCase('math-batch-b15name');
        writeBatchPackage(path.join(pkgsDir, 'm02.json'), 2, ORDER_2);
        const oddName = 'm\xe9x.json';
        writeBatchPackage(path.join(pkgsDir, oddName), 2, ORDER_2);
        const outDir = path.join(ROOT, 'math-batch-b15name-out');
        const result = runBatch('B15', 'plan', ['--packages', pkgsDir, '--out', outDir, '--dry-run']);
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toContain('error: bad_name');
        const combined = `${result.out}\n${result.err}`;
        expect(isAscii(combined)).toBe(true);
        expect(combined.includes('?')).toBe(false);
    });
    it('a package whose en holds Thai is refused without echoing the value', { timeout: 120000 }, () => {
        const pkgsDir = makeCase('math-batch-b15thai');
        const pkgFile = path.join(pkgsDir, 'm02.json');
        writeBatchPackage(pkgFile, 2, ORDER_2);
        const raw = JSON.parse(fs.readFileSync(pkgFile, 'utf8')) as Record<string, unknown>;
        ((raw['lesson'] as Record<string, unknown>)['lesson_title'] as Record<string, string>)['en'] = thaiText(
            0x0e01,
            0x0e02,
        );
        fs.writeFileSync(pkgFile, JSON.stringify(raw, null, 2));
        const outDir = path.join(ROOT, 'math-batch-b15thai-out');
        const result = runBatch('B15', 'plan', ['--packages', pkgsDir, '--out', outDir, '--dry-run']);
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toContain('error: bad_package');
        const combined = `${result.out}\n${result.err}`;
        expect(isAscii(combined)).toBe(true);
        expect(combined.includes('?')).toBe(false);
    });
});

describe('B16 the harness holds no real node id', () => {
    it('the test file and the script exist, are non-empty, and hold only math.test. ids', { timeout: 120000 }, () => {
        const selfFile = path.join(dashboardRoot, '__tests__', 'math-lesson-batch.test.ts');
        expect(fs.existsSync(selfFile)).toBe(true);
        expect(fs.existsSync(SCRIPT)).toBe(true);
        const selfText = fs.readFileSync(selfFile, 'utf8');
        const scriptText = fs.readFileSync(SCRIPT, 'utf8');
        expect(selfText.length).toBeGreaterThan(0);
        expect(scriptText.length).toBeGreaterThan(0);
        const pattern = /\bmath\.[a-z0-9-]+(?:\.[a-z0-9-]+)+/g;
        const bad: string[] = [];
        for (const [file, text] of [
            [selfFile, selfText],
            [SCRIPT, scriptText],
        ] as Array<[string, string]>) {
            for (const found of text.match(pattern) ?? []) {
                if (!found.startsWith('math.test.')) bad.push(`${file}: ${found}`);
            }
        }
        expect(bad).toEqual([]);
    });
});
