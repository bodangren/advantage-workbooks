/**
 * Red retry of Task 5.10 (post-audit n-1/n-2 letter scale, unit-aware path).
 *
 * PM decision, option (a): one shared unit 2 scale of 0.85 for all 7 letters
 * a, e, o, g, d, h, f; unit 1 stays at full size. The Green proposes
 * `UNIT2_FONT_SCALE` and `letterPrintData(letter, unit)` in
 * `dashboard/lib/storytime/print/letter-strokes.ts` (work in progress
 * `measure/runs/storytime_l2_unit2_20261106/t510-wip-letterprint.patch`;
 * names adopted here so Green can reuse them).
 *
 * Findings n-1 and n-2 of print-audit-proof-v2.md: h and f start dots below
 * the INNER top frame edge (1.27 mm, 1.35 mm); d/h at 0.9 and f at 0.89 while
 * a, e, o, g print at 1.0. A test that reads `fontScale` of a or o breaks the
 * unit 1 tests, so these tests read the unit 2 scale and geometry only through
 * `UNIT2_FONT_SCALE` and `letterPrintData(letter, 2)`.
 *
 * At HEAD the two exports do not exist, so every case below fails for that
 * named reason; the geometric checks are computed from the committed table
 * (LETTER_STROKES, LETTER_GUIDE, samplePath), the same helper the M-1 margin
 * tests use. No week file and no Thai data is read here.
 */
import { describe, expect, it } from 'vitest';
import * as strokes from '../lib/storytime/print/letter-strokes';
import { LETTER_BOX, LETTER_CELL_MM, LETTER_GUIDE, LETTER_STROKES, type LetterStrokeData } from '../lib/storytime/print/letter-strokes';
import { samplePath } from './fixtures/storytime-glyph-outline';

/** The 7 letters of unit 2 (weeks 9 to 15). */
const UNIT2 = ['a', 'e', 'o', 'g', 'd', 'h', 'f'] as const;

/** The letters of unit 1 (shared entries a and o print at full size there). */
const UNIT1 = ['n', 'a', 'p', 'm', 's', 't', 'o'] as const;

/** The millimetres of one letter-box unit (A-48 part 3a: UNIT_MM). */
const UNIT_MM = LETTER_CELL_MM.width / LETTER_BOX.width;

/** The margin that n-1 asks for: 1.5 mm from the INNER top frame edge. */
const MARGIN_MM = 1.5;

/** The letter-cell top frame line (student-book.ts `.letter-cell` border). */
const FRAME_MM = 0.6;

/** The PM-decided shared unit 2 print scale (option a). */
const EXPECTED_UNIT2_SCALE = 0.85;

/** The unit 2 exports of the Green proposal (absent at HEAD). */
const UNIT2_FONT_SCALE = (strokes as unknown as { UNIT2_FONT_SCALE?: unknown }).UNIT2_FONT_SCALE as number | undefined;
const letterPrintData = (strokes as unknown as { letterPrintData?: (letter: string, unit: number) => LetterStrokeData }).letterPrintData;

/** Rounds to one decimal, as the maker table does. */
const round1 = (value: number): number => Math.round(value * 10) / 10;

/** Moves a y from the table frame to a print scale about the baseline. */
function scaleY(y: number, factor: number): number {
    return round1(LETTER_BOX.baseline + (y - LETTER_BOX.baseline) * factor);
}

/** The frame in which the committed table entry is measured (fontScale, absent means 1). */
function tableFrame(letter: string): number {
    const data = LETTER_STROKES[letter] as { fontScale?: number; tableScale?: number };
    return data.tableScale ?? data.fontScale ?? 1;
}

/**
 * The top extent of one table entry moved to a target print scale, in box
 * units: the least y of the scaled stroke centerlines minus half the guide
 * stroke width, the scaled start dots minus their radii (trace dot 4.4), and
 * the scaled stroke numbers minus half the number size.
 */
function extentAt(letter: string, target: number): number {
    const data = LETTER_STROKES[letter];
    const factor = target / tableFrame(letter);
    const dots = [
        scaleY(data.modelDot.y, factor) - LETTER_GUIDE.modelDotRadius,
        scaleY(data.traceDot.y, factor) - LETTER_GUIDE.traceDotRadius,
        scaleY(data.dotOnlyDot.y, factor) - LETTER_GUIDE.modelDotRadius,
    ];
    const parts = data.strokes.flatMap((stroke) => {
        const top = Math.min(...samplePath(stroke.d, 0.25).map((point) => scaleY(point.y, factor)));
        return [top - LETTER_GUIDE.strokeWidth / 2, scaleY(stroke.number.y, factor) - LETTER_GUIDE.numberSize / 2];
    });
    return Math.min(...dots, ...parts);
}

/** The clear gap from the INNER edge of the top frame at a target scale. */
function innerMarginAt(letter: string, target: number): number {
    return extentAt(letter, target) * UNIT_MM - FRAME_MM;
}

