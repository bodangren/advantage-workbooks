// Review A probe 6: row profile of the front diff for Adventure 7.2 (read-only).
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { createRequire } from 'node:module';

const REPO = '/home/daniebo/Desktop/Workbooks';
const require = createRequire(path.join(REPO, 'dashboard', 'package.json'));
const sharp = require('sharp') as typeof import('sharp');

const blob = (rev: string, p: string) => execFileSync('git', ['cat-file', 'blob', `${rev}:${p}`], { cwd: REPO, maxBuffer: 64 * 1024 * 1024 });
const raw = async (b: Buffer) => sharp(b).flatten({ background: '#ffffff' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });

const p = 'assets/PA-Adventure-7.2-Front Cover.png';
const oldI = await raw(blob('c49b74eb', p));
const newI = await raw(blob('c964535c', p));
const W = oldI.info.width, H = oldI.info.height;
const rc = new Array(H).fill(0), rm = new Array(H).fill(0);
for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3;
        const d = Math.max(Math.abs(oldI.data[i] - newI.data[i]), Math.abs(oldI.data[i + 1] - newI.data[i + 1]), Math.abs(oldI.data[i + 2] - newI.data[i + 2]));
        if (d > 0) { rc[y]++; rm[y] = Math.max(rm[y], d); }
    }
}
for (const [a, b] of [[560, 620], [620, 700], [700, 820], [820, 900], [1600, 1700], [1700, 1800], [1800, 1920]]) {
    let c = 0, m = 0, rows = 0;
    for (let y = a; y < b; y++) { c += rc[y]; m = Math.max(m, rm[y]); if (rc[y]) rows++; }
    console.log(`rows ${a}..${b - 1}: diff_px=${c} max=${m} rows_with_diff=${rows}`);
}
const firsts: string[] = [];
for (let y = 0; y < H; y += 1) {
    if (y >= 594 && rc[y]) firsts.push(`${y}:${rc[y]}/${rm[y]}`);
}
console.log('rows >=594 with diff (first 40):', firsts.slice(0, 40).join(' '));
