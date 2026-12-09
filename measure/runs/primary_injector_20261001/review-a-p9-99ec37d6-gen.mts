// Scratch helper for the Review A Phase 9 audit (untracked, not committed). Synthetic data only. No content file is read.
import fs from 'node:fs';
import { LessonPackageSchema } from '/home/daniebo/Desktop/Workbooks/dashboard/lib/lesson-package/schema';
import * as head from '/home/daniebo/Desktop/Workbooks/dashboard/lib/lesson-package/tag-export';
import * as base from '/home/daniebo/.cache/tmp/p9-r2-99ec37d6-review-a/base/dashboard/lib/lesson-package/tag-export';

const S = '/home/daniebo/.cache/tmp/p9-r2-99ec37d6-review-a';
const U = {
    article: '11111111-1111-4111-8111-111111111111',
    mcq: '22222222-2222-4222-8222-222222222222',
    saq: '33333333-3333-4333-8333-333333333333',
    laq: '44444444-4444-4444-8444-444444444444',
    legacyArticle: '55555555-5555-4555-8555-555555555555',
    legacyMcq: '66666666-6666-4666-8666-666666666666',
};
function pkg(key: string, lesson: string) {
    return LessonPackageSchema.parse({
        version: 1,
        meta: { book: 'test-book', lesson, number: Number(lesson), key, title: `Lesson ${lesson}`, raLevel: 5, cefrLevel: 'A1', textType: 'story', genre: 'fiction', profile: 'primary' },
        text: { paragraphs: ['ASCII sentence.'], summary: 'ASCII summary.', glossed: [] },
        glossary: [],
        bank: {
            mcq: [{ id: `${lesson}-m`, question: 'Q?', options: ['A'], answer: 'A', evidence: 'Text.', objectives: [] }],
            saq: [{ id: `${lesson}-s`, question: 'Q?', answer: 'A', objectives: [] }],
            laq: [{ id: `${lesson}-l`, question: 'Q?', objectives: [] }],
        },
        thai: { paragraphs: [], summary: '' },
        images: [],
        tags: { targetObjectives: [] },
    });
}
const GRAPHS = { gse: { file: 'gse.json', commit: 'aaa1111', commitDate: '2026-12-09', sha256: 'aa', schemaVersion: '1' }, vocabulary: { file: 'vocab.json', commit: 'bbb2222', commitDate: '2026-12-09', sha256: 'bb', schemaVersion: '1' } };
const AT = '2026-12-10T00:00:00.000Z';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const anyP = (p: any) => p;

function setLegacy(p: any) {
    p.db.legacy = { articleId: U.legacyArticle, mcq: { [`${p.meta.lesson}-m`]: U.legacyMcq }, saq: {}, laq: {} };
}
function setNew(p: any) {
    p.db.new = { articleId: U.article, mcq: { [`${p.meta.lesson}-m`]: U.mcq }, saq: { [`${p.meta.lesson}-s`]: U.saq }, laq: { [`${p.meta.lesson}-l`]: U.laq } };
}

// Entries without db.new.
const noDb = anyP(pkg('test-book/1', '1'));
const legacyOnly = anyP(pkg('test-book/2', '2'));
setLegacy(legacyOnly);
// Entries with db.new.
const both = anyP(pkg('test-book/3', '3'));
setLegacy(both);
setNew(both);
const newOnly = anyP(pkg('test-book/4', '4'));
setNew(newOnly);
const allEmpty = anyP(pkg('test-book/5', '5'));
allEmpty.bank.mcq = [];
allEmpty.bank.saq = [];
allEmpty.bank.laq = [];
allEmpty.db.new = { articleId: U.article, mcq: {}, saq: {}, laq: {} };

type Exp = typeof head;
function fileOf(mod: Exp, pkgs: any[]) {
    const { data } = mod.buildTagExport(pkgs, [], new Map(), GRAPHS as any, AT);
    // dashboard/scripts/export-tags.ts writes JSON.stringify(data, null, 1) plus a newline.
    return { data, text: JSON.stringify(data, null, 1) + '\n' };
}

const out: Record<string, string | boolean> = {};
// (d) Bytes of entries without db.new: base exporter against HEAD exporter.
for (const [name, p] of [['no-db', noDb], ['legacy-only', legacyOnly]] as const) {
    const h = JSON.stringify(head.tagExportEntry(p, new Set(), new Map()).entry);
    const b = JSON.stringify(base.tagExportEntry(p, new Set(), new Map()).entry);
    out[`entry ${name} identical`] = h === b;
    out[`entry ${name} has new key`] = Object.prototype.hasOwnProperty.call(JSON.parse(h), 'new');
    out[`entry ${name} length head/base`] = `${h.length}/${b.length}`;
}
const hf = fileOf(head, [noDb, legacyOnly]);
const bf = fileOf(base, [noDb, legacyOnly]);
out['whole file without db.new identical'] = hf.text === bf.text;
out['whole file length head/base'] = `${hf.text.length}/${bf.text.length}`;
out['base file has new key'] = bf.text.includes('"new"');

// Output for the contract check.
const full = fileOf(head, [noDb, legacyOnly, both, newOnly, allEmpty]);
fs.writeFileSync(`${S}/out/head-export.json`, full.text);
out['head file packages'] = String(full.data.packages.length);
out['head entry key order'] = Object.keys(full.data.packages[2]!).join(',');
out['head new key order'] = Object.keys(full.data.packages[2]!.new!).join(',');
out['head new only entry new'] = JSON.stringify(full.data.packages[3]!.new);
out['head all empty entry new'] = JSON.stringify(full.data.packages[4]!.new);
out['head both entry legacy'] = JSON.stringify(full.data.packages[2]!.legacy);
// Negative control: the shape of the first review must fail the strict schema.
const merged = { articleId: U.article, questions: { ...(full.data.packages[2]!.new as any).mcq } };
fs.writeFileSync(`${S}/out/wrong-export.json`, JSON.stringify({ ...full.data, packages: [{ ...full.data.packages[2], new: merged }] }, null, 1) + '\n');
// Determinism and input mutation.
const before = JSON.stringify(both);
const once = JSON.stringify(head.buildTagExport([both], [], new Map(), GRAPHS as any, AT).data);
const twice = JSON.stringify(head.buildTagExport([both], [], new Map(), GRAPHS as any, AT).data);
out['repeated export identical'] = once === twice;
out['input package unchanged'] = JSON.stringify(both) === before;
// The exporter drops the other fields of TargetIdsSchema (strict consumer).
const extra = anyP(pkg('test-book/6', '6'));
setNew(extra);
(extra.db.new as any).flashcardId = 'fc';
(extra.db.new as any).contentHash = 'h';
(extra.db.new as any).injectedAt = AT;
out['extra target fields dropped'] = JSON.stringify(Object.keys(head.tagExportEntry(extra, new Set(), new Map()).entry.new!)) === JSON.stringify(['articleId', 'mcq', 'saq', 'laq']);
for (const [k, v] of Object.entries(out)) console.log(`${k}: ${v}`);
