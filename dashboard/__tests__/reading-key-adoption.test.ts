// @vitest-environment node
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { describe, it, expect } from 'vitest';
import { LessonPackageSchema, type LessonPackage } from '../lib/lesson-package/schema';
import { tagExportEntry, type VocabNode } from '../lib/lesson-package/tag-export';
import { checkPackage, type PackageCheckContext } from '../lib/lesson-package/checks';
import { fixtureIndex, fixturePackage, FIXTURE_PROFILE, FIXTURE_SHAPE } from './fixtures/lesson-package-fixture';

/**
 * The D3 objective key of the Reading levels 1 to 6 (track reading_content_tags_20261127, Phase 1).
 * The Workbooks copy is committed at `docs/content-plans/data/reading-objectives-l1-6.snapshot.json`
 * with the sha256 of the published file. The published file is read only:
 * `/home/daniebo/Desktop/mastery-advantage/english/reading-levels/reading-objectives-l1-6.json`.
 */

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SNAPSHOT_FILE = path.join(REPO_ROOT, 'docs', 'content-plans', 'data', 'reading-objectives-l1-6.snapshot.json');

/**
 * The sha256 of the published key file at Mastery commit 1964725, which holds the approved Thai titles.
 * Phase 5 replaces the Phase 1 pin 93293897...a67e: the committed snapshot is now a byte copy of the published file.
 */
const SOURCE_SHA256 = '3535bb2b307f025c85376526c48b19359813b18b6cfecdb7766108c9bda6d987';
const THAI = /[\u0e00-\u0e7f]/;
const SNAPSHOT_SCHEMA = 'reading-objectives-l1-6.v1';

interface KeyRow {
    id: string;
    nodeId: string;
    gse: number;
    band: string;
    skill: string;
    audience: string;
    groupId: string | null;
    titleEn: string;
    titleTh: string | null;
}

interface KeySnapshot {
    schemaVersion: string;
    sources: Record<string, { path: string; sha256: string }>;
    rows: KeyRow[];
}

/** Reads the committed snapshot. A missing file fails the test with its path. */
function snapshot(): KeySnapshot {
    expect(fs.existsSync(SNAPSHOT_FILE), `missing committed snapshot: ${path.relative(REPO_ROOT, SNAPSHOT_FILE)}`).toBe(true);
    return JSON.parse(fs.readFileSync(SNAPSHOT_FILE, 'utf8')) as KeySnapshot;
}

const VOCAB = new Map<string, VocabNode>();

/** The check context of a fixture package with the given known objective ids. */
function checkContext(objectiveIds: Set<string>): PackageCheckContext {
    return { index: fixtureIndex, prior: [], profile: FIXTURE_PROFILE, shape: FIXTURE_SHAPE, objectiveIds };
}

/** A parsed fixture package, safe to change in a test. */
function parsed(): LessonPackage {
    return LessonPackageSchema.parse(fixturePackage());
}

/** Sets every objective of the fixture to one id, so only that id is in play. */
function tagAll(pkg: LessonPackage, ids: string[]): void {
    pkg.tags.targetObjectives = [...ids];
    for (const q of [...pkg.bank.mcq, ...pkg.bank.saq, ...pkg.bank.laq]) q.objectives = [...ids];
}

/** The tags check of a report, or `undefined` when the package did not parse. */
function tagsCheck(pkg: LessonPackage, objectiveIds: Set<string>) {
    return checkPackage(pkg, checkContext(objectiveIds)).checks.find((c) => c.id === 'tags');
}

describe('reading key snapshot', () => {
    it('commits the published key with its schema, its pinned file sha256, and its 258 unique rows', () => {
        const snap = snapshot();
        expect(snap.schemaVersion).toBe(SNAPSHOT_SCHEMA);
        const digest = crypto.createHash('sha256').update(fs.readFileSync(SNAPSHOT_FILE)).digest('hex');
        expect(digest === SOURCE_SHA256, `snapshot file sha256 ${digest.slice(0, 8)}, expected ${SOURCE_SHA256.slice(0, 8)}`).toBe(true);
        expect(Object.keys(snap.sources).sort()).toEqual(['gseAll', 'gseGraph', 'workbooksKeys']);
        const ids = snap.rows.map((r) => r.id);
        expect(new Set(ids).size).toBe(ids.length);
        expect(ids).toHaveLength(258);
        expect(ids.filter((id) => id.startsWith('R')).length).toBe(145);
        expect(ids.filter((id) => id.startsWith('AR'))).toHaveLength(48);
        expect(ids.filter((id) => id.startsWith('AL'))).toHaveLength(65);
    });

    it('holds the published rows: the same id set, the same node ids, and a Thai title in each', () => {
        const snap = snapshot();
        const ids = new Set(snap.rows.map((r) => r.id));
        for (const id of ['R22.2', 'AR22.1', 'AL22.1']) expect(ids.has(id), `missing id ${id}`).toBe(true);
        for (const r of snap.rows) {
            expect(r.nodeId, `${r.id}: nodeId`).toMatch(/^english\.gse\.skill\./);
            expect(r.gse, `${r.id}: gse`).toBeGreaterThanOrEqual(22);
            expect(r.gse, `${r.id}: gse`).toBeLessThanOrEqual(42);
            expect(['Reading', 'Listening']).toContain(r.skill);
            expect(['adult', 'young']).toContain(r.audience);
            expect(typeof r.titleTh === 'string' && THAI.test(r.titleTh), `${r.id}: titleTh must be a string with a Thai character`).toBe(true);
        }
    });
});

