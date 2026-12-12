// Review A probe 8: is the scratch levels 1-4 rebuild the same page as the committed front? (read-only)
import path from 'node:path';
import { createRequire } from 'node:module';

const REPO = '/home/daniebo/Desktop/Workbooks';
const require = createRequire(path.join(REPO, 'dashboard', 'package.json'));
const sharp = require('sharp') as typeof import('sharp');

const pairs: Array<[string, string]> = [
    ['/home/daniebo/.cache/covers-r8/base14/PA-Origins-2-Front Cover.png', '/home/daniebo/Desktop/Workbooks/assets/PA-Origins-2-Front Cover.png'],
    ['/home/daniebo/.cache/covers-r8/base14/PA-Quest-4-Front Cover.png', '/home/daniebo/Desktop/Workbooks/assets/PA-Quest-4-Front Cover.png'],
    ['/home/daniebo/.cache/covers-r8/after14/PA-Origins-2-Front Cover.png', '/home/daniebo/.cache/covers-r8/base14/PA-Origins-2-Front Cover.png'],
];
for (const [a, b] of pairs) {
    const A = await sharp(a).flatten({ background: '#ffffff' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const B = await sharp(b).flatten({ background: '#ffffff' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    if (A.info.width !== B.info.width || A.info.height !== B.info.height) { console.log(`${a} vs ${b}: SIZE DIFF`); continue; }
    let count = 0, max = 0, sum = 0;
    const n = A.info.width * A.info.height;
    for (let i = 0; i < n; i++) {
        let d = 0;
        for (let c = 0; c < 3; c++) d = Math.max(d, Math.abs(A.data[i * 3 + c] - B.data[i * 3 + c]));
        if (d > 0) { count++; sum += d; if (d > max) max = d; }
    }
    console.log(`${path.basename(a)} vs ${path.basename(b)}: diff_px=${count}/${n} max=${max} mean_of_diff=${(sum / (count || 1)).toFixed(2)}`);
}
