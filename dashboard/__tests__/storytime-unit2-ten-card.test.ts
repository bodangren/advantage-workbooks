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
import { resolveStorytimePictureFiles } from '../lib/storytime/print/picture-check';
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
 *
 * Task 5.5f (Red, audit finding M-5 and n-6; orchestrator decision 2026-11-29): the table also carries the 14 card words
 * with no unit 2 card row: hand, leg, man, pan, hen, top, tag, peg, plane, box, bike, truck, chair (Forge round 1, color
 * files `u2fix-card-<word>-v1.png`) and face (Forge r3, `u2fix-card-face-v1.png`). The A6 kit prints color, so each word
 * maps to its color file. The 14 files are tracked in `content/storytime/l2/print/pictures-fix/` (like the D7 hair files and
 * the 5.5d crops), not in the git-ignored `pictures/` folder, so the build reads them from a fresh clone; the resolver
 * checks each SHA-256. The expected values are written by hand from `sha256sum` of the delivered files and from the Forge
 * manifests. Book rows stay as they are, as does the elbow card (it has its own card row, placed in Task 5.5e).
 *
 * Print size (measured): each of the 14 files is 1500 x 1500 px. The A6 picture area is at most 97 mm wide, so the card
 * prints each file at 1500 / (97 / 25.4) = about 393 ppi at most. The cases pin a floor of 300 ppi for the 14 files. They
 * do not pin the ppi of `ten.jpg` (about 209 ppi, PM decision of 2026-11-29).
 *
 * Cases added in 5.5f:
 *  - N5-1 (widened): the table holds exactly the 15 words.
 *  - N5-6: each of the 14 entries names its tracked file and its SHA-256, the file on disk has that SHA-256, is a 1500 px
 *    square PNG, and holds at least 300 ppi in the 97 mm area.
 *  - N5-2 and N5-3 (widened): each of the 15 unit 2 picture-type cards resolves to its fix file and its compiled A6 card loads it.
 *  - N5-4 (widened): exactly these 15 cards differ from the matched-row file; the elbow card and every other card keep it.
 *  - N5-5 (widened): the unit 1 kit changes in no card; its only picture-type cards of the 15 words are the 3 ten cards.
 */

const TEN_PICTURE = path.join(STORYTIME_ROOT, 'l2', 'media', 'w02', 'family', 'ten.jpg');
const TEN_REPLACEMENT = 'l2/media/w02/family/ten.jpg';
const TEN_SHA256 = '45548b692934a9ff1d9a39da120c214d77c8eeffc08bd582ff90a1bdc7285431';
const TEN_ROW = 'l2-w06-check-row-ten';
const APPLES_FILE = path.join(STORYTIME_ROOT, 'l2', 'print', 'pictures', 'l2-w06-check-row-ten-v2.png');
const FIX_TABLE = path.join(STORYTIME_ROOT, 'l2', 'print', 'u2', 'card-picture-fix.json');
const pictureFolder = path.join(STORYTIME_ROOT, 'l2', 'print', 'pictures');

