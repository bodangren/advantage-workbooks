import fs from 'fs';
import os from 'os';
import path from 'path';
import { chromium, type Browser } from '@playwright/test';
import { renderPagedPdf } from '../../lib/print/render';
import { checkMathOutputPath, mathRepoRoot } from '../../lib/math/output-path';
import {
    MathPackageFileError,
    loadMathPackage,
    type MathPackage,
    type MathPackageFileErrorKind,
} from '../../lib/math/package';
import { renderMathDocument } from '../../lib/math/render';

/** The usage text of the script. */
const USAGE = [
    'Usage:',
    '  make-math-lesson-pdf <package.json> --out <file.pdf> [--dry-run]',
    '  make-math-lesson-pdf --help',
    '--out is required. The file never goes inside the repository.',
    '--dry-run checks the package and the output path. It writes nothing.',
    'Exit code: 0 on success, 1 on a render failure, 2 on a usage, file, or output path error.',
].join('\n');

/** The fixed message of each package file error. No lesson value and no other character. */
const PACKAGE_ERRORS: Record<MathPackageFileErrorKind, string> = {
    missing_file: 'error: missing_file: the package file is missing.',
    bad_file: 'error: bad_file: the package file is not a readable regular file.',
    bad_json: 'error: bad_json: the package file is not JSON.',
    bad_package: 'error: bad_package: the package file does not match the Math package schema.',
};

/** The parsed arguments of a run. */
type Args = { mode: 'help' } | { mode: 'run'; pkg: string; out: string; dryRun: boolean } | { error: string };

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
    let pkg = '';
    let out: string | undefined;
    let dryRun = false;
    for (let index = 0; index < argv.length; index += 1) {
        const arg = argv[index];
        if (arg === '--help' || arg === '-h') return { mode: 'help' };
        if (arg === '--dry-run') {
            dryRun = true;
            continue;
        }
        if (arg === '--out') {
            index += 1;
            const value = argv[index];
            if (value === undefined || value.startsWith('--')) return { error: 'The flag --out needs a path.' };
            out = value;
            continue;
        }
        if (arg.startsWith('-')) return { error: 'Unknown flag.' };
        if (pkg !== '') return { error: 'One package only.' };
        pkg = arg;
    }
    if (pkg === '') return { error: 'A package file is needed.' };
    if (out === undefined) return { error: '--out is required.' };
    return { mode: 'run', pkg, out, dryRun };
}

/**
 * Prints the document of the package to a PDF file, through Chrome and Paged.js.
 * @param pkg The Math package, schema-checked.
 * @param file The resolved output file.
 * @returns The exit code: 0 when the file is written, 1 when the render fails.
 */
async function writePdf(pkg: MathPackage, file: string): Promise<number> {
    const html = (await renderMathDocument(pkg)).replace(/<script src="https:\/\/unpkg[^>]*><\/script>/, '');
    const pagedSrc = fs.readFileSync(path.join(process.cwd(), 'node_modules', 'pagedjs', 'dist', 'paged.polyfill.js'), 'utf8');
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'math-pdf-'));
    let browser: Browser | undefined;
    try {
        const htmlFile = path.join(tmp, 'lesson.html');
        fs.writeFileSync(htmlFile, html);
        browser = await chromium.launch({ channel: 'chrome' });
        fs.mkdirSync(path.dirname(file), { recursive: true });
        const pages = await renderPagedPdf(browser, htmlFile, file, pagedSrc);
        console.log(`pages: ${pages}`);
        console.log('result: written');
        return 0;
    } catch (error) {
        console.error(asciiOnly(`error: render failed: ${error instanceof Error ? error.message : String(error)}`));
        return 1;
    } finally {
        await browser?.close();
        fs.rmSync(tmp, { recursive: true, force: true });
    }
}

/**
 * Runs the script.
 * @param argv The arguments, without the node and the script path.
 * @returns The exit code.
 */
async function main(argv: string[]): Promise<number> {
    const args = parseArgs(argv);
    if ('error' in args) {
        console.error(asciiOnly(`error: ${args.error}\n${USAGE}`));
        return 2;
    }
    if (args.mode === 'help') {
        console.log(USAGE);
        return 0;
    }
    let pkg: MathPackage;
    try {
        pkg = loadMathPackage(args.pkg);
    } catch (error) {
        if (error instanceof MathPackageFileError) {
            console.error(asciiOnly(PACKAGE_ERRORS[error.kind]));
            return 2;
        }
        throw error;
    }
    const check = checkMathOutputPath(args.out, mathRepoRoot());
    if (!check.ok) {
        console.error(asciiOnly(`error: ${check.reason}`));
        return 2;
    }
    if (args.dryRun) {
        console.log('package: ok');
        console.log('out: ok');
        console.log('result: dry-run');
        return 0;
    }
    return writePdf(pkg, check.file);
}

main(process.argv.slice(2)).then(
    (code) => {
        process.exitCode = code;
    },
    (error) => {
        console.error(asciiOnly(`error: ${error instanceof Error ? error.message : String(error)}`));
        process.exitCode = 1;
    },
);
