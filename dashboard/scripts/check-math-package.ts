import path from 'node:path';
import { checkMathPackage, countThaiChars, listSlots } from '../lib/math/checks';
import type { PackageReport } from '../lib/math/checks';
import { MathPackageFileError, readMathPackageFile } from '../lib/math/package';
import { ReleaseError, loadSnapshot } from '../lib/math/release';

/** The usage text of the script. */
const USAGE = [
    'Usage:',
    '  check-math-package <package.json> --snapshot <file> [--release <dir>] [--json]',
    '  check-math-package <package.json> --slots',
    '  check-math-package --help',
    'Exit code: 0 when no row fails, 1 when a row fails, 2 on a usage or file error.',
].join('\n');

/** The parsed arguments of a run. */
type Args = {
    mode: 'check' | 'slots' | 'help';
    pkg: string;
    snapshot: string;
    release: string;
    json: boolean;
};

/**
 * Reads the arguments of the script.
 * @param argv The arguments, without the node and the script path.
 * @returns The arguments, or the reason why they fail.
 */
function parseArgs(argv: string[]): Args | { error: string } {
    let pkg = '';
    let snapshot = '';
    let release = '';
    let json = false;
    let slots = false;
    for (let index = 0; index < argv.length; index += 1) {
        const arg = argv[index];
        if (arg === '--help' || arg === '-h') return { mode: 'help', pkg, snapshot, release, json };
        if (arg === '--json' || arg === '--slots') {
            if (arg === '--json') json = true;
            else slots = true;
            continue;
        }
        if (arg === '--snapshot' || arg === '--release') {
            index += 1;
            const value = argv[index];
            if (value === undefined || value.startsWith('--')) return { error: 'The flag needs a path.' };
            if (arg === '--snapshot') snapshot = value;
            else release = value;
            continue;
        }
        if (arg.startsWith('-')) return { error: 'Unknown flag.' };
        if (pkg !== '') return { error: 'One package only.' };
        pkg = arg;
    }
    if (pkg === '') return { error: 'A package file is needed.' };
    if (slots && (json || snapshot !== '' || release !== '')) return { error: '--slots takes no other flag.' };
    if (!slots && snapshot === '') return { error: 'The check mode needs --snapshot.' };
    return { mode: slots ? 'slots' : 'check', pkg, snapshot, release, json };
}

/**
 * Prints non-ASCII characters as an escape of four lowercase hex digits.
 * @param text The text to print.
 * @returns The text with a backslash, `u`, and four hex digits for each non-ASCII character.
 */
function asciiOnly(text: string): string {
    return text.replace(/[^\n\r\t -~]/g, (char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, '0')}`);
}

/**
 * Prints one row of the text report on one line.
 * @param text The row text.
 * @returns The text with every character outside the printable ASCII range escaped as a backslash, `u`, and four hex digits.
 */
function oneLine(text: string): string {
    return text.replace(/[^ -~]/g, (char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, '0')}`);
}

/**
 * Escapes the characters that break a slot line.
 * @param text A path, a hint, or an English text.
 * @returns ASCII text. Controls use two characters. Other non-ASCII uses four hex digits.
 */
function escapeSlotText(text: string): string {
    const escaped = text.replace(/[\\\t\n\r]/g, (char) => {
        if (char === '\\') return '\\\\';
        if (char === '\t') return '\\t';
        return char === '\n' ? '\\n' : '\\r';
    });
    return asciiOnly(escaped);
}

/**
 * Writes the text report.
 * @param file The base name of the package file.
 * @param report The report.
 * @param result The result word.
 * @returns The report lines.
 */
function formatReport(file: string, report: PackageReport, result: string): string {
    const lines = [oneLine(`check: ${file}`)];
    for (const check of report.checks) {
        const detail = check.detail === undefined ? '' : ` - ${check.detail}`;
        lines.push(oneLine(`  ${check.status.toUpperCase().padEnd(4)}  ${check.id.padEnd(17)}  ${check.label}${detail}`));
    }
    lines.push(
        `steps: ${report.counts.steps}`,
        `unknown_ids: ${report.counts.unknown_ids === null ? 'null' : report.counts.unknown_ids}`,
        `thai_chars: ${report.counts.thai_chars}`,
        `slots: ${report.counts.slots}`,
        `fails: ${report.fails}`,
        `warns: ${report.warns}`,
        `result: ${result}`,
    );
    return lines.join('\n');
}

/**
 * Runs the slots mode.
 * @param raw The raw package.
 * @returns The exit code.
 */
function runSlots(raw: unknown): number {
    const thai = countThaiChars(raw);
    if (thai > 0) {
        console.error(`error: thai_chars ${thai}`);
        return 1;
    }
    const slots = listSlots(raw);
    const lines = slots.map((slot) =>
        [escapeSlotText(slot.path), slot.hint === null ? '-' : escapeSlotText(slot.hint), escapeSlotText(slot.en)].join('\t'));
    if (lines.length > 0) process.stdout.write(`${lines.join('\n')}\n`);
    console.error(`slots: ${slots.length}`);
    return 0;
}

/**
 * Runs the check mode.
 * @param args The arguments.
 * @param raw The raw package.
 * @returns The exit code.
 */
function runCheck(args: Args, raw: unknown): number {
    const snapshot = loadSnapshot(args.snapshot);
    const report = checkMathPackage(raw, args.release === '' ? { snapshot } : { snapshot, release: args.release });
    const result = report.fails === 0 ? 'pass' : 'fail';
    const file = path.basename(args.pkg);
    const text = args.json
        ? JSON.stringify({ file, checks: report.checks, counts: report.counts, fails: report.fails, warns: report.warns, result }, null, 2)
        : formatReport(file, report, result);
    console.log(asciiOnly(text));
    return report.fails === 0 ? 0 : 1;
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
    try {
        const raw = readMathPackageFile(args.pkg);
        return args.mode === 'slots' ? runSlots(raw) : runCheck(args, raw);
    } catch (error) {
        if (error instanceof MathPackageFileError) {
            console.error(asciiOnly(`error: ${error.message}`));
            return 2;
        }
        if (error instanceof ReleaseError) {
            console.error('error: file_error');
            return 2;
        }
        throw error;
    }
}

process.exitCode = main(process.argv.slice(2));
