// @vitest-environment node
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import sharp from 'sharp';
import type { Page } from '@playwright/test';
import {
    renderFamilyCardJpegOnce,
    renderFamilyCardJpegWithCapture,
    type FamilyCardCapture,
} from '../scripts/storytime/set-family-pictures';

/**
 * Phase 1, Red: the bounded retry of a transient capture failure (spec section
 * "The Red test seam", plan.md Phase 1 task 2).
 *
 * The Green side adds three names to
 * `dashboard/scripts/storytime/set-family-pictures.ts`: the type
 * `FamilyCardCapture`, the function `renderFamilyCardJpegOnce`, and the
 * function `renderFamilyCardJpegWithCapture`. They do not exist at the Red
 * base, so this file fails on the missing seam exports.
 *
 * Every value below is written by hand. The test never reads a value from the
 * code under test. The injected capture raises the Playwright protocol error
 * on its first call and takes the real screenshot after that, so the test
 * needs no clock control and no timing luck.
 */

/** The source of a color patch, written by hand. */
type PatchSource = { kind: 'patch'; word: string; hex: string };

/** The source of a number card, written by hand. */
type DotsSource = { kind: 'dots'; word: string; count: number };

/** The transient Playwright protocol error of spec.md F1 and F10. */
const TRANSIENT_MESSAGE =
    'page.screenshot: Protocol error (Page.captureScreenshot): Unable to capture screenshot';

/** A non-transient error that names a missing source file, written by hand. */
const MISSING_SOURCE_MESSAGE = 'family picture: /no/such/card.png: not in MANIFEST';

/** The largest byte length of one JPEG: 150 KB. */
const MAX_JPEG_BYTES = 153_600;

/** The width and the height of one JPEG, in pixels. */
const JPEG_SIZE = 800;

/** The smallest and the largest quality of one JPEG. */
const MIN_QUALITY = 75;
const MAX_QUALITY = 82;

/** The size of the page and of the screenshot, in CSS pixels. */
const PAGE_SIZE = 400;

/**
 * The JPEG of one word, checked against the rules of the current
 * implementation: a progressive sRGB JPEG of 800 x 800 pixels, 150 KB or
 * less, quality 75 to 82, 4:2:0 subsampling, and no metadata block.
 * @param jpeg The JPEG buffer.
 * @param quality The quality of the encode.
 */
async function checkJpeg(jpeg: Buffer, quality: number): Promise<void> {
    expect(jpeg.slice(0, 2).toString('hex'), 'the JPEG start marker').toBe('ffd8');
    expect(jpeg.length, 'the byte length of the JPEG').toBeLessThanOrEqual(MAX_JPEG_BYTES);
    expect(Number.isInteger(quality), 'the quality is an integer').toBe(true);
    expect(quality, 'the quality is at least 75').toBeGreaterThanOrEqual(MIN_QUALITY);
    expect(quality, 'the quality is at most 82').toBeLessThanOrEqual(MAX_QUALITY);
    const metadata = await sharp(jpeg).metadata();
    expect(metadata.format, 'the format of the file').toBe('jpeg');
    expect(metadata.isProgressive, 'the file is a progressive JPEG').toBe(true);
    expect(metadata.space, 'the colour space of the file').toBe('srgb');
    expect(metadata.width, 'the width of the file').toBe(JPEG_SIZE);
    expect(metadata.height, 'the height of the file').toBe(JPEG_SIZE);
    expect(metadata.chromaSubsampling, 'the chroma subsampling of the file').toBe('4:2:0');
    expect(metadata.exif, 'the file holds no EXIF block').toBeUndefined();
    expect(metadata.icc, 'the file holds no ICC profile').toBeUndefined();
    expect(metadata.xmp, 'the file holds no XMP block').toBeUndefined();
}

/**
 * A capture that fails once with the transient protocol error and then takes
 * the real clipped screenshot on the page it receives.
 * @param calls The shared call count of the test.
 * @returns The capture step.
 */
function flakyThenReal(calls: { count: number }): FamilyCardCapture {
    return async (page: Page): Promise<Buffer> => {
        calls.count += 1;
        if (calls.count === 1) throw new Error(TRANSIENT_MESSAGE);
        return await page.screenshot({
            clip: { x: 0, y: 0, width: PAGE_SIZE, height: PAGE_SIZE },
            type: 'png',
        });
    };
}

describe('the transient capture retry of a family picture (Phase 1, Red)', () => {
    it('a first capture with the protocol error is retried and returns a valid JPEG', async () => {
        const source: PatchSource = { kind: 'patch', word: 'red', hex: '#E53935' };
        const calls = { count: 0 };
        const result = await renderFamilyCardJpegWithCapture(source, flakyThenReal(calls));
        expect(calls.count, 'the capture ran twice').toBe(2);
        await checkJpeg(result.jpeg, result.quality);
    }, 180_000);

    it('the bytes of the retry path equal the bytes of renderFamilyCardJpegOnce', async () => {
        const source: PatchSource = { kind: 'patch', word: 'red', hex: '#E53935' };
        const calls = { count: 0 };
        const viaRetry = await renderFamilyCardJpegWithCapture(source, flakyThenReal(calls));
        const viaOnce = await renderFamilyCardJpegOnce(source);
        expect(calls.count, 'the flaky capture ran twice').toBe(2);
        await checkJpeg(viaRetry.jpeg, viaRetry.quality);
        await checkJpeg(viaOnce.jpeg, viaOnce.quality);
        expect(
            createHash('sha256').update(viaRetry.jpeg).digest('hex'),
            'the hash of the retry path',
        ).toBe(createHash('sha256').update(viaOnce.jpeg).digest('hex'));
    }, 180_000);

    it('a non-transient error rejects at once after one attempt', async () => {
        const source: DotsSource = { kind: 'dots', word: 'seven', count: 7 };
        let calls = 0;
        const alwaysMissing: FamilyCardCapture = async (): Promise<Buffer> => {
            calls += 1;
            throw new Error(MISSING_SOURCE_MESSAGE);
        };
        await expect(
            renderFamilyCardJpegWithCapture(source, alwaysMissing),
            'the missing source rejects',
        ).rejects.toThrow(MISSING_SOURCE_MESSAGE);
        expect(calls, 'the capture ran once').toBe(1);
    }, 180_000);

    it('every attempt transient rejects after at most 4 attempts with the last error', async () => {
        const source: DotsSource = { kind: 'dots', word: 'seven', count: 7 };
        let calls = 0;
        const alwaysTransient: FamilyCardCapture = async (): Promise<Buffer> => {
            calls += 1;
            throw new Error(TRANSIENT_MESSAGE);
        };
        await expect(
            renderFamilyCardJpegWithCapture(source, alwaysTransient),
            'the lasting transient fault rejects',
        ).rejects.toThrow('Unable to capture screenshot');
        expect(calls, 'the capture ran four times').toBe(4);
    }, 180_000);
});
