// @vitest-environment node
import { describe, it, expect, afterAll } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import * as hide from '../scripts/hide-library-articles';
import { parseHideIds, planHide, assertRowCount, HIDE_SQL, type MappedRow } from '../scripts/hide-library-articles';

/** Tests for `dashboard/scripts/hide-library-articles.ts` (track reading_content_tags_20261127, Task 4.6). Synthetic ids only. */

const legacy = (i: number) => `c${String(i).padStart(24, '0')}`;
const uuid = (i: number) => `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`;
const ids132 = Array.from({ length: 132 }, (_, i) => legacy(i + 1)).sort();
const rows = (n: number, draft: (i: number) => boolean = () => false): MappedRow[] =>
    Array.from({ length: n }, (_, i) => ({ legacyId: legacy(i + 1), newId: uuid(i + 1), isDraft: draft(i + 1), raLevel: 3 }));

const TRACK_ID = 'reading_content_tags_20261127';
const REPO_ROOT = path.resolve(__dirname, '..', '..');

/**
 * Finds the track folder in the live tracks tree or, after closeout, in the archive.
 * @returns The path of the track folder.
 */
function trackDir(): string {
    const live = path.join(REPO_ROOT, 'measure', 'tracks', TRACK_ID);
    if (fs.existsSync(live)) return live;
    const archived = path.join(REPO_ROOT, 'measure', 'archive', TRACK_ID);
    if (fs.existsSync(archived)) return archived;
    throw new Error(`track folder not found: ${TRACK_ID}`);
}

describe('parseHideIds', () => {
    it('reads the id column of a CSV and sorts', () => {
        const csv = `level,id,title\n1,${legacy(2)},B\n1,${legacy(1)},A\n`;
        expect(parseHideIds(csv)).toEqual([legacy(1), legacy(2)]);
    });
    it('reads a JSON array', () => {
        expect(parseHideIds(JSON.stringify([legacy(5), legacy(4)]))).toEqual([legacy(4), legacy(5)]);
    });
    it('refuses a duplicate, a non-legacy id, and an empty list', () => {
        expect(() => parseHideIds(JSON.stringify([legacy(1), legacy(1)]))).toThrow(/duplicate/);
        expect(() => parseHideIds(JSON.stringify([uuid(1)]))).toThrow(/not a legacy id/);
        expect(() => parseHideIds('[]')).toThrow(/no ids/);
        expect(() => parseHideIds('level,title\n1,A')).toThrow(/no "id" column/);
    });
});

describe('planHide', () => {
    it('plans exactly the 132 rows', () => {
        const plan = planHide(ids132, rows(132));
        expect(plan.ok).toBe(true);
        expect(plan.found).toBe(132);
        expect(plan.toHide).toHaveLength(132);
        expect(plan.expectedRowCount).toBe(132);
        expect(new Set(plan.toHide)).toEqual(new Set(rows(132).map((r) => r.newId)));
    });
    it('refuses an unexpected id', () => {
        const extra: MappedRow = { legacyId: legacy(999), newId: uuid(999), isDraft: false, raLevel: 3 };
        const plan = planHide(ids132, [...rows(132), extra]);
        expect(plan.ok).toBe(false);
        expect(plan.unexpected).toEqual([legacy(999)]);
        expect(plan.toHide).not.toContain(uuid(999));
    });
    it('refuses when an id is not found', () => {
        const plan = planHide(ids132, rows(131));
        expect(plan.ok).toBe(false);
        expect(plan.notFound).toEqual([legacy(132)]);
    });
    it('refuses a level mismatch and a duplicate mapping', () => {
        const levels = new Map(ids132.map((i) => [i, 3] as [string, number]));
        levels.set(legacy(7), 5);
        expect(planHide(ids132, rows(132), levels).levelMismatch).toEqual([legacy(7)]);
        const dup = [...rows(132), { legacyId: legacy(1), newId: uuid(500), isDraft: false, raLevel: 3 }];
        expect(planHide(ids132, dup).ok).toBe(false);
    });
    it('is idempotent: rows hidden already are left out', () => {
        const all = planHide(ids132, rows(132, () => true));
        expect(all.ok).toBe(true);
        expect(all.toHide).toEqual([]);
        expect(all.expectedRowCount).toBe(0);
        expect(all.alreadyHidden).toHaveLength(132);
        const some = planHide(ids132, rows(132, (i) => i <= 10));
        expect(some.expectedRowCount).toBe(122);
        expect(some.alreadyHidden).toHaveLength(10);
    });
});

describe('the write', () => {
    it('refuses a row count mismatch', () => {
        expect(() => assertRowCount(132, 131)).toThrow(/rolled back/);
        expect(() => assertRowCount(132, null)).toThrow(/rolled back/);
        expect(() => assertRowCount(132, 132)).not.toThrow();
    });
    it('sets one flag and never deletes', () => {
        expect(HIDE_SQL).toMatch(/^update articles set is_draft = true where id = any\(\$1::uuid\[\]\) and is_draft = false$/);
        const src = fs.readFileSync(path.join(__dirname, '../scripts/hide-library-articles.ts'), 'utf8');
        expect(src).not.toMatch(/\bdelete\s+from\b/i);
        expect(src).not.toMatch(/\btruncate\b/i);
        expect(src).not.toMatch(/\balter\s+table\b/i);
        expect(src.match(/\bupdate articles set\b/gi)?.length).toBe(2); // HIDE_SQL and the restore SQL line
    });
});

