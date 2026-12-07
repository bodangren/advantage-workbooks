import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkMathOutputPath, mathRepoRoot } from '../../lib/math/output-path';
import { MathPackageFileError, loadMathPackage, type MathPackage } from '../../lib/math/package';

/**
 * The lessons of this card, in order. The list is the single source of the batch: a lesson cannot
 * drop out of it without failing the harness test (P1-D2).
 */
export const MATH_LESSON_NUMBERS: readonly number[] = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

/** The usage text of the script. */
const USAGE = [
    'Usage:',
    '  make-math-lessons-pdf --list',
    '  make-math-lessons-pdf --packages <dir> --out <dir> [--dry-run]',
    '  make-math-lessons-pdf --packages <dir> --order <file>',
    '--list prints the lesson numbers of the card, one per line.',
    '--dry-run plans one Chrome PDF and one PDF/X-1a file per package, in lesson order, and writes nothing.',
    'The real run writes chrome/mNN.pdf and Math-Advantage-P3-Book-1-Lesson-N_PDFX-1a.pdf per package.',
    '--out is required for the print run. It never goes inside the repository.',
    'The lesson number of a package comes from meta.lesson_number, and the file name mNN.json must agree.',
    '--order is the indicator order file, one indicator id per line. Lesson N takes line N of the file.',
    'The order check needs --packages and --order only. It takes no --out, writes nothing, and needs no Chrome and no PDF.',
    'It prints "lesson: N indicator_order: ok|mismatch|repeated|missing" per lesson, then "indicator_order_result: pass|fail".',
    'The script prints the lesson number and the label. It never prints an indicator id.',
    'Exit code: 0 on success, 1 on a write failure or a failed order check, 2 on a usage, file, or output path error.',
].join('\n');

/** The largest order file that the order check accepts: 1 MiB. */
const MAX_ORDER_BYTES = 1024 * 1024;

/** The folder of the dashboard, the working directory of the two print scripts. */
const DASHBOARD_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

/** The single-lesson renderer, reused by the real run. */
const LESSON_SCRIPT = path.join(DASHBOARD_DIR, 'scripts', 'print', 'make-math-lesson-pdf.ts');

/** The PDF/X-1a converter, reused by the real run. */
const PDFX_SCRIPT = path.join(DASHBOARD_DIR, 'scripts', 'print', 'make-pdfx.ts');

/** A package of the planned batch, with its resolved output paths. */
type Planned = { lesson: number; pkg: string; chromeOut: string; pdfxOut: string };

/** One package read from the folder, with its lesson number and its indicator id. */
type LoadedPackage = { lesson: number; indicator: string; pkgPath: string };

/** The parsed arguments of a run. */
type Args =
    | { mode: 'help' }
    | { mode: 'list' }
    | { mode: 'plan'; packages: string; out: string; dryRun: boolean }
    | { mode: 'order'; packages: string; order: string }
    | { error: string };

/** The failure of a folder read: a fixed error kind, and the lesson number when the name parses. */
type ReadFailure = { ok: false; kind: string; lesson?: number };

/**
 * Pads a lesson number to two digits.
 * @param n The lesson number.
 * @returns The two-digit form, such as 02.
 */
function pad2(n: number): string {
    return String(n).padStart(2, '0');
}

/**
 * Prints one fixed error line on stderr. The line holds no file name, no path and no id.
 * @param kind The fixed error kind, such as bad_name.
 * @param lesson The lesson number, when the file name parses as a lesson name.
 */
function printError(kind: string, lesson?: number): void {
    console.error(lesson === undefined ? `error: ${kind}` : `error: ${kind} lesson: ${lesson}`);
}

/**
 * Reads the arguments of the script.
 * @param argv The arguments, without the node and the script path.
 * @returns The arguments, or the reason why they fail.
 */
