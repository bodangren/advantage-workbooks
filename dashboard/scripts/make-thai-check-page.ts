import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { loadPackageFolder } from '../lib/lesson-package/files';
import { LEVEL_BOOKS } from '../lib/lesson-package/bank-plan';
import { renderThaiCheck, type ThaiCheckBook } from '../lib/thai-check/render';

/** The options of one run of the script. */
export interface ThaiCheckOptions {
    level?: number;
    books: string[];
    date: string;
    out: string;
    rev: number;
    contentRoot: string;
    maxChars: number;
}

/** The result of the option parsing. */
export type ThaiCheckParse =
    | { ok: true; options: ThaiCheckOptions }
    | { ok: false; message: string; usage: string };

/** The checkout root, from the script location. */
const CHECKOUT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

/** The default content root. */
const DEFAULT_CONTENT_ROOT = path.join(CHECKOUT_ROOT, 'content', 'primary');

/** The most body characters of one page by default. */
const DEFAULT_MAX_CHARS = 800000;

/** The usage text of the script. */
const USAGE = `Usage: npx tsx scripts/make-thai-check-page.ts (--level <5|6|7|8|9> | --book <id>) --date <YYYY-MM-DD> --out <folder> [options]

Options:
  --level <n>          level 5 to 9 (the book form uses one --book per book)
  --book <id>          one book id; repeat the flag for more books
  --date <YYYY-MM-DD>  the date in the title and in the file name
  --out <folder>       the folder for the one page file; it must stay outside the repository
  --rev <n>            a positive integer (default 1)
  --content-root <p>   the package folders (default content/primary)
  --max-chars <n>      the most body characters (default 800000)

Exit 0: the page is written. Exit 1: gaps, a package that does not parse, or a page that is too large.
Exit 2: an option error or a bad out folder.`;

/**
 * Tests one date value.
 * @param value The date text.
 * @returns True for a real form with month 01 to 12 and day 01 to 31.
 */
function isValidDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const month = Number(value.slice(5, 7));
    const day = Number(value.slice(8, 10));
    return month >= 1 && month <= 12 && day >= 1 && day <= 31;
}

/**
 * Parses one positive integer value.
 * @param value The raw value.
 * @returns The integer, or undefined for a bad value.
 */
