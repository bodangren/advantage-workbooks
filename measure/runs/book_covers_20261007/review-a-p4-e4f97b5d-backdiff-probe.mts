// Review A probe 4: the QR fix commit changed only the QR plate on the 16 backs? (read-only)
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { createRequire } from 'node:module';

const REPO = '/home/daniebo/Desktop/Workbooks';
const require = createRequire(path.join(REPO, 'dashboard', 'package.json'));
const sharp = require('sharp') as typeof import('sharp');

const BOOKS = [
    'Origins-1', 'Origins-2', 'Origins-3.1', 'Origins-3.2',
    'Quest-4', 'Quest-5', 'Quest-6.1', 'Quest-6.2',
    'Adventure-7.1', 'Adventure-7.2', 'Adventure-8.1', 'Adventure-8.2', 'Adventure-8.3',
    'Adventure-9.1', 'Adventure-9.2', 'Adventure-9.3',
];
const REV_OLD = 'd40cb491^';
const REV_NEW = 'd40cb491';
const PLATE = { x0: 983, x1: 1196, y0: 1668, y1: 1890 };

const blob = (rev: string, p: string) => execFileSync('git', ['cat-file', 'blob', `${rev}:${p}`], { cwd: REPO, maxBuffer: 64 * 1024 * 1024 });
const raw = async (b: Buffer) => sharp(b).flatten({ background: '#ffffff' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });

let worst = { book: '', bbox: { x0: 0, x1: 0, y0: 0, y1: 0 }, count: 0, outside: 0 };
for (const book of BOOKS) {
    const p = `assets/PA-${book}-Back Cover.png`;
    const oldI = await raw(blob(REV_OLD, p));
    const newI = await raw(blob(REV_NEW, p));
    if (oldI.info.width !== newI.info.width || oldI.info.height !== newI.info.height) {
        console.log(`${book}: SIZE CHANGED ${oldI.info.width}x${oldI.info.height} -> ${newI.info.width}x${newI.info.height}`);
        continue;
    }
    const W = oldI.info.width, H = oldI.info.height;
    let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1, count = 0, outside = 0, max = 0;
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const i = (y * W + x) * 3;
            const d = Math.max(Math.abs(oldI.data[i] - newI.data[i]), Math.abs(oldI.data[i + 1] - newI.data[i + 1]), Math.abs(oldI.data[i + 2] - newI.data[i + 2]));
            if (d > 0) {
                count++;
                max = Math.max(max, d);
                if (x < x0) x0 = x;
                if (x > x1) x1 = x;
                if (y < y0) y0 = y;
                if (y > y1) y1 = y;
                if (!(x >= PLATE.x0 && x <= PLATE.x1 && y >= PLATE.y0 && y <= PLATE.y1)) outside++;
            }
        }
    }
    console.log(`${book.padEnd(13)} ${W}x${H} diff_px=${String(count).padStart(6)} max=${String(max).padStart(3)} bbox=x ${x0}..${x1} y ${y0}..${y1} outside_plate=${outside}`);
    if (outside > worst.outside) worst = { book, bbox: { x0, x1, y0, y1 }, count, outside };
}
console.log('worst outside plate:', JSON.stringify(worst));
