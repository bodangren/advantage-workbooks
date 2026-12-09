import { LessonPackageSchema, TargetIdsSchema } from '/home/daniebo/Desktop/Workbooks/dashboard/lib/lesson-package/schema.ts';

const OUT = '/tmp/opencode/p9-review';

const GRAPHS = {
    gse: { file: 'gse.json', commit: 'aaa1111', commitDate: '2026-12-09', sha256: 'aa' },
    vocabulary: { file: 'vocab.json', commit: 'bbb2222', commitDate: '2026-12-09', sha256: 'bb' },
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

const OBJECTIVES = [];
const VOCAB = new Map();
const UUIDS = {
    article: '11111111-1111-4111-8111-111111111111',
    mcq: '22222222-2222-4222-8222-222222222222',
    saq: '33333333-3333-4333-8333-333333333333',
    laq: '44444444-4444-4444-8444-444444444444',
    legacyArticle: '55555555-5555-4555-8555-555555555555',
    legacyMcq: '66666666-6666-4666-8666-666666666666',
};

const PINNED_ENTRY_4 =
    '{"key":"test-book/4","book":"test-book","lesson":"4","title":"Lesson 4","role":"workbook","level":5,"legacy":null,"articleObjectives":[],"vocabulary":[],"questions":[{"id":"4-m","type":"mcq","objectives":[]},{"id":"4-s","type":"saq","objectives":[]},{"id":"4-l","type":"laq","objectives":[]}]}';

function deepEqual(a, b) {
    return JSON.stringify(a) === JSON.stringify(b);
}

function rows(mod) {
    const { tagExportEntry, buildTagExport } = mod;
    const out = {};

    // T9-1
    {
        const p = pkg('test-book/1', '1');
        p.db.new = { articleId: UUIDS.article, mcq: { '1-m': UUIDS.mcq }, saq: { '1-s': UUIDS.saq }, laq: { '1-l': UUIDS.laq } };
        const { entry } = tagExportEntry(p, new Set(), VOCAB);
        const ok =
            deepEqual(entry.new, { articleId: UUIDS.article, questions: { '1-m': UUIDS.mcq, '1-s': UUIDS.saq, '1-l': UUIDS.laq } }) &&
            deepEqual(Object.keys(entry.new ?? {}), ['articleId', 'questions']);
        out['T9-1'] = ok;
    }
    // T9-2
    {
        const p = pkg('test-book/2', '2');
        p.db.new = { articleId: UUIDS.article, mcq: { '2-m': UUIDS.mcq }, saq: { '2-s': UUIDS.saq }, laq: { '2-l': UUIDS.laq } };
        const { entry } = tagExportEntry(p, new Set(), VOCAB);
        out['T9-2'] = deepEqual(Object.entries(entry.new?.questions ?? {}), [
            ['2-m', UUIDS.mcq], ['2-s', UUIDS.saq], ['2-l', UUIDS.laq],
        ]);
    }
    // T9-3
    {
        const p = pkg('test-book/3', '3');
        p.meta.replaces = 'old-article';
        p.db.legacy = { articleId: UUIDS.legacyArticle, mcq: { '3-m': UUIDS.legacyMcq }, saq: {}, laq: {} };
        p.db.new = { articleId: UUIDS.article, mcq: { '3-m': UUIDS.mcq }, saq: {}, laq: {} };
        const { entry } = tagExportEntry(p, new Set(), VOCAB);
        out['T9-3'] =
            deepEqual(entry.legacy, { articleId: UUIDS.legacyArticle, questions: { '3-m': UUIDS.legacyMcq } }) &&
            deepEqual(entry.new, { articleId: UUIDS.article, questions: { '3-m': UUIDS.mcq } });
    }
    // T9-4
    {
        const first = pkg('test-book/4', '4');
        const second = pkg('test-book/5', '5');
        const { data } = buildTagExport([first, second], OBJECTIVES, VOCAB, GRAPHS, '2026-12-09T00:00:00.000Z');
        out['T9-4'] =
            deepEqual(data.packages.map((e) => e.key), ['test-book/4', 'test-book/5']) &&
            JSON.stringify(data.packages[0]) === PINNED_ENTRY_4 &&
            !Object.prototype.hasOwnProperty.call(data.packages[0], 'new');
    }
    // T9-5
    {
        const p = pkg('test-book/6', '6');
        p.db.new = { articleId: UUIDS.article, mcq: { '6-m': UUIDS.mcq }, saq: {}, laq: {} };
        const before = JSON.stringify(p);
        const once = () => JSON.stringify(buildTagExport([p], OBJECTIVES, VOCAB, GRAPHS, '2026-12-09T00:00:00.000Z').data);
        const first = once();
        const second = once();
        out['T9-5'] = second === first && JSON.stringify(p) === before;
    }
    // T9-6 (independent of the exporter by construction)
    {
        const target = TargetIdsSchema.parse({
            articleId: UUIDS.article, mcq: { '7-m': UUIDS.mcq }, saq: { '7-s': UUIDS.saq }, laq: { '7-l': UUIDS.laq },
        });
        const shape = { articleId: target.articleId, questions: { ...target.mcq, ...target.saq, ...target.laq } };
        out['T9-6'] =
            deepEqual(Object.keys(shape), ['articleId', 'questions']) &&
            deepEqual(shape.questions, { '7-m': UUIDS.mcq, '7-s': UUIDS.saq, '7-l': UUIDS.laq }) &&
            [shape.articleId, ...Object.values(shape.questions)].every((id) =>
                /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id));
    }
    return out;
}

