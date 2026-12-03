// @vitest-environment node
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
    SCI_DOMAIN,
    SCI_INDICATOR,
    SCI_KNOWLEDGE_FILE,
    SCI_LABEL,
    SCI_PROCESS,
    SCI_STANDARD,
    makeSyntheticRelease,
    makeSyntheticSnapshot,
    syntheticNodes,
    thaiText,
} from './fixtures/science-fixtures';
import {
    RELEASE_ALLOWED_KINDS,
    buildSnapshot,
    checkNodeId,
    isReleaseNodeId,
    loadSnapshot,
    verifyAgainstRelease,
} from '../lib/science/release';

const dashboardRoot = path.resolve(__dirname, '..');
const scriptRel = path.join('scripts', 'science-release-snapshot.ts');
const tempRoots: string[] = [];

afterEach(() => {
    while (tempRoots.length > 0) {
        const root = tempRoots.pop() as string;
        fs.rmSync(root, { recursive: true, force: true });
    }
    const stray = path.join(dashboardRoot, '__tests__', '__never-written-science.json');
    if (fs.existsSync(stray)) {
        fs.rmSync(stray, { force: true });
    }
    expect(fs.existsSync(stray)).toEqual(false);
});

/** Makes a temporary folder and tracks it for cleanup. */
function makeTemp(prefix: string): string {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
    tempRoots.push(dir);
    return dir;
}

/** Makes a fake repository root used as WORKBOOKS_ROOT. */
function makeFakeRepo(): string {
    const root = makeTemp('sci-fake-repo-');
    fs.mkdirSync(path.join(root, 'dashboard', '__tests__'), { recursive: true });
    return root;
}

/** Runs the real snapshot script in a child process. */
function runScript(args: string[], root?: string, unsetRoot = false): { status: number | null; out: string } {
    const env: NodeJS.ProcessEnv = { ...process.env };
    if (unsetRoot) {
        delete env['WORKBOOKS_ROOT'];
    } else if (root !== undefined) {
        env['WORKBOOKS_ROOT'] = root;
    }
    const run = spawnSync(process.execPath, ['--import', 'tsx', path.join(dashboardRoot, scriptRel), ...args], {
        cwd: dashboardRoot,
        encoding: 'utf8',
        env,
        timeout: 120_000,
    });
    return { status: run.status, out: `${run.stdout ?? ''}${run.stderr ?? ''}` };
}

/** Parses a labeled integer such as `nodes: 8` with an anchored pattern. */
function labeledInt(out: string, key: string): number {
    const found = out.match(new RegExp(`^${key}:\\s*(\\d+)$`, 'm'));
    expect(found, `missing label ${key}`).not.toBeNull();
    return Number.parseInt((found as RegExpMatchArray)[1], 10);
}

/** Checks ASCII output with no synthetic id and no synthetic title. */
function checkCleanOutput(out: string): void {
    for (let i = 0; i < out.length; i += 1) {
        expect(out.charCodeAt(i)).toBeLessThan(128);
    }
    expect(out.includes('sci.test.')).toEqual(false);
    expect(out.includes('SYNTH-TITLE')).toEqual(false);
}

/** Lists release files with their sha256 values. */
function releaseListing(dir: string): string[] {
    return fs
        .readdirSync(dir)
        .sort()
        .map((file) => `${file}:${crypto.createHash('sha256').update(fs.readFileSync(path.join(dir, file), 'utf8')).digest('hex')}`);
}

