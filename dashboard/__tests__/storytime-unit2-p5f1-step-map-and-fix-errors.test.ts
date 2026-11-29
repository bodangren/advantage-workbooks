// @vitest-environment node
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { STORYTIME_ROOT, readUnitWeeks } from '../lib/storytime/files';
import { storytimeCardPictureFile, type StorytimeCard } from '../lib/storytime/print/card-kit';
import { storytimePictureCropFile, type StorytimePictureCropTable } from '../lib/storytime/print/picture-crop';
import { storytimeStepMapFiles } from '../lib/storytime/print/step-pages';

/**
 * Task 5.5j (Red, Review A of Phase 5, findings F1 and F2).
 *
 * F1 (blocker): the tracked step map `content/storytime/l2/step-map-u2.json` is stale. From unit 2 the steps D4 and D5
 * share one part with the code "D4·D5" (`step-pages.ts`, audit m-6). The generator gives 63 rows for the 8 weeks of
 * unit 2. The tracked file holds 70 rows, with a separate D4 row and a separate D5 row in weeks 9 to 15 (week 9 has two
 * rows on page 5). The maker `scripts/storytime/make-step-map.ts --level 2` writes the right file. Existing cases check
 * the unit 1 file only (`storytime-print-review-more.test.ts`), so nothing compares the unit 2 file with the generator.
 * The cases here compare each tracked file of the step map folder with the generator output, byte for byte. The unit 1
 * cases are guards: the unit 1 map is shipped and must not change.
 *
 * F2 (nit): the error branches of `storytimeCardPictureFile` (replacement file missing, SHA-256 not the table SHA-256)
 * and of `storytimePictureCropFile` (source bytes differ from the table, cut file missing) have no case. The cases here
 * use a temporary folder or a stubbed table read. They write nothing to `content/`. Each F2 case is a guard: the code
 * already throws, and a case fails when a throw or its message goes away.
 *
 * The file holds no Thai string.
 */

const L2_DIR = path.join(STORYTIME_ROOT, 'l2');

/** The text of one tracked file of the step map folder, or a marker when the file does not exist. */
const tracked = (name: string): string => {
    const file = path.join(L2_DIR, name);
    return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : `MISSING ${name}`;
};

/** The files that the generator makes for one unit of Level 2. */
const generated = (unit: number) => storytimeStepMapFiles(readUnitWeeks(STORYTIME_ROOT, 2, unit));

interface MapRow {
    week: number;
    code: string;
    steps: string[];
    page: number;
}

describe('F1: the tracked step map files equal the generator output', () => {
    it('F1-1: step-map-u2.json equals the generator output of unit 2, byte for byte', () => {
        const file = generated(2).find((f) => f.name === 'step-map-u2.json');
        expect(file, 'the generator makes step-map-u2.json').toBeDefined();
        const expectedRows = JSON.parse(file!.text) as MapRow[];
        const trackedText = tracked('step-map-u2.json');
        const trackedRows = JSON.parse(trackedText) as MapRow[];
        expect(trackedRows.length, 'the number of rows in the tracked unit 2 map').toBe(expectedRows.length);
        expect(trackedRows, 'the rows of the tracked unit 2 map').toEqual(expectedRows);
        expect(trackedText, 'the text of the tracked unit 2 map').toBe(file!.text);
    });

    it('F1-2: the unit 2 map holds 63 rows, one "D4·D5" row for each of weeks 9 to 15, and no row with the code D4 or D5', () => {
        const rows = JSON.parse(tracked('step-map-u2.json')) as MapRow[];
        expect(rows.length, 'rows of the unit 2 map (hand-written)').toBe(63);
        const codes = rows.map((row) => row.code);
        expect(codes.filter((code) => code === 'D4' || code === 'D5'), 'rows with the separate code D4 or D5').toEqual([]);
        const shared = rows.filter((row) => row.code === 'D4·D5');
        expect(shared.map((row) => row.week), 'weeks with a "D4·D5" row').toEqual([9, 10, 11, 12, 13, 14, 15]);
        for (const row of shared) expect(row.steps, `steps of the week ${row.week} row`).toEqual(['D4', 'D5']);
        const week9 = shared.find((row) => row.week === 9);
        expect([week9?.code, week9?.steps, week9?.page], 'the week 9 row').toEqual(['D4·D5', ['D4', 'D5'], 5]);
        expect(rows.filter((row) => row.week === 9 && row.page === 5).map((row) => row.code).sort(), 'week 9 rows on page 5').toEqual(['C3', 'D4·D5']);
    });

    it('F1-3 (guard): each tracked icon file equals the generator output', () => {
        const icons = generated(2).filter((f) => f.name.endsWith('.svg'));
        expect(icons.length, 'icon files of the generator').toBe(7);
        for (const file of icons) expect(tracked(file.name), `the tracked ${file.name}`).toBe(file.text);
    });

    it('F1-4 (guard): step-map-u1.json equals the generator output of unit 1, byte for byte', () => {
        const file = generated(1).find((f) => f.name === 'step-map-u1.json');
        expect(file, 'the generator makes step-map-u1.json').toBeDefined();
        expect(tracked('step-map-u1.json'), 'the text of the tracked unit 1 map').toBe(file!.text);
    });

    it('F1-5 (guard): the unit 1 map keeps its separate D4 and D5 rows (the unit 1 codes stay, FR-6.7)', () => {
        const rows = JSON.parse(tracked('step-map-u1.json')) as MapRow[];
        expect(rows.filter((row) => row.code === 'D4·D5'), 'unit 1 rows with the shared code').toEqual([]);
        expect(rows.some((row) => row.code === 'D4'), 'unit 1 has a D4 row').toBe(true);
        expect(rows.some((row) => row.code === 'D5'), 'unit 1 has a D5 row').toBe(true);
    });
});

