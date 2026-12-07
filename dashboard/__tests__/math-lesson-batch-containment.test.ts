// @vitest-environment node
/**
 * Containment fix round of the Math batch script.
 *
 * Track: math_p3_book1_lessons_2_14_20261207. Phase 4, the review pass fix round, part 2.
 * Findings: Review B F1, F2, F3, F4, F5, F7 and Review A F1, F2, F12 (labels only).
 * The Phase 1 file math-lesson-batch.test.ts stays as it is. This file adds the rows that the
 * Phase 1 file lacks: each final output path, each package entry, the working folder, the
 * write failure and the bounded read.
 *
 * Every fixture is synthetic ASCII with made-up ids of the math.test. grammar. Every run of the
 * script gets its own TMPDIR. Every run compares the names, sizes and content hashes of the
 * watched folders before and after, and of that TMPDIR (the tsx runtime folder excepted).
 * Print mode needs Chrome, so no row runs a print that can reach Chrome.
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { buildMathPackage, writeSyntheticPackage } from './fixtures/math-fixtures';

const dashboardRoot = path.resolve(__dirname, '..');
const repoRoot = path.resolve(dashboardRoot, '..');
const SCRIPT = path.join(dashboardRoot, 'scripts', 'print', 'make-math-lessons-pdf.ts');

/** The tsx loader by absolute URL, so that a child with a working folder outside the dashboard finds it. */
const TSX_LOADER = pathToFileURL(createRequire(path.join(dashboardRoot, 'x.js')).resolve('tsx/esm')).href;

const ID_2 = 'math.test.contain2';
const ID_3 = 'math.test.contain3';
const PDFX_2 = 'Math-Advantage-P3-Book-1-Lesson-2_PDFX-1a.pdf';

type RunResult = { exit: number; out: string; err: string };

type Scenario = {
    /** The folder of the scenario. */
    dir: string;
    /** The package folder, with m02.json. */
    pkgs: string;
    /** A folder outside the fake repository, for the output. */
    out: string;
    /** The fake repository root (WORKBOOKS_ROOT). */
    fakeRoot: string;
    /** A folder outside both, for a package that is a link target. */
    outside: string;
};

/** The one parent of every temp folder of this file. */
const ROOT = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'math-contain-')));

let counter = 0;

afterAll(() => {
    fs.rmSync(ROOT, { recursive: true, force: true });
});

function writeBatchPackage(file: string, n: number, indicator: string): void {
    const pkg = buildMathPackage() as Record<string, unknown>;
    const meta = pkg['meta'] as Record<string, unknown>;
    const lesson = pkg['lesson'] as Record<string, unknown>;
    meta['lesson_number'] = n;
    lesson['lesson_number'] = n;
    meta['indicator'] = indicator;
    lesson['indicator'] = indicator;
    writeSyntheticPackage(file, pkg);
}

/** Builds a scenario with one valid package m02.json and the folders that the rows need. */
function scenario(name: string): Scenario {
    counter += 1;
    const dir = path.join(ROOT, `${name}-${counter}`);
    const made: Scenario = {
        dir,
        pkgs: path.join(dir, 'pkgs'),
        out: path.join(dir, 'out'),
        fakeRoot: path.join(dir, 'repo'),
        outside: path.join(dir, 'outside'),
    };
    for (const folder of [made.pkgs, made.out, made.fakeRoot, path.join(made.fakeRoot, 'inner'), made.outside]) {
        fs.mkdirSync(folder, { recursive: true });
    }
    writeBatchPackage(path.join(made.pkgs, 'm02.json'), 2, ID_2);
    return made;
}

/**
 * Lists a folder tree with the type, the size and the sha256 of each entry. A link is listed
 * with its target and is never followed.
 * @param root The folder.
 * @param skip A test for a top-level name that the list leaves out.
 * @returns One line per entry, sorted.
 */
