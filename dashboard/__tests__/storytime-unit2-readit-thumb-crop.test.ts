// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { STORYTIME_ROOT, storytimeWeekFile } from '../lib/storytime/files';
import { StorytimeWeekSchema, type StorytimeWeek } from '../lib/storytime/schema';
import { STORYTIME_PRINT_PROFILE } from '../lib/storytime/print/profile';
import { compileStorytimeStudentBook } from '../lib/storytime/print/student-book';
import { storytimePrintPictures } from '../lib/storytime/print/pictures';
import { forgeManifestEntriesForRow, readStorytimePictureManifest, resolveStorytimePictureFiles } from '../lib/storytime/print/picture-check';

/**
 * Task 5.5c (Red, audit finding m-5, print-audit-proof-v4 section 4 finding 4; PM decision 2026-11-29: "crop the hen
 * (p58) and tag (p112) thumbnails to the object in the book build. No Forge cost."): the Read-it line 2 thumbnail of
 * the unit 2 student book is the whole reader scene of a story-page row, so the hen (week 12, p58) is very small and
 * the tag (week 15, p112) is not visible. The book build crops the two thumbnails to the object.
 *
 * Scope of the crop: the student book only. The same two rows are also the line art of the A3 reader pages in the
 * workbook output (`readers.ts` reads `resolveStorytimePictureFiles(..., 'line')`), so the crop is NOT a swap in the
 * D1 line-art fix table (`pictures-line-fix.json`); the resolver keeps returning the Forge line art (case M5-5).
 *
 * The crop table is `content/storytime/l2/print/pictures-crop.json`, by picture row id:
 *   { "<rowId>": { "sourceFile": "<Forge line-art name>", "sourceSha256": "<hex>", "box": [x, y, width, height] } }
 * `box` is in pixels of the 4000 x 3000 source. The build cuts that box out of the source line art, without a resample,
 * and the compiled `<img>` of the thumbnail loads the cut. The file of the cut is free (Green decides where it lives).
 *
 * Measured crop (Mid Red, 2026-11-29, by `PIL` on the Forge line art; the picture folder is git-ignored):
 *  - hen, `l2-w12-story-page-a-hen-can-hop`: the hen alone spans about x 1225 to 1800 and y 1443 to 2262 (beak at the
 *    left, wing at the right, comb at the top, feet at the bottom; the fence rails cross the hen and cannot be cut out).
 *    Box [1030, 1370, 960, 960]: margins left 195, right 190, top 73, bottom 68; the hen is 60 percent of the width.
 *  - tag, `l2-w15-story-page-pip-has-a-tag`: the tag is the round collar tag of the dog; its ring spans x 1995 to 2065
 *    and y 1882 to 1950. Box [1780, 1666, 500, 500]: the ring sits in the middle, 14 percent of the width.
 *  - printed size: the thumbnail box is 30 mm wide; the cut keeps 960 / (30 / 25.4) = 813 ppi and 500 / (30 / 25.4) = 423
 *    ppi, both above the 300 ppi floor.
 * The cases pin the properties of a good crop (the object inside with a margin, the object share, the floor) and not
 * these exact boxes, so a Green box that differs by some pixels still passes.
 *
 * The file holds no Thai string. The cases read the shipped week files and the git-ignored picture folder
 * `l2/print/pictures/`. Nothing is written.
 *
 * Cases:
 *  - M5-1: the crop table holds exactly the 2 rows, each with the source SHA-256 and a box that holds the object.
 *  - M5-2: the compiled unit 2 student book loads a cut, not the whole scene, in the 2 thumbnails (and only there), the
 *    cut equals the source pixels of the table box, and it holds 300 ppi in the 30 mm box.
 *  - M5-3 (guard, passes at HEAD): every other picture box of the unit 2 book loads the file of the resolver.
 *  - M5-4 (guard, passes at HEAD): the resolver keeps the Forge line art and color of the 2 rows (readers unchanged).
 *  - M5-5 (guard, passes at HEAD): the unit 1 student book loads the resolver files only, and the table holds no unit 1 row.
 */