describe('Task 5.10 U2SCALE retry: one unit 2 scale of 0.85, unit 1 unchanged', () => {
    it('U2SCALE-1: letterPrintData(l, 2) shares UNIT2_FONT_SCALE of 0.85; 0.85 fits, 0.9 fails f/h', () => {
        for (const letter of ['d', 'h', 'f'] as const) {
            expect(
                innerMarginAt(letter, EXPECTED_UNIT2_SCALE),
                `the letter ${letter} reaches ${MARGIN_MM} mm from the inner edge at 0.85 (margin ${innerMarginAt(letter, EXPECTED_UNIT2_SCALE).toFixed(2)} mm)`,
            ).toBeGreaterThanOrEqual(MARGIN_MM);
        }
        const fail09 = (['h', 'f'] as const).map((letter) => ({ letter, margin: innerMarginAt(letter, 0.9) }));
        expect(
            fail09.some((entry) => entry.margin < MARGIN_MM),
            `at 0.9 the tall letters would fail: ${fail09.map((entry) => `${entry.letter}=${entry.margin.toFixed(2)} mm`).join(', ')}`,
        ).toBe(true);
        expect(
            typeof UNIT2_FONT_SCALE,
            'the maker exports UNIT2_FONT_SCALE (absent at HEAD)',
        ).toBe('number');
        expect(UNIT2_FONT_SCALE, 'the shared unit 2 font scale is 0.85').toBe(EXPECTED_UNIT2_SCALE);
        expect(typeof letterPrintData, 'the maker exports letterPrintData (absent at HEAD)').toBe('function');
        const scales = UNIT2.map((letter) => letterPrintData!(letter, 2).fontScale ?? 1);
        expect(
            [...new Set(scales)],
            `all 7 unit 2 letters print at one scale, found ${UNIT2.map((letter, index) => `${letter}=${scales[index]}`).join(', ')}`,
        ).toEqual([UNIT2_FONT_SCALE]);
    });

    it.each(['d', 'h', 'f'] as const)('U2SCALE-2-%s: the ascender and the start dot keep 1.5 mm from the inner top edge at unit 2', (letter) => {
        expect(typeof letterPrintData, 'the maker exports letterPrintData (absent at HEAD)').toBe('function');
        const printed = letterPrintData!(letter, 2);
        const scale = printed.fontScale ?? 1;
        expect(scale, `the unit 2 print scale of ${letter} is 0.85`).toBe(EXPECTED_UNIT2_SCALE);
        const margin = innerMarginAt(letter, scale);
        expect(
            margin,
            `the letter ${letter} keeps ${MARGIN_MM} mm from the INNER top edge at unit 2 (extent ${extentAt(letter, scale).toFixed(2)} units, margin ${margin.toFixed(2)} mm; trace dot radius 4.4 included)`,
        ).toBeGreaterThanOrEqual(MARGIN_MM);
    });

    it('U2SCALE-3: the same 1.5 mm inner top margin holds for all 7 letters at unit 2', () => {
        expect(typeof letterPrintData, 'the maker exports letterPrintData (absent at HEAD)').toBe('function');
        const scales = UNIT2.map((letter) => letterPrintData!(letter, 2).fontScale ?? 1);
        expect(
            [...new Set(scales)],
            `the all-7 margin needs one shared unit 2 scale, found ${UNIT2.map((letter, index) => `${letter}=${scales[index]}`).join(', ')}`,
        ).toEqual([UNIT2_FONT_SCALE]);
        const short = UNIT2.map((letter) => ({ letter, margin: innerMarginAt(letter, scales[0]) })).filter(
            (entry) => entry.margin < MARGIN_MM,
        );
        expect(
            short.map((entry) => `${entry.letter} at ${entry.margin.toFixed(2)} mm`),
            `all 7 unit 2 letters keep ${MARGIN_MM} mm from the inner top edge at ${scales[0]}`,
        ).toEqual([]);
    });

    it('U2SCALE-4: the model letter prints at the same size for all 7 letters at unit 2', () => {
        expect(typeof letterPrintData, 'the maker exports letterPrintData (absent at HEAD)').toBe('function');
        const sizes = UNIT2.map((letter) => {
            const scale = letterPrintData!(letter, 2).fontScale ?? 1;
            return Math.round(LETTER_BOX.fontSize * scale * 100) / 100;
        });
        expect(
            [...new Set(sizes)],
            `the unit 2 model size is one value, found ${UNIT2.map((letter, index) => `${letter}=${sizes[index]}`).join(', ')}`,
        ).toHaveLength(1);
        expect(sizes[0], 'the shared unit 2 model size is 0.85 of the box font').toBe(
            Math.round(LETTER_BOX.fontSize * EXPECTED_UNIT2_SCALE * 100) / 100,
        );
    });

    it('U2SCALE-5: unit 1 keeps full size, so its cells stay byte-identical', () => {
        expect(typeof letterPrintData, 'the maker exports letterPrintData (absent at HEAD)').toBe('function');
        for (const letter of ['a', 'o'] as const) {
            const scale = letterPrintData!(letter, 1).fontScale ?? 1;
            expect(scale, `unit 1 keeps the full size for ${letter}`).toBe(1);
        }
        for (const letter of UNIT1) {
            const before = LETTER_STROKES[letter];
            const printed = letterPrintData!(letter, 1);
            expect(printed.strokes.map((stroke) => stroke.d), `unit 1 strokes of ${letter} equal the table`).toEqual(
                before.strokes.map((stroke) => stroke.d),
            );
            expect(printed.modelDot, `unit 1 model dot of ${letter} equals the table`).toEqual(before.modelDot);
            expect(printed.traceDot, `unit 1 trace dot of ${letter} equals the table`).toEqual(before.traceDot);
            expect(printed.dotOnlyDot, `unit 1 dot-only dot of ${letter} equals the table`).toEqual(before.dotOnlyDot);
        }
    });
});