function parseArgs(argv: string[]): Args {
    if (argv.includes('--help') || argv.includes('-h')) return { mode: 'help' };
    if (argv.length === 1 && argv[0] === '--list') return { mode: 'list' };
    let packages = '';
    let out = '';
    let order = '';
    let dryRun = false;
    let seenPackages = false;
    let seenOut = false;
    let seenOrder = false;
    for (let index = 0; index < argv.length; index += 1) {
        const arg = argv[index];
        if (arg === '--dry-run') {
            if (dryRun) return { error: 'The flag --dry-run is repeated.' };
            dryRun = true;
            continue;
        }
        if (arg === '--packages' || arg === '--out' || arg === '--order') {
            const seen = arg === '--packages' ? seenPackages : arg === '--out' ? seenOut : seenOrder;
            if (seen) return { error: `The flag ${arg} is repeated.` };
            index += 1;
            const value = argv[index];
            if (value === undefined || value.startsWith('--')) return { error: `The flag ${arg} needs a path.` };
            if (arg === '--packages') {
                packages = value;
                seenPackages = true;
            } else if (arg === '--out') {
                out = value;
                seenOut = true;
            } else {
                order = value;
                seenOrder = true;
            }
            continue;
        }
        return { error: 'Unknown argument.' };
    }
    if (!seenPackages) return { error: '--packages is required.' };
    if (seenOrder) {
        if (seenOut || dryRun) return { error: 'The order check takes no --out and no --dry-run.' };
        return { mode: 'order', packages, order };
    }
    if (!seenOut) return { error: '--out is required.' };
    return { mode: 'plan', packages, out, dryRun };
}

/**
 * Maps the reason of the output path check to a fixed error kind.
 * @param reason The reason that the output path check returns.
 * @returns The fixed error kind.
 */
function outErrorKind(reason: string): string {
    if (reason.includes('inside the repository')) return 'out_in_repo';
    if (reason.includes('is a folder')) return 'out_folder';
    return 'out_unresolved';
}

/**
 * Resolves the output folder through the Math output path check. The check refuses a folder, so
 * it runs on a file name inside the folder, and the folder is the parent of that file.
 * @param out The `--out` value.
 * @returns The resolved folder, or the fixed error kind of the refusal.
 */
function resolveOutDir(out: string): { ok: true; dir: string } | { ok: false; kind: string } {
    const check = checkMathOutputPath(path.join(out, 'plan.pdf'), mathRepoRoot());
    if (!check.ok) return { ok: false, kind: outErrorKind(check.reason) };
    return { ok: true, dir: path.dirname(check.file) };
}

/**
 * Reads and checks every package of the folder. The file name must be a lesson name, and its
 * number must agree with both lesson number fields of the package. Files that do not end in
 * `.json` are ignored. The whole folder is read before any result line prints.
 * @param packages The `--packages` folder.
 * @returns The packages in lesson order, or the fixed error kind of the refusal.
 */
function readPackages(packages: string): { ok: true; items: LoadedPackage[] } | ReadFailure {
    let entries: string[];
    try {
        entries = fs.readdirSync(packages).filter((file) => file.endsWith('.json'));
    } catch {
        return { ok: false, kind: 'packages_unreadable' };
    }
    if (entries.length === 0) return { ok: false, kind: 'packages_empty' };
    const items: LoadedPackage[] = [];
    for (const file of entries.sort()) {
        const match = /^m(\d{2})\.json$/.exec(file);
        if (!match) return { ok: false, kind: 'bad_name' };
        const fileNumber = Number(match[1]);
        const pkgPath = path.join(packages, file);
        let pkg: MathPackage;
        try {
            pkg = loadMathPackage(pkgPath);
        } catch (error) {
            if (error instanceof MathPackageFileError) return { ok: false, kind: error.kind, lesson: fileNumber };
            return { ok: false, kind: 'bad_file', lesson: fileNumber };
        }
        if (pkg.meta.lesson_number !== fileNumber || pkg.lesson.lesson_number !== fileNumber) {
            return { ok: false, kind: 'file_number_mismatch', lesson: fileNumber };
        }
        items.push({ lesson: fileNumber, indicator: pkg.meta.indicator, pkgPath });
    }
    items.sort((a, b) => a.lesson - b.lesson);
    return { ok: true, items };
}