/** The 14 card words that Task 5.5f adds: the kind and size of their unit 2 card, and the SHA-256 of the delivered color file. */
const FIX_CARDS: Record<string, { card: string; sha256: string }> = {
    hand: { card: 'picture/A6', sha256: 'c681a2105d7df01423728002f57776a251d9dafd13b36aba65e8e44252793797' },
    leg: { card: 'picture/A6', sha256: 'd5ec6af0ce626bb08474af604178a315289e864558d95191ebb0a99999b0564d' },
    man: { card: 'picture/A6', sha256: '6087914e54e12abd4f9534a19ea4231fddb7bdc313ca8b8f6285c2bafdb31466' },
    pan: { card: 'picture/A6', sha256: '7c1c8785d2739c93e984fa934ae2c8163baa8c790ca796a121a986115bb8eafd' },
    hen: { card: 'picture/A6', sha256: 'd559aabf74a556479b599266b36739e9c1a313349a9659c39b0dc4011433870a' },
    top: { card: 'picture/A6', sha256: 'bdecfc08aecb90a04843a2daf0f15322d46ee7a4776fbe307b1f8629cfeef88d' },
    tag: { card: 'picture/A6', sha256: 'e756f36fc8a262cba19e40dcc82245f6fa4681a5d8145bdc6b22cbdf9f65d499' },
    peg: { card: 'picture/A6', sha256: '43bed7af06052c0cd27f3bbc24688d8aa8acb2bdcc6a9334de26d8ad4e2d9a67' },
    plane: { card: 'family-picture/A6', sha256: 'adefc05f1b594c7cfcab731661e650ffd319160bbff3be80a9fe4e3cb866784d' },
    box: { card: 'family-picture/A6', sha256: '7a18b63627946ac4f4f55c47eefc3188788537722b3205acbc673465d2cf96e6' },
    bike: { card: 'family-picture/A6', sha256: '3db11d5277ab279aae8ceb469e2ac220a19a2234a44a35c3608d9a05d09ce77e' },
    truck: { card: 'family-picture/A6', sha256: '73446604bd8c222d0cc79e3acca52e3fe79c50e45d2e01b71774f1cd824a1d76' },
    chair: { card: 'family-picture/A6', sha256: '8af99fdc425c3e977eb1c4fd69ddf5835f9fefead5cef4ee73f1fb209ab075a3' },
    face: { card: 'sound-picture/A6', sha256: '90b9d0a0e7c9cc3c7503321ed5dc3d9b90c40a20fb70670aae970fddfaf65feb' },
};
const FIX_WORDS = Object.keys(FIX_CARDS);
const ALL_WORDS = ['ten', ...FIX_WORDS];
/** The version of the fix file by word: the tag card is the Forge r4 file (v2, Task 5.5h), every other word is v1. */
const fixVersion = (word: string) => (word === 'tag' ? 2 : 1);
const fixReplacement = (word: string) => `l2/print/pictures-fix/u2fix-card-${word}-v${fixVersion(word)}.png`;
const fixFile = (word: string) => (word === 'ten' ? TEN_PICTURE : path.join(STORYTIME_ROOT, fixReplacement(word)));
/** The label of every card that must change in the unit 2 kit, as `kind/size/label`, sorted. */
const CHANGED_CARDS = [
    'picture/A6/ten',
    ...FIX_WORDS.map((word) => `${FIX_CARDS[word].card}/${word}`),
].sort();
/** The elbow card row and its Forge r4 files (n-7, Task 5.5h): the version 3 color and line files of the picture folder. */
const ELBOW_ROW = 'l2-w11-card-elbow';
const ELBOW_COLOR = { file: 'l2-w11-card-elbow-v3.png', sha256: '8f4be21845c7f3ad06b7658e21824f90fbb22a4507d9c57cb032862f1efbe236' };
const ELBOW_LINE = { file: 'l2-w11-card-elbow-line-v3.png', sha256: '8899b3879e4189f58c97bd9e4a6c51df9b721a53ddeeee93c6066e18fe4c3a66' };
const A6_PICTURE_WIDTH_MM = 97;
const MIN_PPI = 300;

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
    it('N5-1: the table holds exactly the ten entry and the 14 added words, and the ten entry has the numeral picture and its SHA-256', () => {
        if (!fs.existsSync(FIX_TABLE)) throw new Error('content/storytime/l2/print/u2/card-picture-fix.json does not exist');
        const table = JSON.parse(fs.readFileSync(FIX_TABLE, 'utf8')) as Record<string, { replacement: string; replacementSha256: string }>;
        expect(Object.keys(table).sort(), 'the card words of the table').toEqual([...ALL_WORDS].sort());
        expect(table.ten.replacement).toBe(TEN_REPLACEMENT);
        expect(table.ten.replacementSha256).toBe(TEN_SHA256);
        expect(createHash('sha256').update(fs.readFileSync(TEN_PICTURE)).digest('hex'), 'the SHA-256 of ten.jpg on disk').toBe(TEN_SHA256);
    });
});

