// Review A probe: scaleFrameLogo geometry and invariants (read-only, no file writes).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { scaleFrameLogo, LEVEL_BAR_LIFT } from '../../../dashboard/lib/covers/compose.ts';
import { frontPage, PAGE_PT } from '../../../dashboard/lib/covers/template.ts';

const REPO = '/home/daniebo/Desktop/Workbooks';
const require = createRequire(path.join(REPO, 'dashboard', 'package.json'));
const sharp = require('sharp') as typeof import('sharp');
const FRAME = path.join(REPO, 'assets', 'cover-kit', 'front-frame.png');

function sha(b: Buffer) {
    return crypto.createHash('sha256').update(b).digest('hex');
}

async function raw(buf: Buffer) {
    return sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
}

function bbox(data: Buffer, W: number, y0: number, y1: number) {
    let minX = 1e9, maxX = -1, minY = 1e9, maxY = -1, count = 0;
    for (let y = y0; y < y1; y++) {
        for (let x = 0; x < W; x++) {
            if (data[(y * W + x) * 4 + 3] > 0) {
                count++;
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
            }
        }
    }
    return { minX, maxX, minY, maxY, count };
}

function runs(data: Buffer, W: number, H: number) {
    const out = [];
    let cur = null;
    for (let y = 0; y < H; y++) {
        let rowMin = 1e9, rowMax = -1;
        for (let x = 0; x < W; x++) {
            if (data[(y * W + x) * 4 + 3] > 0) {
                if (x < rowMin) rowMin = x;
                if (x > rowMax) rowMax = x;
            }
        }
        if (rowMax >= 0) {
            if (!cur) cur = { y0: y, y1: y, minX: rowMin, maxX: rowMax };
            else { cur.y1 = y; cur.minX = Math.min(cur.minX, rowMin); cur.maxX = Math.max(cur.maxX, rowMax); }
        } else if (cur) { out.push(cur); cur = null; }
    }
    if (cur) out.push(cur);
    return out;
}

function rowEqual(a: Buffer, b: Buffer, W: number, y0: number, y1: number) {
    for (let y = y0; y < y1; y++) {
        const a0 = y * W * 4;
        const b0 = y * W * 4;
        if (!a.subarray(a0, a0 + W * 4).equals(b.subarray(b0, b0 + W * 4))) return y;
    }
    return -1;
}

function inkIn(data: Buffer, W: number, y0: number, y1: number) {
    let n = 0;
    for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) if (data[(y * W + x) * 4 + 3] > 0) n++;
    return n;
}

const frame = fs.readFileSync(FRAME);
const meta = await sharp(frame).metadata();
const { data: base, info } = await raw(frame);
const W = info.width, H = info.height;
console.log(`frame ${meta.width} x ${meta.height} channels=${meta.channels}`);

const one = await scaleFrameLogo(frame, 1);
console.log(`scale 1: same buffer object=${one === frame} sha_eq=${sha(one) === sha(frame)}`);
console.log('LEVEL_BAR_LIFT =', LEVEL_BAR_LIFT);
console.log('original row runs (ink):', JSON.stringify(runs(base, W, H)));
console.log('original bar bbox rows 63..299:', JSON.stringify(bbox(base, W, 63, 300)));
console.log('original logo bbox rows 338..1374:', JSON.stringify(bbox(base, W, 338, 1375)));

const s = 0.736;
const scaled = await scaleFrameLogo(frame, s);
const { data: sd, info: si } = await raw(scaled);
console.log(`scale ${s}: ${si.width} x ${si.height}`);
console.log('scaled row runs (ink):', JSON.stringify(runs(sd, W, H)));
console.log(`bar rows 0..255 == original rows 63..318: ${rowEqual(sd, base, W, 0, 256) === -1}`);
console.log(`card rows 2000..${H - 1} == original same rows: ${rowEqual(sd, base, W, 2000, H) === -1}`);
console.log(`ink rows 1459..1999: scaled=${inkIn(sd, W, 1459, 2000)} original=${inkIn(base, W, 1459, 2000)}`);
console.log(`ink rows 1000..1458: scaled=${inkIn(sd, W, 1000, 1459)} original=${inkIn(base, W, 1000, 1459)}`);
console.log('scaled logo bbox rows 256..1999:', JSON.stringify(bbox(sd, W, 256, 2000)));
const left = Math.round(1219 * (1 - s));
console.log(`expected: left=${left} leftInk=${left + Math.round(404 * s)} rightInk=${left + Math.round(2034 * s)} top=${Math.round(236 - 19 * s)} bottom=${Math.round(236 - 19 * s) + Math.round(1055 * s)}`);

try {
    const tiny = await scaleFrameLogo(frame, 0.0001);
    console.log(`scale 0.0001: returned ${tiny.length} bytes (NO ERROR)`);
} catch (e) {
    console.log(`scale 0.0001: throws: ${String((e as Error).message).split('\n')[0]}`);
}

const lift = (LEVEL_BAR_LIFT * PAGE_PT.height) / 3366;
const book5 = { id: 'quest-5', level: '5', name: 'Quest 5' } as never;
const book4 = { id: 'quest-4', level: '4', name: 'Quest 4' } as never;
const grab = (html: string) => /class="level" x="([^"]+)" y="([^"]+)" font-size="([^"]+)"/.exec(html)!.slice(1).join(',');
console.log(`levelLift (pt) = ${lift}`);
console.log(`frontPage(quest-4, lift 0) level attr: ${grab(frontPage(book4, 'x'))}`);
console.log(`frontPage(quest-4, lift ${lift}) level attr: ${grab(frontPage(book4, 'x', lift))}`);
console.log(`frontPage(quest-5, lift ${lift}) level attr: ${grab(frontPage(book5, 'x', lift))}`);
console.log(`frontPage(quest-4, default) == frontPage(quest-4, 0): ${frontPage(book4, 'x') === frontPage(book4, 'x', 0)}`);
