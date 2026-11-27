// @vitest-environment node
import crypto from 'crypto';
import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { describe, it, expect } from 'vitest';
import { LessonPackageSchema, type LessonPackage } from '../lib/lesson-package/schema';
import { OBJECTIVE_KEY_DIR, loadObjectiveIds } from '../lib/lesson-package/files';
import { READING_KEY_ROWS, READING_KEY_SNAPSHOT_FILE, adultKeyObjectives, isAllowedObjectiveId } from '../lib/lesson-package/reading-key';
import { buildTagExport } from '../lib/lesson-package/tag-export';
import { fixturePackage } from './fixtures/lesson-package-fixture';

/**
 * Implementation-owned tests of the reading key snapshot (track reading_content_tags_20261127, Phase 1).
 * They cover the recorded hash (spec FR-1.5), the loader, and the tag file header (spec FR-1.4).
 */

const SNAPSHOT_FILE = path.join(OBJECTIVE_KEY_DIR, READING_KEY_SNAPSHOT_FILE);
const MASTERY_REPO = path.resolve(OBJECTIVE_KEY_DIR, '..', '..', '..', '..', 'mastery-advantage');
const MASTERY_COMMIT = '1964725';
const GRAPHS = {
    gse: { file: 'gse.json', commit: 'aaa1111', commitDate: '2026-05-20', sha256: 'f0' },
    vocabulary: { file: 'vocab.json', commit: 'bbb2222', commitDate: '2026-08-11', sha256: 'e1' },
};

interface Snapshot {
    schemaVersion: string;
    rows: Record<string, unknown>[];
}

interface PublishedKey {
    schemaVersion: string;
    rows: Record<string, unknown>[];
}

function snapshot(): Snapshot {
    return JSON.parse(fs.readFileSync(SNAPSHOT_FILE, 'utf8')) as Snapshot;
}

/**
 * The published key file at Mastery commit 1964725, read from the git object, or `null` when the Mastery checkout
 * or the commit is absent. Phase 5 adopts the approved Thai titles: the snapshot equals this file in every field.
 */
function publishedRaw(): string | null {
    try {
        const file = 'english/reading-levels/reading-objectives-l1-6.json';
        return execFileSync('git', ['-C', MASTERY_REPO, 'show', `${MASTERY_COMMIT}:${file}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
    } catch {
        return null;
    }
}

const PUBLISHED_RAW = publishedRaw();

/** A parsed fixture package that carries the given target objectives on the article and every question. */
function tagged(ids: string[]): LessonPackage {
    const p = LessonPackageSchema.parse(fixturePackage());
    p.tags.targetObjectives = [...ids];
    p.tags.supportingObjectives = [];
    p.tags.glossedNodes = [];
    p.tags.recycledNodes = [];
    for (const q of [...p.bank.mcq, ...p.bank.saq, ...p.bank.laq]) q.objectives = [...ids];
    return p;
}

describe('snapshot hash', () => {
    it.skipIf(PUBLISHED_RAW === null)(`has the rows digest of the published key at Mastery commit ${MASTERY_COMMIT}, and a changed row fails (skipped when the Mastery checkout or commit is absent)`, () => {
        const published = JSON.parse(PUBLISHED_RAW as string) as PublishedKey;
        const snap = snapshot();
        const hash = (rows: unknown[]) => crypto.createHash('sha256').update(JSON.stringify(rows)).digest('hex');
        expect(hash(snap.rows) === hash(published.rows), 'the snapshot rows digest differs from the published rows digest').toBe(true);
        const changedEn = JSON.parse(JSON.stringify(published.rows)) as { titleEn: string }[];
        changedEn[0].titleEn += '!';
        expect(hash(changedEn)).not.toBe(hash(published.rows));
        const changedTh = JSON.parse(JSON.stringify(published.rows)) as { titleTh: string | null }[];
        changedTh[0].titleTh = null;
        expect(hash(changedTh)).not.toBe(hash(published.rows));
    });

    it.skipIf(PUBLISHED_RAW === null)(`holds every published row field including titleTh (skipped when the Mastery checkout or commit ${MASTERY_COMMIT} is absent)`, () => {
        const published = JSON.parse(PUBLISHED_RAW as string) as PublishedKey;
        const snap = snapshot();
        expect(published.schemaVersion).toBe(snap.schemaVersion);
        expect(snap.rows).toHaveLength(published.rows.length);
        const differing = published.rows.filter((row, i) => JSON.stringify(row) !== JSON.stringify(snap.rows[i])).map((row) => String(row.id));
        expect(differing.length === 0, `${differing.length} rows differ from the published key: ${differing.slice(0, 20).join(', ')}`).toBe(true);
    });
});

describe('loadObjectiveIds', () => {
    it('adds the 145 young, 48 AR, and 65 AL ids of the snapshot to the old key ids', () => {
        const ids = loadObjectiveIds();
        for (const r of READING_KEY_ROWS) expect(ids.has(r.id), r.id).toBe(true);
        expect(ids.has('R10.2')).toBe(true);
        expect(ids.has('AR30.99')).toBe(false);
    });

    it('reads only the old key files in a folder without the snapshot', () => {
        expect(loadObjectiveIds(path.join(OBJECTIVE_KEY_DIR, 'no-such-folder')).size).toBe(0);
    });
});

describe('schema rule', () => {
    it('lets a non-adult id pass and stops an adult id outside the snapshot', () => {
        expect(isAllowedObjectiveId('R10.2')).toBe(true);
        expect(isAllowedObjectiveId('L19.1')).toBe(true);
        expect(isAllowedObjectiveId('AL22.1')).toBe(true);
        expect(isAllowedObjectiveId('AL99.9')).toBe(false);
        const bad = LessonPackageSchema.safeParse(tagged(['AL99.9']));
        expect(bad.success).toBe(false);
        expect(JSON.stringify(bad.success ? [] : bad.error.issues)).toContain('objective AL99.9 is not in the reading key snapshot');
    });
});

describe('tag file header', () => {
    const adult = adultKeyObjectives();

    it('has 113 adult entries, none of them young', () => {
        expect(adult).toHaveLength(113);
        expect(adult.every((o) => /^A[RL]/.test(o.id))).toBe(true);
    });

    it('does not list an adult id that no package uses', () => {
        const old = [{ id: 'R17.2', node: 'n.r17', gse: 17, skill: 'Reading', text: 'Can recognise basic nouns.' }];
        const { data, problems } = buildTagExport([tagged(['R17.2'])], old, new Map(), GRAPHS, '2026-11-27T00:00:00.000Z', adult);
        expect(problems).toEqual([]);
        expect(Object.keys(data.objectiveKey)).toEqual(['R17.2']);
    });

    it('lists the adult id that a package uses, and stops one that the snapshot lacks', () => {
        const first = adult[0];
        const used = buildTagExport([tagged([first.id])], [], new Map(), GRAPHS, '2026-11-27T00:00:00.000Z', adult);
        expect(used.problems).toEqual([]);
        expect(used.data.objectiveKey[first.id]).toEqual({ nodeId: first.node, gse: first.gse, skill: first.skill, text: first.text });
        const unknown = buildTagExport([tagged(['AR30.99'])], [], new Map(), GRAPHS, '2026-11-27T00:00:00.000Z', adult);
        expect(unknown.problems.some((p) => p.includes('AR30.99'))).toBe(true);
    });
});
