import fs from 'fs';
import path from 'path';
import { WorkbookLessonSchema } from '/home/daniebo/.cache/tm-final/clone/dashboard/lib/workbook-schema';

// Prints only the zod issue paths and codes (ASCII), never lesson text.
const dirs = ['primary/origins-2-a0', 'primary/origins-3.1-a0'];
for (const d of dirs) {
    const abs = path.resolve('/home/daniebo/.cache/tm-final/clone', d);
    const files = fs.readdirSync(abs).filter((n) => n.endsWith('_workbook.json')).sort();
    let bad = 0;
    const summary = new Map<string, number>();
    for (const f of files) {
        const r = WorkbookLessonSchema.safeParse(JSON.parse(fs.readFileSync(path.join(abs, f), 'utf8')));
        if (!r.success) {
            bad++;
            for (const i of r.error.issues) {
                const k = `${i.code} @ ${i.path.map((p) => (typeof p === 'number' ? '#' : p)).join('.')}`;
                summary.set(k, (summary.get(k) ?? 0) + 1);
            }
        }
    }
    console.log(d, 'files', files.length, 'failing', bad);
    for (const [k, v] of summary) console.log('  ', v, k);
}
