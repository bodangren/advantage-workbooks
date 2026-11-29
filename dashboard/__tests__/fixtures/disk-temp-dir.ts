import fs from 'fs';
import os from 'os';
import path from 'path';

/**
 * Makes a temp folder on the disk of the home folder, not under `os.tmpdir()`.
 * A test that checks out the whole repository (a `git worktree add` of 13,500 files and more) uses this
 * helper. `/tmp` is a tmpfs with a user quota, and the checkout fails there with "unable to write file"
 * and `ENOBUFS`. The folder does not depend on TMPDIR, so one TMPDIR works for the whole suite.
 * @param prefix The start of the folder name.
 * @returns The absolute path of the new folder. The caller removes it.
 */
export function makeDiskTempDir(prefix: string): string {
    const parent = process.env.WORKBOOKS_TEST_DISK_TMP ?? path.join(os.homedir(), '.cache', 'workbooks-test-disk');
    fs.mkdirSync(parent, { recursive: true });
    return fs.mkdtempSync(path.join(parent, prefix));
}
