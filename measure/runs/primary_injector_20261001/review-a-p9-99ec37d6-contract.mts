// Scratch helper for the Review A Phase 9 audit (untracked, not committed). It parses synthetic exporter output with the real monorepo schema.
import fs from 'node:fs';
import { tagsExportSchema, tagsPackageSchema } from '/home/daniebo/Desktop/reading-advantage-monorepo/packages/domain/src/primary-mastery/contracts.ts';

const S = '/home/daniebo/.cache/tmp/p9-r2-99ec37d6-review-a/out';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const show = (label: string, value: any, schema: typeof tagsExportSchema | typeof tagsPackageSchema) => {
    const r = schema.safeParse(value);
    console.log(`${label}: ${r.success ? 'PARSE_OK' : 'PARSE_FAIL ' + r.error.issues.map((i) => `${i.path.join('.') || '(root)'} ${i.code}`).join(', ')}`);
};
const head = JSON.parse(fs.readFileSync(`${S}/head-export.json`, 'utf8'));
const wrong = JSON.parse(fs.readFileSync(`${S}/wrong-export.json`, 'utf8'));
show('HEAD whole export file', head, tagsExportSchema);
head.packages.forEach((p: any, i: number) => show(`HEAD entry ${i} (${p.key})`, p, tagsPackageSchema));
show('negative control, merged questions map file', wrong, tagsExportSchema);
show('negative control, merged questions map entry', wrong.packages[0], tagsPackageSchema);
const e = head.packages[3];
show('negative control, extra key in new', { ...e, new: { ...e.new, flashcardId: 'x' } }, tagsPackageSchema);
show('negative control, empty map value', { ...e, new: { ...e.new, mcq: { '4-m': '' } } }, tagsPackageSchema);
show('negative control, non-uuid articleId', { ...e, new: { ...e.new, articleId: 'abc' } }, tagsPackageSchema);
show('new null entry', { ...e, new: null }, tagsPackageSchema);