function parsePositiveInt(value: string): number | undefined {
    if (!/^[0-9]+$/.test(value)) return undefined;
    const parsed = Number(value);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

/**
 * Tests one book id.
 * @param value The raw book id.
 * @returns True for a plain book id with no path part.
 */
function isValidBookId(value: string): boolean {
    return (
        /^[a-z][a-z0-9.-]*$/.test(value) &&
        !value.includes('..') &&
        !value.endsWith('.') &&
        !value.endsWith('-')
    );
}

/**
 * Parses the options of the run.
 * @param argv The command line without the script name.
 * @returns The options, or a message and the usage text.
 */
export function parseThaiCheckArgs(argv: string[]): ThaiCheckParse {
    const fail = (message: string): ThaiCheckParse => ({ ok: false, message, usage: USAGE });
    const valueFlags = ['--level', '--book', '--date', '--out', '--rev', '--content-root', '--max-chars'];
    let levelRaw: string | undefined;
    let dateRaw: string | undefined;
    let outRaw: string | undefined;
    let revRaw: string | undefined;
    let maxCharsRaw: string | undefined;
    let contentRootRaw: string | undefined;
    const books: string[] = [];

    for (let i = 0; i < argv.length; i++) {
        const flag = argv[i];
        if (!valueFlags.includes(flag)) return fail(`unknown option: ${flag}`);
        const value = argv[i + 1];
        if (value === undefined || value === '' || value.startsWith('--')) {
            return fail(`missing value for ${flag}`);
        }
        if (flag === '--level') levelRaw = value;
        else if (flag === '--book') books.push(value);
        else if (flag === '--date') dateRaw = value;
        else if (flag === '--out') outRaw = value;
        else if (flag === '--rev') revRaw = value;
        else if (flag === '--content-root') contentRootRaw = value;
        else if (flag === '--max-chars') maxCharsRaw = value;
        i++;
    }

    if (levelRaw !== undefined && books.length > 0) return fail('use only one of --level and --book');
    if (levelRaw === undefined && books.length === 0) return fail('give --level or --book');

    let level: number | undefined;
    if (levelRaw !== undefined) {
        if (!/^[0-9]+$/.test(levelRaw)) return fail(`invalid level: ${levelRaw}`);
        level = Number(levelRaw);
        if (!Number.isInteger(level) || level < 5 || level > 9) return fail(`invalid level: ${levelRaw}`);
    }
    for (const book of books) {
        if (!isValidBookId(book)) return fail(`invalid book: ${book}`);
    }
    const seenBooks = new Set<string>();
    for (const book of books) {
        if (seenBooks.has(book)) return fail(`duplicate book: ${book}`);
        seenBooks.add(book);
    }
    if (dateRaw === undefined) return fail('missing --date');
    if (!isValidDate(dateRaw)) return fail(`invalid date: ${dateRaw}`);
    if (outRaw === undefined) return fail('missing --out');

    let rev = 1;
    if (revRaw !== undefined) {
        const parsedRev = parsePositiveInt(revRaw);
        if (parsedRev === undefined) return fail(`invalid rev: ${revRaw}`);
        rev = parsedRev;
    }
    let maxChars = DEFAULT_MAX_CHARS;
    if (maxCharsRaw !== undefined) {
        const parsedMax = parsePositiveInt(maxCharsRaw);
        if (parsedMax === undefined) return fail(`invalid max-chars: ${maxCharsRaw}`);
        maxChars = parsedMax;
    }

    const options: ThaiCheckOptions = {
        books: [...books],
        date: dateRaw,
        out: path.resolve(outRaw),
        rev,
        contentRoot: path.resolve(contentRootRaw ?? DEFAULT_CONTENT_ROOT),
        maxChars,
    };
    if (level !== undefined) options.level = level;
    return { ok: true, options };
}

/**
 * Gives the books of one level in page order.
 * @param level The level, 5 to 9.
 * @returns The book ids: the workbook books, then the level bank.
 */
export function levelBooks(level: number): string[] {
    const books = LEVEL_BOOKS[level];
    if (!books || !Number.isInteger(level) || level < 5 || level > 9) {
        throw new Error(`unknown level: ${level}`);
    }
    return [...books, `bank-${level}`];
}

/**
 * Resolves a path through the real path of its deepest existing parent.
 * @param target The path to resolve.
 * @returns The resolved absolute path.
 */
function realResolvedPath(target: string): string {
    const absolute = path.resolve(target);
    let current = absolute;
    const rest: string[] = [];
    while (!fs.existsSync(current)) {
        const parent = path.dirname(current);
        if (parent === current) break;
        rest.unshift(path.basename(current));
        current = parent;
    }
    let realCurrent = current;
    try {
        realCurrent = fs.realpathSync(current);
    } catch {
        realCurrent = current;
    }
    return rest.length > 0 ? path.join(realCurrent, ...rest) : realCurrent;
}

/**
 * Tests a path against one folder by path segments.
 * @param candidate The resolved path.
 * @param folder The resolved folder.
 * @returns True when the candidate is the folder or inside it.
 */
function isInsideFolder(candidate: string, folder: string): boolean {
    if (candidate === folder) return true;
    const prefix = folder.endsWith(path.sep) ? folder : `${folder}${path.sep}`;
    return candidate.startsWith(prefix);
}

/**
 * Gives the problem of one destination path, if it holds one.
 * @param file The page file path.
 * @returns The problem text, or undefined for a usable path.
 */
function destinationProblem(file: string): string | undefined {
    let stat: ReturnType<typeof fs.lstatSync>;
    try {
        stat = fs.lstatSync(file);
    } catch {
        return undefined;
    }
    if (stat.isSymbolicLink()) return `destination is a symbolic link: ${file}`;
    if (!stat.isFile()) return `destination is not a regular file: ${file}`;
    return undefined;
}

/**
 * Runs the script.
 * @param argv The command line without the script name.
 * @param deps The test seam. `repoRoot` overrides the repository root.
 * @returns 0 with the page written, 1 with gaps or bad packages or a large page, 2 for an option or read error.
 */
export function main(argv: string[], deps?: { repoRoot?: string }): number {
    const parsed = parseThaiCheckArgs(argv);
    if (!parsed.ok) {
        console.error(parsed.message);
        console.error(parsed.usage);
        return 2;
    }
    const options = parsed.options;
    const repoRoot = deps?.repoRoot !== undefined ? path.resolve(deps.repoRoot) : CHECKOUT_ROOT;
    if (isInsideFolder(realResolvedPath(options.out), realResolvedPath(repoRoot))) {
        console.error(`output folder is inside the repository: ${options.out}`);
        console.error(USAGE);
        return 2;
    }

    const bookIds = options.level !== undefined ? levelBooks(options.level) : [...options.books];
    const books: ThaiCheckBook[] = [];
    const failed: string[] = [];
    let missingBook: string | undefined;
    for (const book of bookIds) {
        const files = loadPackageFolder(path.join(options.contentRoot, book));
        if (files.length === 0) {
            if (missingBook === undefined) missingBook = book;
            continue;
        }
        const packages: ThaiCheckBook['packages'] = [];
        for (const file of files) {
            const id = `${book}/${path.basename(file.file, '.json')}`;
            if (file.pkg) packages.push({ id, pkg: file.pkg });
            else failed.push(id);
        }
        books.push({ id: book, packages });
    }
    if (missingBook !== undefined) {
        console.error(`missing book: ${missingBook}`);
        console.error(USAGE);
        return 2;
    }
    if (failed.length > 0) {
        for (const id of failed) console.error(`failed: ${id}`);
        return 1;
    }

    const title =
        options.level !== undefined
            ? `Primary Advantage level ${options.level}`
            : `Primary Advantage ${bookIds.join(', ')}`;
    let page: ReturnType<typeof renderThaiCheck>;
    try {
        page = renderThaiCheck({ title, date: options.date, rev: options.rev, books });
    } catch (e) {
        console.error((e as Error).message);
        console.error(USAGE);
        return 2;
    }
    const scope = options.level !== undefined ? `level-${options.level}` : bookIds.join('+');
    const pageLine =
        options.level !== undefined
            ? `PAGE level=${options.level} books=${page.books} packages=${page.packages} rows=${page.rows} gaps=${page.gaps.length} chars=${page.chars}`
            : `PAGE book=${bookIds.join(',')} books=${page.books} packages=${page.packages} rows=${page.rows} gaps=${page.gaps.length} chars=${page.chars}`;

    if (page.gaps.length > 0) {
        console.log(pageLine);
        for (const gap of page.gaps) console.error(`gap: ${gap.row}: ${gap.reason}`);
        return 1;
    }
    if (page.chars > options.maxChars) {
        console.log(pageLine);
        console.error(`too large: chars=${page.chars} max=${options.maxChars}; split the page with --book`);
        return 1;
    }

    const fileName = `${options.date}-primary-${scope}-thai-check-rev${options.rev}.html`;
    fs.mkdirSync(options.out, { recursive: true });
    const file = path.join(options.out, fileName);
    const destProblem = destinationProblem(file);
    if (destProblem !== undefined) {
        console.error(destProblem);
        console.error(USAGE);
        return 2;
    }
    const bytes = Buffer.from(page.html, 'utf8');
    const tempFile = path.join(options.out, `.${fileName}.tmp-${process.pid}`);
    let writeFailed = false;
    try {
        fs.writeFileSync(tempFile, bytes, { flag: 'wx' });
    } catch {
        writeFailed = true;
    }
    if (writeFailed) {
        fs.rmSync(tempFile, { force: true });
        console.error(`cannot write page file: ${file}`);
        console.error(USAGE);
        return 2;
    }
    const lateProblem = destinationProblem(file);
    if (lateProblem !== undefined) {
        fs.rmSync(tempFile, { force: true });
        console.error(lateProblem);
        console.error(USAGE);
        return 2;
    }
    try {
        fs.renameSync(tempFile, file);
    } catch {
        fs.rmSync(tempFile, { force: true });
        console.error(`cannot write page file: ${file}`);
        console.error(USAGE);
        return 2;
    }
    const sha256 = crypto.createHash('sha256').update(bytes).digest('hex');
    console.log(`WROTE ${file} sha256=${sha256} bytes=${bytes.length}`);
    console.log(pageLine);
    return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
    process.exitCode = main(process.argv.slice(2));
}
