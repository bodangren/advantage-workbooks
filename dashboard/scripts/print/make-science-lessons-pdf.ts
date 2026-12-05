import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkOutputPath, scienceRepoRoot } from '../../lib/science/output-path';
import { PackageFileError, loadSciencePackage } from '../../lib/science/package';

/**
 * The lessons of this card, in order. The list is the single source of the batch: a lesson cannot
 * drop out of it without failing the harness test (P1-D2).
 */
export const SCIENCE_LESSON_NUMBERS: readonly number[] = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

/** The usage text of the script. */
const USAGE = [
    'Usage:',
    '  make-science-lessons-pdf --list',
    '  make-science-lessons-pdf --packages <dir> --out <dir> [--dry-run]',
    '--list prints the lesson numbers of the card, one per line.',
    '--dry-run plans one Chrome PDF and one PDF/X-1a file per package, in lesson order, and writes nothing.',
    'The real run writes chrome/sNN.pdf and Science-Advantage-P3-Book-1-Lesson-N_PDFX-1a.pdf per package.',
    '--out is required. It never goes inside the repository.',
    'The lesson number of a package comes from meta.lesson_number, and the file name sNN.json must agree.',
    'Exit code: 0 on success, 1 on a write failure, 2 on a usage, file, or output path error.',
].join('\n');

/** The folder of the dashboard, the working directory of the two print scripts. */
const DASHBOARD_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

/** The single-lesson renderer, reused by the real run. */
const LESSON_SCRIPT = path.join(DASHBOARD_DIR, 'scripts', 'print', 'make-science-lesson-pdf.ts');

/** The PDF/X-1a converter, reused by the real run. */
const PDFX_SCRIPT = path.join(DASHBOARD_DIR, 'scripts', 'print', 'make-pdfx.ts');

/** A package of the planned batch, with its resolved output paths. */
type Planned = { lesson: number; pkg: string; chromeOut: string; pdfxOut: string };

/** The parsed arguments of a run. */
type Args =
    | { mode: 'help' }
    | { mode: 'list' }
    | { mode: 'plan'; packages: string; out: string; dryRun: boolean }
    | { error: string };

/**
 * Keeps only ASCII characters, so that no other character reaches the terminal.
 * @param text The text to print.
 * @returns The text, with every other character shown as a question mark.
 */
function asciiOnly(text: string): string {
    return text.replace(/[^\x00-\x7F]/g, '?');
}

/**
 * Pads a lesson number to two digits.
 * @param n The lesson number.
 * @returns The two-digit form, such as 02.
 */
function pad2(n: number): string {
    return String(n).padStart(2, '0');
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
    let dryRun = false;
    for (let index = 0; index < argv.length; index += 1) {
        const arg = argv[index];
        if (arg === '--dry-run') {
            dryRun = true;
            continue;
        }
        if (arg === '--packages' || arg === '--out') {
            index += 1;
            const value = argv[index];
            if (value === undefined || value.startsWith('--')) return { error: `The flag ${arg} needs a path.` };
            if (arg === '--packages') packages = value;
            else out = value;
            continue;
        }
        return { error: `Unknown argument: ${arg}.` };
    }
    if (packages === '') return { error: '--packages is required.' };
    if (out === '') return { error: '--out is required.' };
    return { mode: 'plan', packages, out, dryRun };
}

/**
 * Resolves the output folder through the project output path check. The check refuses a folder, so
 * it runs on a file name inside the folder, and the folder is the parent of that file.
 * @param out The `--out` value.
 * @returns The resolved folder, or the reason of the refusal.
 */
function resolveOutDir(out: string): { ok: true; dir: string } | { ok: false; reason: string } {
    const check = checkOutputPath(path.join(out, 'plan.pdf'), scienceRepoRoot());
    if (!check.ok) return { ok: false, reason: check.reason };
    return { ok: true, dir: path.dirname(check.file) };
}

/**
 * Reads the lesson number of a package with the shared loader.
 * @param file The path of the package file.
 * @returns The lesson number from `meta.lesson_number`.
 */
function readLessonNumber(file: string): number {
    const pkg = loadSciencePackage(file);
    return pkg.meta.lesson_number;
}

/**
 * Plans one output per package of the folder, in lesson order.
 * @param packages The `--packages` folder.
 * @param outDir The resolved `--out` folder.
 * @returns The planned lessons, or the reason why the folder is refused.
 */
function planBatch(packages: string, outDir: string): { ok: true; lessons: Planned[] } | { ok: false; reason: string } {
    let entries: string[];
    try {
        entries = fs.readdirSync(packages).filter((file) => file.endsWith('.json'));
    } catch {
        return { ok: false, reason: `cannot read the package folder ${packages}` };
    }
    if (entries.length === 0) return { ok: false, reason: `the package folder ${packages} holds no package` };
    const lessons: Planned[] = [];
    for (const file of entries.sort()) {
        const match = /^s(\d{2})\.json$/.exec(file);
        if (!match) return { ok: false, reason: `the package file ${file} is not an sNN.json name` };
        const fileNumber = Number(match[1]);
        let lessonNumber: number;
        try {
            lessonNumber = readLessonNumber(path.join(packages, file));
        } catch (error) {
            return {
                ok: false,
                reason: error instanceof PackageFileError ? `${file}: ${error.message}` : `cannot read the package file ${file}`,
            };
        }
        if (lessonNumber !== fileNumber) {
            return { ok: false, reason: `the package ${file} names lesson ${lessonNumber} but its file number is ${fileNumber}` };
        }
        lessons.push({
            lesson: lessonNumber,
            pkg: path.join(packages, file),
            chromeOut: path.join(outDir, 'chrome', `s${pad2(lessonNumber)}.pdf`),
            pdfxOut: path.join(outDir, `Science-Advantage-P3-Book-1-Lesson-${lessonNumber}_PDFX-1a.pdf`),
        });
    }
    lessons.sort((a, b) => a.lesson - b.lesson);
    return { ok: true, lessons };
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
            console.error(asciiOnly(`error: lesson ${lesson.lesson}: the Chrome PDF failed: ${chrome.err.trim()}`));
            return 1;
        }
        const pdfx = runScript(PDFX_SCRIPT, [lesson.chromeOut, '--out', lesson.pdfxOut]);
        if (pdfx.exit !== 0) {
            console.error(asciiOnly(`error: lesson ${lesson.lesson}: the PDF/X-1a file failed: ${pdfx.err.trim()}`));
            return 1;
        }
        const pages = pdfPages(lesson.pdfxOut);
        if (pages === null) {
            console.error(asciiOnly(`error: lesson ${lesson.lesson}: pdfinfo cannot read ${lesson.pdfxOut}`));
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
        console.error(asciiOnly(`error: ${args.error}\n${USAGE}`));
        return 2;
    }
    if (args.mode === 'help') {
        console.log(USAGE);
        return 0;
    }
    if (args.mode === 'list') {
        for (const lesson of SCIENCE_LESSON_NUMBERS) console.log(String(lesson));
        return 0;
    }
    const resolved = resolveOutDir(args.out);
    if (!resolved.ok) {
        console.error(asciiOnly(`error: ${resolved.reason}`));
        return 2;
    }
    const planned = planBatch(args.packages, resolved.dir);
    if (!planned.ok) {
        console.error(asciiOnly(`error: ${planned.reason}`));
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
