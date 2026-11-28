// @vitest-environment node
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { STORYTIME_ROOT, storytimeWeekFile } from '../lib/storytime/files';
import { StorytimeWeekSchema, type StorytimeWeek } from '../lib/storytime/schema';
import * as cardKit from '../lib/storytime/print/card-kit';
import {
    STORYTIME_CARD_PICTURE_KINDS,
    compileStorytimeCardSheet,
    storytimeCardKit,
    storytimeCardPictureRow,
    storytimeDeliveredPictures,
    type StorytimeCard,
} from '../lib/storytime/print/card-kit';
import { readPictureRows } from '../scripts/storytime/make-card-kit-pdf';

/**
 * Task 5.5c (Red, audit finding n-5, print-audit-proof-v4 section 4 finding 7; PM decision 2026-11-29: "point the
 * ten card to the numeral-10 picture (l2/media/w02/family/ten.jpg)"): the A6 card "ten" of the unit 2 kit matches
 * the check row `l2-w06-check-row-ten` and prints its color file `l2-w06-check-row-ten-v2.png`, which shows 10
 * apples and no numeral. The card prints `ten.jpg` instead, as the check rows of the student book do.
 *
 * The unit 1 kit is shipped (printer package MANIFEST SHA-256 042c52e3...), and its 3 "ten" cards (kinds picture,
 * sound-picture, family-picture) keep the apples. So the fix is a table of the unit 2 folder, not a change of the
 * row: `content/storytime/l2/print/u2/card-picture-fix.json`, by card word in lower case:
 *   { "ten": { "replacement": "l2/media/w02/family/ten.jpg", "replacementSha256": "<hex>" } }
 * The new function `storytimeCardPictureFile(card, rows, delivered, files, { level, unit })` of `card-kit.ts` gives the
 * absolute file that a card prints: the replacement of a picture-type card whose word is in the table of the unit,
 * else `files.get(row.id)` of the matched row (what `make-card-kit-pdf.ts` does now), else undefined. The CLI calls it
 * for `pictureOfCard`. It throws when the replacement is missing or has another SHA-256.
 *
 * The expected values are written by hand: the file path and SHA-256 of the numeral picture come from Task 5.5a of
 * the plan (the D1 table entry of `l2-w06-check-row-ten`). The file holds no Thai string. Nothing is written.
 *
 * Print size (measured, not pinned): `ten.jpg` is 800 x 800 px. The A6 picture area is at most 97 mm wide (105 mm card
 * minus 2 x 4 mm safe margin; `.card-picture img` has `max-width: 100%` and never scales up), so the card prints it at
 * about 209 ppi at most. The PM decision names this file, so the cases do not pin a ppi floor for the card; the plan
 * line of this task records the figure for the PM.
 *
 * Cases:
 *  - N5-1: the table holds exactly the "ten" entry with the numeral picture and its SHA-256.
 *  - N5-2: the unit 2 kit prints `ten.jpg` on the picture card "ten" (the function result).
 *  - N5-3: the compiled A6 sheets of the unit 2 kit load `ten.jpg` on that card, and the apples file on no card.
 *  - N5-4: no other card of the unit 2 kit changes (exactly 1 card differs from the matched-row file).
 *  - N5-5: the unit 1 kit changes in no card (its 3 ten cards keep the apples file).
 */

const TEN_PICTURE = path.join(STORYTIME_ROOT, 'l2', 'media', 'w02', 'family', 'ten.jpg');
const TEN_REPLACEMENT = 'l2/media/w02/family/ten.jpg';
const TEN_SHA256 = '45548b692934a9ff1d9a39da120c214d77c8eeffc08bd582ff90a1bdc7285431';
const TEN_ROW = 'l2-w06-check-row-ten';
const APPLES_FILE = path.join(STORYTIME_ROOT, 'l2', 'print', 'pictures', 'l2-w06-check-row-ten-v2.png');
const FIX_TABLE = path.join(STORYTIME_ROOT, 'l2', 'print', 'u2', 'card-picture-fix.json');
const pictureFolder = path.join(STORYTIME_ROOT, 'l2', 'print', 'pictures');

type CardFileFn = (
    card: StorytimeCard,
    rows: unknown[],
    delivered: ReadonlySet<string>,
    files: ReadonlyMap<string, string>,
    where: { level: number; unit: number },
) => string | undefined;

function cardFileFn(): CardFileFn {
    const fn = (cardKit as unknown as { storytimeCardPictureFile?: CardFileFn }).storytimeCardPictureFile;
    if (typeof fn !== 'function') throw new Error('card-kit.ts exports no function storytimeCardPictureFile');
    return fn;
}

function week(n: number): StorytimeWeek {
    return StorytimeWeekSchema.parse(JSON.parse(fs.readFileSync(storytimeWeekFile(STORYTIME_ROOT, 2, n), 'utf8')));
}

/** The kit of one unit with the rows and the delivered pictures that the CLI builds for it. */
function kitOf(unit: 1 | 2) {
    const list = Array.from({ length: 8 }, (_, i) => week((unit - 1) * 8 + 1 + i));
    const kit = storytimeCardKit(list);
    const rows = readPictureRows(STORYTIME_ROOT, 2, unit);
    const { delivered, files } = storytimeDeliveredPictures(pictureFolder, rows);
    return { kit, rows, delivered, files };
}

