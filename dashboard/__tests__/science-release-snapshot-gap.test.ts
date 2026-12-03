// @vitest-environment node
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { SCI_LABEL, makeSyntheticRelease } from './fixtures/science-fixtures';
import type { SyntheticReleaseOptions } from './fixtures/science-fixtures';
import { buildSnapshot, loadSnapshot } from '../lib/science/release';

const dashboardRoot = path.resolve(__dirname, '..');
const scriptRel = path.join('scripts', 'science-release-snapshot.ts');
const tempRoots: string[] = [];

afterEach(() => {
    while (tempRoots.length > 0) {
        const root = tempRoots.pop() as string;
        fs.rmSync(root, { recursive: true, force: true });
    }
});

/** Makes a temporary folder and tracks it for cleanup. */
function makeTemp(prefix: string): string {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
    tempRoots.push(dir);
    return dir;
}

/**
 * Makes a synthetic release folder.
 * @param parent The folder that holds the release.
 * @param name The name of the release folder.
 * @param options The hostile variants of the fixture.
 * @returns The path of the release folder.
 */
function makeRelease(parent: string, name: string, options: SyntheticReleaseOptions = {}): string {
    const dir = path.join(parent, name);
    makeSyntheticRelease(dir, options);
    return dir;
}

/** Runs the real snapshot script in a child process. */
function runScript(args: string[]): { status: number | null; out: string } {
    const run = spawnSync(process.execPath, ['--import', 'tsx', path.join(dashboardRoot, scriptRel), ...args], {
        cwd: dashboardRoot,
        encoding: 'utf8',
        env: { ...process.env },
        timeout: 120_000,
    });
    return { status: run.status, out: `${run.stdout ?? ''}${run.stderr ?? ''}` };
}

/** Checks ASCII output with no synthetic id and no synthetic title. */
function checkCleanOutput(out: string): void {
    for (let i = 0; i < out.length; i += 1) {
        expect(out.charCodeAt(i)).toBeLessThan(128);
    }
    expect(out.includes('sci.test.')).toEqual(false);
    expect(out.includes('SYNTH-TITLE')).toEqual(false);
}

/** Writes a snapshot file and returns its path. */
function writeSnapshot(name: string, value: unknown): string {
    const file = path.join(makeTemp('sci-gap-snap-'), `${name}.json`);
    fs.writeFileSync(file, JSON.stringify(value));
    return file;
}

/** Counts the files of a folder. */
function fileCount(dir: string): number {
    return fs.readdirSync(dir).length;
}

describe('GAP1 the verify path checks every release label', () => {
    it('exits 1 when the source notice label differs from the release label', () => {
        const clean = makeRelease(makeTemp('sci-gap1-clean-'), SCI_LABEL);
        const release = makeRelease(makeTemp('sci-gap1-'), SCI_LABEL, { labelMismatch: true });
        const snapshotFile = writeSnapshot('notice-conflict', buildSnapshot(clean));
        const run = runScript(['--verify', release, '--snapshot', snapshotFile]);
        expect(run.status).toEqual(1);
        expect(run.out.includes('label_check: differs')).toEqual(true);
        expect(run.out.includes('result: differs')).toEqual(true);
        expect(run.out.includes('sha256: ok')).toEqual(true);
        expect(run.out.includes('ids: ok')).toEqual(true);
        checkCleanOutput(run.out);
    });

    it('exits 1 when the id map label differs from the snapshot label', () => {
        const release = makeRelease(makeTemp('sci-gap3-'), SCI_LABEL);
        const idMapPath = path.join(release, 'id-map.json');
        const idMap = JSON.parse(fs.readFileSync(idMapPath, 'utf8')) as { meta: { label: string } };
        idMap.meta.label = 'sci-test-20000101-r99';
        fs.writeFileSync(idMapPath, JSON.stringify(idMap, null, 2));
        const snapshotFile = writeSnapshot('idmap-conflict', buildSnapshot(makeRelease(makeTemp('sci-gap3-clean-'), SCI_LABEL)));
        const run = runScript(['--verify', release, '--snapshot', snapshotFile]);
        expect(run.status).toEqual(1);
        expect(run.out.includes('label_check: differs')).toEqual(true);
        expect(run.out.includes('result: differs')).toEqual(true);
        checkCleanOutput(run.out);
    });

    it('exits 1 when the snapshot label differs from the release label', () => {
        const release = makeRelease(makeTemp('sci-gap4-'), SCI_LABEL);
        const snapshot = buildSnapshot(release);
        const snapshotFile = writeSnapshot('snapshot-conflict', { ...snapshot, label: 'sci-test-20000101-r99' });
        const run = runScript(['--verify', release, '--snapshot', snapshotFile]);
        expect(run.status).toEqual(1);
        expect(run.out.includes('label_check: differs')).toEqual(true);
        expect(run.out.includes('result: differs')).toEqual(true);
        checkCleanOutput(run.out);
    });
});

