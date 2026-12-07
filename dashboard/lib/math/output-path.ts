import { findRepoRoot } from '../lesson-package/files';
import { checkOutputPath } from '../science/output-path';
import type { OutputPathCheck } from '../science/output-path';

/**
 * Finds the Workbooks repository root: WORKBOOKS_ROOT, or the parent of `dashboard/`.
 * The rule is the generic one of `lib/lesson-package/files.ts`, so both paths of the project
 * refuse the same folders.
 * @param cwd The working directory of the script.
 * @param env The value of WORKBOOKS_ROOT, when set.
 * @returns The absolute path of the repository root.
 */
export function mathRepoRoot(cwd = process.cwd(), env = process.env.WORKBOOKS_ROOT): string {
    return findRepoRoot(cwd, env);
}

/**
 * Checks that the PDF output path lies outside the repository and names no folder.
 * It resolves `..` and symbolic links, compares path segments (a sibling folder with the same
 * name prefix passes), and creates no folder.
 * @param raw The `--out` value.
 * @param repoRoot The repository root that the output must stay out of.
 * @returns The resolved file when the path passes, or the reason when it is refused.
 */
export function checkMathOutputPath(raw: string, repoRoot: string = mathRepoRoot()): OutputPathCheck {
    return checkOutputPath(raw, repoRoot);
}