/** The file that the CLI prints today for a card: the color file of the matched row. */
function today(card: StorytimeCard, rows: ReturnType<typeof kitOf>['rows'], delivered: ReadonlySet<string>, files: ReadonlyMap<string, string>): string | undefined {
    const row = storytimeCardPictureRow(card, rows, delivered);
    return row ? files.get(row.id) : undefined;
}

describe('N5-1: the card picture fix table of unit 2', () => {
    it('N5-1: the table holds exactly the ten entry with the numeral picture and its SHA-256', () => {
        if (!fs.existsSync(FIX_TABLE)) throw new Error('content/storytime/l2/print/u2/card-picture-fix.json does not exist');
        const table = JSON.parse(fs.readFileSync(FIX_TABLE, 'utf8')) as Record<string, { replacement: string; replacementSha256: string }>;
        expect(Object.keys(table), 'the card words of the table').toEqual(['ten']);
        expect(table.ten.replacement).toBe(TEN_REPLACEMENT);
        expect(table.ten.replacementSha256).toBe(TEN_SHA256);
        expect(createHash('sha256').update(fs.readFileSync(TEN_PICTURE)).digest('hex'), 'the SHA-256 of ten.jpg on disk').toBe(TEN_SHA256);
    });
});

describe('N5-2: the unit 2 kit prints the numeral picture on the card ten', () => {
    it('N5-2: the picture card "ten" resolves to ten.jpg, and the apples row is the row that it matched before', () => {
        const { kit, rows, delivered, files } = kitOf(2);
        const tens = kit.cards.filter((card) => card.label.toLowerCase() === 'ten' && STORYTIME_CARD_PICTURE_KINDS.includes(card.kind));
        expect(tens.map((card) => `${card.kind}/${card.size}`), 'the picture-type ten cards of unit 2').toEqual(['picture/A6']);
        expect(today(tens[0], rows, delivered, files), 'the file that the kit prints today (the n-5 finding)').toBe(APPLES_FILE);
        expect(cardFileFn()(tens[0], rows, delivered, files, { level: 2, unit: 2 }), 'the file after the fix').toBe(TEN_PICTURE);
    }, 120_000);
});

describe('N5-3: the compiled A6 sheets of the unit 2 kit', () => {
    it('N5-3: the card ten loads ten.jpg, and no card loads the apples file', () => {
        const { kit, rows, delivered, files } = kitOf(2);
        const fn = cardFileFn();
        const { html } = compileStorytimeCardSheet(kit.cards, 'A6', { pictureOf: (card) => fn(card, rows, delivered, files, { level: 2, unit: 2 }) });
        const ten = html.match(/<div class="card" data-kind="picture" data-label="ten"[^>]*>([\s\S]*?)<\/div><\/div>/)?.[0] ?? '';
        expect(ten, 'the picture card ten is in the A6 sheets').not.toBe('');
        expect(ten, 'the card ten loads ten.jpg').toContain(`<img src="${pathToFileURL(TEN_PICTURE).href}"`);
        expect(html, 'no card loads the apples file').not.toContain(pathToFileURL(APPLES_FILE).href);
    }, 120_000);
});

describe('N5-4: no other card of the unit 2 kit changes', () => {
    it('N5-4: exactly 1 card differs from the matched-row file, and it is the picture card ten', () => {
        const { kit, rows, delivered, files } = kitOf(2);
        const fn = cardFileFn();
        const changed = kit.cards
            .filter((card) => fn(card, rows, delivered, files, { level: 2, unit: 2 }) !== today(card, rows, delivered, files))
            .map((card) => `${card.kind}/${card.size}/${card.label}`);
        expect(changed, 'cards of unit 2 whose picture file changes').toEqual(['picture/A6/ten']);
        expect(kit.cards.length, 'the unit 2 kit holds many cards').toBeGreaterThan(150);
    }, 120_000);
});

describe('N5-5: unit 1 outputs are unchanged', () => {
    it('N5-5: no card of the unit 1 kit changes, and its 3 ten cards keep the apples file', () => {
        const { kit, rows, delivered, files } = kitOf(1);
        const fn = cardFileFn();
        const changed = kit.cards
            .filter((card) => fn(card, rows, delivered, files, { level: 2, unit: 1 }) !== today(card, rows, delivered, files))
            .map((card) => `${card.kind}/${card.size}/${card.label}`);
        expect(changed, 'cards of unit 1 whose picture file changes').toEqual([]);
        const tens = kit.cards.filter((card) => card.label.toLowerCase() === 'ten' && STORYTIME_CARD_PICTURE_KINDS.includes(card.kind));
        expect(tens.map((card) => card.kind).sort(), 'the unit 1 ten cards').toEqual(['family-picture', 'picture', 'sound-picture']);
        expect(storytimeCardPictureRow(tens[0], rows, delivered)?.id, 'the unit 1 ten cards match the apples row').toBe(TEN_ROW);
        for (const card of tens) expect(fn(card, rows, delivered, files, { level: 2, unit: 1 }), `${card.kind} ten file`).toBe(APPLES_FILE);
    }, 120_000);
});