describe('GAP2 the write path refuses the release folder', () => {
    it('refuses an out path inside the release folder', () => {
        const release = makeRelease(makeTemp('sci-gap5-'), SCI_LABEL);
        const before = fileCount(release);
        const outFile = path.join(release, 'snapshot.json');
        const run = runScript(['--write', release, '--out', outFile]);
        expect(run.status).toEqual(2);
        expect(fs.existsSync(outFile)).toEqual(false);
        expect(fileCount(release)).toEqual(before);
        checkCleanOutput(run.out);
    });

    it('refuses an out path that reaches the release folder through a symbolic link', () => {
        const release = makeRelease(makeTemp('sci-gap6-'), SCI_LABEL);
        const before = fileCount(release);
        const outside = makeTemp('sci-gap6-out-');
        const link = path.join(outside, 'release-link');
        fs.symlinkSync(release, link, 'dir');
        const outFile = path.join(link, 'snapshot.json');
        const run = runScript(['--write', release, '--out', outFile]);
        expect(run.status).toEqual(2);
        expect(fs.existsSync(outFile)).toEqual(false);
        expect(fileCount(release)).toEqual(before);
        checkCleanOutput(run.out);
    });

    it('refuses a dangling symbolic link at the out file', () => {
        const release = makeRelease(makeTemp('sci-gap7-'), SCI_LABEL);
        const outside = makeTemp('sci-gap7-out-');
        const target = path.join(outside, 'missing-target.json');
        const outFile = path.join(outside, 'snapshot.json');
        fs.symlinkSync(target, outFile);
        const run = runScript(['--write', release, '--out', outFile]);
        expect(run.status).toEqual(2);
        expect(fs.existsSync(target)).toEqual(false);
        expect(fs.lstatSync(outFile).isSymbolicLink()).toEqual(true);
        checkCleanOutput(run.out);
    });

    it('refuses an existing out file that is a symbolic link into the release folder', () => {
        const release = makeRelease(makeTemp('sci-gap8-'), SCI_LABEL);
        const before = fileCount(release);
        const target = path.join(release, 'id-map.json');
        const bytes = fs.readFileSync(target, 'utf8');
        const outFile = path.join(makeTemp('sci-gap8-out-'), 'snapshot.json');
        fs.symlinkSync(target, outFile);
        const run = runScript(['--write', release, '--out', outFile]);
        expect(run.status).toEqual(2);
        expect(fs.readFileSync(target, 'utf8')).toEqual(bytes);
        expect(fileCount(release)).toEqual(before);
        checkCleanOutput(run.out);
    });

    it('refuses an out path under a symbolic link folder that reaches the release folder, and creates no folder', () => {
        const release = makeRelease(makeTemp('sci-gap10-'), SCI_LABEL);
        const before = fileCount(release);
        const outside = makeTemp('sci-gap10-out-');
        const link = path.join(outside, 'link');
        fs.symlinkSync(release, link, 'dir');
        const run = runScript(['--write', release, '--out', path.join(link, 'new-folder', 'snapshot.json')]);
        expect(run.status).toEqual(2);
        expect(fs.existsSync(path.join(release, 'new-folder'))).toEqual(false);
        expect(fileCount(release)).toEqual(before);
        checkCleanOutput(run.out);
    });

    it('refuses an out path that reaches the release folder through a dot-dot step', () => {
        const parent = makeTemp('sci-gap11-');
        const release = makeRelease(parent, SCI_LABEL);
        const before = fileCount(release);
        const outFile = path.join(parent, 'elsewhere', '..', SCI_LABEL, 'snapshot.json');
        const run = runScript(['--write', release, '--out', outFile]);
        expect(run.status).toEqual(2);
        expect(fileCount(release)).toEqual(before);
        checkCleanOutput(run.out);
    });

    it('allows a sibling folder whose name starts with the release folder name', () => {
        const parent = makeTemp('sci-gap12-');
        const release = makeRelease(parent, SCI_LABEL);
        const sibling = path.join(parent, `${SCI_LABEL}-copy`);
        fs.mkdirSync(sibling, { recursive: true });
        const outFile = path.join(sibling, 'snapshot.json');
        const run = runScript(['--write', release, '--out', outFile]);
        expect(run.status).toEqual(0);
        expect(fs.existsSync(outFile)).toEqual(true);
        checkCleanOutput(run.out);
    });

    it('allows an out path under a symbolic link folder that reaches a folder outside both boundaries', () => {
        const release = makeRelease(makeTemp('sci-gap13-'), SCI_LABEL);
        const real = makeTemp('sci-gap13-real-');
        const link = path.join(makeTemp('sci-gap13-link-'), 'link');
        fs.symlinkSync(real, link, 'dir');
        const run = runScript(['--write', release, '--out', path.join(link, 'snapshot.json')]);
        expect(run.status).toEqual(0);
        expect(fs.existsSync(path.join(real, 'snapshot.json'))).toEqual(true);
        checkCleanOutput(run.out);
    });

    it('writes a valid out path outside the release folder', () => {
        const release = makeRelease(makeTemp('sci-gap9-'), SCI_LABEL);
        const before = fileCount(release);
        const outside = makeTemp('sci-gap9-out-');
        const outFile = path.join(outside, 'snapshot.json');
        const run = runScript(['--write', release, '--out', outFile]);
        expect(run.status).toEqual(0);
        expect(fs.existsSync(outFile)).toEqual(true);
        expect(run.out.includes('result: written')).toEqual(true);
        expect(loadSnapshot(outFile).label).toEqual(SCI_LABEL);
        expect(fileCount(release)).toEqual(before);
        checkCleanOutput(run.out);
    });
});
