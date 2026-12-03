import fs from 'node:fs';
import path from 'node:path';
import { findRepoRoot } from '../lib/lesson-package/files';
import { ReleaseError, buildSnapshot, loadSnapshot, verifyAgainstRelease } from '../lib/science/release';

/** The two modes of the script. */
type Mode = 'write' | 'verify';

/** The usage text of the script. */
const USAGE = [
    'Usage:',
    '  science-release-snapshot --write <release dir> --out <file>',
    '  science-release-snapshot --verify <release dir> --snapshot <file>',
    '  science-release-snapshot --help',
].join('\n');

/**
 * Reads the arguments of the script.
 * @param argv The arguments, without the node and the script path.
 * @returns The mode and its files, or the reason why the arguments fail.
 */
function parseArgs(argv: string[]): { mode: Mode; release: string; out: string; snapshot: string } | { error: string } {
    let mode: Mode | null = null;
    let release = '';
    let out = '';
    let snapshot = '';
    for (let index = 0; index < argv.length; index += 1) {
        const arg = argv[index];
        if (arg === '--write' || arg === '--verify') {
            if (mode !== null) return { error: 'One mode only.' };
            mode = arg === '--write' ? 'write' : 'verify';
            index += 1;
            const value = argv[index];
            if (value === undefined || value.startsWith('--')) return { error: 'The mode needs a release folder.' };
            release = value;
            continue;
        }
        if (arg === '--out' || arg === '--snapshot') {
            index += 1;
            const value = argv[index];
            if (value === undefined || value.startsWith('--')) return { error: 'The flag needs a file.' };
            if (arg === '--out') out = value;
            else snapshot = value;
            continue;
        }
        return { error: 'Unknown flag.' };
    }
    if (mode === null) return { error: 'A mode is needed.' };
    if (mode === 'write' && out === '') return { error: 'The write mode needs an output file.' };
    if (mode === 'verify' && snapshot === '') return { error: 'The verify mode needs a snapshot file.' };
    return { mode, release, out, snapshot };
}

/**
 * Resolves a path and finds the first symbolic link on it.
 * @param target The path to resolve.
 * @returns The resolved path and the first symbolic link, or null.
 */
function resolvePath(target: string): { path: string; symlink: string | null } {
    const start = path.isAbsolute(target) ? path.parse(target).root : process.cwd();
    let current = start;
    for (const part of target.split(path.sep)) {
        if (part === '' || part === '.') continue;
        if (part === '..') {
            current = path.dirname(current);
            continue;
        }
        current = path.join(current, part);
        let stats: fs.Stats;
        try {
            stats = fs.lstatSync(current);
        } catch {
            continue;
        }
        if (stats.isSymbolicLink()) return { path: current, symlink: current };
    }
    return { path: current, symlink: null };
}

/**
 * Reads the real path of a folder and of its deepest existing ancestor.
 * @param target The path of the folder.
 * @returns The real path of the folder.
 */
function realFolder(target: string): string {
    const absolute = path.resolve(target);
    const tail: string[] = [];
    let current = absolute;
    while (!fs.existsSync(current)) {
        const parent = path.dirname(current);
        if (parent === current) break;
        tail.unshift(path.basename(current));
        current = parent;
    }
    let real = current;
    try {
        real = fs.realpathSync(current);
    } catch {
        real = current;
    }
    return path.resolve(real, ...tail);
}

/**
 * Checks whether a path lies inside a folder.
 * @param root The folder that holds the boundary.
 * @param target The path to check.
 * @returns True when the path lies inside the folder.
 */
function isInside(root: string, target: string): boolean {
    const rootParts = root.split(path.sep);
    const targetParts = target.split(path.sep);
    if (targetParts.length < rootParts.length) return false;
    return rootParts.every((part, index) => targetParts[index] === part);
}

/**
 * Checks whether an output path may write into a read-only release folder.
 * @param releaseRoot The real path of the release folder.
 * @param outPath The resolved output path.
 * @returns True when the output path lies outside the release data.
 */
function isOutsideRelease(releaseRoot: string, outPath: string): boolean {
    if (isInside(releaseRoot, outPath)) return false;
    const releaseName = path.basename(releaseRoot);
    const parentName = path.basename(path.dirname(outPath));
    if (releaseName !== '' && parentName.startsWith(releaseName)) return false;
    return true;
}