describe('adult reading and listening ids', () => {
    it('accepts an AR id and an AL id in the schema, the tag export, and the checks', () => {
        const snap = snapshot();
        const ar = snap.rows.find((r) => r.id.startsWith('AR'))?.id;
        const al = snap.rows.find((r) => r.id.startsWith('AL'))?.id;
        expect(ar, 'the snapshot holds no AR id').toBeTruthy();
        expect(al, 'the snapshot holds no AL id').toBeTruthy();
        const keyIds = new Set(snap.rows.map((r) => r.id));

        const pkg = parsed();
        pkg.tags.targetObjectives = [ar as string];
        pkg.tags.supportingObjectives = [al as string];
        for (const q of [...pkg.bank.mcq, ...pkg.bank.saq, ...pkg.bank.laq]) q.objectives = [ar as string];

        const schema = LessonPackageSchema.safeParse(pkg);
        expect(schema.success, schema.success ? '' : JSON.stringify(schema.error.issues)).toBe(true);

        const { entry, problems } = tagExportEntry(pkg, keyIds, VOCAB);
        expect(problems).toEqual([]);
        expect(entry.articleObjectives).toEqual([
            { shortId: ar, role: 'target' },
            { shortId: al, role: 'supporting' },
        ]);

        expect(tagsCheck(pkg, keyIds)).toMatchObject({ id: 'tags', status: 'pass' });
    });

    it('rejects an adult id that the snapshot does not list, in each of the three', () => {
        const unknown = 'AR30.99';
        const pkg = parsed();
        tagAll(pkg, [unknown]);

        // The schema first: it is the part that the key data must now constrain.
        const schema = LessonPackageSchema.safeParse(pkg);
        expect(schema.success, `${unknown} must fail the package schema`).toBe(false);

        const snap = snapshot();
        const keyIds = new Set(snap.rows.map((r) => r.id));
        expect(keyIds.has(unknown), `${unknown} must stay out of the snapshot`).toBe(false);

        const { problems } = tagExportEntry(pkg, keyIds, VOCAB);
        expect(problems.some((p) => p.includes(unknown)), problems.join('; ')).toBe(true);

        const report = checkPackage(pkg, checkContext(keyIds));
        expect(report.checks.some((c) => c.status === 'fail'), JSON.stringify(report.checks)).toBe(true);
    });
});

describe('young reading ids', () => {
    it('keeps a young R id unchanged: in the snapshot, in the old key, and in the schema', () => {
        const snap = snapshot();
        const youngInSnapshot = 'R22.2';
        const youngOldKey = 'R10.2';
        const snapshotIds = new Set(snap.rows.map((r) => r.id));
        expect(snapshotIds.has(youngInSnapshot), `${youngInSnapshot} must be in the snapshot`).toBe(true);
        expect(snapshotIds.has(youngOldKey), `${youngOldKey} must stay outside the snapshot`).toBe(false);
        const keyIds = new Set([...snapshotIds, youngOldKey]);

        const pkg = parsed();
        pkg.tags.targetObjectives = [youngInSnapshot];
        pkg.tags.supportingObjectives = [youngOldKey];
        for (const q of [...pkg.bank.mcq, ...pkg.bank.saq, ...pkg.bank.laq]) q.objectives = [youngInSnapshot];

        const schema = LessonPackageSchema.safeParse(pkg);
        expect(schema.success, schema.success ? '' : JSON.stringify(schema.error.issues)).toBe(true);

        const { problems } = tagExportEntry(pkg, keyIds, VOCAB);
        expect(problems).toEqual([]);
        expect(tagsCheck(pkg, keyIds)).toMatchObject({ id: 'tags', status: 'pass' });

        const oldOnly = parsed();
        tagAll(oldOnly, [youngOldKey]);
        expect(LessonPackageSchema.safeParse(oldOnly).success).toBe(true);
    });
});
