// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { STORYTIME_ROOT, storytimeWeekFile } from '../lib/storytime/files';
import { StorytimeWeekSchema, type StorytimeWeek } from '../lib/storytime/schema';
import { STORYTIME_PRINT_PROFILE } from '../lib/storytime/print/profile';
import { compileStorytimeStudentBook } from '../lib/storytime/print/student-book';
import { storytimePrintPictures } from '../lib/storytime/print/pictures';
import {
    forgeManifestEntriesForRow,
    readStorytimePictureManifest,
    resolveStorytimePictureFiles,
} from '../lib/storytime/print/picture-check';

/**
 * Task 5.5a (Red, audit finding M-4 "ten", print-audit-proof-v1 lines 50 and 53): the two unit 2
 * ten check rows `l2-w10-check-row-ten` (student book p24) and `l2-w11-check-row-ten` (p42) print
 * the numeral-10 picture `l2/media/w02/family/ten.jpg` through the D1 line-art fix table, as the
 * unit 1 row `l2-w06-check-row-ten` does. The Forge line art of both rows shows 10 open circles
 * and no numeral, so the audit asked for the numeral.
 *
 * Every expected value is a value of the audit finding or of the table of unit 1, written by hand.
 * The file holds no Thai string. The cases read the shipped week files and the git-ignored
 * picture folder `l2/print/pictures/`, as case X2 of `storytime-print-r6v2-fixes.test.ts` does.
 * Nothing is written.
 *
 * Cases:
 *  - U2TEN-1: the resolver gives `ten.jpg` for the two rows and keeps each Forge `fileName`.
 *  - U2TEN-2: the compiled unit 2 student book (final mode) prints `ten.jpg` in every box of the
 *    two rows, never the line art, and the picture holds at least 300 ppi in the largest box.
 *  - U2TEN-3: the swap touches exactly 7 rows of weeks 1 to 16 (the 5 of unit 1 and the 2 ten rows
 *    of unit 2), and no `color` result changes.
 *  - U2TEN-4 (guard, passes at HEAD): the 5 unit 1 rows resolve as before.
 */

const pictureFolder = path.join(STORYTIME_ROOT, 'l2', 'print', 'pictures');
const TEN_PICTURE = path.join(STORYTIME_ROOT, 'l2', 'media', 'w02', 'family', 'ten.jpg');
const TEN_PICTURE_SUFFIX = '/l2/media/w02/family/ten.jpg';

const U2_TEN = [
    { id: 'l2-w10-check-row-ten', source: 'l2-w10-check-row-ten-line-v1.png' },
    { id: 'l2-w11-check-row-ten', source: 'l2-w11-check-row-ten-line-v1.png' },
];

/** The rows of unit 1 that the fix table holds, with the file that each one resolves to. */
const U1_FIXED: { id: string; file: string }[] = [
    { id: 'l2-w06-check-row-ten', file: path.join(STORYTIME_ROOT, 'l2', 'media', 'w02', 'family', 'ten.jpg') },
    ...['l2-w06-story-page-pat-sat-on-a-mat', 'l2-w06-story-page-sam-sat-on-a-mat', 'l2-w06-story-page-pip-sat-on-the-mat', 'l2-w06-cover-tap-tap'].map((id) => ({
        id,
        file: path.join(STORYTIME_ROOT, 'l2', 'print', 'pictures-fix', `${id}-hair-v1.png`),
    })),
];

/** The print floor in pixels per inch (the cover rule of this track, STORYTIME_COVER_PPI). */
const MIN_PPI = 300;

interface PictureRowView {
    id: string;
    week: number;
    use: string;
}

function week(n: number): StorytimeWeek {
    return StorytimeWeekSchema.parse(JSON.parse(fs.readFileSync(storytimeWeekFile(STORYTIME_ROOT, 2, n), 'utf8')));
}

function weeks(first: number, last: number): StorytimeWeek[] {
    return Array.from({ length: last - first + 1 }, (_, i) => week(first + i));
}

function allRows(): PictureRowView[] {
    return storytimePrintPictures(weeks(1, 16)) as unknown as PictureRowView[];
}

function rowById(id: string): PictureRowView {
    const row = allRows().find((candidate) => candidate.id === id);
    if (!row) throw new Error(`the picture list holds no row ${id}`);
    return row;
}

/** The Forge file of a row, from the manifest, before any swap. */
function forgeFile(row: PictureRowView, kind: 'color' | 'line'): string {
    return path.join(pictureFolder, forgeManifestEntriesForRow(readStorytimePictureManifest(pictureFolder), row)[kind === 'color' ? 0 : 1].fileName);
}

function styleOf(html: string): string {
    return Array.from(html.matchAll(/<style>([\s\S]*?)<\/style>/g), (match) => match[1]).join('\n');
}

