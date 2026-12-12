// Review A probe 3: does the logo resize fringe (alpha handling)? (read-only)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const REPO = '/home/daniebo/Desktop/Workbooks';
const require = createRequire(path.join(REPO, 'dashboard', 'package.json'));
const sharp = require('sharp') as typeof import('sharp');

const frame = fs.readFileSync(path.join(REPO, 'assets', 'cover-kit', 'front-frame.png'));
const W = 2480;
const top = 319, bottom = 2000, height = bottom - top;
const bandPng = await sharp(frame).extract({ left: 0, top, width: W, height }).png().toBuffer();
const s = 0.736;
const w = Math.round(W * s);
const h = Math.round(height * s);

// The code path: a plain resize of the RGBA band (as compose.ts does).
const codeRaw = await sharp(bandPng).resize(w, h, { kernel: 'lanczos3' }).ensureAlpha().raw().toBuffer();

// Reference: an explicit premultiplied resize.
const src = await sharp(bandPng).ensureAlpha().raw().toBuffer();
const pre = Buffer.from(src);
for (let i = 0; i < src.length; i += 4) {
    const a = src[i + 3];
    pre[i] = Math.round((src[i] * a) / 255);
    pre[i + 1] = Math.round((src[i + 1] * a) / 255);
    pre[i + 2] = Math.round((src[i + 2] * a) / 255);
}
const preResized = await sharp(pre, { raw: { width: W, height, channels: 4 } }).resize(w, h, { kernel: 'lanczos3' }).ensureAlpha().raw().toBuffer();
const ref = Buffer.from(preResized);
let divideByZero = 0;
for (let i = 0; i < ref.length; i += 4) {
    const a = ref[i + 3];
    if (a === 0) { divideByZero++; ref[i] = 0; ref[i + 1] = 0; ref[i + 2] = 0; continue; }
    for (let c = 0; c < 3; c++) ref[i + c] = Math.min(255, Math.round((ref[i + c] * 255) / a));
}

const n = w * h;
let count = 0, max = 0, sum = 0, maxAt = -1;
for (let i = 0; i < n; i++) {
    let d = 0;
    for (let c = 0; c < 4; c++) d = Math.max(d, Math.abs(codeRaw[i * 4 + c] - ref[i * 4 + c]));
    if (d > 0) { count++; sum += d; if (d > max) { max = d; maxAt = i; } }
}
const xy = maxAt >= 0 ? { x: maxAt % w, y: Math.floor(maxAt / w) } : null;
console.log(`code path vs premultiplied reference: differing_px=${count} of ${n} max_delta=${max} mean_delta=${(sum / (count || 1)).toFixed(2)}`);
if (maxAt >= 0) console.log('worst pixel:', JSON.stringify({ ...xy, code: Array.from(codeRaw.subarray(maxAt * 4, maxAt * 4 + 4)), ref: Array.from(ref.subarray(maxAt * 4, maxAt * 4 + 4)) }));
console.log(`transparent output pixels=${divideByZero}`);

// Fringe scan on the code path: partly transparent pixels far darker than their nearest opaque neighbour.
const lum = (d: Buffer, i: number) => 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
let fringe = 0, worst = { x: -1, y: -1, alpha: 0, l: 0, near: 0 };
for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        const al = codeRaw[i * 4 + 3];
        if (al === 0 || al === 255) continue;
        let best = -1, bestD = 1e9;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const j = (y + dy) * w + x + dx;
            if (codeRaw[j * 4 + 3] === 255) {
                const d = Math.abs(lum(codeRaw, j) - lum(codeRaw, i));
                if (d < bestD) { bestD = d; best = j; }
            }
        }
        if (best < 0) continue;
        const drop = lum(codeRaw, best) - lum(codeRaw, i);
        if (drop > 60) { fringe++; if (drop > worst.near - worst.l) worst = { x, y, alpha: al, l: Math.round(lum(codeRaw, i)), near: Math.round(lum(codeRaw, best)) }; }
    }
}
console.log(`partly transparent pixels darker than the nearest opaque neighbour by >60 luminance: ${fringe}`);
console.log('worst fringe pixel:', JSON.stringify(worst));
