// @vitest-environment node
import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import jsQR from 'jsqr';
import sharp from 'sharp';

// Track book_covers_20261007, final acceptance F1. On 2026-10-25 Daniel replaced the back-cover QR link
// scanned.page/SuNe6d with the LINE Official account (Q-WB-20). The swap reached only the two printer PDFs
// (Origins 3.2, Quest 4). The cover kit and every back cover must carry it, so a rebuild or a new
// Canva export cannot bring the old link back.
const REPO = path.resolve(__dirname, '..', '..');
const ASSETS = path.join(REPO, 'assets');
const LINE_LINK = 'https://line.me/ti/p/Pf7_EF98Pv';
const BOOKS = [
    'Origins-1', 'Origins-2', 'Origins-3.1', 'Origins-3.2',
    'Quest-4', 'Quest-5', 'Quest-6.1', 'Quest-6.2',
    'Adventure-7.1', 'Adventure-7.2', 'Adventure-8.1', 'Adventure-8.2', 'Adventure-8.3',
    'Adventure-9.1', 'Adventure-9.2', 'Adventure-9.3',
];
/** Page width in mm: the back pages and the kit layer are 210 mm wide. */
const PAGE_MM = 210;
/**
 * The smallest module (one square of the code) at print size, in mm. The printed LINE code of 2026-10-25
 * has 0.76 mm, the old code 0.85 mm. The jsQR estimate of the module varies by about 5%, so the floor sits
 * at 0.60 mm.
 */
const MIN_MODULE_MM = 0.6;
/** The quiet zone (white margin) around the code, in modules. The QR standard asks 4. */
const QUIET_MODULES = 4;
/** The lowest luminance (0-255) that a pixel of the quiet zone may have. */
const QUIET_MIN_LUMA = 200;
/** The window of the page that holds the code: x 0.60-0.90, y 0.80-0.97 (the code sits at x 0.68-0.80, y 0.84-0.93). */
const WINDOW = { x: 0.6, y: 0.8, w: 0.3, h: 0.17 };

interface Found {
    data: string;
    /** Module size in mm at print size. */
    moduleMm: number;
    /** The lowest luminance in the quiet zone, 0 when the zone leaves the image. */
    quietMinLuma: number;
}

/** Decodes the QR code of a page image (flattened on white) and measures its module and quiet zone; null when no code decodes. */
async function readQr(file: string): Promise<Found | null> {
    const { data, info } = await sharp(file).flatten({ background: '#ffffff' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const W = info.width;
    const H = info.height;
    const left = Math.floor(W * WINDOW.x);
    const top = Math.floor(H * WINDOW.y);
    const width = Math.floor(W * WINDOW.w);
    const height = Math.floor(H * WINDOW.h);
    const rgba = new Uint8ClampedArray(width * height * 4);
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const s = ((top + y) * W + left + x) * 3;
            const d = (y * width + x) * 4;
            rgba[d] = data[s];
            rgba[d + 1] = data[s + 1];
            rgba[d + 2] = data[s + 2];
            rgba[d + 3] = 255;
        }
    }
    const code = jsQR(rgba, width, height, { inversionAttempts: 'attemptBoth' });
    if (!code) return null;
    const modules = 17 + 4 * code.version;
    const tl = code.location.topLeftFinderPattern;
    const tr = code.location.topRightFinderPattern;
    const bl = code.location.bottomLeftFinderPattern;
    const mod = Math.hypot(tl.x - tr.x, tl.y - tr.y) / (modules - 7);
    // The finder centers sit 3.5 modules inside the code, so the outer box of the code follows from them.
    const box = { l: tl.x - 3.5 * mod + left, t: tl.y - 3.5 * mod + top, r: tr.x + 3.5 * mod + left, b: bl.y + 3.5 * mod + top };
    const quiet = QUIET_MODULES * mod;
    let min = 255;
    for (let y = Math.floor(box.t - quiet); y < Math.ceil(box.b + quiet); y++) {
        for (let x = Math.floor(box.l - quiet); x < Math.ceil(box.r + quiet); x++) {
            // Skip the code itself and one pixel of edge blur around it.
            if (x >= box.l - 1 && x <= box.r + 1 && y >= box.t - 1 && y <= box.b + 1) continue;
            if (x < 0 || y < 0 || x >= W || y >= H) {
                min = 0;
                continue;
            }
            const i = (y * W + x) * 3;
            min = Math.min(min, 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
        }
    }
    return { data: code.data, moduleMm: mod / (W / PAGE_MM), quietMinLuma: min };
}

const targets: Array<[string, string]> = [
    ['assets/cover-kit/back-overlay.png', path.join(ASSETS, 'cover-kit', 'back-overlay.png')],
    ...BOOKS.map((b): [string, string] => [`assets/PA-${b}-Back Cover.png`, path.join(ASSETS, `PA-${b}-Back Cover.png`)]),
];

describe('back-cover QR code (Q-WB-20)', () => {
    it('covers the kit layer and all 16 back covers', () => {
        expect(BOOKS).toHaveLength(16);
        expect(targets).toHaveLength(17);
        for (const [, file] of targets) expect(fs.existsSync(file)).toBe(true);
    });

    describe.each(targets)('%s', (label, file) => {
        it('decodes to the LINE Official account link', async () => {
            const found = await readQr(file);
            expect(found, `${label}: no QR code decoded`).not.toBeNull();
            expect(found?.data).toBe(LINE_LINK);
        });

        it(`keeps a module of at least ${MIN_MODULE_MM} mm at print size`, async () => {
            const found = await readQr(file);
            expect(found, `${label}: no QR code decoded`).not.toBeNull();
            expect(found!.moduleMm).toBeGreaterThanOrEqual(MIN_MODULE_MM);
        });

        it(`keeps a quiet zone of ${QUIET_MODULES} modules (luminance ${QUIET_MIN_LUMA} or more)`, async () => {
            const found = await readQr(file);
            expect(found, `${label}: no QR code decoded`).not.toBeNull();
            expect(found!.quietMinLuma).toBeGreaterThanOrEqual(QUIET_MIN_LUMA);
        });
    });
});
