import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkOutputPath, scienceRepoRoot } from '../../lib/science/output-path';

/** The usage text of the script. */
const USAGE = [
    'Usage:',
    '  science-look-inputs <pdf> --out <dir> [--pages <n> --dry-run]',
    'The real run reads the page count with pdfinfo and writes page-<n>.png at 110 dpi with pdftoppm.',
    'The plan mode takes --pages <n> with --dry-run, prints the same image lines, and writes nothing.',
    '--out is required. It never goes inside the repository.',
    'The script never reads the text of the PDF.',
    'Exit code: 0 on success, 1 on a write failure, 2 on a usage, file, or output path error.',
].join('\n');

/** The parsed arguments of a run. */
type Args =
    | { mode: 'help' }
    | { mode: 'plan'; pdf: string; out: string; pages?: number; dryRun: boolean }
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
 * Reads the arguments of the script.
 * @param argv The arguments, without the node and the script path.
 * @returns The arguments, or the reason why they fail.
 */
function parseArgs(argv: string[]): Args {
    if (argv.includes('--help') || argv.includes('-h')) return { mode: 'help' };
    let pdf = '';
    let out = '';
    let pages: number | undefined;
    let dryRun = false;
    for (let index = 0; index < argv.length; index += 1) {
        const arg = argv[index];
        if (arg === '--dry-run') {
            dryRun = true;
            continue;
        }
        if (arg === '--out' || arg === '--pages') {
            index += 1;
            const value = argv[index];
            if (value === undefined || value.startsWith('--')) return { error: `The flag ${arg} needs a value.` };
            if (arg === '--out') {
                out = value;
                continue;
            }
            const count = Number(value);
            if (!Number.isInteger(count) || count < 1) return { error: '--pages needs a positive integer.' };
            pages = count;
            continue;
        }
        if (arg.startsWith('-')) return { error: `Unknown argument: ${arg}.` };
        if (pdf !== '') return { error: 'One PDF only.' };
        pdf = arg;
    }
    if (pdf === '') return { error: 'A PDF file is needed.' };
    if (out === '') return { error: '--out is required.' };
    if (pages !== undefined && !dryRun) return { error: '--pages needs --dry-run.' };
    if (dryRun && pages === undefined) return { error: '--dry-run needs --pages.' };
    return { mode: 'plan', pdf, out, pages, dryRun };
}

/**
 * Resolves the output folder through the project output path check. The check refuses a folder, so
 * it runs on a file name inside the folder, and the folder is the parent of that file.
 * @param out The `--out` value.
 * @returns The resolved folder, or the reason of the refusal.
 */
function resolveOutDir(out: string): { ok: true; dir: string } | { ok: false; reason: string } {
    const check = checkOutputPath(path.join(out, 'page-1.png'), scienceRepoRoot());
    if (!check.ok) return { ok: false, reason: check.reason };
    return { ok: true, dir: path.dirname(check.file) };
}

/**
 * Reads the page count of a PDF with `pdfinfo`. It never reads the text of the PDF.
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
 * Writes one page image per page with `pdftoppm` at 110 dpi, and prints one image line per page.
 * @param pdf The PDF file.
 * @param outDir The resolved output folder.
 * @param pages The page count of the PDF.
 * @returns The exit code: 0 when every page is written, 1 on the first failure.
 */
function writePages(pdf: string, outDir: string, pages: number): number {
    fs.mkdirSync(outDir, { recursive: true });
    for (let page = 1; page <= pages; page += 1) {
        const prefix = path.join(outDir, `page-${page}`);
        const result = spawnSync('pdftoppm', ['-r', '110', '-png', '-f', String(page), '-l', String(page), '-singlefile', pdf, prefix], {
            encoding: 'utf8',
            maxBuffer: 16 * 1024 * 1024,
        });
        if (result.status !== 0) {
            console.error(asciiOnly(`error: page ${page}: pdftoppm failed: ${String(result.stderr ?? '').trim()}`));
            return 1;
        }
        console.log(`page: ${page} image: ${path.join(outDir, `page-${page}.png`)}`);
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
    if (!fs.existsSync(args.pdf)) {
        console.error(asciiOnly(`error: the PDF file is missing: ${args.pdf}`));
        return 2;
    }
    const resolved = resolveOutDir(args.out);
    if (!resolved.ok) {
        console.error(asciiOnly(`error: ${resolved.reason}`));
        return 2;
    }
    if (args.dryRun && args.pages !== undefined) {
        for (let page = 1; page <= args.pages; page += 1) {
            console.log(`page: ${page} image: ${path.join(resolved.dir, `page-${page}.png`)}`);
        }
        return 0;
    }
    const pages = pdfPages(args.pdf);
    if (pages === null) {
        console.error(asciiOnly(`error: pdfinfo cannot read the PDF file ${args.pdf}`));
        return 2;
    }
    return writePages(args.pdf, resolved.dir, pages);
}

const here = fileURLToPath(import.meta.url);
if (process.argv[1] !== undefined && path.resolve(process.argv[1]) === path.resolve(here)) {
    process.exitCode = main(process.argv.slice(2));
}
