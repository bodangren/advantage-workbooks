// Review A probe 2: composite rounding in the band copies (read-only).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { scaleFrameLogo } from '../../../dashboard/lib/covers/compose.ts';

const REPO = '/home/daniebo/Desktop/Workbooks';
const require = createRequire(path.join(REPO, 'dashboard', 'package.json'));
const sharp = require('sharp') as typeof import('sharp');

async function raw(buf: Buffer) {
    return sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
}

const frame = fs.readFileSync(path.join(REPO, 'assets', 'cover-kit', 'front-frame.png'));
const { data: base, info } = await raw(frame);
const W = info.width;
const scaled = await scaleFrameLogo(frame, 0.736);
const { data: sd } = await raw(scaled);

/** Compare scaled rows [y0,y1) with original rows [y0+dy, y1+dy); report count and max channel delta. */
function compare(y0: number, y1: number, dy: number) {
    let count = 0, max = 0, maxAlpha = 0;
    for (let y = y0; y < y1; y++) {
        for (let x = 0; x < W; x++) {
            const a = (y * W + x) * 4;
            const b = ((y + dy) * W + x) * 4;
            let d = 0;
            for (let c = 0; c < 4; c++) d = Math.max(d, Math.abs(sd[a + c] - base[b + c]));
            if (d > 0) {
                count++;
                max = Math.max(max, d);
                maxAlpha = Math.max(maxAlpha, Math.abs(sd[a + 3] - base[b + 3]));
            }
        }
    }
    return { count, max, maxAlpha };
}

console.log('bar band rows 0..235 vs original 63..298:', JSON.stringify(compare(0, 236, 63)));
console.log('bar band rows 0..221 vs original 63..284:', JSON.stringify(compare(0, 222, 63)));
console.log('card empty above rows 2000..2800 vs original:', JSON.stringify(compare(2000, 2801, 0)));
console.log('card ink rows 2801..3219 vs original:', JSON.stringify(compare(2801, 3220, 0)));
console.log('card empty below rows 3220..3365 vs original:', JSON.stringify(compare(3220, 3366, 0)));

// Which rows of the card band differ, and by how much.
let first = -1, last = -1;
for (let y = 2000; y < 3366; y++) {
    let diff = false;
    for (let x = 0; x < W && !diff; x++) {
        const a = (y * W + x) * 4;
        for (let c = 0; c < 4; c++) if (sd[a + c] !== base[a + c]) { diff = true; break; }
    }
    if (diff) { if (first < 0) first = y; last = y; }
}
console.log(`card band differing row range: ${first}..${last}`);

// Alpha histogram of the original card band (how much semi-transparency there is).
const histp = [0, 0, 0, 0];
for (let y = 2000; y < 3366; y++) for (let x = 0; x < W; x++) {
    const al = base[(y * W + x) * 4 + 3];
    if (al === 0) histp[0]++;
    else if (al === 255) histp[3]++;
    else if (al < 128) histp[1]++;
    else histp[2]++;
}
console.log(`card band alpha histogram: 0=${histp[0]} 1..127=${histp[1]} 128..254=${histp[2]} 255=${histp[3]}`);
