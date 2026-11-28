// @vitest-environment node
/**
 * Red of the front title fit (track book_covers_20261007, Phase 4, finding N1 of the look judge
 * `measure/runs/book_covers_20261007/look-judge-p4-073a72ab.json`).
 *
 * The finding: on Adventure 7.2, 8.2, 8.3, 9.2, and 9.3 the title fills the whole inner width of
 * the title banner, and the last digit touches the star ornament on the right. Adventure 7.1, 8.1,
 * and 9.1 keep a gap of about 20 px of the 2000 px PNG.
 *
 * The contract: for each of the 16 catalogue books, the INK of the rendered front title keeps a gap
 * of at least `MIN_GAP_PX` CSS px from the star ornaments of the banner, on both sides.
 *
 *   T1: the gap, for each book (one test each; the error names the book, the side, and the gap).
 *   T2: the approved Quest 4 title (Daniel, Phase 1 manual verification) keeps its position and
 *       its full size (62 pt, no shrink): the fit rule changes no approved title render.
 *
 * How the gap is measured (the page script and the ornament geometry, no new art):
 *   - Ink: the real page (`coverDocument` + `frontPage`, the Chrome the cover script uses, the real
 *     fonts) is shot twice at 3x, with and without the title. The pixels that differ are the title
 *     ink. The ink is used, not the advance box, because a digit such as "1" has a wide side bearing
 *     in League Spartan: the advance box of "Adventure 7.1" reaches 20 pt into the star, but its ink
 *     does not.
 *   - Ornament: the free banner fill in `assets/cover-kit/front-frame.png`. For each ink row, the
 *     free interval runs from the middle of the banner outward to the first pixel whose color is
 *     not the banner fill of that row (RGB distance 45). The star tips are the narrowest part
 *     (about 101.6 to 484.8 pt, at about 719 pt from the top edge; measured 2026-11-28).
 *   - Gap: for each ink row, the distance in CSS px from the ink to the free interval end on each
 *     side; the smallest value on each side.
 *
 * Why 4 CSS px (3 pt, about 1 mm): the first run of this test (2026-11-28, Chrome, real fonts)
 * measured 16 books. The three Adventure books that the look judge accepted (7.1, 8.1, 9.1) keep
 * 4.8 to 5.4 CSS px on the right (this measure counts the soft edge of the star, so it is smaller
 * than the judge's 20 px of the 2000 px PNG). The five that touch (7.2, 8.2, 8.3, 9.2, 9.3) measure
 * -4.0 to -2.3 CSS px: the ink is over the star. 4 CSS px sits between the two groups, so the five
 * fail and the three accepted books pass. The 8 other books have 55 CSS px or more.
 *
 * The contract holds no layout choice: a smaller title, a smaller `maxWidth`, or a fit rule for
 * long titles passes it. The test reads no art file; the front picture is the kit frame on white.
 */
import fs from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import sharp from 'sharp';
import type { Browser } from '@playwright/test';
import { COVER_BOOKS, coverBook } from '../lib/covers/catalogue';
import { COVER_FONT_FACES, FRONT_TEXT, PAGE_PT, coverDocument, frontPage } from '../lib/covers/template';
import { fontFaceCss } from '../lib/document-wrapper/print-fonts';

/** The smallest gap between the title ink and a star ornament, in CSS px (794 px = 210 mm). */
const MIN_GAP_PX = 4;

/** The page in CSS px and the screenshot scale. */
const PAGE_PX = { width: 794, height: 1077 };
const SCALE = 3;
/** CSS px in one point. */
const PX_PER_PT = PAGE_PX.width / PAGE_PT.width;

const FRAME = path.join(process.cwd(), '..', 'assets', 'cover-kit', 'front-frame.png');

let browser: Browser | undefined;
let pageUrl = '';
let frame: { data: Buffer; width: number };
const table: string[] = [];

/** The title ink rows of one book: for each row, the ink span in points. */
interface Measure {
    gapLeft: number;
    gapRight: number;
    /** The title font size and position after the page script ran. */
    title: { size: number; x: number; y: number };
}

/** The free banner interval of one frame row, in frame px, from the banner middle outward. */
function freeInterval(row: number): [number, number] {
    const C = 4;
    const at = (x: number) => (row * frame.width + x) * C;
    const cx = Math.round((PAGE_PT.width / 2) * (frame.width / PAGE_PT.width));
    const mid = [frame.data[at(cx)], frame.data[at(cx) + 1], frame.data[at(cx) + 2]];
    const near = (x: number) => Math.hypot(frame.data[at(x)] - mid[0], frame.data[at(x) + 1] - mid[1], frame.data[at(x) + 2] - mid[2]) < 45;
    let l = cx;
    while (l > 0 && near(l - 1)) l--;
    let r = cx;
    while (r < frame.width - 1 && near(r + 1)) r++;
    return [l, r];
}