describe('N5-6: the 14 added entries and their files', () => {
    it.each(FIX_WORDS)('N5-6: %s names its tracked file and SHA-256; the file is a 1500 px PNG that holds at least 300 ppi', (word) => {
        if (!fs.existsSync(FIX_TABLE)) throw new Error('content/storytime/l2/print/u2/card-picture-fix.json does not exist');
        const table = JSON.parse(fs.readFileSync(FIX_TABLE, 'utf8')) as Record<string, { replacement: string; replacementSha256: string }>;
        const entry = table[word];
        expect(entry, `the table entry of ${word}`).toBeDefined();
        expect(entry.replacement, `${word} replacement`).toBe(fixReplacement(word));
        expect(entry.replacementSha256, `${word} SHA-256 in the table`).toBe(FIX_CARDS[word].sha256);
        const file = fixFile(word);
        expect(fs.existsSync(file), `${word} file ${fixReplacement(word)} exists`).toBe(true);
        const bytes = fs.readFileSync(file);
        expect(createHash('sha256').update(bytes).digest('hex'), `${word} SHA-256 on disk`).toBe(FIX_CARDS[word].sha256);
        expect(bytes.subarray(0, 8).toString('hex'), `${word} PNG signature`).toBe('89504e470d0a1a0a');
        const width = bytes.readUInt32BE(16);
        const height = bytes.readUInt32BE(20);
        expect([width, height], `${word} pixel size`).toEqual([1500, 1500]);
        const ppi = width / (A6_PICTURE_WIDTH_MM / 25.4);
        expect(ppi, `${word} ppi in the ${A6_PICTURE_WIDTH_MM} mm picture area`).toBeGreaterThanOrEqual(MIN_PPI);
    });
});

