// @vitest-environment node
import crypto from 'crypto';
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
const PUBLISHED_FILE = path.resolve(OBJECTIVE_KEY_DIR, '..', '..', '..', '..', 'mastery-advantage', 'english', 'reading-levels', 'reading-objectives-l1-6.json');
const GRAPHS = {
    gse: { file: 'gse.json', commit: 'aaa1111', commitDate: '2026-05-20', sha256: 'f0' },
    vocabulary: { file: 'vocab.json', commit: 'bbb2222', commitDate: '2026-08-11', sha256: 'e1' },
};

interface Snapshot {
    schemaVersion: string;
    source: { sha256: string };
    rowsSha256: string;
    rows: Record<string, unknown>[];
}

interface PublishedKey {
    schemaVersion: string;
    rows: Record<string, unknown>[];
}

function snapshot(): Snapshot {
    return JSON.parse(fs.readFileSync(SNAPSHOT_FILE, 'utf8')) as Snapshot;
}

/** One row without the Thai title, which belongs to the Mastery repository. */
function withoutTitleTh(row: Record<string, unknown>): Record<string, unknown> {
    const fields = { ...row };
    delete fields.titleTh;
    return fields;
}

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
    it('records the sha256 of its rows, and a changed row fails', () => {
        const snap = snapshot();
        const hash = (rows: unknown[]) => crypto.createHash('sha256').update(JSON.stringify(rows)).digest('hex');
        expect(hash(snap.rows)).toBe(snap.rowsSha256);
        const changed = JSON.parse(JSON.stringify(snap.rows)) as { titleEn: string }[];
        changed[0].titleEn += '!';
        expect(hash(changed)).not.toBe(snap.rowsSha256);
    });

    it.skipIf(!fs.existsSync(PUBLISHED_FILE))('holds every published row field except titleTh and keeps the snapshot Thai-free', () => {
        const published = JSON.parse(fs.readFileSync(PUBLISHED_FILE, 'utf8')) as PublishedKey;
        const snap = snapshot();
        expect(published.schemaVersion).toBe(snap.schemaVersion);
        expect(published.rows.map(withoutTitleTh)).toEqual(snap.rows.map(withoutTitleTh));
        for (const row of snap.rows) expect(row.titleTh, String(row.id)).toBeNull();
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