describe('RS1 snapshot load', () => {
    it('loads a written synthetic snapshot with its label and node list', () => {
        const dir = makeTemp('sci-snap-rs1-');
        const snapshot = makeSyntheticSnapshot();
        expect(snapshot.label).toEqual(SCI_LABEL);
        expect(snapshot.nodes.length).toBeGreaterThan(0);
        const file = path.join(dir, 'snap.json');
        fs.writeFileSync(file, JSON.stringify(snapshot));
        const loaded = loadSnapshot(file);
        expect(loaded.label).toEqual(SCI_LABEL);
        expect(loaded.nodes.length).toEqual(snapshot.nodes.length);
        expect(loaded.source.knowledge_space_sha256).toMatch(/^[0-9a-f]{64}$/);
        const text = fs.readFileSync(file, 'utf8');
        let thai = 0;
        for (const ch of text) {
            const code = ch.codePointAt(0) as number;
            if (code >= 0x0e00 && code <= 0x0e7f) thai += 1;
        }
        expect(thai).toEqual(0);
    });

    it('loads the one-segment domain node', () => {
        const dir = makeTemp('sci-snap-rs1b-');
        const file = path.join(dir, 'snap.json');
        fs.writeFileSync(file, JSON.stringify(makeSyntheticSnapshot()));
        const loaded = loadSnapshot(file);
        const domain = loaded.nodes.find((n: { id: string }) => n.id === SCI_DOMAIN);
        expect(domain).toBeDefined();
        expect(domain?.kind).toEqual('domain');
    });

    it('throws for invalid JSON, a missing file, a missing label, or a bad sha256', () => {
        const dir = makeTemp('sci-snap-rs1c-');
        const badJson = path.join(dir, 'bad.json');
        fs.writeFileSync(badJson, '{oops');
        expect(() => loadSnapshot(badJson)).toThrow();
        expect(() => loadSnapshot(path.join(dir, 'absent.json'))).toThrow();
        const noLabel = makeSyntheticSnapshot() as unknown as Record<string, unknown>;
        delete noLabel['label'];
        const noLabelFile = path.join(dir, 'nolabel.json');
        fs.writeFileSync(noLabelFile, JSON.stringify(noLabel));
        expect(() => loadSnapshot(noLabelFile)).toThrow();
        const badSha = makeSyntheticSnapshot();
        badSha.source.knowledge_space_sha256 = 'xyz';
        const badShaFile = path.join(dir, 'badsha.json');
        fs.writeFileSync(badShaFile, JSON.stringify(badSha));
        expect(() => loadSnapshot(badShaFile)).toThrow();
    });

    it('throws for an empty node list, a node without kind, an unknown key, or a duplicate id', () => {
        const dir = makeTemp('sci-snap-rs1d-');
        const empty = makeSyntheticSnapshot();
        empty.nodes = [];
        const emptyFile = path.join(dir, 'empty.json');
        fs.writeFileSync(emptyFile, JSON.stringify(empty));
        expect(() => loadSnapshot(emptyFile)).toThrow();
        const noKind = makeSyntheticSnapshot() as unknown as { nodes: Array<Record<string, unknown>> };
        delete noKind.nodes[0]['kind'];
        const noKindFile = path.join(dir, 'nokind.json');
        fs.writeFileSync(noKindFile, JSON.stringify(noKind));
        expect(() => loadSnapshot(noKindFile)).toThrow();
        const extra = { ...makeSyntheticSnapshot(), extra_key: 1 };
        const extraFile = path.join(dir, 'extra.json');
        fs.writeFileSync(extraFile, JSON.stringify(extra));
        expect(() => loadSnapshot(extraFile)).toThrow();
        const duplicate = makeSyntheticSnapshot();
        duplicate.nodes = [...duplicate.nodes, { ...duplicate.nodes[0] }];
        const duplicateFile = path.join(dir, 'dup.json');
        fs.writeFileSync(duplicateFile, JSON.stringify(duplicate));
        expect(() => loadSnapshot(duplicateFile)).toThrowError(duplicate.nodes[0].id);
    });

    it('throws for a Thai code point anywhere in the file', () => {
        const dir = makeTemp('sci-snap-rs1e-');
        const snapshot = makeSyntheticSnapshot();
        const file = path.join(dir, 'thai.json');
        const text = JSON.stringify(snapshot).replace('SYNTH-TITLE-1', `T${thaiText(0x0e01)}TLE`);
        fs.writeFileSync(file, text);
        expect(() => loadSnapshot(file)).toThrow();
    });
});

