import sharp from 'sharp';

/**
 * The picture part of a cover side (track book_covers_20261007): the book art under the kit layers,
 * combined into one opaque picture. The HTML template draws only text on it, so the print PDF has
 * no transparency (PDF/X-1a) and the text stays vector.
 */

/** The page proportion: 210 x 285 mm. */
export const PAGE_RATIO = 210 / 285;

/**
 * Cuts a wide picture into the back (left) and the front (right): the middle part with the
 * proportion of two pages, then its two halves.
 * @param wide The wide picture.
 * @returns The back and the front as PNG buffers. Throws when the picture is narrower than two pages.
 */
export async function cutWide(wide: Buffer): Promise<{ back: Buffer; front: Buffer }> {
    const { width = 0, height = 0 } = await sharp(wide).metadata();
    const half = Math.floor((height * PAGE_RATIO * 2) / 2);
    if (half * 2 > width) throw new Error(`The wide picture (${width} x ${height}) is narrower than two pages (${half * 2} px)`);
    const left = Math.floor((width - half * 2) / 2);
    const crop = (x: number) => sharp(wide).extract({ left: x, top: 0, width: half, height }).png().toBuffer();
    return { back: await crop(left), front: await crop(left + half) };
}

/**
 * The art on the page: scaled to cover the page, centered across, and at the top or in the middle
 * (as Canva placed it: the front art at the top, the back art in the middle).
 * @param art The art picture.
 * @param size The page size in pixels.
 * @param align Where the art sits when it is taller than the page.
 * @returns An RGBA PNG of the page size.
 */
export async function placeArt(art: Buffer, size: { width: number; height: number }, align: 'top' | 'center'): Promise<Buffer> {
    return sharp(art)
        .resize(size.width, size.height, { fit: 'cover', position: align === 'top' ? 'north' : 'centre', kernel: 'lanczos3' })
        .ensureAlpha()
        .png()
        .toBuffer();
}

/**
 * The ink of the kit front frame (`assets/cover-kit/front-frame.png`, 2480 x 3366), in frame rows:
 * the level bar (rows 63..299), the logo banner (338..1374, columns 404..2034), and the book-name
 * card (2801..3219). Rows between the bands are empty, so the frame splits at `barEnd` and `cardStart`.
 */
const FRAME_BANDS = { barInk: 63, barEnd: 319, logoInkTop: 338, logoCenterX: 1219, cardStart: 2000 };

/** How far the level bar rises, in frame rows, when the logo is scaled: its top ink row is then the trim. */
export const LEVEL_BAR_LIFT = FRAME_BANDS.barInk;

/** The row of the logo banner top when the logo is scaled: the last shadow row of the raised level bar. */
const SCALED_LOGO_TOP = 236;

/**
 * Scales the logo banner of the front frame so that the heroes of the art clear it. The level bar
 * rises by `LEVEL_BAR_LIFT` onto the trim, the banner keeps its center column and is anchored at
 * the top (its bottom rises), and the book-name card stays.
 * @param frame The kit front frame (RGBA PNG, 2480 x 3366).
 * @param scale The logo scale in (0, 1]. 1 returns the frame as it is.
 * @returns The frame PNG with the scaled logo.
 */
export async function scaleFrameLogo(frame: Buffer, scale: number): Promise<Buffer> {
    if (scale === 1) return frame;
    const { width = 0, height = 0 } = await sharp(frame).metadata();
    const { barInk, barEnd, logoInkTop, logoCenterX, cardStart } = FRAME_BANDS;
    const band = (top: number, bottom: number) => sharp(frame).extract({ left: 0, top, width, height: bottom - top }).png().toBuffer();
    const logo = await sharp(await band(barEnd, cardStart))
        .resize(Math.round(width * scale), Math.round((cardStart - barEnd) * scale), { kernel: 'lanczos3' })
        .png()
        .toBuffer();
    return sharp({ create: { width, height, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
        .composite([
            { input: await band(barInk, barEnd), left: 0, top: 0 },
            { input: logo, left: Math.round(logoCenterX * (1 - scale)), top: Math.round(SCALED_LOGO_TOP - (logoInkTop - barEnd) * scale) },
            { input: await band(cardStart, height), left: 0, top: cardStart },
        ])
        .png()
        .toBuffer();
}

/**
 * One cover side: the art, then the kit layers in order, flattened on white.
 * @param art The placed art (from `placeArt`).
 * @param layers The kit layers (RGBA PNGs of the page size), bottom first.
 * @returns A JPEG (quality 95) of the page size.
 */
export async function composeSide(art: Buffer, layers: Buffer[]): Promise<Buffer> {
    // sharp runs flatten before composite in one pipeline, so the flatten is a second step.
    const stacked = await sharp(art).composite(layers.map((input) => ({ input }))).png().toBuffer();
    return sharp(stacked).flatten({ background: '#ffffff' }).jpeg({ quality: 95, chromaSubsampling: '4:4:4' }).toBuffer();
}