const sha256 = (bytes: Buffer | string): string => createHash('sha256').update(bytes).digest('hex');

/** A picture-type card with a word that no real table holds. */
const FIX_CARD: StorytimeCard = { kind: 'picture', label: 'ZZfixword', size: 'A6', classSet: false };

/** The level and the unit of a kit whose table file the cases stub. No such folder exists in `content/`. */
const FAKE_KIT = { level: 9, unit: 9 };

/** A tracked picture that the mismatch case names as the replacement. */
const REAL_REPLACEMENT = 'l2/print/pictures-fix/u2fix-card-tag-v2.png';

/** Makes the read of the fake kit table file return `table`; any other read passes through. */
function stubFixTable(table: unknown): void {
    const real = fs.readFileSync;
    vi.spyOn(fs, 'readFileSync').mockImplementation(((file: fs.PathOrFileDescriptor, ...rest: unknown[]) => {
        if (typeof file === 'string' && file.endsWith(path.join('l9', 'print', 'u9', 'card-picture-fix.json'))) return JSON.stringify(table);
        return (real as (...args: unknown[]) => unknown)(file, ...rest);
    }) as typeof fs.readFileSync);
}

const cardFile = () => storytimeCardPictureFile(FIX_CARD, [], new Set(), new Map(), FAKE_KIT);

describe('F2: the error branches of the card fix table', () => {
    afterEach(() => vi.restoreAllMocks());

    it('F2-1: a table entry whose replacement file is missing throws "card picture fix:" and names the file and the card', () => {
        const missing = 'l2/print/pictures-fix/zz-no-such-file.png';
        expect(fs.existsSync(path.join(STORYTIME_ROOT, missing)), 'the replacement does not exist').toBe(false);
        stubFixTable({ zzfixword: { replacement: missing, replacementSha256: '0'.repeat(64) } });
        expect(cardFile).toThrow(`card picture fix: the replacement ${missing} of the card zzfixword is missing`);
    });

    it('F2-2: a table entry with a SHA-256 that differs from the file throws "card picture fix:" with the SHA-256 message', () => {
        expect(fs.existsSync(path.join(STORYTIME_ROOT, REAL_REPLACEMENT)), 'the replacement exists').toBe(true);
        stubFixTable({ zzfixword: { replacement: REAL_REPLACEMENT, replacementSha256: '0'.repeat(64) } });
        expect(cardFile).toThrow(`card picture fix: the SHA-256 of the replacement ${REAL_REPLACEMENT} of the card zzfixword is not the table SHA-256`);
    });

    it('F2-3 (control): the same entry with the real SHA-256 returns the replacement file and throws nothing', () => {
        const real = path.join(STORYTIME_ROOT, REAL_REPLACEMENT);
        stubFixTable({ zzfixword: { replacement: REAL_REPLACEMENT, replacementSha256: sha256(fs.readFileSync(real)) } });
        expect(cardFile()).toBe(real);
    });
});

describe('F2: the error branches of the crop table', () => {
    const ROW = 'l2-zz-crop-row';
    const folders: string[] = [];

    /** A temporary source file and a one-entry table for it. */
    function fixture(tableSha?: string, tableFile?: string) {
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'u2-p5f1-crop-'));
        folders.push(dir);
        const source = path.join(dir, 'source-line.png');
        fs.writeFileSync(source, 'not a real png, only bytes for the SHA-256');
        const table: StorytimePictureCropTable = {
            [ROW]: { sourceFile: tableFile ?? 'source-line.png', sourceSha256: tableSha ?? sha256(fs.readFileSync(source)), box: [0, 0, 1, 1] },
        };
        return { source, table };
    }

    afterEach(() => {
        for (const dir of folders.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
    });

    it('F2-4: a source whose SHA-256 differs from the table throws "picture crop:" and names the row and the source file', () => {
        const { source, table } = fixture('0'.repeat(64));
        expect(() => storytimePictureCropFile(ROW, source, table)).toThrow(`picture crop: the source of the row ${ROW} is not the table source source-line.png`);
    });

    it('F2-5: a source with another file name than the table throws the same "picture crop:" source error', () => {
        const { source, table } = fixture(undefined, 'other-line.png');
        expect(() => storytimePictureCropFile(ROW, source, table)).toThrow(`picture crop: the source of the row ${ROW} is not the table source other-line.png`);
    });

    it('F2-6: a listed row with a correct source and no committed cut file throws "picture crop:" and names the missing cut', () => {
        const { source, table } = fixture();
        expect(fs.existsSync(path.join(STORYTIME_ROOT, 'l2', 'print', 'pictures-fix', `${ROW}-crop-v1.png`)), 'the cut does not exist').toBe(false);
        expect(() => storytimePictureCropFile(ROW, source, table)).toThrow(`picture crop: the cut of the row ${ROW} is missing`);
    });

    it('F2-7 (control): a row with no table entry returns the source file and throws nothing', () => {
        const { source, table } = fixture();
        expect(storytimePictureCropFile('l2-zz-unlisted-row', source, table)).toBe(source);
    });
});