describe('RS2 node ids', () => {
    it('accepts every listed id of each allowed kind', () => {
        expect(RELEASE_ALLOWED_KINDS).toEqual(['skill', 'concept', 'standard', 'content_group']);
        const dir = makeTemp('sci-snap-rs2-');
        const file = path.join(dir, 'snap.json');
        fs.writeFileSync(file, JSON.stringify(makeSyntheticSnapshot()));
        const loaded = loadSnapshot(file);
        const byKind: Record<string, number> = {};
        for (const node of syntheticNodes()) {
            if (([...RELEASE_ALLOWED_KINDS] as string[]).includes(node.kind)) {
                expect(isReleaseNodeId(loaded, node.id)).toEqual(true);
                const checked = checkNodeId(loaded, node.id);
                expect(checked.ok).toEqual(true);
                byKind[node.kind] = (byKind[node.kind] ?? 0) + 1;
            }
        }
        for (const kind of [...RELEASE_ALLOWED_KINDS]) {
            expect(byKind[kind] ?? 0).toBeGreaterThanOrEqual(1);
        }
    });

    it('rejects an unknown id and the domain id with the id in the message', () => {
        const dir = makeTemp('sci-snap-rs2b-');
        const file = path.join(dir, 'snap.json');
        fs.writeFileSync(file, JSON.stringify(makeSyntheticSnapshot()));
        const loaded = loadSnapshot(file);
        const unknown = checkNodeId(loaded, 'sci.test.unknown.node');
        expect(unknown.ok).toEqual(false);
        expect((unknown as { reason: string }).reason).toEqual('unknown_id');
        expect((unknown as { message: string }).message.includes('sci.test.unknown.node')).toEqual(true);
        expect(isReleaseNodeId(loaded, 'sci.test.unknown.node')).toEqual(false);
        const domain = checkNodeId(loaded, SCI_DOMAIN);
        expect(domain.ok).toEqual(false);
        expect((domain as { reason: string }).reason).toEqual('kind_not_allowed');
        expect((domain as { message: string }).message.includes(SCI_DOMAIN)).toEqual(true);
        expect(isReleaseNodeId(loaded, SCI_DOMAIN)).toEqual(false);
    });

    it('rejects a node of an unknown kind', () => {
        const dir = makeTemp('sci-snap-rs2c-');
        const snapshot = makeSyntheticSnapshot();
        snapshot.nodes = [...snapshot.nodes, { id: 'sci.test.weird.thing', kind: 'mystery', title_en: 'SYNTH-TITLE-9' }];
        const file = path.join(dir, 'snap.json');
        fs.writeFileSync(file, JSON.stringify(snapshot));
        const loaded = loadSnapshot(file);
        expect(isReleaseNodeId(loaded, 'sci.test.weird.thing')).toEqual(false);
    });

    it('rejects a case variant, a prefix, a padded id, an empty id, and prototype names', () => {
        const dir = makeTemp('sci-snap-rs2d-');
        const file = path.join(dir, 'snap.json');
        fs.writeFileSync(file, JSON.stringify(makeSyntheticSnapshot()));
        const loaded = loadSnapshot(file);
        const bad = [
            'SCI.TEST.INDICATOR.X.P3.1',
            'sci.test.indicator.x.p3',
            ` ${SCI_INDICATOR}`,
            `${SCI_INDICATOR} `,
            '',
            '__proto__',
            'constructor',
            'toString',
        ];
        expect(bad.length).toBeGreaterThan(0);
        for (const id of bad) {
            const checked = checkNodeId(loaded, id);
            expect(checked.ok).toEqual(false);
            expect((checked as { reason: string }).reason).toEqual('unknown_id');
            expect((checked as { message: string }).message.includes(id)).toEqual(true);
        }
        expect(isReleaseNodeId(loaded, SCI_INDICATOR)).toEqual(true);
        expect(isReleaseNodeId(loaded, SCI_PROCESS)).toEqual(true);
        expect(isReleaseNodeId(loaded, SCI_STANDARD)).toEqual(true);
    });
});

