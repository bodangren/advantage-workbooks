import { tagsPackageSchema, tagsExportSchema } from '/home/daniebo/Desktop/reading-advantage-monorepo/packages/domain/src/primary-mastery/contracts.ts';
import { LessonPackageSchema } from '/home/daniebo/Desktop/Workbooks/dashboard/lib/lesson-package/schema.ts';
import { tagExportEntry, buildTagExport } from '/tmp/opencode/p9-review/head-tag-export.ts';

const UUIDS = {
    article: '11111111-1111-4111-8111-111111111111',
    mcq: '22222222-2222-4222-8222-222222222222',
    saq: '33333333-3333-4333-8333-333333333333',
    laq: '44444444-4444-4444-8444-444444444444',
    legacyArticle: '55555555-5555-4555-8555-555555555555',
    legacyMcq: '66666666-6666-4666-8666-666666666666',
};

function pkg(key, lesson) {
    return LessonPackageSchema.parse({
        version: 1,
        meta: {
            book: 'test-book', lesson, number: Number(lesson), key, title: `Lesson ${lesson}`,
            raLevel: 5, cefrLevel: 'A1', textType: 'story', genre: 'fiction', profile: 'primary',
        },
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

function report(label, value) {
    const result = tagsPackageSchema.safeParse(value);
    if (result.success) {
        console.log(`${label}: PARSE_OK`);
        return;
    }
    const issues = result.error.issues.map((i) => `${i.path.join('.')} [${i.code}]`);
    console.log(`${label}: PARSE_FAIL issues=${issues.length} ${issues.join(' ; ')}`);
}

// 1. The Workbooks HEAD output for a package with db.new.
const p = pkg('test-book/1', '1');
p.db.new = { articleId: UUIDS.article, mcq: { '1-m': UUIDS.mcq }, saq: { '1-s': UUIDS.saq }, laq: { '1-l': UUIDS.laq } };
const { entry } = tagExportEntry(p, new Set(), new Map());
console.log('workbooks new block keys:', JSON.stringify(Object.keys(entry.new ?? {})));
report('workbooks HEAD new block', entry);

// 2. The same block in the shape the merged monorepo schema takes.
const threeMaps = {
    ...entry,
    new: { articleId: UUIDS.article, mcq: { '1-m': UUIDS.mcq }, saq: { '1-s': UUIDS.saq }, laq: { '1-l': UUIDS.laq } },
};
report('three maps mcq/saq/laq', threeMaps);

// 3. A package without db.new (the legacy-only entry).
const q = pkg('test-book/2', '2');
const { entry: legacyOnly } = tagExportEntry(q, new Set(), new Map());
report('legacy only entry', legacyOnly);

// 4. The whole export file, as objective-key.ts parses it: one call for all packages.
const GRAPHS = {
    gse: { file: 'gse.json', commit: 'aaa1111', commitDate: '2026-12-09', sha256: 'aa', schemaVersion: 'v1' },
    vocabulary: { file: 'vocab.json', commit: 'bbb2222', commitDate: '2026-12-09', sha256: 'bb', schemaVersion: 'english-vocabulary.v1' },
};
const file = buildTagExport([p, q], [], new Map(), GRAPHS, '2026-12-09T00:00:00.000Z').data;
const fileResult = tagsExportSchema.safeParse(file);
if (fileResult.success) {
    console.log('whole export file: PARSE_OK');
} else {
    const issues = fileResult.error.issues.map((i) => `${i.path.join('.')} [${i.code}]`);
    console.log(`whole export file: PARSE_FAIL issues=${issues.length} ${issues.join(' ; ')}`);
}
const fixed = JSON.parse(JSON.stringify(file));
fixed.packages[0].new = { articleId: UUIDS.article, mcq: { '1-m': UUIDS.mcq }, saq: { '1-s': UUIDS.saq }, laq: { '1-l': UUIDS.laq } };
console.log('whole export file with three maps:', tagsExportSchema.safeParse(fixed).success ? 'PARSE_OK' : 'PARSE_FAIL');
