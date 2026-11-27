// @vitest-environment node
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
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
        const track = path.join(__dirname, '../../measure/tracks/reading_content_tags_20261127');
        const ids = parseHideIds(fs.readFileSync(path.join(track, 'hide-ids.json'), 'utf8'));
        const proposal = JSON.parse(fs.readFileSync(path.join(track, 'prune-proposal.json'), 'utf8')) as { keep: { id: string }[]; hide: { id: string }[] };
        expect(ids).toHaveLength(132);
        expect(ids).toEqual(proposal.hide.map((h) => h.id).sort());
        expect(proposal.keep.filter((k) => ids.includes(k.id))).toEqual([]);
        expect(proposal.keep.length + ids.length).toBe(571);
    });
});

/*
 * Review B remediation (Task 4.7). The script has no exported validation or apply seam today.
 * These tests therefore use three exports that Green must add in Task 4.8:
 *   assertApprovedIds(buf)                 -> throws a named error on a different sha256
 *   assertTargetDatabase(name)             -> throws a named error unless name is primary_v2
 *   applyHide(client, ids, mapped, levels) -> runs the transaction through a pg-like client
 * requiredExport() gives a named Red failure until those exports exist. No database,
 * secret, or network is used; the client below records commands only.
 */

const APPROVED_IDS_SHA256 = 'e5ff91fd6268068e8c8d8d102b56c3a092b8f4e9d4a1401e1cd0096540369a53';
const TRACK_DIR = path.join(__dirname, '../../measure/tracks/reading_content_tags_20261127');

type QueryResult = { rows: unknown[]; rowCount: number | null };
interface HideClient {
    query(sql: string, params?: unknown[]): Promise<QueryResult>;
}
type AssertIds = (buf: Buffer | string) => void;
type AssertDatabase = (name: string) => void;
type ApplyHide = (client: HideClient, ids: string[], mapped: MappedRow[], levels?: Map<string, number>) => Promise<number>;

/**
 * Returns a named export that Green adds, or fails with a clear Red reason.
 * @param name The export name.
 * @returns The exported function.
 */
function requiredExport<T>(name: string): T {
    const fn = (hide as unknown as Record<string, unknown>)[name];
    if (typeof fn !== 'function') throw new Error(`missing required export ${name} (Green Task 4.8)`);
    return fn as T;
}

/**
 * Builds a pg-like client that records commands and returns a chosen UPDATE row count.
 * @param updateRowCount The row count returned for the UPDATE.
 * @returns The client and the commands it recorded.
 */
function recordingClient(updateRowCount: number): { client: HideClient; calls: string[] } {
    const calls: string[] = [];
    const client: HideClient = {
        async query(sql: string): Promise<QueryResult> {
            const command = sql.trim().split(/\s+/)[0].toLowerCase();
            calls.push(command);
            if (command === 'begin' || command === 'commit' || command === 'rollback') return { rows: [], rowCount: null };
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

describe('apply transaction with a mocked client (Review B F3)', () => {
    it('rolls back and never commits or deletes when the UPDATE row count differs from the plan', async () => {
        const applyHide = requiredExport<ApplyHide>('applyHide');
        const { client, calls } = recordingClient(131);
        await expect(applyHide(client, ids132, rows(132))).rejects.toThrow(/row count/i);
        expect(calls).toEqual(['begin', 'update', 'rollback']);
        expect(calls).not.toContain('commit');
        expect(calls).not.toContain('delete');
    });

    it('commits when the UPDATE row count matches the plan', async () => {
        const applyHide = requiredExport<ApplyHide>('applyHide');
        const { client, calls } = recordingClient(132);
        await expect(applyHide(client, ids132, rows(132))).resolves.toBe(132);
        expect(calls).toEqual(['begin', 'update', 'commit']);
        expect(calls).not.toContain('delete');
    });
});