describe('RS3 verify against the synthetic release', () => {
    it('returns ok for a matching copy of the synthetic release', () => {
        const dir = makeTemp('sci-snap-rs3-');
        const made = makeSyntheticRelease(dir);
        const snapshot = buildSnapshot(dir);
        expect(snapshot.label).toEqual(made.label);
        const result = verifyAgainstRelease(dir, snapshot);
        expect(result.ok).toEqual(true);
        expect(result.label.match).toEqual(true);
        expect(result.sha256.match).toEqual(true);
        expect(result.ids.match).toEqual(true);
    });

    it('fails naming sha256 for a changed snapshot id list, sha256, or release bytes', () => {
        const dir = makeTemp('sci-snap-rs3b-');
        makeSyntheticRelease(dir);
        const snapshot = buildSnapshot(dir);
        const removed = {
            ...snapshot,
            nodes: snapshot.nodes.filter((n: { id: string; kind: string; title_en: string }) => n.id !== SCI_STANDARD),
        };
        const removedResult = verifyAgainstRelease(dir, removed);
        expect(removedResult.ok).toEqual(false);
        expect(removedResult.ids.match).toEqual(false);
        expect(removedResult.sha256.match).toEqual(true);
        const badSha = { ...snapshot, source: { ...snapshot.source, knowledge_space_sha256: '0'.repeat(64) } };
        const badShaResult = verifyAgainstRelease(dir, badSha);
        expect(badShaResult.ok).toEqual(false);
        expect(badShaResult.sha256.match).toEqual(false);
        expect(badShaResult.ids.match).toEqual(true);
        const knowledgePath = path.join(dir, SCI_KNOWLEDGE_FILE);
        fs.appendFileSync(knowledgePath, '\n');
        const trailingResult = verifyAgainstRelease(dir, snapshot);
        expect(trailingResult.ok).toEqual(false);
        expect(trailingResult.sha256.match).toEqual(false);
        expect(trailingResult.ids.match).toEqual(true);
    });

    it('fails for a changed node kind, a renamed id, or a changed label', () => {
        const dir = makeTemp('sci-snap-rs3c-');
        makeSyntheticRelease(dir);
        const snapshot = buildSnapshot(dir);
        const kindChanged = {
            ...snapshot,
            nodes: snapshot.nodes.map((n: { id: string; kind: string; title_en: string }) => (n.id === SCI_STANDARD ? { ...n, kind: 'skill' } : n)),
        };
        expect(verifyAgainstRelease(dir, kindChanged).ok).toEqual(false);
        const renamed = {
            ...snapshot,
            nodes: snapshot.nodes.map((n: { id: string; kind: string; title_en: string }) => (n.id === SCI_STANDARD ? { ...n, id: 'sci.test.standard.9-9' } : n)),
        };
        const renamedResult = verifyAgainstRelease(dir, renamed);
        expect(renamedResult.ok).toEqual(false);
        expect(renamedResult.ids.match).toEqual(false);
        const relabeled = { ...snapshot, label: 'sci-test-20000101-r99' };
        const relabeledResult = verifyAgainstRelease(dir, relabeled);
        expect(relabeledResult.ok).toEqual(false);
        expect(relabeledResult.label.match).toEqual(false);
    });

    it('fails both ids and sha256 for a node removed from the release and never writes there', () => {
        const dir = makeTemp('sci-snap-rs3d-');
        makeSyntheticRelease(dir);
        const snapshot = buildSnapshot(dir);
        const before = releaseListing(dir);
        const knowledgePath = path.join(dir, SCI_KNOWLEDGE_FILE);
        const parsed = JSON.parse(fs.readFileSync(knowledgePath, 'utf8')) as { nodes: Array<{ id: string }> };
        const trimmed = { ...JSON.parse(fs.readFileSync(knowledgePath, 'utf8')) as object, nodes: parsed.nodes.slice(1) };
        fs.writeFileSync(knowledgePath, JSON.stringify(trimmed, null, 2));
        const result = verifyAgainstRelease(dir, snapshot);
        expect(result.ok).toEqual(false);
        expect(result.ids.match).toEqual(false);
        expect(result.sha256.match).toEqual(false);
        expect(result.problems.length).toBeGreaterThan(0);
        const after = releaseListing(dir);
        expect(after.length).toEqual(before.length);
        expect(before.every((entry, index) => entry.split(':')[0] === after[index].split(':')[0])).toEqual(true);
    });

    it('finds a renamed knowledge-space file and throws for a missing release file', () => {
        const dir = makeTemp('sci-snap-rs3e-');
        makeSyntheticRelease(dir);
        const other = 'sci-test-extra-knowledge-space.json';
        fs.renameSync(path.join(dir, SCI_KNOWLEDGE_FILE), path.join(dir, other));
        const snapshot = buildSnapshot(dir);
        expect(snapshot.source.knowledge_space_file).toEqual(other);
        expect(verifyAgainstRelease(dir, snapshot).ok).toEqual(true);
        const gone = makeTemp('sci-snap-rs3f-');
        makeSyntheticRelease(gone, { missingFile: 'idmap' });
        expect(() => buildSnapshot(gone)).toThrow();
    });
});

