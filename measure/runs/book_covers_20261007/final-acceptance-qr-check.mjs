// Final acceptance of book_covers_20261007: decode the back-cover QR code of the kit, the 16 back PNGs, and the print PDFs.
// Run: node measure/runs/book_covers_20261007/final-acceptance-qr-check.mjs
// Reads only; writes page renders under /home/daniebo/.cache/covers-final/qr/. Prints ASCII (URLs, file names).
import { createRequire } from 'module';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawnSync } from 'child_process';

const require = createRequire('/home/daniebo/Desktop/Workbooks/dashboard/package.json');
const jsQR = require('jsqr');
const sharp = require('sharp');

const REPO = '/home/daniebo/Desktop/Workbooks';
const OUT = '/home/daniebo/.cache/covers-final/qr';
fs.mkdirSync(OUT, { recursive: true });
const PRINT = path.join(os.homedir(), 'Desktop', 'print-ready');
const HANDOFF = path.join(os.homedir(), 'Desktop', 'handoff', 'levels-5-9-covers-2026-11-28', 'print');

/** Decodes the QR in an image buffer (RGB or RGBA on white); tries the whole image, then scaled copies. */
async function decode(input) {
    for (const width of [null, 1200, 1800]) {
        let img = sharp(input).flatten({ background: '#ffffff' });
        if (width) img = img.resize({ width });
        const { data, info } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
        const r = jsQR(new Uint8ClampedArray(data), info.width, info.height, { inversionAttempts: 'attemptBoth' });
        if (r) return r.data;
    }
    return null;
}

/** The QR window of a back page as a fraction of the page: x 0.64-0.83, y 0.82-0.95 (from the 100 dpi diff box). */
async function cropQr(file) {
    const meta = await sharp(file).metadata();
    const left = Math.floor(meta.width * 0.62);
    const top = Math.floor(meta.height * 0.81);
    const width = Math.floor(meta.width * 0.24);
    const height = Math.floor(meta.height * 0.16);
    return sharp(file).extract({ left, top, width, height }).toBuffer();
}

const rows = [];
async function record(label, getBuf) {
    let url = null;
    try {
        url = await decode(await getBuf());
    } catch (e) {
        url = 'ERROR ' + String(e.message).slice(0, 80);
    }
    rows.push([label, url]);
    console.log(`${url === null ? 'NODECODE' : 'DECODED '} ${label} -> ${url}`);
}

// 1. The kit overlay.
await record('assets/cover-kit/back-overlay.png (full)', async () => fs.readFileSync(path.join(REPO, 'assets/cover-kit/back-overlay.png')));
await record('assets/cover-kit/back-overlay.png (qr window)', () => cropQr(path.join(REPO, 'assets/cover-kit/back-overlay.png')));

// 2. The 16 back PNGs in assets/.
const books = ['Origins-1', 'Origins-2', 'Origins-3.1', 'Origins-3.2', 'Quest-4', 'Quest-5', 'Quest-6.1', 'Quest-6.2',
    'Adventure-7.1', 'Adventure-7.2', 'Adventure-8.1', 'Adventure-8.2', 'Adventure-8.3', 'Adventure-9.1', 'Adventure-9.2', 'Adventure-9.3'];
for (const b of books) {
    const f = path.join(REPO, 'assets', `PA-${b}-Back Cover.png`);
    await record(`assets/PA-${b}-Back Cover.png`, () => cropQr(f));
}

// 3. The print PDFs: page 2 at 300 dpi.
const pdfs = [
    ...['Origins-3.2', 'Quest-4'].map((b) => [`print-ready/${b} (live, 2026-10-25)`, path.join(PRINT, `Primary-Advantage-${b}-Cover_PDFX-1a.pdf`)]),
    ...['Origins-3.2', 'Quest-4'].map((b) => [`print-ready/superseded-2026-10-25/${b} (2026-10-07)`, path.join(PRINT, 'superseded-2026-10-25', `Primary-Advantage-${b}-Cover_PDFX-1a.pdf`)]),
    ...books.slice(5).map((b) => [`handoff/print/${b}`, path.join(HANDOFF, `Primary-Advantage-${b}-Cover_PDFX-1a.pdf`)]),
    ...['Origins-1', 'Origins-3.2', 'Quest-4'].map((b) => [`rebuild-at-HEAD/${b}`, path.join('/home/daniebo/.cache/covers-final/older', `Primary-Advantage-${b}-Cover_PDFX-1a.pdf`)]),
];
for (const [label, pdf] of pdfs) {
    const stem = path.join(OUT, label.replace(/[^A-Za-z0-9.]+/g, '_'));
    const r = spawnSync('pdftoppm', ['-r', '300', '-f', '2', '-l', '2', '-png', pdf, stem]);
    if (r.status !== 0) {
        console.log(`ERROR pdftoppm ${label}`);
        rows.push([label, 'ERROR pdftoppm']);
        continue;
    }
    const png = fs.readdirSync(OUT).find((n) => n.startsWith(path.basename(stem)) && n.endsWith('.png'));
    await record(label, () => cropQr(path.join(OUT, png)));
}

const urls = new Map();
for (const [label, url] of rows) {
    if (!urls.has(url)) urls.set(url, []);
    urls.get(url).push(label);
}
console.log('\nSUMMARY by decoded value:');
for (const [url, labels] of urls) console.log(`  ${url}: ${labels.length} item(s)`);
