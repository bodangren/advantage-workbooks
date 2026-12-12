// Review A probe 5: fronts with unchanged art (Adventure 7.2, 9.3) changed only in the header? (read-only)
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { createRequire } from 'node:module';

const REPO = '/home/daniebo/Desktop/Workbooks';
const require = createRequire(path.join(REPO, 'dashboard', 'package.json'));
const sharp = require('sharp') as typeof import('sharp');

const blob = (rev: string, p: string) => execFileSync('git', ['cat-file', 'blob', `${rev}:${p}`], { cwd: REPO, maxBuffer: 64 * 1024 * 1024 });
const raw = async (b: Buffer) => sharp(b).flatten({ background: '#ffffff' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });

for (const book of ['Adventure-7.2', 'Adventure-9.3']) {
    const p = `assets/PA-${book}-Front Cover.png`;
    const oldI = await raw(blob('c49b74eb', p));
    const newI = await raw(blob('c964535c', p));
    const W = oldI.info.width, H = oldI.info.height;
    const rowDiff = new Array(H).fill(0);
    const rowMax = new Array(H).fill(0);
    let count = 0;
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const i = (y * W + x) * 3;
            const d = Math.max(Math.abs(oldI.data[i] - newI.data[i]), Math.abs(oldI.data[i + 1] - newI.data[i + 1]), Math.abs(oldI.data[i + 2] - newI.data[i + 2]));
            if (d > 0) { count++; rowDiff[y]++; rowMax[y] = Math.max(rowMax[y], d); }
        }
    }
    // row ranges with any difference
    const runs: string[] = [];
    let start = -1;
    for (let y = 0; y <= H; y++) {
        const on = y < H && rowDiff[y] > 0;
        if (on && start < 0) start = y;
        if (!on && start >= 0) { runs.push(`rows ${start}..${y - 1} px=${rowDiff.slice(start, y).reduce((a, b) => a + b, 0)} max=${Math.max(...rowMax.slice(start, y))}`); start = -1; }
    }
    console.log(`${book} ${W}x${H} diff_px=${count}`);
    for (const r of runs) console.log('  ', r);
    // header region = rows 0..1000; card band = 1600..2000
    const invRange = (y0: number, y1: number) => {
        let c = 0, m = 0;
        for (let y = y0; y < y1; y++) { c += rowDiff[y]; m = Math.max(m, rowMax[y]); }
        return { count: c, max: m };
    };
    console.log('   rows 0..1000 (header):', JSON.stringify(invRange(0, 1000)));
    console.log('   rows 1000..1600 (card):', JSON.stringify(invRange(1000, 1600)));
    console.log('   rows 1600..2000 (card band):', JSON.stringify(invRange(1600, 2000)));
}