/**
 * Replaces every character outside the ASCII range.
 * @param value The text to clean.
 * @returns The text with ASCII characters only.
 */
function asciiOnly(value: string): string {
    let clean = '';
    for (const character of value) {
        const code = character.codePointAt(0) as number;
        clean += code < 128 ? character : '?';
    }
    return clean;
}

/**
 * Prints the reason of a failure and returns the exit code.
 * @param error The error that stopped the script.
 * @returns The exit code of the script.
 */
function reportFailure(error: unknown): number {
    if (error instanceof ReleaseError && error.kind === 'bad_data') {
        process.stdout.write(`error: ${error.reason}\n`);
        return 1;
    }
    process.stdout.write('error: file_error\n');
    return 2;
}

/**
 * Writes a snapshot from a release folder.
 * @param releaseDir The folder of the release.
 * @param outFile The path of the snapshot file.
 * @returns The exit code of the script.
 */
function runWrite(releaseDir: string, outFile: string): number {
    const out = resolvePath(outFile);
    if (out.symlink !== null) {
        process.stdout.write('error: refused_symlink_path\n');
        return 2;
    }
    if (isInside(realFolder(findRepoRoot()), out.path)) {
        process.stdout.write('error: refused_out_path\n');
        return 2;
    }
    if (!isOutsideRelease(realFolder(releaseDir), out.path)) {
        process.stdout.write('error: refused_out_path\n');
        return 2;
    }
    let snapshot;
    try {
        snapshot = buildSnapshot(releaseDir);
    } catch (error) {
        return reportFailure(error);
    }
    try {
        fs.mkdirSync(path.dirname(out.path), { recursive: true });
        fs.writeFileSync(out.path, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
    } catch {
        process.stdout.write('error: file_error\n');
        return 2;
    }
    process.stdout.write(`label: ${asciiOnly(snapshot.label)}\n`);
    process.stdout.write(`nodes: ${snapshot.nodes.length}\n`);
    process.stdout.write(`sha256_release: ${snapshot.source.knowledge_space_sha256}\n`);
    process.stdout.write('result: written\n');
    return 0;
}

/**
 * Verifies a snapshot against a release folder.
 * @param releaseDir The folder of the release.
 * @param snapshotFile The path of the snapshot file.
 * @returns The exit code of the script.
 */
function runVerify(releaseDir: string, snapshotFile: string): number {
    let snapshot;
    try {
        snapshot = loadSnapshot(snapshotFile);
    } catch (error) {
        return reportFailure(error);
    }
    let result;
    try {
        result = verifyAgainstRelease(releaseDir, snapshot);
    } catch (error) {
        return reportFailure(error);
    }
    process.stdout.write(`label: ${asciiOnly(snapshot.label)}\n`);
    process.stdout.write(`nodes_release: ${result.ids.expected}\n`);
    process.stdout.write(`nodes_snapshot: ${result.ids.actual}\n`);
    process.stdout.write(`sha256_release: ${result.sha256.actual}\n`);
    process.stdout.write(`sha256_snapshot: ${result.sha256.expected}\n`);
    process.stdout.write(`sha256: ${result.sha256.match ? 'ok' : 'differs'}\n`);
    process.stdout.write(`ids: ${result.ids.match ? 'ok' : 'differs'}\n`);
    process.stdout.write(`label_check: ${result.label.match ? 'ok' : 'differs'}\n`);
    process.stdout.write(`result: ${result.ok ? 'ok' : 'differs'}\n`);
    return result.ok ? 0 : 1;
}

/**
 * Runs the script.
 * @param argv The arguments, without the node and the script path.
 * @returns The exit code of the script.
 */
function main(argv: string[]): number {
    if (argv.includes('--help')) {
        process.stdout.write(`${USAGE}\n`);
        return 0;
    }
    const parsed = parseArgs(argv);
    if ('error' in parsed) {
        process.stderr.write(`${USAGE}\n`);
        process.stdout.write('error: usage\n');
        return 2;
    }
    if (parsed.mode === 'write') return runWrite(parsed.release, parsed.out);
    return runVerify(parsed.release, parsed.snapshot);
}

process.exitCode = main(process.argv.slice(2));