const pictureFolder = path.join(STORYTIME_ROOT, 'l2', 'print', 'pictures');
const CROP_TABLE = path.join(STORYTIME_ROOT, 'l2', 'print', 'pictures-crop.json');

/** The two rows, with the source SHA-256 of the Forge line art and the measured box of the object `[x0, y0, x1, y1]`. */
const CROPPED = [
    {
        id: 'l2-w12-story-page-a-hen-can-hop',
        page: 58,
        source: 'l2-w12-story-page-a-hen-can-hop-line-v1.png',
        sourceSha256: '37d6c341391bc6e501bcfd80414089189ff4bfc264066642d30aa63a6e85690f',
        object: [1225, 1443, 1800, 2262] as [number, number, number, number],
    },
    {
        id: 'l2-w15-story-page-pip-has-a-tag',
        page: 112,
        source: 'l2-w15-story-page-pip-has-a-tag-line-v1.png',
        sourceSha256: 'cf85f3bd89a4b2c01752e13f5b61553e2f7a6c9ae74a3821e328e6e57c0341a2',
        object: [1995, 1882, 2065, 1950] as [number, number, number, number],
    },
];
const CROPPED_IDS = CROPPED.map((pin) => pin.id);

/** The print floor in pixels per inch (the cover rule of this track, STORYTIME_COVER_PPI). */
const MIN_PPI = 300;
/** The least margin of the object inside the box, in source pixels. */
const MIN_MARGIN_PX = 20;
/** The object must fill at least this share of the box width, so that it is readable in 30 mm. */
const MIN_OBJECT_SHARE = 0.1;
/** The box must be at most this share of the source area (a crop, not the scene). */
const MAX_AREA_SHARE = 0.25;

interface Sharp {
    metadata: () => Promise<{ width?: number; height?: number }>;
    extract: (region: { left: number; top: number; width: number; height: number }) => Sharp;
    flatten: (options: { background: string }) => Sharp;
    greyscale: () => Sharp;
    raw: () => Sharp;
    toBuffer: () => Promise<Buffer>;
}
async function sharpOf(file: string): Promise<Sharp> {
    const { default: sharp } = (await import('sharp')) as unknown as { default: (input: string) => Sharp };
    return sharp(file);
}

interface PictureRowView {
    id: string;
    week: number;
    use: string;
}

function week(level: number, n: number): StorytimeWeek {
    return StorytimeWeekSchema.parse(JSON.parse(fs.readFileSync(storytimeWeekFile(STORYTIME_ROOT, level, n), 'utf8')));
}

function weeks(first: number, last: number): StorytimeWeek[] {
    return Array.from({ length: last - first + 1 }, (_, i) => week(2, first + i));
}

function rowsOf(list: StorytimeWeek[]): PictureRowView[] {
    return storytimePrintPictures(list) as unknown as PictureRowView[];
}

function rowById(rows: PictureRowView[], id: string): PictureRowView {
    const row = rows.find((candidate) => candidate.id === id);
    if (!row) throw new Error(`the picture list holds no row ${id}`);
    return row;
}

function forgeFile(row: PictureRowView, kind: 'color' | 'line'): string {
    return path.join(pictureFolder, forgeManifestEntriesForRow(readStorytimePictureManifest(pictureFolder), row)[kind === 'color' ? 0 : 1].fileName);
}

function styleOf(html: string): string {
    return Array.from(html.matchAll(/<style>([\s\S]*?)<\/style>/g), (match) => match[1]).join('\n');
}

/** The width in mm of the `.practice-picture` box (the Read-it thumbnail). */
function practiceBoxMm(css: string): number {
    for (const match of css.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
        if (!/(^|[\s,])\.practice-picture\s*$/.test(match[1].trim())) continue;
        const width = match[2].match(/(?:^|[;\s])width:\s*([0-9.]+)mm/);
        if (width) return Number.parseFloat(width[1]);
    }
    throw new Error('the compiled CSS holds no .practice-picture width');
}

interface Box {
    id: string;
    cls: string;
    file: string;
}