function snapshot(root: string, skip: (name: string) => boolean = () => false): string[] {
    const lines: string[] = [];
    const walk = (dir: string, top: boolean): void => {
        for (const name of fs.readdirSync(dir).sort()) {
            if (top && skip(name)) continue;
            const full = path.join(dir, name);
            const rel = path.relative(root, full);
            const stat = fs.lstatSync(full);
            if (stat.isSymbolicLink()) {
                lines.push(`${rel}@${fs.readlinkSync(full)}`);
            } else if (stat.isDirectory()) {
                lines.push(`${rel}/`);
                walk(full, false);
            } else {
                const hash = createHash('sha256').update(fs.readFileSync(full)).digest('hex');
                lines.push(`${rel}:${stat.size}:${hash}`);
            }
        }
    };
    if (fs.existsSync(root)) walk(root, true);
    return lines;
}

type RunOptions = {
    /** The working folder of the child. */
    cwd?: string;
    /** The fake repository root. The variable is unset when the value is undefined. */
    workbooksRoot?: string;
    /** The folders that the run must leave as they are. */
    watch?: string[];
};

/**
 * Runs the batch script with its own TMPDIR, and checks that the run wrote nothing in the
 * watched folders and nothing in that TMPDIR. The check is part of the run, so every row holds it.
 * @param args The arguments of the script.
 * @param options The working folder, the fake root and the folders to watch.
 * @returns The exit code and the two streams.
 */
