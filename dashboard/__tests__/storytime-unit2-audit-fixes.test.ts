/**
 * Red tests for Task 5.9 (audit fix batch, maker code): findings M-1 and m-6
 * of measure/runs/storytime_l2_unit2_20261106/print-audit-proof-v1.md.
 *
 * M-1: the letters d, h and f are cut at the top of the letter cells, and the
 * start dots of h and f sit on the cell frame. The fix scales the glyph or
 * lowers the baseline so that the ascender and the start dot sit inside the
 * cell with a margin of 1.5 mm or more.
 *
 * m-6: step D5 (Share) maps to the write-it part, but the page prints only
 * "D4". The fix prints "D4·D5" on the part.
 *
 * The M-1 checks use the layout geometry of the letter-box module
 * (LETTER_BOX, LETTER_CELL_MM, LETTER_STROKES), the same units that
 * storytime-print-a48-part3a.test.ts and storytime-print-step-system.test.ts
 * use. The m-6 checks use the step-code module (storytimeStepEntry,
 * storytimeStep), the code that renders the step codes. No week file and no
 * Thai data is read here.
 */
import { describe, expect, it } from 'vitest';
import { LETTER_BOX, LETTER_CELL_MM, LETTER_STROKES } from '../lib/storytime/print/letter-strokes';
import { storytimeStep, storytimeStepEntry } from '../lib/storytime/print/step-map';
import { samplePath } from './fixtures/storytime-glyph-outline';

/** The millimetres of one letter-box unit (A-48 part 3a: UNIT_MM). */
const UNIT_MM = LETTER_CELL_MM.width / LETTER_BOX.width;

/** The margin that M-1 asks for: 1.5 mm inside the cell. */
const MARGIN_MM = 1.5;

/** The same margin in letter-box units. */
const MARGIN_UNITS = MARGIN_MM / UNIT_MM;

/** The letters that M-1 names as cut at the top. */
const CLIPPED = ['d', 'h', 'f'] as const;

/** The letters that M-1 names as fitting in their cells. */
const FITTING = ['a', 'e', 'o', 'g'] as const;

/**
 * The top of the glyph ink proxy of one letter: the least y of the sampled
 * stroke centerlines, the three start dots, and the stroke number labels.
 * A small y is near the top frame of the cell.
 */
function topUnits(letter: string): { name: string; y: number }[] {
    const data = LETTER_STROKES[letter];
    const dots: { name: string; y: number }[] = [
        { name: 'modelDot', y: data.modelDot.y },
        { name: 'traceDot', y: data.traceDot.y },
        { name: 'dotOnlyDot', y: data.dotOnlyDot.y },
    ];
    const strokes = data.strokes.flatMap((stroke, index) => {
        const top = Math.min(...samplePath(stroke.d, 0.25).map((point) => point.y));
        return [
            { name: `stroke${index + 1}`, y: top },
            { name: `number${index + 1}`, y: stroke.number.y },
        ];
    });
    return [...dots, ...strokes];
}

describe('Task 5.9 M-1: the ascender and the start dot sit inside the cell', () => {
    it.each([...CLIPPED])('M-1-%s: the top keeps a margin of 1.5 mm from the cell frame', (letter) => {
        const margin = (value: number): number => value * UNIT_MM;
        const problems = topUnits(letter).filter((item) => item.y < MARGIN_UNITS);
        expect(
            problems.map((item) => `${item.name} at ${margin(item.y).toFixed(2)} mm`),
            `the letter ${letter} keeps ${MARGIN_MM} mm from the top frame`,
        ).toEqual([]);
    });

    it('M-1-guard: the letters that fit keep their dots and stay inside the margin', () => {
        const pins: Record<string, { x: number; y: number }> = {
            a: { x: 66.4, y: 34.4 },
            e: { x: 31.5, y: 56 },
            o: { x: 50, y: 32.4 },
            g: { x: 66, y: 35.5 },
        };
        for (const letter of FITTING) {
            const data = LETTER_STROKES[letter];
            expect(data.modelDot, `the model dot of ${letter} is unchanged`).toEqual(pins[letter]);
            expect(data.traceDot, `the trace dot of ${letter} is unchanged`).toEqual(pins[letter]);
            expect(data.dotOnlyDot, `the dot-only dot of ${letter} is unchanged`).toEqual(pins[letter]);
            const problems = topUnits(letter).filter((item) => item.y < MARGIN_UNITS);
            expect(problems, `the letter ${letter} still fits`).toEqual([]);
        }
    });
});

describe('Task 5.9 m-6: the write-it part prints D4·D5', () => {
    it('m-6-map: step D5 (Share) maps to the write-it part', () => {
        const entry = storytimeStepEntry('D5');
        expect(entry, 'step D5 maps to a part').toBeDefined();
        expect(entry?.block).toBe('write-it');
        expect(entry?.pageKind).toBe('writing');
    });

    it('m-6-code: the write-it part prints the code D4·D5', () => {
        const entry = storytimeStepEntry('D5');
        expect(entry?.code).toBe('D4·D5');
    });

    it('m-6-step: the step code D4·D5 resolves and covers D4 and D5', () => {
        const entry = storytimeStep('D4·D5');
        expect(entry.steps).toEqual(expect.arrayContaining(['D4', 'D5']));
        expect(entry.block).toBe('write-it');
    });
});