/**
 * Plans one output per package of the folder, in lesson order.
 * @param packages The `--packages` folder.
 * @param outDir The resolved `--out` folder.
 * @returns The planned lessons, or the fixed error kind of the refusal.
 */
function planBatch(packages: string, outDir: string): { ok: true; lessons: Planned[] } | ReadFailure {
    const read = readPackages(packages);
    if (!read.ok) return read;
    const lessons: Planned[] = read.items.map((item) => ({
        lesson: item.lesson,
        pkg: item.pkgPath,
        chromeOut: path.join(outDir, 'chrome', `m${pad2(item.lesson)}.pdf`),
        pdfxOut: path.join(outDir, `Math-Advantage-P3-Book-1-Lesson-${item.lesson}_PDFX-1a.pdf`),
    }));
    return { ok: true, lessons };
}

/**
 * Reads the indicator order file: one indicator id per line, in the order of the lessons.
 * Lesson N takes line N of the file, counting from 1. A blank line counts as no entry.
 * @param file The path of the order file.
 * @returns The trimmed lines of the file, or the fixed error kind of the refusal.
 */
function readOrderEntries(file: string): { ok: true; entries: string[] } | { ok: false; kind: string } {
    let stats: fs.Stats;
    try {
        stats = fs.statSync(file);
    } catch {
        return { ok: false, kind: 'order_unreadable' };
    }
    if (!stats.isFile()) return { ok: false, kind: 'order_unreadable' };
    if (stats.size > MAX_ORDER_BYTES) return { ok: false, kind: 'order_too_large' };
    let bytes: Buffer;
    try {
        bytes = fs.readFileSync(file);
    } catch {
        return { ok: false, kind: 'order_unreadable' };
    }
    for (const byte of bytes) {
        if (byte > 0x7f) return { ok: false, kind: 'order_not_ascii' };
    }
    const lines = bytes.toString('utf8').split('\n');
    if (lines.length > 0 && lines[lines.length - 1].trim() === '') lines.pop();
    return { ok: true, entries: lines.map((line) => line.trim()) };
}

/**
 * Compares the indicator of every package with the entry of the order file for its lesson number.
 * Lesson N takes line N of the order file. A wrong indicator is a mismatch, an indicator that an
 * earlier lesson already used is a repeat, and a lesson with no line is missing. The check writes
 * nothing, and it prints the lesson number and the label, never an indicator id.
 * @param packages The `--packages` folder.
 * @param orderFile The `--order` file.
 * @returns The exit code: 0 when every lesson matches, 1 on a wrong, repeated or missing entry.
 */
function runOrderCheck(packages: string, orderFile: string): number {
    const orderRead = readOrderEntries(orderFile);
    if (!orderRead.ok) {
        printError(orderRead.kind);
        return 2;
    }
    const read = readPackages(packages);
    if (!read.ok) {
        printError(read.kind, read.lesson);
        return 2;
    }
    const usedEntries: string[] = [];
    const usedIndicators: string[] = [];
    let failed = false;
    for (const item of read.items) {
        const entry = orderRead.entries[item.lesson - 1];
        let label: string;
        if (entry === undefined || entry === '') {
            label = 'missing';
        } else if (usedEntries.includes(entry) || usedIndicators.includes(item.indicator)) {
            label = 'repeated';
        } else {
            usedEntries.push(entry);
            usedIndicators.push(item.indicator);
            label = entry === item.indicator ? 'ok' : 'mismatch';
        }
        if (label !== 'ok') failed = true;
        console.log(`lesson: ${item.lesson} indicator_order: ${label}`);
    }
    console.log(`indicator_order_result: ${failed ? 'fail' : 'pass'}`);
    return failed ? 1 : 0;
}