function run(args: string[], options: RunOptions = {}): RunResult {
    counter += 1;
    const tmp = path.join(ROOT, `childtmp-${counter}`);
    fs.mkdirSync(tmp);
    const env: NodeJS.ProcessEnv = { ...process.env, TMPDIR: tmp };
    if (options.workbooksRoot === undefined) {
        delete env['WORKBOOKS_ROOT'];
    } else {
        env['WORKBOOKS_ROOT'] = options.workbooksRoot;
    }
    const watch = options.watch ?? [];
    const before = watch.map((folder) => snapshot(folder));
    const tmpBefore = snapshot(tmp, (name) => /^tsx-\d+$/.test(name));
    const result = spawnSync(process.execPath, ['--import', TSX_LOADER, SCRIPT, ...args], {
        cwd: options.cwd ?? dashboardRoot,
        encoding: 'utf8',
        timeout: 60000,
        env,
    });
    const after = watch.map((folder) => snapshot(folder));
    const tmpAfter = snapshot(tmp, (name) => /^tsx-\d+$/.test(name));
    expect(after, 'a watched folder changed').toEqual(before);
    expect(tmpAfter, 'the child TMPDIR changed').toEqual(tmpBefore);
    const run = { exit: result.status ?? 99, out: String(result.stdout ?? ''), err: String(result.stderr ?? '') };
    expect(run.err.includes(ROOT), 'stderr holds a path').toBe(false);
    return run;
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

/** Parses one plan line into its four paths. */
function planLine(line: string): { lesson: number; pkg: string; chrome: string; pdfx: string } {
    const m = /^lesson: (\d+) package: (\S+) chrome_out: (\S+) pdfx_out: (\S+)$/.exec(line);
    expect(m, `plan line shape: ${line}`).not.toBeNull();
    const g = m as RegExpMatchArray;
    return { lesson: Number(g[1]), pkg: g[2], chrome: g[3], pdfx: g[4] };
}

describe('C1 each final output path stays out of the repository', () => {
    it.each(['plan', 'print'])('%s: a chrome folder that is a link into the repository is refused', { timeout: 120000 }, (mode) => {
        const s = scenario('c1chrome');
        fs.symlinkSync(path.join(s.fakeRoot, 'inner'), path.join(s.out, 'chrome'));
        const args = ['--packages', s.pkgs, '--out', s.out, ...(mode === 'plan' ? ['--dry-run'] : [])];
        const result = run(args, { workbooksRoot: s.fakeRoot, watch: [s.pkgs, s.out, s.fakeRoot] });
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toBe('error: out_in_repo\n');
    });

    it('plan: a chrome folder that is a relative link with .. segments into the repository is refused', { timeout: 120000 }, () => {
        const s = scenario('c1dotdot');
        fs.symlinkSync(path.join('..', 'repo', 'inner'), path.join(s.out, 'chrome'));
        const result = run(['--packages', s.pkgs, '--out', s.out, '--dry-run'], {
            workbooksRoot: s.fakeRoot,
            watch: [s.pkgs, s.out, s.fakeRoot],
        });
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toBe('error: out_in_repo\n');
    });

    it('plan: a PDF/X file that is a link to a file in the repository is refused', { timeout: 120000 }, () => {
        const s = scenario('c1pdfx');
        const target = path.join(s.fakeRoot, 'inner', 'target.pdf');
        fs.writeFileSync(target, 'synthetic');
        fs.symlinkSync(target, path.join(s.out, PDFX_2));
        const result = run(['--packages', s.pkgs, '--out', s.out, '--dry-run'], {
            workbooksRoot: s.fakeRoot,
            watch: [s.pkgs, s.out, s.fakeRoot],
        });
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toBe('error: out_in_repo\n');
    });

    it.each(['plan', 'print'])('%s: an output folder equal to the repository root is refused', { timeout: 120000 }, (mode) => {
        const s = scenario('c1root');
        const args = ['--packages', s.pkgs, '--out', s.fakeRoot, ...(mode === 'plan' ? ['--dry-run'] : [])];
        const result = run(args, { workbooksRoot: s.fakeRoot, watch: [s.pkgs, s.out, s.fakeRoot] });
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toBe('error: out_in_repo\n');
    });

    it('plan: a chrome folder that is a link into a same-prefix sibling of the repository passes', { timeout: 120000 }, () => {
        const s = scenario('c1sibling');
        const sibling = `${s.fakeRoot}-sibling`;
        fs.mkdirSync(path.join(sibling, 'x'), { recursive: true });
        fs.symlinkSync(path.join(sibling, 'x'), path.join(s.out, 'chrome'));
        const result = run(['--packages', s.pkgs, '--out', s.out, '--dry-run'], {
            workbooksRoot: s.fakeRoot,
            watch: [s.pkgs, s.out, s.fakeRoot, sibling],
        });
        expect(result.exit).toBe(0);
        expect(stdoutLines(result.out).length).toBe(1);
        expect(result.err).toBe('');
    });
});

describe('C2 each package entry stays inside the package folder', () => {
    it.each(['plan', 'order'])('%s: a package that is a link to a file outside the folder is refused', { timeout: 120000 }, (mode) => {
        const s = scenario('c2file');
        const target = path.join(s.outside, 'real-package.txt');
        writeBatchPackage(target, 3, ID_3);
        fs.symlinkSync(target, path.join(s.pkgs, 'm03.json'));
        const orderFile = path.join(s.outside, 'order.txt');
        fs.writeFileSync(orderFile, `x\n${ID_2}\n${ID_3}\n`);
        const args =
            mode === 'order'
                ? ['--packages', s.pkgs, '--order', orderFile]
                : ['--packages', s.pkgs, '--out', s.out, '--dry-run'];
        const result = run(args, { watch: [s.pkgs, s.out, s.outside] });
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toBe('error: package_outside lesson: 3\n');
    });

    it('plan: a package that is a link to a folder outside the folder is refused', { timeout: 120000 }, () => {
        const s = scenario('c2dir');
        fs.symlinkSync(s.outside, path.join(s.pkgs, 'm04.json'));
        const result = run(['--packages', s.pkgs, '--out', s.out, '--dry-run'], { watch: [s.pkgs, s.out, s.outside] });
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toBe('error: package_outside lesson: 4\n');
    });

    it('plan: a package that is a link to a folder inside the folder is refused as a bad file', { timeout: 120000 }, () => {
        const s = scenario('c2indir');
        fs.mkdirSync(path.join(s.pkgs, 'store'));
        fs.symlinkSync(path.join(s.pkgs, 'store'), path.join(s.pkgs, 'm04.json'));
        const result = run(['--packages', s.pkgs, '--out', s.out, '--dry-run'], { watch: [s.pkgs, s.out] });
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toBe('error: bad_file lesson: 4\n');
    });

    it('plan: a package that is a link with no target is refused as a missing file', { timeout: 120000 }, () => {
        const s = scenario('c2dangle');
        fs.symlinkSync(path.join(s.outside, 'never-there.txt'), path.join(s.pkgs, 'm05.json'));
        const result = run(['--packages', s.pkgs, '--out', s.out, '--dry-run'], { watch: [s.pkgs, s.out] });
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toBe('error: missing_file lesson: 5\n');
    });

    it('plan: a package that is a link to a file inside the folder passes and keeps its name', { timeout: 120000 }, () => {
        const s = scenario('c2inside');
        fs.mkdirSync(path.join(s.pkgs, 'store'));
        const target = path.join(s.pkgs, 'store', 'lesson-three.txt');
        writeBatchPackage(target, 3, ID_3);
        fs.symlinkSync(target, path.join(s.pkgs, 'm03.json'));
        const result = run(['--packages', s.pkgs, '--out', s.out, '--dry-run'], { watch: [s.pkgs, s.out] });
        expect(result.exit).toBe(0);
        const lines = stdoutLines(result.out).map(planLine);
        expect(lines.map((l) => l.lesson)).toEqual([2, 3]);
        expect(path.basename(lines[1].pkg)).toBe('m03.json');
    });

    it('plan: a package folder that is a link to a folder passes', { timeout: 120000 }, () => {
        const s = scenario('c2folderlink');
        const link = path.join(s.dir, 'pkgs-link');
        fs.symlinkSync(s.pkgs, link);
        const result = run(['--packages', link, '--out', s.out, '--dry-run'], { watch: [s.pkgs, s.out] });
        expect(result.exit).toBe(0);
        expect(stdoutLines(result.out).length).toBe(1);
    });

    it.each(['plan', 'order'])('%s: a package name with an upper-case extension is refused as a bad name', { timeout: 120000 }, (mode) => {
        const s = scenario('c2upper');
        writeBatchPackage(path.join(s.pkgs, 'm03.JSON'), 3, ID_3);
        const orderFile = path.join(s.outside, 'order.txt');
        fs.writeFileSync(orderFile, `x\n${ID_2}\n${ID_3}\n`);
        const args =
            mode === 'order'
                ? ['--packages', s.pkgs, '--order', orderFile]
                : ['--packages', s.pkgs, '--out', s.out, '--dry-run'];
        const result = run(args, { watch: [s.pkgs, s.out, s.outside] });
        expect(result.exit).toBe(2);
        expect(result.out).toBe('');
        expect(result.err).toBe('error: bad_name\n');
    });
});

describe('C3 relative paths resolve to absolute paths before any child process', () => {
    it('plan from another working folder prints absolute paths for the package and both outputs', { timeout: 120000 }, () => {
        const s = scenario('c3plan');
        const result = run(['--packages', 'pkgs', '--out', 'out', '--dry-run'], { cwd: s.dir, watch: [s.pkgs, s.out] });
        expect(result.exit).toBe(0);
        const lines = stdoutLines(result.out).map(planLine);
        expect(lines.length).toBe(1);
        expect(lines[0].pkg).toBe(path.join(s.pkgs, 'm02.json'));
        expect(lines[0].chrome).toBe(path.join(s.out, 'chrome', 'm02.pdf'));
        expect(lines[0].pdfx).toBe(path.join(s.out, PDFX_2));
    });

    it('order from another working folder reads a relative package folder and a relative order file', { timeout: 120000 }, () => {
        const s = scenario('c3order');
        fs.writeFileSync(path.join(s.dir, 'order.txt'), `x\n${ID_2}\n`);
        const result = run(['--packages', 'pkgs', '--order', 'order.txt'], { cwd: s.dir, watch: [s.pkgs, s.out] });
        expect(result.exit).toBe(0);
        expect(stdoutLines(result.out)).toEqual(['lesson: 2 indicator_order: ok', 'indicator_order_result: pass']);
    });

    it('the arguments of both child scripts are absolute and name the checked package file', { timeout: 120000 }, async () => {
        const s = scenario('c3child');
        const mod = (await import('../scripts/print/make-math-lessons-pdf')) as {
            planBatch: (
                packages: string,
                outDir: string,
            ) => { ok: true; lessons: unknown[] } | { ok: false; kind: string };
            childArgs: (lesson: unknown) => { chrome: string[]; pdfx: string[] };
        };
        const relativePackages = path.relative(process.cwd(), s.pkgs);
        const relativeOut = path.relative(process.cwd(), s.out);
        expect(path.isAbsolute(relativePackages)).toBe(false);
        const planned = mod.planBatch(relativePackages, relativeOut);
        expect(planned.ok).toBe(true);
        if (!planned.ok) return;
        expect(planned.lessons.length).toBe(1);
        const args = mod.childArgs(planned.lessons[0]);
        expect(args.chrome.length).toBe(3);
        expect(args.pdfx.length).toBe(3);
        expect(args.chrome[1]).toBe('--out');
        expect(args.pdfx[1]).toBe('--out');
        for (const value of [args.chrome[0], args.chrome[2], args.pdfx[0], args.pdfx[2]]) {
            expect(path.isAbsolute(value), `not absolute: ${path.basename(value)}`).toBe(true);
        }
        expect(args.chrome[0]).toBe(fs.realpathSync(path.join(s.pkgs, 'm02.json')));
        expect(args.chrome[2]).toBe(path.join(s.out, 'chrome', 'm02.pdf'));
        expect(args.pdfx[0]).toBe(args.chrome[2]);
        expect(args.pdfx[2]).toBe(path.join(s.out, PDFX_2));
    });
});

describe('C4 the output refusal does not depend on the working folder', () => {
    it('plan from a folder outside the repository refuses an output inside the repository', { timeout: 120000 }, () => {
        const s = scenario('c4cwd');
        const probe = path.join(repoRoot, `math-contain-probe-${process.pid}-${counter}`);
        try {
            const result = run(['--packages', s.pkgs, '--out', path.join(probe, 'o'), '--dry-run'], {
                cwd: s.dir,
                watch: [s.pkgs],
            });
            expect(result.exit).toBe(2);
            expect(result.out).toBe('');
            expect(result.err).toBe('error: out_in_repo\n');
            expect(fs.existsSync(probe)).toBe(false);
        } finally {
            fs.rmSync(probe, { recursive: true, force: true });
        }
    });

    it('plan from a folder outside the repository passes for an output outside the repository', { timeout: 120000 }, () => {
        const s = scenario('c4pass');
        const result = run(['--packages', s.pkgs, '--out', s.out, '--dry-run'], { cwd: s.dir, watch: [s.pkgs, s.out] });
        expect(result.exit).toBe(0);
        expect(stdoutLines(result.out).length).toBe(1);
    });
});

describe('C5 write failures and printed paths', () => {
    it('print with an output path that is a regular file exits 1 with the fixed write_failed line', { timeout: 120000 }, () => {
        const s = scenario('c5write');
        const outFile = path.join(s.dir, 'out-is-a-file');
        fs.writeFileSync(outFile, 'synthetic');
        const result = run(['--packages', s.pkgs, '--out', outFile], {
            workbooksRoot: s.fakeRoot,
            watch: [s.pkgs, s.fakeRoot],
        });
        expect(result.exit).toBe(1);
        expect(result.out).toBe('');
        expect(result.err).toBe('error: write_failed\n');
        expect(fs.readFileSync(outFile, 'utf8')).toBe('synthetic');
    });

    it('plan prints each path as ASCII', { timeout: 120000 }, () => {
        const s = scenario('c5ascii');
        const pkgsOdd = path.join(s.dir, 'pk\xe9');
        const outOdd = path.join(s.dir, 'o\xe9');
        fs.renameSync(s.pkgs, pkgsOdd);
        const result = run(['--packages', pkgsOdd, '--out', outOdd, '--dry-run'], { watch: [pkgsOdd] });
        expect(result.exit).toBe(0);
        expect(isAscii(result.out)).toBe(true);
        expect(isAscii(result.err)).toBe(true);
        const lines = stdoutLines(result.out).map(planLine);
        expect(lines.length).toBe(1);
        expect(lines[0].pkg.includes('pk?')).toBe(true);
        expect(lines[0].chrome.includes('o?')).toBe(true);
    });
});

describe('C6 the read is bounded by the read itself', () => {
    type Bounded = { ok: true; bytes: Buffer } | { ok: false; kind: string };
    const load = async (): Promise<(file: string, limit: number, followLinks?: boolean) => Bounded> => {
        const mod = (await import('../scripts/print/make-math-lessons-pdf')) as {
            readBounded: (file: string, limit: number, followLinks?: boolean) => Bounded;
        };
        return mod.readBounded;
    };

    it('a file of exactly the limit passes and a file of one more byte is too large', { timeout: 120000 }, async () => {
        const readBounded = await load();
        const s = scenario('c6limit');
        const exact = path.join(s.dir, 'exact.txt');
        const over = path.join(s.dir, 'over.txt');
        fs.writeFileSync(exact, 'a'.repeat(64));
        fs.writeFileSync(over, 'a'.repeat(65));
        const passed = readBounded(exact, 64);
        expect(passed.ok).toBe(true);
        expect(passed.ok && passed.bytes.length).toBe(64);
        expect(readBounded(over, 64)).toEqual({ ok: false, kind: 'too_large' });
    });

    it('a file that reports size 0 and holds more than the limit is too large', { timeout: 120000 }, async () => {
        const readBounded = await load();
        const file = '/proc/self/status';
        expect(fs.statSync(file).size).toBe(0);
        expect(readBounded(file, 16)).toEqual({ ok: false, kind: 'too_large' });
    });

    it('a folder, a missing path and a link that must not be followed are refused with their own kinds', { timeout: 120000 }, async () => {
        const readBounded = await load();
        const s = scenario('c6kinds');
        const real = path.join(s.dir, 'real.txt');
        fs.writeFileSync(real, 'abc');
        const link = path.join(s.dir, 'link.txt');
        fs.symlinkSync(real, link);
        expect(readBounded(s.dir, 64)).toEqual({ ok: false, kind: 'not_file' });
        expect(readBounded(path.join(s.dir, 'never-there.txt'), 64)).toEqual({ ok: false, kind: 'missing' });
        expect(readBounded(link, 64, false)).toEqual({ ok: false, kind: 'unreadable' });
        const followed = readBounded(link, 64, true);
        expect(followed.ok && followed.bytes.toString('utf8')).toBe('abc');
    });
});

describe('C7 the no-write check sees a change of content', () => {
    it('the snapshot differs after a same-size content change, and a quiet run leaves it equal', { timeout: 120000 }, () => {
        const s = scenario('c7control');
        const file = path.join(s.pkgs, 'm02.json');
        const before = snapshot(s.pkgs);
        const text = fs.readFileSync(file, 'utf8');
        const flipped = text.replace('"version": 1', '"version": 2');
        expect(flipped.length).toBe(text.length);
        expect(flipped).not.toBe(text);
        fs.writeFileSync(file, flipped);
        expect(snapshot(s.pkgs)).not.toEqual(before);
        fs.writeFileSync(file, text);
        expect(snapshot(s.pkgs)).toEqual(before);
        const result = run(['--packages', s.pkgs, '--out', s.out, '--dry-run'], { watch: [s.pkgs, s.out, s.fakeRoot] });
        expect(result.exit).toBe(0);
    });
});
