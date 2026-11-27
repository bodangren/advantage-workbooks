// @vitest-environment node
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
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
