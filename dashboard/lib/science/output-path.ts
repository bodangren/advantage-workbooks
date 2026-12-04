import fs from 'fs';
import path from 'path';

/** The result of the output path check: the resolved file, or the reason of the refusal. */
export type OutputPathCheck = { ok: true; file: string } | { ok: false; reason: string };

/**
 * Finds the Workbooks repository root: WORKBOOKS_ROOT, or the parent of `dashboard/`.
 * @param cwd The working directory of the script.
 * @param env The value of WORKBOOKS_ROOT, when set.
 * @returns The absolute path of the repository root.
 */
export function scienceRepoRoot(cwd = process.cwd(), env = process.env.WORKBOOKS_ROOT): string {
    if (env) return path.resolve(env);
    return fs.existsSync(path.join(cwd, 'dashboard', 'package.json')) ? cwd : path.resolve(cwd, '..');
}

/**
 * Resolves a path through its existing folders, one segment at a time. A symbolic link is
 * followed where it exists, so a `..` segment after a link climbs from the link target.
 * @param raw The path as the user wrote it.
 * @returns The absolute path, with each existing segment replaced by its real path.
 */
function resolveThroughLinks(raw: string): string {
    let current = path.isAbsolute(raw) ? path.parse(raw).root : process.cwd();
    for (const segment of raw.split(/[\\/]+/)) {
        if (segment === '' || segment === '.') continue;
        if (segment === '..') {
            current = path.dirname(current);
            continue;
        }
        current = path.join(current, segment);
        if (fs.existsSync(current) || isBrokenLink(current)) current = fs.realpathSync(current);
    }
    return current;
}

/**
 * Tells whether a path is a symbolic link whose target does not exist.
 * @param file The path to test.
 * @returns True for a broken link; false for a path that is not a link.
 */
function isBrokenLink(file: string): boolean {
    try {
        return fs.lstatSync(file).isSymbolicLink();
    } catch {
        return false;
    }
}

/**
 * Checks that the PDF output path lies outside the repository and names no folder.
 * It resolves `..` and symbolic links, compares path segments (a sibling folder with the
 * same name prefix passes), and creates no folder.
 * @param raw The `--out` value.
 * @param repoRoot The repository root that the output must stay out of.
 * @returns The resolved file when the path passes, or the reason when it is refused.
 */
export function checkOutputPath(raw: string, repoRoot: string): OutputPathCheck {
    if (raw.trim() === '') return { ok: false, reason: 'the output path is empty' };
    let file: string;
    let repo: string;
    try {
        file = resolveThroughLinks(raw);
        repo = fs.realpathSync(repoRoot);
    } catch {
        return { ok: false, reason: 'the output path cannot be resolved' };
    }
    if (file === repo || file.startsWith(repo + path.sep)) {
        return { ok: false, reason: 'the output path is inside the repository' };
    }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
        return { ok: false, reason: 'the output path is a folder' };
    }
    return { ok: true, file };
}