/**
 * Runs one of the two existing print scripts in the dashboard folder.
 * @param script The path of the script.
 * @param args The arguments of the script.
 * @returns The exit code and the two output streams.
 */
function runScript(script: string, args: string[]): { exit: number; out: string; err: string } {
    const result = spawnSync(process.execPath, ['--import', 'tsx', script, ...args], {
        cwd: DASHBOARD_DIR,
        encoding: 'utf8',
        maxBuffer: 64 * 1024 * 1024,
    });
    return { exit: result.status ?? 99, out: String(result.stdout ?? ''), err: String(result.stderr ?? '') };
}

/**
 * Reads the page count of a PDF with `pdfinfo`.
 * @param file The PDF file.
 * @returns The page count, or null when `pdfinfo` cannot read the file.
 */
function pdfPages(file: string): number | null {
    const result = spawnSync('pdfinfo', ['-box', file], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
    if (result.status !== 0) return null;
    const match = /^Pages:\s+(\d+)/m.exec(String(result.stdout));
    return match ? Number(match[1]) : null;
}

/**
 * Writes one Chrome PDF and one PDF/X-1a file per planned lesson through the two print scripts.
 * @param lessons The planned lessons, in lesson order.
 * @returns The exit code: 0 when every lesson is written, 1 on the first failure.
 */
function writeBatch(lessons: Planned[]): number {
    fs.mkdirSync(path.dirname(lessons[0].pdfxOut), { recursive: true });
    for (const lesson of lessons) {
        const chrome = runScript(LESSON_SCRIPT, [lesson.pkg, '--out', lesson.chromeOut]);
        if (chrome.exit !== 0) {
            console.error(`error: write_failed lesson: ${lesson.lesson}`);
            return 1;
        }
        const pdfx = runScript(PDFX_SCRIPT, [lesson.chromeOut, '--out', lesson.pdfxOut]);
        if (pdfx.exit !== 0) {
            console.error(`error: write_failed lesson: ${lesson.lesson}`);
            return 1;
        }
        const pages = pdfPages(lesson.pdfxOut);
        if (pages === null) {
            console.error(`error: write_failed lesson: ${lesson.lesson}`);
            return 1;
        }
        const sha256 = createHash('sha256').update(fs.readFileSync(lesson.pdfxOut)).digest('hex');
        console.log(`lesson: ${lesson.lesson} pages: ${pages} sha256: ${sha256} pdfx_out: ${lesson.pdfxOut}`);
    }
    return 0;
}

/**
 * Runs the script.
 * @param argv The arguments, without the node and the script path.
 * @returns The exit code.
 */
function main(argv: string[]): number {
    const args = parseArgs(argv);
    if ('error' in args) {
        console.error('error: usage');
        return 2;
    }
    if (args.mode === 'help') {
        console.log(USAGE);
        return 0;
    }
    if (args.mode === 'list') {
        for (const lesson of MATH_LESSON_NUMBERS) console.log(String(lesson));
        return 0;
    }
    if (args.mode === 'order') {
        return runOrderCheck(args.packages, args.order);
    }
    const resolved = resolveOutDir(args.out);
    if (!resolved.ok) {
        printError(resolved.kind);
        return 2;
    }
    const planned = planBatch(args.packages, resolved.dir);
    if (!planned.ok) {
        printError(planned.kind, planned.lesson);
        return 2;
    }
    if (args.dryRun) {
        for (const lesson of planned.lessons) {
            console.log(`lesson: ${lesson.lesson} package: ${lesson.pkg} chrome_out: ${lesson.chromeOut} pdfx_out: ${lesson.pdfxOut}`);
        }
        return 0;
    }
    return writeBatch(planned.lessons);
}

const here = fileURLToPath(import.meta.url);
if (process.argv[1] !== undefined && path.resolve(process.argv[1]) === path.resolve(here)) {
    process.exitCode = main(process.argv.slice(2));
}
