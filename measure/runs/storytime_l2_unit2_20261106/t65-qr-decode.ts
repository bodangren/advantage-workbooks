// Task 6.5: decode the QR codes of the QR pages (rendered PNGs) with the repo decoder (jsQR).
// Usage: tsx t65-qr-decode.ts <png-dir> <out-tsv>; PNG names are pg-<page>.png.
import fs from 'fs';
import path from 'path';
import { decodeQrCodes } from '/home/daniebo/Desktop/Workbooks/dashboard/lib/storytime/print/qr-check';

async function main() {
    const dir = process.argv[2];
    const lines: string[] = ['page\taddress'];
    for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.png')).sort()) {
        const page = Number(/-(\d+)\.png$/.exec(f)![1]);
        for (const c of await decodeQrCodes(fs.readFileSync(path.join(dir, f)), 3)) lines.push(`${page}\t${c.data}`);
    }
    fs.writeFileSync(process.argv[3], `${lines.join('\n')}\n`);
    process.stdout.write(`${lines.join('\n')}\n`);
}
main();