async function measure(id: string): Promise<Measure> {
    const book = coverBook(id);
    const html = coverDocument([frontPage(book, pageUrl)], fontFaceCss(COVER_FONT_FACES));
    const page = await browser!.newPage({ viewport: PAGE_PX, deviceScaleFactor: SCALE });
    try {
        await page.setContent(html, { waitUntil: 'load' });
        await page.waitForSelector('body[data-ready]');
        const clip = { x: 0, y: 0, ...PAGE_PX };
        const withTitle = await page.screenshot({ clip });
        const title = await page.evaluate(() => {
            const t = document.querySelector('text.title') as SVGTextElement;
            const out = { size: Number(t.getAttribute('font-size')), x: Number(t.getAttribute('x')), y: Number(t.getAttribute('y')) };
            t.style.visibility = 'hidden';
            return out;
        });
        const without = await page.screenshot({ clip });
        const a = await sharp(withTitle).removeAlpha().raw().toBuffer({ resolveWithObject: true });
        const b = await sharp(without).removeAlpha().raw().toBuffer();
        const W = a.info.width;
        const ptPerShotPx = PAGE_PT.width / W;
        const framePerPt = frame.width / PAGE_PT.width;
        let gapLeft = Infinity;
        let gapRight = Infinity;
        for (let y = 0; y < a.info.height; y++) {
            let first = -1;
            let last = -1;
            for (let x = 0; x < W; x++) {
                const i = (y * W + x) * 3;
                if (Math.max(Math.abs(a.data[i] - b[i]), Math.abs(a.data[i + 1] - b[i + 1]), Math.abs(a.data[i + 2] - b[i + 2])) > 40) {
                    if (first < 0) first = x;
                    last = x;
                }
            }
            if (first < 0) continue;
            const [fl, fr] = freeInterval(Math.round(y * ptPerShotPx * framePerPt));
            gapLeft = Math.min(gapLeft, (first * ptPerShotPx - fl / framePerPt) * PX_PER_PT);
            gapRight = Math.min(gapRight, (fr / framePerPt - (last + 1) * ptPerShotPx) * PX_PER_PT);
        }
        if (!Number.isFinite(gapLeft)) throw new Error(`${book.name}: no title ink found in the front render`);
        return { gapLeft, gapRight, title };
    } finally {
        await page.close();
    }
}

beforeAll(async () => {
    const raw = await sharp(FRAME).raw().ensureAlpha().toBuffer({ resolveWithObject: true });
    frame = { data: raw.data, width: raw.info.width };
    pageUrl = `data:image/png;base64,${(await sharp(FRAME).flatten({ background: '#ffffff' }).png().toBuffer()).toString('base64')}`;
    const { chromium } = await import('@playwright/test');
    browser = await chromium.launch({ channel: 'chrome', timeout: 30_000 });
}, 120_000);

afterAll(async () => {
    try {
        await browser?.close();
    } finally {
        if (table.length) fs.writeSync(1, `title gaps (CSS px, min ${MIN_GAP_PX}):\n${table.join('\n')}\n`);
    }
});

describe('front title fit (look judge N1)', () => {
    it('covers all 16 catalogue books', () => {
        expect(COVER_BOOKS).toHaveLength(16);
    });

    it.each(COVER_BOOKS)('T1 %s: the title ink keeps the minimum gap from both star ornaments', async (id) => {
        const m = await measure(id);
        const name = coverBook(id).name;
        table.push(`  ${name.padEnd(14)} left ${m.gapLeft.toFixed(1)}  right ${m.gapRight.toFixed(1)}  size ${m.title.size.toFixed(2)} pt`);
        const bad = [
            ...(m.gapLeft < MIN_GAP_PX ? [`left star gap ${m.gapLeft.toFixed(1)} CSS px`] : []),
            ...(m.gapRight < MIN_GAP_PX ? [`right star gap ${m.gapRight.toFixed(1)} CSS px`] : []),
        ];
        expect(bad, `${name}: title touches the banner ornament (the gap must be ${MIN_GAP_PX} CSS px or more): ${bad.join(', ')}`).toEqual([]);
    }, 60_000);

    it('T2 quest-4: the approved title keeps its place and its full size', async () => {
        const m = await measure('quest-4');
        expect(m.title.size, 'Quest 4 title size (pt)').toBeCloseTo(62, 2);
        expect(m.title.x, 'Quest 4 title x (pt)').toBeCloseTo(296.5, 2);
        expect(m.title.y, 'Quest 4 title baseline (pt)').toBeCloseTo(738.77, 2);
        expect(FRONT_TEXT.title.size, 'FRONT_TEXT.title.size').toBe(62);
    }, 60_000);
});
