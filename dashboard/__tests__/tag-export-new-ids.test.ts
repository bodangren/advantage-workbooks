// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { LessonPackageSchema, type LessonPackage } from '../lib/lesson-package/schema';
import type { KeyObjective, VocabNode } from '../lib/lesson-package/tag-export';

const GRAPHS = {
    gse: { file: 'gse.json', commit: 'aaa1111', commitDate: '2026-12-09', sha256: 'aa' },
    vocabulary: { file: 'vocab.json', commit: 'bbb2222', commitDate: '2026-12-09', sha256: 'bb' },
};

function pkg(key: string, lesson: string): LessonPackage {
    return LessonPackageSchema.parse({
        version: 1,
        meta: {
            book: 'test-book',
            lesson,
            number: Number(lesson),
            key,
            title: `Lesson ${lesson}`,
            raLevel: 5,
            cefrLevel: 'A1',
            textType: 'story',
            genre: 'fiction',
            profile: 'primary',
        },
        text: { paragraphs: ['ASCII sentence.'], summary: 'ASCII summary.', glossed: [] },
        glossary: [],
        bank: { mcq: [{ id: `${lesson}-m`, question: 'Q?', options: ['A'], answer: 'A', evidence: 'Text.', objectives: [] }], saq: [{ id: `${lesson}-s`, question: 'Q?', answer: 'A', objectives: [] }], laq: [{ id: `${lesson}-l`, question: 'Q?', objectives: [] }] },
        thai: { paragraphs: [], summary: '' },
        images: [],
        tags: { targetObjectives: [] },
    });
}

const OBJECTIVES: KeyObjective[] = [];
const VOCAB = new Map<string, VocabNode>();
const UUIDS = {
    article: '11111111-1111-4111-8111-111111111111',
    mcq: '22222222-2222-4222-8222-222222222222',
    saq: '33333333-3333-4333-8333-333333333333',
    laq: '44444444-4444-4444-8444-444444444444',
    legacyArticle: '55555555-5555-4555-8555-555555555555',
    legacyMcq: '66666666-6666-4666-8666-666666666666',
};

