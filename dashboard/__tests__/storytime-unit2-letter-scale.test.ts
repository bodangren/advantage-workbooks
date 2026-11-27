/**
 * Red tests for Task 5.10 (post-audit n-1/n-2 letter scale, maker code).
 *
 * Findings n-1 and n-2 of measure/runs/storytime_l2_unit2_20261106/print-audit-proof-v2.md:
 * n-1: the h and f start dots sit 1.27 mm and 1.35 mm under the INNER top frame
 * edge; the v1 fix asked for 1.5 mm or more from the inner edge.
 * n-2: the fix prints d and h at 0.9 and f at 0.89 of the box font size while
 * a, e, o, g print at 1.0; the d bowl is 12.3 mm high against 13.6 mm x-height;
 * the stems are 2.12 mm (d, h, f) against 2.37 to 2.41 mm (a, o, g).
 *
 * The four cases below use the layout geometry of the letter-box module
 * (LETTER_BOX, LETTER_CELL_MM, LETTER_STROKES, LETTER_GUIDE) and the same
 * sampling helper (samplePath) that storytime-print-a48-part3a.test.ts and
 * storytime-unit2-audit-fixes.test.ts use. No week file and no Thai data is
 * read here.
 */
import { describe, expect, it } from 'vitest';
import { LETTER_BOX, LETTER_CELL_MM, LETTER_GUIDE, LETTER_STROKES } from '../lib/storytime/print/letter-strokes';
import { samplePath } from './fixtures/storytime-glyph-outline';

/** The 7 letters of unit 2 (weeks 9 to 15). */
const UNIT2 = ['a', 'e', 'o', 'g', 'd', 'h', 'f'] as const;

/** The millimetres of one letter-box unit (A-48 part 3a: UNIT_MM). */
const UNIT_MM = LETTER_CELL_MM.width / LETTER_BOX.width;

/** The margin that n-1 asks for: 1.5 mm from the INNER top frame edge. */
const MARGIN_MM = 1.5;

/** The letter-cell top frame line (student-book.ts `.letter-cell` border). */
const FRAME_MM = 0.6;

/** The effective print scale of one letter: `fontScale`, absent means 1. */
function effectiveScale(letter: string): number {
    const data = LETTER_STROKES[letter] as { fontScale?: number };
    return data.fontScale ?? 1;
}

/**
 * The top extent of one letter in box units: the least y of the sampled
 * stroke centerlines minus half the guide stroke width, the three start dots
 * minus their radii, and the stroke number labels minus half the number size.
 * A small y is near the top frame of the cell.
 */
function topExtentUnits(letter: string): number {
    const data = LETTER_STROKES[letter];
    const dots = [
        data.modelDot.y - LETTER_GUIDE.modelDotRadius,
        data.traceDot.y - LETTER_GUIDE.traceDotRadius,
        data.dotOnlyDot.y - LETTER_GUIDE.modelDotRadius,
    ];
    const strokes = data.strokes.flatMap((stroke) => {
        const top = Math.min(...samplePath(stroke.d, 0.25).map((point) => point.y));
        return [top - LETTER_GUIDE.strokeWidth / 2, stroke.number.y - LETTER_GUIDE.numberSize / 2];
    });
    return Math.min(...dots, ...strokes);
}

/** The clear gap from the INNER edge of the top frame to the top extent. */
function innerMarginMm(letter: string): number {
    return topExtentUnits(letter) * UNIT_MM - FRAME_MM;
}

describe('Task 5.10 U2SCALE: one letter scale with a 1.5 mm inner top margin', () => {
    it('U2SCALE-1: the 7 unit 2 letters share one font scale, 0.9', () => {
        const scales = UNIT2.map((letter) => ({ letter, scale: effectiveScale(letter) }));
        const uniq = [...new Set(scales.map((entry) => entry.scale))];
        expect(
            uniq,
            `all 7 unit 2 letters use one font scale, found ${scales.map((entry) => `${entry.letter}=${entry.scale}`).join(', ')}`,
        ).toHaveLength(1);
        expect(uniq[0], 'the shared unit 2 font scale is 0.9').toBe(0.9);
    });

    it.each(['d', 'h', 'f'] as const)('U2SCALE-2-%s: the start dot and the ascender keep 1.5 mm from the inner top edge', (letter) => {
        const margin = innerMarginMm(letter);
        expect(
            margin,
            `the letter ${letter} keeps ${MARGIN_MM} mm from the INNER top frame edge (top extent ${topExtentUnits(letter).toFixed(2)} units, margin ${margin.toFixed(2)} mm)`,
        ).toBeGreaterThanOrEqual(MARGIN_MM);
    });

    it('U2SCALE-3: the same 1.5 mm inner top margin holds for all 7 letters at that scale', () => {
        const scales = UNIT2.map((letter) => effectiveScale(letter));
        const uniq = [...new Set(scales)];
        expect(
            uniq,
            `the all-7 margin needs one shared scale, found ${UNIT2.map((letter, index) => `${letter}=${scales[index]}`).join(', ')}`,
        ).toHaveLength(1);
        const short = UNIT2.map((letter) => ({ letter, margin: innerMarginMm(letter) })).filter(
            (entry) => entry.margin < MARGIN_MM,
        );
        expect(
            short.map((entry) => `${entry.letter} at ${entry.margin.toFixed(2)} mm`),
            `all 7 unit 2 letters keep ${MARGIN_MM} mm from the INNER top frame edge at the shared scale`,
        ).toEqual([]);
    });

    it('U2SCALE-4: the model letter prints at the same size for all 7 letters', () => {
        const sizes = UNIT2.map((letter) => ({
            letter,
            size: Math.round(LETTER_BOX.fontSize * effectiveScale(letter) * 100) / 100,
        }));
        const uniq = [...new Set(sizes.map((entry) => entry.size))];
        expect(
            uniq,
            `the model letter font size is one value for all 7 letters, found ${sizes.map((entry) => `${entry.letter}=${entry.size}`).join(', ')}`,
        ).toHaveLength(1);
    });
});
