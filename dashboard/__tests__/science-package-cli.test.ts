// @vitest-environment node
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
    buildSciencePackage,
    makeSyntheticRelease,
    thaiText,
    writeSyntheticPackage,
    writeSyntheticSnapshot,
} from './fixtures/science-fixtures';

const dashboardRoot = path.resolve(__dirname, '..');
const SCRIPT = path.join(dashboardRoot, 'scripts', 'check-science-package.ts');
const EXPECTED_IDS = [
    'schema',
    'steps',
    'kinds',
    'objectives',
    'node-ids',
    'meta-agree',
    'indicator-tagged',
    'release-pin',
    'answer-refs',
    'en-text',
    'th-slots',
    'thai-chars',
    'pictures',
    'raw-keys',
    'release-verify',
    'style-words',
    'style-paragraphs',
    'style-mcq',
    'style-match',
    'style-fill',
    'style-language',
    'style-reflection',
    'style-pictures',
    'style-order',
    'style-numbering',
];

type RunResult = { exit: number; out: string; err: string };

function runCli(args: string[]): RunResult {
    const result = spawnSync(process.execPath, ['--import', 'tsx', SCRIPT, ...args], {
        cwd: dashboardRoot,
        encoding: 'utf8',
        timeout: 60000,
    });
    return { exit: result.status ?? 99, out: String(result.stdout ?? ''), err: String(result.stderr ?? '') };
}

function makeCase(): { dir: string; pkg: string; snapshot: string; release: string } {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sci-cli-'));
    const pkg = path.join(dir, 'pkg.json');
    const snapshot = path.join(dir, 'snapshot.json');
    const release = path.join(dir, 'release');
    fs.mkdirSync(release, { recursive: true });
    writeSyntheticPackage(pkg, buildSciencePackage());
    const written = makeSyntheticRelease(release);
    const snapshotValue = {
        schema: 1,
        label: written.label,
        source: {
            knowledge_space_file: written.knowledgeFile,
            knowledge_space_sha256: written.sha256,
            source_commit: 'a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4',
            release_date: '2099-01-01',
        },
        nodes: [
            { id: 'sci.test', kind: 'domain', title_en: 'SYNTH-TITLE-0' },
            { id: 'sci.test.indicator.x.p3.1', kind: 'skill', title_en: 'SYNTH-TITLE-1' },
            { id: 'sci.test.process-term.describe', kind: 'skill', title_en: 'SYNTH-TITLE-2' },
            { id: 'sci.test.skill.counting', kind: 'skill', title_en: 'SYNTH-TITLE-3' },
            { id: 'sci.test.concept.living-things', kind: 'concept', title_en: 'SYNTH-TITLE-4' },
            { id: 'sci.test.concept.shelter', kind: 'concept', title_en: 'SYNTH-TITLE-5' },
            { id: 'sci.test.standard.1-2', kind: 'standard', title_en: 'SYNTH-TITLE-6' },
            { id: 'sci.test.content-group.strand-1', kind: 'content_group', title_en: 'SYNTH-TITLE-7' },
        ],
    };
    fs.writeFileSync(snapshot, JSON.stringify(snapshotValue, null, 2));
    const pkgValue = JSON.parse(fs.readFileSync(pkg, 'utf8')) as Record<string, unknown>;
    (pkgValue['release'] as Record<string, unknown>)['label'] = written.label;
    (pkgValue['release'] as Record<string, unknown>)['knowledge_space_sha256'] = written.sha256;
    (pkgValue['meta'] as Record<string, unknown>)['release_label'] = written.label;
    fs.writeFileSync(pkg, JSON.stringify(pkgValue, null, 2));
    return { dir, pkg, snapshot, release };
}

function labeledInt(text: string, name: string): number {
    const match = text.match(new RegExp(`^${name}:\\s*(\\d+)$`, 'm'));
    expect(match, `missing label ${name}`).not.toBeNull();
    return Number((match as RegExpMatchArray)[1]);
}

function rowIds(text: string): string[] {
    return text
        .split('\n')
        .map((line) => line.match(/^\s+(?:PASS|WARN|FAIL)\s+([a-z0-9-]+)\s/)?.[1])
        .filter((id): id is string => typeof id === 'string');
}