/** Every picture box of a compiled book with the file that its `<img>` loads ('' when the box has no image). */
function boxesOf(html: string): Box[] {
    return Array.from(html.matchAll(/<div class="picture-box ([^"]*)" data-picture-id="([^"]+)"[^>]*>(<img[^>]*>)?/g), (match) => {
        const src = match[3]?.match(/<img src="([^"]*)"/)?.[1] ?? '';
        return { id: match[2], cls: match[1], file: src ? fileURLToPath(decodeURIComponent(src.replace(/&amp;/g, '&'))) : '' };
    });
}

interface CropEntry {
    sourceFile: string;
    sourceSha256: string;
    box: [number, number, number, number];
}

function readCropTable(): Record<string, CropEntry> {
    if (!fs.existsSync(CROP_TABLE)) throw new Error('content/storytime/l2/print/pictures-crop.json does not exist');
    return JSON.parse(fs.readFileSync(CROP_TABLE, 'utf8')) as Record<string, CropEntry>;
}

describe('M5-1: the crop table holds exactly the hen and the tag', () => {
    it('M5-1: 2 rows, each with the Forge file name, the source SHA-256, and a box that holds the object', () => {
        const table = readCropTable();
        expect(Object.keys(table).sort(), 'the rows of the crop table').toEqual([...CROPPED_IDS].sort());
        for (const pin of CROPPED) {
            const entry = table[pin.id];
            expect(entry.sourceFile, `${pin.id} source file`).toBe(pin.source);
            expect(entry.sourceSha256, `${pin.id} source SHA-256`).toBe(pin.sourceSha256);
            expect(Array.isArray(entry.box) && entry.box.length === 4 && entry.box.every((n) => Number.isInteger(n)), `${pin.id} box is 4 integers`).toBe(true);
            const [x, y, width, height] = entry.box;
            expect(x >= 0 && y >= 0 && x + width <= 4000 && y + height <= 3000, `${pin.id} box ${entry.box.join(',')} lies inside the 4000 x 3000 source`).toBe(true);
            expect(width * height, `${pin.id} box is a crop, at most ${MAX_AREA_SHARE} of the scene`).toBeLessThanOrEqual(4000 * 3000 * MAX_AREA_SHARE);
            const [ox0, oy0, ox1, oy1] = pin.object;
            const margins = [ox0 - x, oy0 - y, x + width - ox1, y + height - oy1];
            expect(Math.min(...margins), `${pin.id}: margins left, top, right, bottom ${margins.join(', ')} px around the object`).toBeGreaterThanOrEqual(MIN_MARGIN_PX);
            expect((ox1 - ox0) / width, `${pin.id}: the object share of the box width`).toBeGreaterThanOrEqual(MIN_OBJECT_SHARE);
        }
    });
});

describe('M5-2: the compiled unit 2 student book loads the cut in the 2 thumbnails', () => {
    it('M5-2: each thumbnail loads a cut that is not the scene, equals the source pixels of its box, and holds 300 ppi', async () => {
        const { html } = compileStorytimeStudentBook(weeks(9, 16), { profile: STORYTIME_PRINT_PROFILE, mode: 'final' });
        const boxes = boxesOf(html);
        const widthMm = practiceBoxMm(styleOf(html));
        const rows = rowsOf(weeks(1, 16));
        const problems: string[] = [];
        for (const pin of CROPPED) {
            const own = boxes.filter((box) => box.id === pin.id);
            if (own.length !== 1) {
                problems.push(`${pin.id} (p${pin.page}): ${own.length} boxes in the compiled book, expected 1`);
                continue;
            }
            const scene = forgeFile(rowById(rows, pin.id), 'line');
            if (own[0].file === scene) problems.push(`${pin.id} (p${pin.page}): the thumbnail loads the whole scene ${path.basename(scene)}, not a cut`);
            if (!own[0].cls.includes('practice-picture')) problems.push(`${pin.id}: the box class is "${own[0].cls}", not practice-picture`);
        }
        expect(problems, 'the hen and tag thumbnails of the unit 2 book').toEqual([]);

        const table = readCropTable();
        for (const pin of CROPPED) {
            const cutFile = boxesOf(html).find((box) => box.id === pin.id)!.file;
            const [left, top, width, height] = table[pin.id].box;
            const source = await (await sharpOf(forgeFile(rowById(rows, pin.id), 'line'))).extract({ left, top, width, height }).flatten({ background: '#ffffff' }).greyscale().raw().toBuffer();
            const cut = await sharpOf(cutFile);
            const meta = await cut.metadata();
            expect([meta.width, meta.height], `${pin.id}: the cut is the size of its box`).toEqual([width, height]);
            const cutPixels = await (await sharpOf(cutFile)).flatten({ background: '#ffffff' }).greyscale().raw().toBuffer();
            expect(Buffer.compare(cutPixels, source), `${pin.id}: the cut equals the source pixels of box ${table[pin.id].box.join(',')}`).toBe(0);
            const ppi = width / (widthMm / 25.4);
            expect(ppi, `${pin.id}: ${width} px in the ${widthMm} mm thumbnail box`).toBeGreaterThanOrEqual(MIN_PPI);
        }
    }, 180_000);
});

