import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { readLevelWeeks, STORYTIME_ROOT, storytimeQrUrl } from '/home/daniebo/Desktop/Workbooks/dashboard/lib/storytime/files';
import { decodeQrCodes } from '/home/daniebo/Desktop/Workbooks/dashboard/lib/storytime/print/qr-check';

const P = process.argv[2];
const LINE = 'https://line.me/ti/p/Pf7_EF98Pv';
const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function decodePdf(pdf: string, dpi: number, pages?: number[]): Promise<{ page: number; data: string }[]> {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qrx-'));
    try {
        execFileSync('pdftoppm', ['-r', String(dpi), '-gray', '-png', pdf, path.join(dir, 'pg')]);
        const out: { page: number; data: string }[] = [];
        for (const f of fs.readdirSync(dir).sort()) {
            const page = Number(/-(\d+)\.png$/.exec(f)?.[1]);
            if (pages && !pages.includes(page)) continue;
            for (const c of await decodeQrCodes(fs.readFileSync(path.join(dir, f)), (pages && pages.includes(page)) ? 1 : 0)) out.push({ page, data: c.data });
        }
        return out;
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
}

async function main() {
    const lines: string[] = ['file\tpage\taddress\texpected\tstatus'];
    let fail = 0;
    const weeks = readLevelWeeks(STORYTIME_ROOT, 2).flatMap((w) => (w.week && w.week.meta.week >= 9 && w.week.meta.week <= 15 ? [w.week] : []));
    const a3 = fs.readdirSync(path.join(P, 'readers-a3')).filter((f) => f.endsWith('.pdf')).sort();
    for (const file of a3) {
        const m = /-L2-W(\d\d)-(.+)-A3-v\d+\.pdf$/.exec(file)!;
        const week = weeks.find((w) => w.meta.week === Number(m[1]))!;
        const book = week.books.find((b) => (b.kind === 'readalong' || b.kind === 'decodable') && slug(b.title) === m[2])!;
        const expected = storytimeQrUrl(`/th/st/${week.meta.level}/${week.meta.week}?part=${book.kind === 'decodable' ? 'decodable' : 'book'}`);
        const found = await decodePdf(path.join(P, 'readers-a3', file), 60, [book.kind === 'decodable' ? 11 : 2]);
        if (!found.length) { lines.push(`${file}\t-\t-\t${expected}\tFAIL`); fail++; }
        for (const f of found) {
            const ok = f.data === expected;
            if (!ok) fail++;
            lines.push(`${file}\t${f.page}\t${f.data}\t${expected}\t${ok ? 'PASS' : 'FAIL'}`);
        }
    }
    for (const [name, rel] of [['teacher-cover', 'teacher-cover/Storytime-Advantage-L2-U2-Teachers-Book-TH-Cover-v2_PDFX-1a.pdf'], ['student-cover', 'student-cover/Storytime-Advantage-L2-U2-Student-Book-Cover-v2_PDFX-1a.pdf']]) {
        const found = await decodePdf(path.join(P, rel), 300);
        if (found.length !== 1) { fail++; }
        for (const f of found) {
            const ok = f.data === LINE;
            if (!ok) fail++;
            lines.push(`${name}\t${f.page}\t${f.data}\t${LINE}\t${ok ? 'PASS' : 'FAIL'}`);
        }
        if (!found.length) lines.push(`${name}\t-\t-\t${LINE}\tFAIL`);
    }
    lines.push(`summary\tfail ${fail}`);
    fs.writeFileSync(path.join(process.argv[3]), `${lines.join('\n')}\n`);
    process.stdout.write(`${lines.join('\n')}\n`);
    process.exitCode = fail ? 1 : 0;
}
main();