describe('the data file', () => {
    it('holds the 132 hide ids of the prune proposal, sorted', () => {
        const track = trackDir();
        const ids = parseHideIds(fs.readFileSync(path.join(track, 'hide-ids.json'), 'utf8'));
        const proposal = JSON.parse(fs.readFileSync(path.join(track, 'prune-proposal.json'), 'utf8')) as { keep: { id: string }[]; hide: { id: string }[] };
        expect(ids).toHaveLength(132);
        expect(ids).toEqual(proposal.hide.map((h) => h.id).sort());
        expect(proposal.keep.filter((k) => ids.includes(k.id))).toEqual([]);
        expect(proposal.keep.length + ids.length).toBe(571);
    });
});

/*
 * Review B remediation (Task 4.7 and round 2 F4). applyHide must read the mapped rows
 * inside the transaction with FOR UPDATE, so a concurrent level change is caught.
 * The recording client serves that locked read and records every command.
 * No database, secret, or network is used.
 */

const APPROVED_IDS_SHA256 = 'e5ff91fd6268068e8c8d8d102b56c3a092b8f4e9d4a1401e1cd0096540369a53';
const TRACK_DIR = trackDir();

interface LockedRow {
    legacy_id: string;
    new_id: string;
    is_draft: boolean;
    ra_level: number | null;
}
interface QueryResult {
    rows: unknown[];
    rowCount: number | null;
}
interface HideClient {
    query(sql: string, params?: unknown[]): Promise<QueryResult>;
}
type AssertIds = (buf: Buffer | string) => void;
type AssertDatabase = (name: string) => void;
type ApplyHide = (client: HideClient, ids: string[], levels?: Map<string, number>) => Promise<number>;
type ResolveTrackDir = (repoRoot: string) => string;

/**
 * Returns a named export that Green added, or fails with a clear reason.
 * @param name The export name.
 * @returns The exported function.
 */
function requiredExport<T>(name: string): T {
    const fn = (hide as unknown as Record<string, unknown>)[name];
    if (typeof fn !== 'function') throw new Error(`missing required export ${name} (Green Task 4.8 or 4.10)`);
    return fn as T;
}

/**
 * Builds locked rows that match the plan fixture.
 * @param n The number of rows.
 * @param changedIndex The row index whose level changes, or -1 for no change.
 * @returns The rows as returned by a locked SELECT.
 */
function lockedRows(n: number, changedIndex = -1): LockedRow[] {
    return rows(n).map((r, i) => ({
        legacy_id: r.legacyId,
        new_id: r.newId,
        is_draft: r.isDraft,
        ra_level: i === changedIndex ? 5 : r.raLevel,
    }));
}

/**
 * Builds a pg-like client that records commands and serves the locked read.
 * @param options.updateRowCount The UPDATE row count; 132 by default.
 * @param options.lockedRows The rows returned by the locked SELECT; the plan fixture by default.
 * @returns The client and the commands it recorded.
 */
function recordingClient(options: { updateRowCount?: number; lockedRows?: LockedRow[] } = {}): { client: HideClient; calls: string[] } {
    const calls: string[] = [];
    const updateRowCount = options.updateRowCount ?? 132;
    const locked = options.lockedRows ?? lockedRows(132);
    const client: HideClient = {
        async query(sql: string): Promise<QueryResult> {
            const command = sql.trim().split(/\s+/)[0].toLowerCase();
            calls.push(command);
            if (command === 'begin' || command === 'commit' || command === 'rollback') return { rows: [], rowCount: null };
            if (command === 'select') {
                if (!/for\s+update/i.test(sql)) throw new Error(`locked read must use FOR UPDATE: ${sql}`);
                return { rows: locked, rowCount: null };
            }
            if (command === 'update') return { rows: [], rowCount: updateRowCount };
            throw new Error(`unexpected query: ${sql}`);
        },
    };
    return { client, calls };
}