describe('M5-3: guard, every other picture box of the unit 2 book is unchanged', () => {
    it('M5-3: each box outside the 2 thumbnails loads the file of the resolver, and the book holds no other crop', () => {
        const { html } = compileStorytimeStudentBook(weeks(9, 16), { profile: STORYTIME_PRINT_PROFILE, mode: 'final' });
        const rows = rowsOf(weeks(1, 16));
        const resolved = new Map(resolveStorytimePictureFiles(pictureFolder, rows, 'line').map((entry) => [entry.rowId, entry.file]));
        const others = boxesOf(html).filter((box) => !CROPPED_IDS.includes(box.id));
        expect(others.length, 'the book holds many other picture boxes').toBeGreaterThan(100);
        const moved = others.filter((box) => box.file !== resolved.get(box.id)).map((box) => `${box.id} (${box.cls}): ${path.basename(box.file)}`);
        expect(moved, 'boxes that load another file than the resolver').toEqual([]);
    }, 180_000);
});

describe('M5-4: guard, the resolver keeps the Forge pictures of the 2 rows', () => {
    it('M5-4: the line and color results of the hen and tag rows are the Forge files (the A3 readers read them)', () => {
        const rows = rowsOf(weeks(1, 16));
        for (const kind of ['line', 'color'] as const) {
            const resolved = resolveStorytimePictureFiles(pictureFolder, CROPPED_IDS.map((id) => rowById(rows, id)), kind);
            for (const [index, pin] of CROPPED.entries()) {
                expect(resolved[index].rowId).toBe(pin.id);
                expect(resolved[index].file, `${pin.id} ${kind} result`).toBe(forgeFile(rowById(rows, pin.id), kind));
            }
        }
    });
});

describe('M5-5: guard, unit 1 outputs are unchanged', () => {
    it('M5-5: the unit 1 student book loads the resolver files only, and the crop table holds no unit 1 row', () => {
        const unit1 = weeks(1, 8);
        const { html } = compileStorytimeStudentBook(unit1, { profile: STORYTIME_PRINT_PROFILE, mode: 'final' });
        const rows = rowsOf(unit1);
        const resolved = new Map(resolveStorytimePictureFiles(pictureFolder, rows, 'line').map((entry) => [entry.rowId, entry.file]));
        const boxes = boxesOf(html);
        expect(boxes.length, 'the unit 1 book holds picture boxes').toBeGreaterThan(100);
        const moved = boxes.filter((box) => box.file !== resolved.get(box.id)).map((box) => `${box.id}: ${path.basename(box.file)}`);
        expect(moved, 'unit 1 boxes that load another file than the resolver').toEqual([]);
        expect(boxes.filter((box) => CROPPED_IDS.includes(box.id)), 'the unit 1 book holds neither crop row').toEqual([]);
        if (fs.existsSync(CROP_TABLE)) {
            const unit1Ids = new Set(rows.map((row) => row.id));
            expect(Object.keys(readCropTable()).filter((id) => unit1Ids.has(id)), 'crop table rows of unit 1').toEqual([]);
        }
    }, 180_000);
});
