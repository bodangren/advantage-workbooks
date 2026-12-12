// Review A probe 7: decode the QR of page 2 of the 11 delivered print PDFs (read-only, scratch under measure/runs).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const REPO = '/home/daniebo/Desktop/Workbooks';
const require = createRequire(path.join(REPO, 'dashboard', 'package.json'));
const sharp = require('sharp') as typeof import('sharp');
const jsQR = require('jsqr');

const DIR = '/home/daniebo/Desktop/handoff/levels-5-9-covers-r8-2026-12-12/print';
const OUT = path.join(REPO, 'measure/runs/book_covers_20261007/.review-pdf-qr');
fs.mkdirSync(OUT, { recursive: true });
const WINDOW = { x: 0.6, y: 0.8, w: 0.3, h: 0.17 };
const LINE = 'https://line.me/ti/p/Pf7_EF98Pv';

for (const f of fs.readdirSync(DIR).filter((n) => n.endsWith('.pdf')).sort()) {
    const prefix = path.join(OUT, f.replace(/\.pdf$/, ''));
    for (const old of fs.readdirSync(OUT).filter((n) => n.startsWith(path.basename(prefix)))) fs.rmSync(path.join(OUT, old));
    execFileSync('pdfimages', ['-f', '2', '-l', '2', '-png', path.join(DIR, f), prefix], { stdio: 'ignore' });
    const images = fs.readdirSync(OUT).filter((n) => n.startsWith(path.basename(prefix))).sort();
    let report = '';
    for (const img of images) {
        const { data, info } = await sharp(path.join(OUT, img)).flatten({ background: '#ffffff' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
        const W = info.width, H = info.height;
        const left = Math.floor(W * WINDOW.x), top = Math.floor(H * WINDOW.y);
        const w = Math.floor(W * WINDOW.w), h = Math.floor(H * WINDOW.h);
        const rgba = new Uint8ClampedArray(w * h * 4);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            const s = ((top + y) * W + left + x) * 3, d = (y * w + x) * 4;
            rgba[d] = data[s]; rgba[d + 1] = data[s + 1]; rgba[d + 2] = data[s + 2]; rgba[d + 3] = 255;
        }
        const code = jsQR(rgba, w, h, { inversionAttempts: 'attemptBoth' });
        report += `${img}: ${W}x${H} ${code ? (code.data === LINE ? 'LINE-OK' : `WRONG(${code.data})`) : 'NO-QR'}; `;
    }
    console.log(`${f}: ${report}`);
}