describe('apply-path guards (Review B F1)', () => {
    it('refuses an ids file with a different sha256 even when the ids agree with the inventory', () => {
        const assertApprovedIds = requiredExport<AssertIds>('assertApprovedIds');
        const proposal = JSON.parse(fs.readFileSync(path.join(TRACK_DIR, 'prune-proposal.json'), 'utf8')) as { hide: { id: string }[] };
        const approvedIds = parseHideIds(fs.readFileSync(path.join(TRACK_DIR, 'hide-ids.json'), 'utf8'));
        const sameIds = `id\n${approvedIds.join('\n')}\n`;
        expect(parseHideIds(sameIds)).toEqual(approvedIds);
        expect(parseHideIds(sameIds)).toEqual(proposal.hide.map((h) => h.id).sort());
        expect(createHash('sha256').update(sameIds).digest('hex')).not.toBe(APPROVED_IDS_SHA256);
        expect(() => assertApprovedIds(sameIds)).toThrow(/approved ids/i);
    });

    it('accepts the committed approved ids file', () => {
        const assertApprovedIds = requiredExport<AssertIds>('assertApprovedIds');
        const approved = fs.readFileSync(path.join(TRACK_DIR, 'hide-ids.json'));
        expect(createHash('sha256').update(approved).digest('hex')).toBe(APPROVED_IDS_SHA256);
        expect(() => assertApprovedIds(approved)).not.toThrow();
    });

    it('refuses a target database other than primary_v2', () => {
        const assertTargetDatabase = requiredExport<AssertDatabase>('assertTargetDatabase');
        expect(() => assertTargetDatabase('primary_v2')).not.toThrow();
        for (const name of ['primary_v1', 'postgres', 'PRIMARY_V2', '']) {
            expect(() => assertTargetDatabase(name)).toThrow(/primary_v2/i);
        }
    });
});

describe('apply transaction with a mocked client (Review B F3 and F4)', () => {
    it('rolls back and never commits or deletes when the UPDATE row count differs from the plan', async () => {
        const applyHide = requiredExport<ApplyHide>('applyHide');
        const { client, calls } = recordingClient({ updateRowCount: 131 });
        await expect(applyHide(client, ids132)).rejects.toThrow(/row count/i);
        expect(calls).toEqual(['begin', 'select', 'update', 'rollback']);
        expect(calls).not.toContain('commit');
        expect(calls).not.toContain('delete');
    });

    it('commits when the UPDATE row count matches the plan', async () => {
        const applyHide = requiredExport<ApplyHide>('applyHide');
        const { client, calls } = recordingClient({ updateRowCount: 132 });
        await expect(applyHide(client, ids132)).resolves.toBe(132);
        expect(calls).toEqual(['begin', 'select', 'update', 'commit']);
        expect(calls).not.toContain('delete');
    });

    it('refuses when the locked read finds 131 rows', async () => {
        const applyHide = requiredExport<ApplyHide>('applyHide');
        const { client, calls } = recordingClient({ lockedRows: lockedRows(131) });
        await expect(applyHide(client, ids132)).rejects.toThrow(/not found/i);
        expect(calls).toEqual(['begin', 'select', 'rollback']);
        expect(calls).not.toContain('update');
        expect(calls).not.toContain('commit');
        expect(calls).not.toContain('delete');
    });

    it('refuses when a locked row has a changed level', async () => {
        const applyHide = requiredExport<ApplyHide>('applyHide');
        const levels = new Map(ids132.map((i) => [i, 3] as [string, number]));
        const { client, calls } = recordingClient({ lockedRows: lockedRows(132, 6) });
        await expect(applyHide(client, ids132, levels)).rejects.toThrow(/level/i);
        expect(calls).toEqual(['begin', 'select', 'rollback']);
        expect(calls).not.toContain('update');
        expect(calls).not.toContain('commit');
        expect(calls).not.toContain('delete');
    });
});

describe('track folder resolution after closeout (final acceptance F2)', () => {
    const roots: string[] = [];

    /**
     * Creates a temporary fake repo root outside the repository.
     * @returns The root path.
     */
    const makeRoot = (): string => {
        const root = fs.mkdtempSync(path.join(os.tmpdir(), 'p49-track-'));
        roots.push(root);
        return root;
    };

    afterAll(() => {
        for (const root of roots) fs.rmSync(root, { recursive: true, force: true });
    });

    it('returns the archive folder when the tracks folder is gone', () => {
        const resolve = requiredExport<ResolveTrackDir>('resolveTrackDir');
        const root = makeRoot();
        const archive = path.join(root, 'measure', 'archive', TRACK_ID);
        fs.mkdirSync(archive, { recursive: true });
        expect(resolve(root)).toBe(archive);
    });

    it('returns the tracks folder when it exists', () => {
        const resolve = requiredExport<ResolveTrackDir>('resolveTrackDir');
        const root = makeRoot();
        const live = path.join(root, 'measure', 'tracks', TRACK_ID);
        fs.mkdirSync(live, { recursive: true });
        expect(resolve(root)).toBe(live);
    });

    it('prefers the tracks folder when both folders exist', () => {
        const resolve = requiredExport<ResolveTrackDir>('resolveTrackDir');
        const root = makeRoot();
        const live = path.join(root, 'measure', 'tracks', TRACK_ID);
        const archive = path.join(root, 'measure', 'archive', TRACK_ID);
        fs.mkdirSync(live, { recursive: true });
        fs.mkdirSync(archive, { recursive: true });
        expect(resolve(root)).toBe(live);
    });

    it('throws a named error when neither folder exists', () => {
        const resolve = requiredExport<ResolveTrackDir>('resolveTrackDir');
        const root = makeRoot();
        expect(() => resolve(root)).toThrow(/track folder/i);
    });
});