describe('N5-2: the unit 2 kit prints the fix picture on the cards of the table', () => {
    it('N5-2: the picture card "ten" resolves to ten.jpg, and the apples row is the row that it matched before', () => {
        const { kit, rows, delivered, files } = kitOf(2);
        const tens = kit.cards.filter((card) => card.label.toLowerCase() === 'ten' && STORYTIME_CARD_PICTURE_KINDS.includes(card.kind));
        expect(tens.map((card) => `${card.kind}/${card.size}`), 'the picture-type ten cards of unit 2').toEqual(['picture/A6']);
        expect(today(tens[0], rows, delivered, files), 'the file that the kit prints today (the n-5 finding)').toBe(APPLES_FILE);
        expect(cardFileFn()(tens[0], rows, delivered, files, { level: 2, unit: 2 }), 'the file after the fix').toBe(TEN_PICTURE);
    }, 120_000);

    it('N5-2: each of the 14 added words has one picture-type A6 card, and it resolves to its fix file', () => {
        const { kit, rows, delivered, files } = kitOf(2);
        const fn = cardFileFn();
        for (const word of FIX_WORDS) {
            const cards = kit.cards.filter((card) => card.label.toLowerCase() === word && STORYTIME_CARD_PICTURE_KINDS.includes(card.kind));
            expect(cards.map((card) => `${card.kind}/${card.size}`), `the picture-type ${word} cards of unit 2`).toEqual([FIX_CARDS[word].card]);
            expect(fn(cards[0], rows, delivered, files, { level: 2, unit: 2 }), `the file of the card ${word}`).toBe(fixFile(word));
            expect(today(cards[0], rows, delivered, files), `the card ${word} matched a row before`).toBeDefined();
        }
    }, 120_000);

    it('N5-2: the elbow card keeps the file of its own card row, and that row selects the r4 version 3 color file (n-7)', () => {
        const { kit, rows, delivered, files } = kitOf(2);
        const elbow = kit.cards.filter((card) => card.label.toLowerCase() === 'elbow' && STORYTIME_CARD_PICTURE_KINDS.includes(card.kind));
        expect(elbow.map((card) => `${card.kind}/${card.size}`), 'the elbow cards of unit 2').toEqual(['sound-picture/A6']);
        const file = cardFileFn()(elbow[0], rows, delivered, files, { level: 2, unit: 2 });
        expect(file, 'the elbow file').toBe(today(elbow[0], rows, delivered, files));
        expect(storytimeCardPictureRow(elbow[0], rows, delivered)?.id, 'the elbow row').toBe(ELBOW_ROW);
        expect(path.basename(file as string), 'the elbow color file name').toBe(ELBOW_COLOR.file);
        expect(createHash('sha256').update(fs.readFileSync(file as string)).digest('hex'), 'the elbow color SHA-256 on disk').toBe(ELBOW_COLOR.sha256);
    }, 120_000);

    it('N5-2: the elbow row resolves its line art to the r4 version 3 line file (n-7)', () => {
        const { rows } = kitOf(2);
        const row = rows.find((r) => r.id === ELBOW_ROW);
        expect(row, 'the elbow row is in the unit 2 picture rows').toBeDefined();
        const [line] = resolveStorytimePictureFiles(pictureFolder, [row as (typeof rows)[number]], 'line');
        expect(path.basename(line.file), 'the elbow line file name').toBe(ELBOW_LINE.file);
        expect(createHash('sha256').update(fs.readFileSync(line.file)).digest('hex'), 'the elbow line SHA-256 on disk').toBe(ELBOW_LINE.sha256);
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

    it('N5-3: each of the 14 added cards loads its fix file, and not the file of its matched row', () => {
        const { kit, rows, delivered, files } = kitOf(2);
        const fn = cardFileFn();
        const { html } = compileStorytimeCardSheet(kit.cards, 'A6', { pictureOf: (card) => fn(card, rows, delivered, files, { level: 2, unit: 2 }) });
        for (const word of FIX_WORDS) {
            const kind = FIX_CARDS[word].card.split('/')[0];
            const block = html.match(new RegExp(`<div class="card" data-kind="${kind}" data-label="${word}"[^>]*>([\\s\\S]*?)</div></div>`))?.[0] ?? '';
            expect(block, `the ${kind} card ${word} is in the A6 sheets`).not.toBe('');
            expect(block, `the card ${word} loads its fix file`).toContain(`<img src="${pathToFileURL(fixFile(word)).href}"`);
            const card = kit.cards.find((c) => c.kind === kind && c.label.toLowerCase() === word);
            const before = card ? today(card, rows, delivered, files) : undefined;
            expect(before, `the card ${word} matched a row before`).toBeDefined();
            expect(block, `the card ${word} does not load the file of its matched row`).not.toContain(pathToFileURL(before as string).href);
        }
    }, 120_000);
    it('N5-3: the compiled elbow card loads the r4 version 3 color file, and not the version 2 file', () => {
        const { kit, rows, delivered, files } = kitOf(2);
        const fn = cardFileFn();
        const { html } = compileStorytimeCardSheet(kit.cards, 'A6', { pictureOf: (card) => fn(card, rows, delivered, files, { level: 2, unit: 2 }) });
        const block = html.match(/<div class="card" data-kind="sound-picture" data-label="elbow"[^>]*>([\s\S]*?)<\/div><\/div>/)?.[0] ?? '';
        expect(block, 'the sound-picture card elbow is in the A6 sheets').not.toBe('');
        expect(block, 'the elbow card loads the version 3 file').toContain(`<img src="${pathToFileURL(path.join(pictureFolder, ELBOW_COLOR.file)).href}"`);
        expect(block, 'the elbow card does not load the version 2 file').not.toContain('l2-w11-card-elbow-v2.png');
    }, 120_000);
});

describe('N5-4: no other card of the unit 2 kit changes', () => {
    it('N5-4: exactly 15 cards differ from the matched-row file: the ten card and the 14 added words', () => {
        const { kit, rows, delivered, files } = kitOf(2);
        const fn = cardFileFn();
        const changed = kit.cards
            .filter((card) => fn(card, rows, delivered, files, { level: 2, unit: 2 }) !== today(card, rows, delivered, files))
            .map((card) => `${card.kind}/${card.size}/${card.label.toLowerCase()}`)
            .sort();
        expect(changed, 'cards of unit 2 whose picture file changes').toEqual(CHANGED_CARDS);
        expect(changed.length, 'the number of changed cards').toBe(15);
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

    it('N5-5: the picture-type cards of the 15 words in the unit 1 kit are the 3 ten cards, and each keeps its matched-row file', () => {
        const { kit, rows, delivered, files } = kitOf(1);
        const fn = cardFileFn();
        const cards = kit.cards.filter((card) => ALL_WORDS.includes(card.label.toLowerCase()) && STORYTIME_CARD_PICTURE_KINDS.includes(card.kind));
        expect(cards.map((card) => `${card.kind}/${card.label.toLowerCase()}`).sort(), 'the unit 1 picture-type cards of the 15 words').toEqual([
            'family-picture/ten',
            'picture/ten',
            'sound-picture/ten',
        ]);
        for (const card of cards) {
            expect(fn(card, rows, delivered, files, { level: 2, unit: 1 }), `${card.kind} ${card.label} file`).toBe(today(card, rows, delivered, files));
        }
    }, 120_000);
});
