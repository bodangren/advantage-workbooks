// @vitest-environment node
import crypto from 'crypto';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { describe, it, expect } from 'vitest';
import { READING_KEY_SNAPSHOT_FILE } from '../lib/lesson-package/reading-key';

/**
 * Phase 5 of track reading_content_tags_20261127: the committed Reading key snapshot adopts the approved
 * Thai titles. The published key is read from the git object of Mastery commit 1964725, so a later Mastery
 * commit does not change this contract. The Mastery repository is read only.
 *
 * No failure message in this file prints a Thai title. A mismatch names the row id and the field name.
 */

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const DOCS_SNAPSHOT = path.join(REPO_ROOT, 'docs', 'content-plans', 'data', READING_KEY_SNAPSHOT_FILE);
const DASHBOARD_SNAPSHOT = path.join(REPO_ROOT, 'dashboard', 'lib', 'lesson-package', READING_KEY_SNAPSHOT_FILE);

const MASTERY_REPO = path.resolve(REPO_ROOT, '..', 'mastery-advantage');
const MASTERY_COMMIT = '1964725';
const PUBLISHED_PATH = 'english/reading-levels/reading-objectives-l1-6.json';
const TITLES_CSV_PATH = 'english/reading-levels/inputs/titles-th.csv';

/** The sha256 of the published key file and of the approved titles CSV at the Mastery commit. */
const PUBLISHED_SHA256 = '3535bb2b307f025c85376526c48b19359813b18b6cfecdb7766108c9bda6d987';
const TITLES_CSV_SHA256 = 'eafcd598b6e9d825523fd9f30fa652ad9e9ac1e51785f4e7a054b5ef9f328ddd';

const THAI = /[\u0e00-\u0e7f]/;
const ROW_FIELDS = ['id', 'nodeId', 'gse', 'band', 'skill', 'audience', 'groupId', 'titleEn', 'titleTh'] as const;

type Row = Record<string, unknown>;

interface Key {
    schemaVersion: string;
    sources: unknown;
    rows: Row[];
}