const base = await import(`${OUT}/base-tag-export.ts`);
const head = await import(`${OUT}/head-tag-export.ts`);

console.log('BASE rows  ', JSON.stringify(rows(base)));
console.log('HEAD rows  ', JSON.stringify(rows(head)));

// Byte identity for entries without db.new, and for the whole export file.
const noNew = [pkg('test-book/4', '4'), pkg('test-book/5', '5')];
const baseFile = JSON.stringify(base.buildTagExport(noNew, OBJECTIVES, VOCAB, GRAPHS, '2026-12-09T00:00:00.000Z').data, null, 1) + '\n';
const headFile = JSON.stringify(head.buildTagExport(noNew, OBJECTIVES, VOCAB, GRAPHS, '2026-12-09T00:00:00.000Z').data, null, 1) + '\n';
console.log('BYTES equal without db.new:', baseFile === headFile, 'len', baseFile.length, headFile.length);

const mixed = [pkg('test-book/4', '4')];
const m2 = pkg('test-book/6', '6');
m2.db.new = { articleId: UUIDS.article, mcq: { '6-m': UUIDS.mcq }, saq: {}, laq: {} };
mixed.push(m2);
const baseMixed = base.buildTagExport(mixed, OBJECTIVES, VOCAB, GRAPHS, '2026-12-09T00:00:00.000Z').data;
const headMixed = head.buildTagExport(mixed, OBJECTIVES, VOCAB, GRAPHS, '2026-12-09T00:00:00.000Z').data;
console.log('entry without db.new identical (mixed set):', JSON.stringify(baseMixed.packages[0]) === JSON.stringify(headMixed.packages[0]));
console.log('entry with db.new in HEAD:', JSON.stringify(headMixed.packages[1].new));
console.log('entry keys in HEAD (with db.new):', JSON.stringify(Object.keys(headMixed.packages[1])));

// Mutant matrix.
const names = ['M9-1', 'M9-2', 'M9-3', 'M9-4', 'M9-5', 'M9-6', 'M9-7', 'M9-8', 'M9-9'];
console.log('mutant  T9-1 T9-2 T9-3 T9-4 T9-5 T9-6  killed_rows');
for (const name of names) {
    const mod = await import(`${OUT}/mutant-${name}.ts`);
    let r;
    try {
        r = rows(mod);
    } catch (err) {
        console.log(`${name}  threw ${err.message}`);
        continue;
    }
    const killed = Object.entries(r).filter(([, ok]) => !ok).map(([k]) => k);
    const flags = ['T9-1', 'T9-2', 'T9-3', 'T9-4', 'T9-5', 'T9-6'].map((k) => (r[k] ? 'pass' : 'FAIL'));
    console.log(`${name}  ${flags.map((f) => f.padEnd(5)).join(' ')} ${killed.join(',') || 'none'}`);
}

// Strict backfill schema check on the HEAD output (the merged PR #25 shape).
const strict = (value) => {
    if (value === null || value === undefined) return true;
    if (typeof value !== 'object' || Array.isArray(value)) return false;
    const keys = Object.keys(value);
    if (keys.some((k) => k !== 'articleId' && k !== 'questions')) return false;
    if (typeof value.articleId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(value.articleId)) return false;
    if (!value.questions || typeof value.questions !== 'object') return false;
    for (const [k, v] of Object.entries(value.questions)) {
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v)) return false;
    }
    return true;
};
console.log('strict backfill shape accepts HEAD new block:', strict(headMixed.packages[1].new));
console.log('strict backfill shape accepts HEAD legacy block:', strict(headMixed.packages[0].legacy));