describe('tag export new database ids', () => {
    it('T9-1 exports exactly the strict three-map new block (M9-1)', async () => {
        const { tagExportEntry } = await import('../lib/lesson-package/tag-export');
        expect(typeof tagExportEntry).toBe('function');
        const p = pkg('test-book/1', '1');
        p.db.new = { articleId: UUIDS.article, mcq: { '1-m': UUIDS.mcq }, saq: { '1-s': UUIDS.saq }, laq: { '1-l': UUIDS.laq } };

        const { entry } = tagExportEntry(p, new Set(), VOCAB);

        expect.soft(entry.new).toEqual({
            articleId: UUIDS.article,
            mcq: { '1-m': UUIDS.mcq },
            saq: { '1-s': UUIDS.saq },
            laq: { '1-l': UUIDS.laq },
        });
        expect.soft(Object.keys(entry.new ?? {})).toEqual(['articleId', 'mcq', 'saq', 'laq']);
    });

    it('T9-2 keeps IDs in their own class maps and emits empty maps (M9-2, M9-3)', async () => {
        const { tagExportEntry } = await import('../lib/lesson-package/tag-export');
        expect(typeof tagExportEntry).toBe('function');
        const p = pkg('test-book/2', '2');
        p.db.new = { articleId: UUIDS.article, mcq: { '2-m': UUIDS.mcq }, saq: { '2-s': UUIDS.saq }, laq: { '2-l': UUIDS.laq } };

        const allClasses = tagExportEntry(p, new Set(), VOCAB).entry.new;
        expect.soft(allClasses).toEqual({
            articleId: UUIDS.article,
            mcq: { '2-m': UUIDS.mcq },
            saq: { '2-s': UUIDS.saq },
            laq: { '2-l': UUIDS.laq },
        });

        const partlyEmpty = pkg('test-book/20', '20');
        partlyEmpty.bank.saq = [];
        partlyEmpty.bank.laq = [];
        partlyEmpty.db.new = { articleId: UUIDS.article, mcq: { '20-m': UUIDS.mcq }, saq: {}, laq: {} };
        expect.soft(tagExportEntry(partlyEmpty, new Set(), VOCAB).entry.new).toEqual({
            articleId: UUIDS.article,
            mcq: { '20-m': UUIDS.mcq },
            saq: {},
            laq: {},
        });
    });

    it('T9-3 retains legacy IDs and emits both target blocks (M9-4, M9-5)', async () => {
        const { tagExportEntry } = await import('../lib/lesson-package/tag-export');
        expect(typeof tagExportEntry).toBe('function');
        const p = pkg('test-book/3', '3');
        p.meta.replaces = 'old-article';
        p.db.legacy = { articleId: UUIDS.legacyArticle, mcq: { '3-m': UUIDS.legacyMcq }, saq: {}, laq: {} };
        p.db.new = { articleId: UUIDS.article, mcq: { '3-m': UUIDS.mcq }, saq: {}, laq: {} };

        const { entry } = tagExportEntry(p, new Set(), VOCAB);

        expect(entry.legacy).toEqual({ articleId: UUIDS.legacyArticle, questions: { '3-m': UUIDS.legacyMcq } });
        expect(entry.new).toEqual({
            articleId: UUIDS.article,
            mcq: { '3-m': UUIDS.mcq },
            saq: {},
            laq: {},
        });
    });

    it('T9-4 preserves absent-new entry bytes and package position (M9-6, M9-7)', async () => {
        const { buildTagExport } = await import('../lib/lesson-package/tag-export');
        expect(typeof buildTagExport).toBe('function');
        const first = pkg('test-book/4', '4');
        const second = pkg('test-book/5', '5');
        const { data } = buildTagExport([first, second], OBJECTIVES, VOCAB, GRAPHS, '2026-12-09T00:00:00.000Z');

        expect(data.packages.map((entry) => entry.key)).toEqual(['test-book/4', 'test-book/5']);
        expect(JSON.stringify(data.packages[0])).toBe(
            '{"key":"test-book/4","book":"test-book","lesson":"4","title":"Lesson 4","role":"workbook","level":5,"legacy":null,"articleObjectives":[],"vocabulary":[],"questions":[{"id":"4-m","type":"mcq","objectives":[]},{"id":"4-s","type":"saq","objectives":[]},{"id":"4-l","type":"laq","objectives":[]}]}',
        );
        expect(data.packages[0]).not.toHaveProperty('new');
    });

    it('T9-5 repeats identical exports without mutating package inputs (M9-7, M9-8)', async () => {
        const { buildTagExport } = await import('../lib/lesson-package/tag-export');
        expect(typeof buildTagExport).toBe('function');
        const p = pkg('test-book/6', '6');
        p.db.new = { articleId: UUIDS.article, mcq: { '6-m': UUIDS.mcq }, saq: {}, laq: {} };
        const before = JSON.stringify(p);
        const exportOnce = () => JSON.stringify(buildTagExport([p], OBJECTIVES, VOCAB, GRAPHS, '2026-12-09T00:00:00.000Z').data);

        const first = exportOnce();
        const second = exportOnce();

        expect(second).toBe(first);
        expect(JSON.stringify(p)).toBe(before);
    });

    it('T9-6 parses real exporter output with the strict merged schema (M9-1, M9-9)', async () => {
        const { tagExportEntry } = await import('../lib/lesson-package/tag-export');
        expect(typeof tagExportEntry).toBe('function');
        const strictNewSchema = z.object({
            articleId: z.string().uuid(),
            mcq: z.record(z.string(), z.string()),
            saq: z.record(z.string(), z.string()),
            laq: z.record(z.string(), z.string()),
        }).strict();

        const allEmpty = pkg('test-book/7', '7');
        allEmpty.bank.mcq = [];
        allEmpty.bank.saq = [];
        allEmpty.bank.laq = [];
        allEmpty.db.new = { articleId: UUIDS.article, mcq: {}, saq: {}, laq: {} };
        const allEmptyOutput = tagExportEntry(allEmpty, new Set(), VOCAB).entry.new;
        expect.soft(Object.keys(allEmptyOutput ?? {})).toEqual(['articleId', 'mcq', 'saq', 'laq']);
        const allEmptyResult = strictNewSchema.safeParse(allEmptyOutput);
        expect.soft(allEmptyResult.success).toBe(true);
        if (allEmptyResult.success) {
            expect.soft(allEmptyResult.data).toEqual({
                articleId: UUIDS.article,
                mcq: {},
                saq: {},
                laq: {},
            });
        }

        const partlyEmpty = pkg('test-book/8', '8');
        partlyEmpty.bank.saq = [];
        partlyEmpty.db.new = {
            articleId: UUIDS.article,
            mcq: { '8-m': UUIDS.mcq },
            saq: {},
            laq: { '8-l': UUIDS.laq },
        };
        const partlyEmptyOutput = tagExportEntry(partlyEmpty, new Set(), VOCAB).entry.new;
        expect.soft(Object.keys(partlyEmptyOutput ?? {})).toEqual(['articleId', 'mcq', 'saq', 'laq']);
        const partlyEmptyResult = strictNewSchema.safeParse(partlyEmptyOutput);
        expect.soft(partlyEmptyResult.success).toBe(true);
        if (partlyEmptyResult.success) {
            expect.soft(partlyEmptyResult.data).toEqual({
                articleId: UUIDS.article,
                mcq: { '8-m': UUIDS.mcq },
                saq: {},
                laq: { '8-l': UUIDS.laq },
            });
        }
    });
});
