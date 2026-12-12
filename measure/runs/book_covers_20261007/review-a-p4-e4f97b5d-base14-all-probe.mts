// Review A probe 9: do the scratch levels 1-4 rebuilds match the committed fronts? (read-only)
import path from 'node:path';
import { createRequire } from 'node:module';

const REPO = '/home/daniebo/Desktop/Workbooks';
const require = createRequire(path.join(REPO, 'dashboard', 'package.json'));
const sharp = require('sharp') as typeof import('sharp');

const books = ['Origins-1', 'Origins-2', 'Origins-3.1', 'Origins-3.2', 'Quest-4'];
for (const b of books) {
    const a = `/home/daniebo/.cache/covers-r8/base14/PA-${b}-Front Cover.png`;
    const c = `${REPO}/assets/PA-${b}-Front Cover.png`;
    const A = await sharp(a).flatten({ background: '#ffffff' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    if (!require('fs').existsSync(c)) { console.log(`${b}: no committed front asset; build ${A.info.width}x${A.info.height}`); continue; }
    const B = await sharp(c).flatten({ background: '#ffffff' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    if (A.info.width !== B.info.width || A.info.height !== B.info.height) { console.log(`${b}: SIZE DIFF build ${A.info.width}x${A.info.height} asset ${B.info.width}x${B.info.height}`); continue; }
    let count = 0, max = 0;
    const n = A.info.width * A.info.height;
    for (let i = 0; i < n; i++) {
        const d = Math.max(Math.abs(A.data[i * 3] - B.data[i * 3]), Math.abs(A.data[i * 3 + 1] - B.data[i * 3 + 1]), Math.abs(A.data[i * 3 + 2] - B.data[i * 3 + 2]));
        if (d > 0) { count++; if (d > max) max = d; }
    }
    console.log(`${b}: diff_px=${count}/${n} max=${max}`);
}