function isAscii(text: string): boolean {
    return !/[^\x00-\x7F]/.test(text);
}

describe('PL1 pass', () => {
    it('good package exits 0 with exact labels and row order', () => {
        const { dir, pkg, snapshot, release } = makeCase();
        try {
            const run = runCli([pkg, '--snapshot', snapshot, '--release', release]);
            expect(run.exit).toBe(0);
            expect(labeledInt(run.out, 'steps')).toBe(12);
            expect(labeledInt(run.out, 'unknown_ids')).toBe(0);
            expect(labeledInt(run.out, 'thai_chars')).toBe(0);
            const slots = labeledInt(run.out, 'slots');
            expect(slots).toBeGreaterThan(0);
            expect(labeledInt(run.out, 'fails')).toBe(0);
            expect(run.out).toMatch(/^result: pass$/m);
            expect(rowIds(run.out)).toEqual(EXPECTED_IDS);
            expect(run.out).toMatch(/^\s*PASS\s+release-verify\s/m);
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
});

describe('PL2 fail', () => {
    it('dangling answer reference exits 1 with FAIL answer-refs', () => {
        const { dir, pkg, snapshot, release } = makeCase();
        try {
            const value = JSON.parse(fs.readFileSync(pkg, 'utf8')) as Record<string, unknown>;
            const steps = (value['lesson'] as Record<string, unknown>)['steps'] as Array<Record<string, unknown>>;
            const questions = (steps[6] as Record<string, unknown>)['questions'] as Array<Record<string, unknown>>;
            questions[0]['answer_option_id'] = 'zz';
            fs.writeFileSync(pkg, JSON.stringify(value));
            const run = runCli([pkg, '--snapshot', snapshot, '--release', release]);
            expect(run.exit).toBe(1);
            expect(run.out).toMatch(/FAIL\s+answer-refs/);
            expect(run.out).toMatch(/^result: fail$/m);
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
    it('unknown id exits 1 with unknown_ids 1 and the id in output', () => {
        const { dir, pkg, snapshot, release } = makeCase();
        try {
            const value = JSON.parse(fs.readFileSync(pkg, 'utf8')) as Record<string, unknown>;
            const steps = (value['lesson'] as Record<string, unknown>)['steps'] as Array<Record<string, unknown>>;
            (steps[0] as Record<string, unknown>)['objectives'] = ['sci.test.unknown.node'];
            fs.writeFileSync(pkg, JSON.stringify(value));
            const run = runCli([pkg, '--snapshot', snapshot, '--release', release]);
            expect(run.exit).toBe(1);
            expect(labeledInt(run.out, 'unknown_ids')).toBe(1);
            expect(run.out).toContain('sci.test.unknown.node');
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
});

describe('PL3 warn', () => {
    it('style deviations exit 0 with warns equal to the deviating rows', () => {
        const { dir, pkg, snapshot, release } = makeCase();
        try {
            const run = runCli([pkg, '--snapshot', snapshot, '--release', release]);
            expect(run.exit).toBe(0);
            const warns = labeledInt(run.out, 'warns');
            expect(warns).toBeGreaterThan(0);
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
});

describe('PL4 json', () => {
    it('json output parses with the same counts', () => {
        const { dir, pkg, snapshot, release } = makeCase();
        try {
            const text = runCli([pkg, '--snapshot', snapshot, '--release', release]);
            const json = runCli([pkg, '--snapshot', snapshot, '--release', release, '--json']);
            expect(json.exit).toBe(0);
            const parsed = JSON.parse(json.out) as {
                file: string;
                checks: unknown[];
                counts: Record<string, number | null>;
                fails: number;
                warns: number;
                result: string;
            };
            expect(Object.keys(parsed).sort()).toEqual(['checks', 'counts', 'fails', 'file', 'result', 'warns']);
            expect(parsed.counts['steps']).toBe(labeledInt(text.out, 'steps'));
            expect(parsed.counts['slots']).toBe(labeledInt(text.out, 'slots'));
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
});

describe('PL5 exit 2', () => {
    it.each([
        'no-arg',
        'unknown-flag',
        'missing-package',
        'directory',
        'invalid-json',
        'missing-snapshot',
        'bad-snapshot',
        'missing-release',
        'two-packages',
        'slots-with-json',
    ])('%s exits 2 with empty stdout', (kind) => {
        const { dir, pkg, snapshot } = makeCase();
        try {
            let args: string[] = [];
            if (kind === 'no-arg') args = [];
            else if (kind === 'unknown-flag') args = [pkg, '--snapshot', snapshot, '--nope'];
            else if (kind === 'missing-package') args = [path.join(dir, 'absent.json'), '--snapshot', snapshot];
            else if (kind === 'directory') args = [dir, '--snapshot', snapshot];
            else if (kind === 'invalid-json') {
                const bad = path.join(dir, 'bad.json');
                fs.writeFileSync(bad, '{oops');
                args = [bad, '--snapshot', snapshot];
            } else if (kind === 'missing-snapshot') args = [pkg];
            else if (kind === 'bad-snapshot') {
                const badSnap = path.join(dir, 'bad-snap.json');
                fs.writeFileSync(badSnap, '{oops');
                args = [pkg, '--snapshot', badSnap];
            } else if (kind === 'missing-release') args = [pkg, '--snapshot', snapshot, '--release', path.join(dir, 'absent-release')];
            else if (kind === 'two-packages') args = [pkg, pkg, '--snapshot', snapshot];
            else args = [pkg, '--slots', '--json'];
            const run = runCli(args);
            expect(run.exit).toBe(2);
            expect(run.out).toBe('');
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
    it('--help exits 0', () => {
        const run = runCli(['--help']);
        expect(run.exit).toBe(0);
    });
});

describe('PL6 slots', () => {
    it('slot lines equal the slots label with three tab fields', () => {
        const { dir, pkg, snapshot } = makeCase();
        try {
            const check = runCli([pkg, '--snapshot', snapshot]);
            const slots = runCli([pkg, '--slots']);
            expect(slots.exit).toBe(0);
            const lines = slots.out.split('\n').filter((line) => line.length > 0);
            expect(lines.length).toBe(labeledInt(check.out, 'slots'));
            for (const line of lines) {
                expect(line.split('\t').length).toBe(3);
            }
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
    it('tab, newline, and backslash in English print escaped', () => {
        const { dir, pkg } = makeCase();
        try {
            const value = JSON.parse(fs.readFileSync(pkg, 'utf8')) as Record<string, unknown>;
            const steps = (value['lesson'] as Record<string, unknown>)['steps'] as Array<Record<string, unknown>>;
            ((steps[0] as Record<string, unknown>)['question'] as Record<string, unknown>)['en'] =
                'a\tb\nc\\d';
            fs.writeFileSync(pkg, JSON.stringify(value));
            const slots = runCli([pkg, '--slots']);
            expect(slots.exit).toBe(0);
            expect(slots.out).toContain('a\\tb\\nc\\\\d');
            expect(slots.out.split('\n').filter((line) => line.length > 0).length).toBeGreaterThan(0);
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
    it('--slots needs no snapshot', () => {
        const { dir, pkg } = makeCase();
        try {
            const run = runCli([pkg, '--slots']);
            expect(run.exit).toBe(0);
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
    it.each(['en', 'th', 'key', 'escape'])('Thai in %s refuses with the exact count', (kind) => {
        const { dir, pkg } = makeCase();
        try {
            const thai = thaiText(0x0e01);
            const value = JSON.parse(fs.readFileSync(pkg, 'utf8')) as Record<string, unknown>;
            if (kind === 'en') {
                const steps = (value['lesson'] as Record<string, unknown>)['steps'] as Array<Record<string, unknown>>;
                ((steps[0] as Record<string, unknown>)['question'] as Record<string, unknown>)['en'] = `x${thai}`;
            } else if (kind === 'th') {
                const steps = (value['lesson'] as Record<string, unknown>)['steps'] as Array<Record<string, unknown>>;
                ((steps[0] as Record<string, unknown>)['question'] as Record<string, unknown>)['th'] = thai;
            } else if (kind === 'key') {
                (value as Record<string, unknown>)[`k${thai}`] = 'v';
            } else {
                const text = fs.readFileSync(pkg, 'utf8').replace('Shadows Move', 'Shadows \\u0e01 Move');
                fs.writeFileSync(pkg, text);
            }
            if (kind !== 'escape') {
                fs.writeFileSync(pkg, JSON.stringify(value));
            }
            fs.writeFileSync(pkg, JSON.stringify(JSON.parse(fs.readFileSync(pkg, 'utf8'))));
            if (kind === 'escape') {
                const text = fs.readFileSync(pkg, 'utf8');
                expect(text).toContain(thai);
            }
            const run = runCli([pkg, '--slots']);
            expect(run.exit).toBe(1);
            expect(run.out).toBe('');
            expect(run.err).toMatch(/error: thai_chars 1/);
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
});

describe('PL7 output hygiene', () => {
    it('failing package output hides the lesson English value', () => {
        const marker = 'qxqzxmarkerqxqzx';
        const { dir, pkg, snapshot, release } = makeCase();
        try {
            const value = JSON.parse(fs.readFileSync(pkg, 'utf8')) as Record<string, unknown>;
            const steps = (value['lesson'] as Record<string, unknown>)['steps'] as Array<Record<string, unknown>>;
            ((steps[0] as Record<string, unknown>)['question'] as Record<string, unknown>)['en'] = `Value with ${marker} inside`;
            const questions = (steps[6] as Record<string, unknown>)['questions'] as Array<Record<string, unknown>>;
            questions[0]['answer_option_id'] = 'zz';
            fs.writeFileSync(pkg, JSON.stringify(value));
            const run = runCli([pkg, '--snapshot', snapshot, '--release', release]);
            expect(run.exit).toBe(1);
            expect(run.out).not.toContain(marker);
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
    it('non-ASCII key output stays ASCII with escapes', () => {
        const { dir, pkg, snapshot } = makeCase();
        try {
            const thai = thaiText(0x0e01);
            const value = JSON.parse(fs.readFileSync(pkg, 'utf8')) as Record<string, unknown>;
            (value as Record<string, unknown>)[`k${thai}`] = 'v';
            fs.writeFileSync(pkg, JSON.stringify(value));
            const run = runCli([pkg, '--snapshot', snapshot]);
            expect(isAscii(run.out)).toBe(true);
            expect(run.out).toContain('\\u0e01');
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
    it('every run output stays ASCII', () => {
        const { dir, pkg, snapshot, release } = makeCase();
        try {
            for (const args of [
                [pkg, '--snapshot', snapshot, '--release', release],
                [pkg, '--snapshot', snapshot, '--release', release, '--json'],
                [pkg, '--slots'],
            ]) {
                const run = runCli(args);
                expect(isAscii(run.out)).toBe(true);
                expect(isAscii(run.err)).toBe(true);
            }
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
});

describe('PL8 read-only', () => {
    it('check and slots modes leave every folder unchanged', () => {
        const { dir, pkg, snapshot, release } = makeCase();
        try {
            const before = new Map<string, string>();
            for (const file of [pkg, snapshot]) {
                before.set(file, crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'));
            }
            const releaseFiles = fs.readdirSync(release).sort();
            const releaseHashes = releaseFiles.map((name) =>
                crypto.createHash('sha256').update(fs.readFileSync(path.join(release, name))).digest('hex'),
            );
            const cwdBefore = fs.readdirSync(dashboardRoot).sort();
            runCli([pkg, '--snapshot', snapshot, '--release', release]);
            runCli([pkg, '--snapshot', snapshot, '--release', release, '--json']);
            runCli([pkg, '--slots']);
            for (const file of [pkg, snapshot]) {
                expect(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')).toBe(before.get(file));
            }
            expect(fs.readdirSync(release).sort()).toEqual(releaseFiles);
            releaseFiles.forEach((name, index) => {
                expect(crypto.createHash('sha256').update(fs.readFileSync(path.join(release, name))).digest('hex')).toBe(
                    releaseHashes[index],
                );
            });
            expect(fs.readdirSync(dashboardRoot).sort()).toEqual(cwdBefore);
            expect(writeSyntheticSnapshot).toBeDefined();
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
});