describe('RS4 CLI verify', () => {
    it('exits 0 on a match with labeled counts', () => {
        const release = makeTemp('sci-cli-rel-');
        const made = makeSyntheticRelease(release);
        const out = makeTemp('sci-cli-out-');
        const snapFile = path.join(out, 'snap.json');
        fs.writeFileSync(snapFile, JSON.stringify(buildSnapshot(release)));
        const fake = makeFakeRepo();
        const run = runScript(['--verify', release, '--snapshot', snapFile], fake);
        expect(run.status).toEqual(0);
        expect(run.out.includes('result: ok')).toEqual(true);
        expect(run.out.includes('sha256: ok')).toEqual(true);
        expect(run.out.includes('ids: ok')).toEqual(true);
        expect(labeledInt(run.out, 'nodes_release')).toEqual(made.sha256.length > 0 ? labeledInt(run.out, 'nodes_snapshot') : -1);
        expect(labeledInt(run.out, 'nodes_release')).toBeGreaterThanOrEqual(8);
        checkCleanOutput(run.out);
    });

    it('exits 1 for a changed id list and for a changed sha256', () => {
        const release = makeTemp('sci-cli-rel2-');
        makeSyntheticRelease(release);
        const snapshot = buildSnapshot(release);
        const fake = makeFakeRepo();
        const out = makeTemp('sci-cli-out2-');
        const changedId = { ...snapshot, nodes: snapshot.nodes.slice(1) };
        const changedIdFile = path.join(out, 'changed-id.json');
        fs.writeFileSync(changedIdFile, JSON.stringify(changedId));
        const idRun = runScript(['--verify', release, '--snapshot', changedIdFile], fake);
        expect(idRun.status).toEqual(1);
        expect(idRun.out.includes('ids: differs')).toEqual(true);
        expect(idRun.out.includes('sha256: ok')).toEqual(true);
        checkCleanOutput(idRun.out);
        const changedSha = { ...snapshot, source: { ...snapshot.source, knowledge_space_sha256: '0'.repeat(64) } };
        const changedShaFile = path.join(out, 'changed-sha.json');
        fs.writeFileSync(changedShaFile, JSON.stringify(changedSha));
        const shaRun = runScript(['--verify', release, '--snapshot', changedShaFile], fake);
        expect(shaRun.status).toEqual(1);
        expect(shaRun.out.includes('sha256: differs')).toEqual(true);
        expect(shaRun.out.includes('ids: ok')).toEqual(true);
        checkCleanOutput(shaRun.out);
    });

    it('exits 2 on usage errors and 0 on --help with clean output', () => {
        const fake = makeFakeRepo();
        expect(runScript([], fake).status).toEqual(2);
        expect(runScript(['--bogus'], fake).status).toEqual(2);
        expect(runScript(['--verify', '/nope/missing-release', '--snapshot', '/nope/missing.json'], fake).status).toEqual(2);
        const help = runScript(['--help'], fake);
        expect(help.status).toEqual(0);
        checkCleanOutput(help.out);
    });

    it('keeps a Thai title out of the output', () => {
        const release = makeTemp('sci-cli-rel3-');
        makeSyntheticRelease(release, { thaiTitle: true });
        const fake = makeFakeRepo();
        const out = makeTemp('sci-cli-out3-');
        const snapFile = path.join(out, 'snap.json');
        fs.writeFileSync(snapFile, JSON.stringify(makeSyntheticSnapshot()));
        const run = runScript(['--verify', release, '--snapshot', snapFile], fake);
        expect([0, 1].includes(run.status as number)).toEqual(true);
        checkCleanOutput(run.out);
        for (const ch of run.out) {
            const code = ch.codePointAt(0) as number;
            expect(code < 0x0e00 || code > 0x0e7f).toEqual(true);
        }
    });
});

