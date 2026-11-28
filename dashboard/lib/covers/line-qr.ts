import qrcode from 'qrcode-generator';
import sharp from 'sharp';

/** The LINE Official account that the back-cover QR opens (Q-WB-20, Daniel, 2026-10-25). */
export const LINE_QR_URL = 'https://line.me/ti/p/Pf7_EF98Pv';

/** The white plate under the code, in kit pixels (2480 x 3366, 300 ppi): left, top, width, height. */
export const LINE_QR_PLATE = { left: 1658, top: 2814, width: 350, height: 355 };

/**
 * The top-left corner of the code in kit pixels. The print pipeline moves the code 2 px right, so the
 * printed code starts at x 1704, the place of the October printer files.
 */
const CODE_ORIGIN = { left: 1702, top: 2861 };
/** One module in kit pixels: 9 px is 0.76 mm at 300 ppi. */
const MODULE_PX = 9;
/** The code size that the October printer files use: version 3, 29 modules. */
const CODE_MODULES = 29;

/**
 * Paints the LINE QR code onto the white plate of the back-overlay layer. The code is version 3 with
 * error correction Q, the level of the October 2026 printer files. Throws when the code is not 29 modules.
 * @param png The back-overlay layer as a PNG of the kit size (RGBA).
 * @returns The layer as a PNG with the plate repainted and the code drawn.
 */
export async function paintLineQr(png: Buffer): Promise<Buffer> {
    const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const qr = qrcode(0, 'Q');
    qr.addData(LINE_QR_URL);
    qr.make();
    const modules = qr.getModuleCount();
    if (modules !== CODE_MODULES) throw new Error(`LINE QR is ${modules} modules, expected ${CODE_MODULES}`);
    const put = (x: number, y: number, rgb: number) => {
        const i = (y * info.width + x) * 4;
        data[i] = rgb;
        data[i + 1] = rgb;
        data[i + 2] = rgb;
        data[i + 3] = 255;
    };
    for (let y = LINE_QR_PLATE.top; y < LINE_QR_PLATE.top + LINE_QR_PLATE.height; y++) {
        for (let x = LINE_QR_PLATE.left; x < LINE_QR_PLATE.left + LINE_QR_PLATE.width; x++) put(x, y, 255);
    }
    for (let row = 0; row < modules; row++) {
        for (let col = 0; col < modules; col++) {
            if (!qr.isDark(row, col)) continue;
            for (let y = 0; y < MODULE_PX; y++) {
                for (let x = 0; x < MODULE_PX; x++) put(CODE_ORIGIN.left + col * MODULE_PX + x, CODE_ORIGIN.top + row * MODULE_PX + y, 0);
            }
        }
    }
    return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png({ compressionLevel: 9 }).toBuffer();
}