/** The bytes of one file at the Mastery commit, or `null` when the checkout or the commit is absent. */
function masteryObject(file: string): Buffer | null {
    try {
        return execFileSync('git', ['-C', MASTERY_REPO, 'show', `${MASTERY_COMMIT}:${file}`], { maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
    } catch {
        return null;
    }
}

const PUBLISHED_RAW = masteryObject(PUBLISHED_PATH);
const TITLES_CSV_RAW = masteryObject(TITLES_CSV_PATH);
const HAS_MASTERY = PUBLISHED_RAW !== null && TITLES_CSV_RAW !== null;
const SKIP_NOTE = `skipped when the Mastery checkout or commit ${MASTERY_COMMIT} is absent`;

function sha256(bytes: Buffer | string): string {
    return crypto.createHash('sha256').update(bytes).digest('hex');
}

function snapshotBytes(file: string): Buffer {
    expect(fs.existsSync(file), `missing snapshot copy: ${path.relative(REPO_ROOT, file)}`).toBe(true);
    return fs.readFileSync(file);
}

function parseKey(bytes: Buffer): Key {
    return JSON.parse(bytes.toString('utf8')) as Key;
}

/**
 * The differences between a snapshot and the published key as `id:field` entries.
 * An entry never holds a title: only the row id and the name of the field.
 */
function rowDiffs(snap: Row[], published: Row[]): string[] {
    const diffs: string[] = [];
    const snapById = new Map(snap.map((r) => [String(r.id), r]));
    const pubIds = new Set(published.map((r) => String(r.id)));
    for (const p of published) {
        const s = snapById.get(String(p.id));
        if (!s) {
            diffs.push(`${String(p.id)}:missing-in-snapshot`);
            continue;
        }
        const fields = new Set([...Object.keys(p), ...Object.keys(s), ...ROW_FIELDS]);
        for (const f of fields) if (JSON.stringify(s[f]) !== JSON.stringify(p[f])) diffs.push(`${String(p.id)}:${f}`);
    }
    for (const s of snap) if (!pubIds.has(String(s.id))) diffs.push(`${String(s.id)}:extra-in-snapshot`);
    return diffs;
}

/** Ids of the rows whose `titleTh` is not a non-empty string with a Thai character. */
function badTitleIds(rows: Row[]): string[] {
    return rows.filter((r) => typeof r.titleTh !== 'string' || r.titleTh.trim() === '' || !THAI.test(r.titleTh)).map((r) => String(r.id));
}

/** A failure message from a list of diffs. It holds ids, field names, and counts only. */
function mismatchMessage(diffs: string[]): string {
    return `${diffs.length} mismatches: ${diffs.slice(0, 20).join(', ')}`;
}

/** A minimal RFC 4180 reader: quoted fields may hold commas, doubled quotes, and line breaks. */
function parseCsv(text: string): string[][] {
    const out: string[][] = [];
    let row: string[] = [];
    let field = '';
    let quoted = false;
    const src = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
    for (let i = 0; i < src.length; i++) {
        const ch = src[i];
        if (quoted) {
            if (ch === '"' && src[i + 1] === '"') {
                field += '"';
                i++;
            } else if (ch === '"') quoted = false;
            else field += ch;
        } else if (ch === '"') quoted = true;
        else if (ch === ',') {
            row.push(field);
            field = '';
        } else if (ch === '\n' || ch === '\r') {
            if (ch === '\r' && src[i + 1] === '\n') i++;
            row.push(field);
            out.push(row);
            row = [];
            field = '';
        } else field += ch;
    }
    if (field !== '' || row.length > 0) {
        row.push(field);
        out.push(row);
    }
    return out;
}

/** A deep copy of the published rows, safe to change in a mutant test. */
function publishedRows(): Row[] {
    return parseKey(PUBLISHED_RAW as Buffer).rows.map((r) => ({ ...r }));
}

describe(`the published key at Mastery commit ${MASTERY_COMMIT} (${SKIP_NOTE})`, () => {
    it.skipIf(!HAS_MASTERY)('has the pinned sha256, and the titles CSV has its pinned sha256', () => {
        expect(sha256(PUBLISHED_RAW as Buffer)).toBe(PUBLISHED_SHA256);
        expect(sha256(TITLES_CSV_RAW as Buffer)).toBe(TITLES_CSV_SHA256);
    });

    it.skipIf(!HAS_MASTERY)('has 258 rows with a Thai titleTh in each (a pin on the source of this contract)', () => {
        const key = parseKey(PUBLISHED_RAW as Buffer);
        expect(key.rows).toHaveLength(258);
        expect(new Set(key.rows.map((r) => r.id)).size).toBe(258);
        expect(badTitleIds(key.rows)).toEqual([]);
    });
});

describe(`the committed snapshot equals the published key (${SKIP_NOTE})`, () => {
    it.skipIf(!HAS_MASTERY)('is a byte copy of the published file: the docs snapshot has the pinned sha256', () => {
        const digest = sha256(snapshotBytes(DOCS_SNAPSHOT));
        expect(digest === PUBLISHED_SHA256, `docs snapshot sha256 ${digest.slice(0, 8)}, expected ${PUBLISHED_SHA256.slice(0, 8)}`).toBe(true);
    });

    it.skipIf(!HAS_MASTERY)('is a byte copy of the published file: the dashboard snapshot has the pinned sha256', () => {
        const digest = sha256(snapshotBytes(DASHBOARD_SNAPSHOT));
        expect(digest === PUBLISHED_SHA256, `dashboard snapshot sha256 ${digest.slice(0, 8)}, expected ${PUBLISHED_SHA256.slice(0, 8)}`).toBe(true);
    });

    it.skipIf(!HAS_MASTERY)('holds the published schemaVersion and sources', () => {
        const published = parseKey(PUBLISHED_RAW as Buffer);
        for (const file of [DOCS_SNAPSHOT, DASHBOARD_SNAPSHOT]) {
            const snap = parseKey(snapshotBytes(file));
            const label = path.relative(REPO_ROOT, file);
            expect(snap.schemaVersion, `${label}: schemaVersion`).toBe(published.schemaVersion);
            expect(JSON.stringify(snap.sources) === JSON.stringify(published.sources), `${label}: sources differ from the published sources`).toBe(true);
        }
    });

    it.skipIf(!HAS_MASTERY)('has the 258 published rows, equal in every field including titleTh (ids and fields only in a failure)', () => {
        const published = parseKey(PUBLISHED_RAW as Buffer);
        for (const file of [DOCS_SNAPSHOT, DASHBOARD_SNAPSHOT]) {
            const snap = parseKey(snapshotBytes(file));
            const label = path.relative(REPO_ROOT, file);
            expect(snap.rows.length, `${label}: row count`).toBe(258);
            const diffs = rowDiffs(snap.rows, published.rows);
            expect(diffs.length === 0, `${label}: ${mismatchMessage(diffs)}`).toBe(true);
        }
    });

    it.skipIf(!HAS_MASTERY)('matches the 258 snapshot ids one to one with the published ids', () => {
        const published = parseKey(PUBLISHED_RAW as Buffer);
        const snap = parseKey(snapshotBytes(DOCS_SNAPSHOT));
        const snapIds = snap.rows.map((r) => String(r.id));
        const pubIds = published.rows.map((r) => String(r.id));
        expect(new Set(snapIds).size, 'snapshot ids are unique').toBe(snapIds.length);
        expect(snapIds.filter((id) => !pubIds.includes(id)), 'ids only in the snapshot').toEqual([]);
        expect(pubIds.filter((id) => !snapIds.includes(id)), 'ids only in the published key').toEqual([]);
        expect(snapIds).toHaveLength(258);
    });

    it.skipIf(!HAS_MASTERY)('equals the approved titles CSV per id for titleTh and titleEn (ids only in a failure)', () => {
        const table = parseCsv((TITLES_CSV_RAW as Buffer).toString('utf8'));
        expect(table[0]).toEqual(['id', 'English title', 'Thai draft']);
        const csv = new Map(table.slice(1).filter((r) => r.length >= 3 && r[0] !== '').map((r) => [r[0], { en: r[1], th: r[2] }]));
        expect(csv.size, 'CSV data rows').toBe(258);
        const snap = parseKey(snapshotBytes(DOCS_SNAPSHOT));
        const wrongTh: string[] = [];
        const wrongEn: string[] = [];
        const notInCsv: string[] = [];
        for (const row of snap.rows) {
            const entry = csv.get(String(row.id));
            if (!entry) notInCsv.push(String(row.id));
            else {
                if (row.titleTh !== entry.th) wrongTh.push(String(row.id));
                if (row.titleEn !== entry.en) wrongEn.push(String(row.id));
            }
        }
        expect(notInCsv, 'snapshot ids not in the CSV').toEqual([]);
        expect(wrongEn, 'ids whose titleEn differs from the CSV').toEqual([]);
        expect(wrongTh.length === 0, `${wrongTh.length} ids whose titleTh differs from the CSV: ${wrongTh.slice(0, 20).join(', ')}`).toBe(true);
    });
});

describe('the Thai titles of the committed snapshot (no Mastery checkout needed)', () => {
    it('has a non-empty titleTh with a Thai character in all 258 rows of both copies, none null', () => {
        for (const file of [DOCS_SNAPSHOT, DASHBOARD_SNAPSHOT]) {
            const rows = parseKey(snapshotBytes(file)).rows;
            const label = path.relative(REPO_ROOT, file);
            expect(rows).toHaveLength(258);
            const bad = badTitleIds(rows);
            const nulls = rows.filter((r) => r.titleTh === null).map((r) => String(r.id));
            expect(nulls.length === 0, `${label}: ${nulls.length} rows with a null titleTh: ${nulls.slice(0, 20).join(', ')}`).toBe(true);
            expect(bad.length === 0, `${label}: ${bad.length} rows without a Thai title: ${bad.slice(0, 20).join(', ')}`).toBe(true);
        }
    });

    it('keeps the two snapshot copies byte-identical', () => {
        expect(sha256(snapshotBytes(DASHBOARD_SNAPSHOT)) === sha256(snapshotBytes(DOCS_SNAPSHOT)), 'dashboard and docs snapshot bytes differ').toBe(true);
    });
});

describe(`mutant guard for the equality check (${SKIP_NOTE})`, () => {
    it.skipIf(!HAS_MASTERY)('passes an unchanged copy of the published rows', () => {
        expect(rowDiffs(publishedRows(), publishedRows())).toEqual([]);
    });

    it.skipIf(!HAS_MASTERY)('fails when one titleTh is changed in a temp copy, and names only that id and field', () => {
        const rows = publishedRows();
        const id = String(rows[10].id);
        rows[10].titleTh = `${String(rows[10].titleTh)}x`;
        const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'rk-thai-')), 'copy.json');
        const copyBytes = Buffer.from(`${JSON.stringify({ schemaVersion: 'x', sources: {}, rows }, null, 1)}\n`);
        fs.writeFileSync(tmp, copyBytes);
        try {
            expect(sha256(fs.readFileSync(tmp)) === PUBLISHED_SHA256, 'a changed copy must not match the pinned sha256').toBe(false);
            const diffs = rowDiffs(parseKey(fs.readFileSync(tmp)).rows, publishedRows());
            expect(diffs).toEqual([`${id}:titleTh`]);
        } finally {
            fs.rmSync(path.dirname(tmp), { recursive: true, force: true });
        }
    });

    it.skipIf(!HAS_MASTERY)('fails for a null titleTh, a changed titleEn, a dropped row, and an extra row', () => {
        const nulled = publishedRows();
        nulled[3].titleTh = null;
        expect(rowDiffs(nulled, publishedRows())).toEqual([`${String(nulled[3].id)}:titleTh`]);
        expect(badTitleIds(nulled)).toEqual([String(nulled[3].id)]);

        const english = publishedRows();
        english[4].titleEn = `${String(english[4].titleEn)}!`;
        expect(rowDiffs(english, publishedRows())).toEqual([`${String(english[4].id)}:titleEn`]);

        const dropped = publishedRows();
        const gone = String(dropped[5].id);
        dropped.splice(5, 1);
        expect(rowDiffs(dropped, publishedRows())).toEqual([`${gone}:missing-in-snapshot`]);

        const extra = [...publishedRows(), { ...publishedRows()[0], id: 'AR99.9' }];
        expect(rowDiffs(extra, publishedRows())).toEqual(['AR99.9:extra-in-snapshot']);
    });

    it.skipIf(!HAS_MASTERY)('prints no Thai character in a mismatch message', () => {
        const rows = publishedRows();
        rows[0].titleTh = `${String(rows[0].titleTh)}x`;
        rows[1].titleTh = '';
        const message = mismatchMessage(rowDiffs(rows, publishedRows()));
        expect(message).toContain(`${String(rows[0].id)}:titleTh`);
        expect(THAI.test(message), 'the message must hold ids and counts only').toBe(false);
    });

    it('rejects a title without a Thai character, an empty title, and a non-string title', () => {
        const rows: Row[] = [
            { id: 'a', titleTh: 'English only' },
            { id: 'b', titleTh: '   ' },
            { id: 'c', titleTh: null },
            { id: 'd', titleTh: 42 },
            { id: 'e', titleTh: '\u0e01' },
        ];
        expect(badTitleIds(rows)).toEqual(['a', 'b', 'c', 'd']);
    });
});