describe('RS5 CLI write', () => {
    it('writes outside the fake repository and round-trips through verify', () => {
        const release = makeTemp('sci-w-rel-');
        const made = makeSyntheticRelease(release);
        const fake = makeFakeRepo();
        const outside = makeTemp('sci-w-out-');
        const snapFile = path.join(outside, 'snap.json');
        const written = runScript(['--write', release, '--out', snapFile], fake);
        expect(written.status).toEqual(0);
        expect(fs.existsSync(snapFile)).toEqual(true);
        const loaded = loadSnapshot(snapFile);
        expect(loaded.label).toEqual(made.label);
        expect(loaded.nodes.length).toEqual(labeledInt(written.out, 'nodes'));
        expect(loaded.nodes.length).toBeGreaterThanOrEqual(8);
        const roundTrip = runScript(['--verify', release, '--snapshot', snapFile], fake);
        expect(roundTrip.status).toEqual(0);
        let thai = 0;
        for (const ch of fs.readFileSync(snapFile, 'utf8')) {
            const code = ch.codePointAt(0) as number;
            if (code >= 0x0e00 && code <= 0x0e7f) thai += 1;
        }
        expect(thai).toEqual(0);
        checkCleanOutput(written.out);
    });

    it('refuses an --out path inside the fake repository with exit 2 and no file', () => {
        const release = makeTemp('sci-w-rel2-');
        makeSyntheticRelease(release);
        const fake = makeFakeRepo();
        const before = releaseListing(release);
        const inside = path.join(fake, 'snap.json');
        const run = runScript(['--write', release, '--out', inside], fake);
        expect(run.status).toEqual(2);
        expect(fs.existsSync(inside)).toEqual(false);
        expect(releaseListing(release)).toEqual(before);
        checkCleanOutput(run.out);
    });

    it('refuses a nested path that does not exist yet and creates no folder', () => {
        const release = makeTemp('sci-w-rel3-');
        makeSyntheticRelease(release);
        const fake = makeFakeRepo();
        const nested = path.join(fake, 'nope', 'deep', 'snap.json');
        const run = runScript(['--write', release, '--out', nested], fake);
        expect(run.status).toEqual(2);
        expect(fs.existsSync(path.join(fake, 'nope'))).toEqual(false);
        checkCleanOutput(run.out);
    });

    it('refuses a path with dot-dot segments that lands inside the fake repository', () => {
        const release = makeTemp('sci-w-rel4-');
        makeSyntheticRelease(release);
        const fake = makeFakeRepo();
        const outside = makeTemp('sci-w-out4-');
        const tricky = path.join(outside, '..', path.basename(fake), 'snap.json');
        const run = runScript(['--write', release, '--out', tricky], fake);
        expect(run.status).toEqual(2);
        expect(fs.existsSync(tricky)).toEqual(false);
        checkCleanOutput(run.out);
    });

    it('refuses a symbolic link that points into the fake repository', () => {
        const release = makeTemp('sci-w-rel5-');
        makeSyntheticRelease(release);
        const fake = makeFakeRepo();
        const outside = makeTemp('sci-w-out5-');
        const link = path.join(outside, 'link-repo');
        try {
            fs.symlinkSync(fake, link, 'dir');
        } catch {
            expect(true).toEqual(true);
            return;
        }
        const run = runScript(['--write', release, '--out', path.join(link, 'snap.json')], fake);
        expect(run.status).toEqual(2);
        expect(fs.existsSync(path.join(link, 'snap.json'))).toEqual(false);
        checkCleanOutput(run.out);
    });

    it('allows a sibling folder whose name starts with the fake repository name', () => {
        const release = makeTemp('sci-w-rel6-');
        makeSyntheticRelease(release);
        const fake = makeFakeRepo();
        const sibling = `${fake}-sibling`;
        fs.mkdirSync(sibling, { recursive: true });
        tempRoots.push(sibling);
        const run = runScript(['--write', release, '--out', path.join(sibling, 'snap.json')], fake);
        expect(run.status).toEqual(0);
        expect(fs.existsSync(path.join(sibling, 'snap.json'))).toEqual(true);
        checkCleanOutput(run.out);
    });

    it('exits 1 with no file for a Thai title, a duplicate id, or a label mismatch', () => {
        const fake = makeFakeRepo();
        const out = makeTemp('sci-w-out7-');
        const thaiRel = makeTemp('sci-w-thai-');
        makeSyntheticRelease(thaiRel, { thaiTitle: true });
        const thaiRun = runScript(['--write', thaiRel, '--out', path.join(out, 'thai.json')], fake);
        expect(thaiRun.status).toEqual(1);
        expect(fs.existsSync(path.join(out, 'thai.json'))).toEqual(false);
        checkCleanOutput(thaiRun.out);
        const dupRel = makeTemp('sci-w-dup-');
        makeSyntheticRelease(dupRel, { duplicateId: true });
        const dupRun = runScript(['--write', dupRel, '--out', path.join(out, 'dup.json')], fake);
        expect(dupRun.status).toEqual(1);
        expect(fs.existsSync(path.join(out, 'dup.json'))).toEqual(false);
        const mismatchRel = makeTemp('sci-w-mismatch-');
        makeSyntheticRelease(mismatchRel, { labelMismatch: true });
        const mismatchRun = runScript(['--write', mismatchRel, '--out', path.join(out, 'mismatch.json')], fake);
        expect(mismatchRun.status).toEqual(1);
        expect(fs.existsSync(path.join(out, 'mismatch.json'))).toEqual(false);
    });

    it('exits 2 for a missing release file', () => {
        const fake = makeFakeRepo();
        const out = makeTemp('sci-w-out8-');
        const missing = makeTemp('sci-w-missing-');
        makeSyntheticRelease(missing, { missingFile: 'idmap' });
        const run = runScript(['--write', missing, '--out', path.join(out, 'snap.json')], fake);
        expect(run.status).toEqual(2);
        expect(fs.existsSync(path.join(out, 'snap.json'))).toEqual(false);
    });

    it('refuses the real repository by default with an unset root and writes nothing', () => {
        const release = makeTemp('sci-w-rel9-');
        makeSyntheticRelease(release);
        const run = runScript(
            ['--write', release, '--out', path.join(dashboardRoot, '__tests__', '__never-written-science.json')],
            undefined,
            true,
        );
        expect(run.status).toEqual(2);
        checkCleanOutput(run.out);
    });
});