/** The widest width in mm of a picture box in the check, sound, sort, benchmark, and extra-picture rows. */
function widestRowBoxMm(css: string): number {
    const widths: number[] = [];
    for (const match of css.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
        const selector = match[1];
        if (!selector.includes('.picture-box') || !/(check-row|sound-row|picture-sort-group|benchmark-row|more-pic)/.test(selector)) continue;
        const width = match[2].match(/(?:^|[;\s])width:\s*([0-9.]+)mm/);
        if (width) widths.push(Number.parseFloat(width[1]));
    }
    if (widths.length === 0) throw new Error('the compiled CSS holds no picture box width in a row');
    return Math.max(...widths);
}

describe('U2TEN-1: the resolver gives the numeral picture for the two unit 2 ten rows', () => {
    it('U2TEN-1: a line result of each row swaps file to ten.jpg and keeps the Forge fileName', () => {
        const rows = U2_TEN.map((pin) => rowById(pin.id));
        const resolved = resolveStorytimePictureFiles(pictureFolder, rows, 'line');
        expect(resolved, 'one file for each row').toHaveLength(2);
        for (const [index, pin] of U2_TEN.entries()) {
            expect(resolved[index].rowId, `the row id at ${index}`).toBe(pin.id);
            expect(resolved[index].fileName, `${pin.id} keeps its Forge line-art file name`).toBe(pin.source);
            expect(resolved[index].file, `${pin.id} swaps to the numeral picture`).toBe(TEN_PICTURE);
        }
    });
});

describe('U2TEN-2: the compiled unit 2 student book prints the numeral picture', () => {
    it('U2TEN-2: every box of the two rows loads ten.jpg, no box loads the line art, and the picture holds 300 ppi', async () => {
        const { html } = compileStorytimeStudentBook(weeks(9, 16), { profile: STORYTIME_PRINT_PROFILE, mode: 'final' });
        const widest = widestRowBoxMm(styleOf(html));
        const problems: string[] = [];
        for (const pin of U2_TEN) {
            const boxes = Array.from(
                html.matchAll(new RegExp(`<div class="picture-box[^"]*" data-picture-id="${pin.id}"[^>]*>(<img[^>]*>)?`, 'g')),
                (match) => match[0],
            );
            if (boxes.length < 1) problems.push(`${pin.id}: no box in the compiled book`);
            for (const [index, box] of boxes.entries()) {
                const src = decodeURIComponent(box.match(/<img src="([^"]*)"/)?.[1] ?? '');
                if (!src.endsWith(TEN_PICTURE_SUFFIX)) problems.push(`${pin.id} box ${index + 1}: the image is "${path.basename(src)}", not ten.jpg`);
                if (src.includes(pin.source)) problems.push(`${pin.id} box ${index + 1}: the box loads the line art ${pin.source}`);
            }
        }
        expect(problems, 'the boxes of the two unit 2 ten rows').toEqual([]);

        const { default: sharp } = (await import('sharp')) as unknown as {
            default: (input: string) => { metadata: () => Promise<{ width?: number }> };
        };
        const width = (await sharp(TEN_PICTURE).metadata()).width ?? 0;
        const ppi = width / (widest / 25.4);
        expect(ppi, `ten.jpg is ${width} px in the widest row box of ${widest} mm`).toBeGreaterThanOrEqual(MIN_PPI);
    }, 120_000);
});

describe('U2TEN-3: the swap set is exactly the 7 table rows', () => {
    it('U2TEN-3: only the 5 unit 1 rows and the 2 unit 2 ten rows swap their line art, and no color result changes', () => {
        const rows = allRows();
        const swapped = resolveStorytimePictureFiles(pictureFolder, rows, 'line')
            .filter((entry, index) => entry.file !== forgeFile(rows[index], 'line'))
            .map((entry) => entry.rowId)
            .sort();
        expect(swapped, 'the rows whose line art swaps').toEqual([...U1_FIXED.map((pin) => pin.id), ...U2_TEN.map((pin) => pin.id)].sort());

        const colorChanged = resolveStorytimePictureFiles(pictureFolder, rows, 'color').filter((entry, index) => entry.file !== forgeFile(rows[index], 'color'));
        expect(colorChanged.map((entry) => entry.rowId), 'rows whose color file changes').toEqual([]);
    }, 120_000);
});

describe('U2TEN-4: guard, the unit 1 rows resolve as before', () => {
    it('U2TEN-4: the 5 unit 1 table rows keep their replacement files and Forge file names', () => {
        const rows = U1_FIXED.map((pin) => rowById(pin.id));
        const resolved = resolveStorytimePictureFiles(pictureFolder, rows, 'line');
        for (const [index, pin] of U1_FIXED.entries()) {
            expect(resolved[index].file, `the file of ${pin.id}`).toBe(pin.file);
            expect(path.basename(forgeFile(rows[index], 'line')), `the Forge file name of ${pin.id}`).toBe(resolved[index].fileName);
        }
    });
});
