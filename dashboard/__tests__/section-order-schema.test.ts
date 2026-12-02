import { describe, it, expect, expectTypeOf } from 'vitest';
import { z } from 'zod';
import {
    LESSON_SECTION_IDS,
    VocabularyItemSchema,
    WorkbookLessonSchema,
} from '../lib/workbook-schema';
import type { VocabularyItem } from '@/lib/workbook-schema';

// The 15 ids as a literal: the 13 lesson sections in today's order, then the two activity pages.
const EXPECTED_IDS = [
    'before-you-read', 'key-vocabulary', 'read-the-article', 'collect-vocabulary',
    'deep-reading-notes', 'collect-sentences', 'comprehension-check', 'short-answer',
    'vocabulary-practice', 'sentence-practice', 'writing-practice',
    'language-questions', 'lesson-reflection',
    'crossword', 'word-search',
];

/** Builds a minimal English lesson from the required fields only. */
function baseLesson(): Record<string, unknown> {
    return {
        lesson_title: 'The Discovery of Fire',
        vocabulary: [{ word: 'fire', definition: 'the state of burning' }],
        article_paragraphs: [{ number: 1, text: 'Fire was discovered long ago.' }],
        comprehension_questions: [
            { number: 9, question: 'When was fire found?', options: ['A. Long ago', 'B. Today'] },
        ],
        short_answer_question: 'Why was fire important?',
        writing_prompt: 'Write about an important discovery.',
    };
}

/** Asserts a failed parse whose issues all sit under `section_order`, and returns them. */
function onlySectionOrderIssues(result: ReturnType<typeof WorkbookLessonSchema.safeParse>) {
    expect(result.success).toBe(false);
    if (result.success) throw new Error('expected a failed parse');
    const issues = result.error.issues;
    expect(issues.length).toBeGreaterThan(0);
    for (const issue of issues) {
        expect(issue.path[0]).toBe('section_order');
    }
    return issues;
}

describe('SO1: control and absent field', () => {
    it('parses a lesson without section_order and keeps it deep-equal', () => {
        const input = baseLesson();
        const result = WorkbookLessonSchema.safeParse(input);
        expect(result.success).toBe(true);
        if (!result.success) return;
        expect(result.data).toEqual(input);
        expect(Object.prototype.hasOwnProperty.call(result.data, 'section_order')).toBe(false);
    });
});

describe('SO2: retention and order', () => {
    const lists: Array<[string, string[]]> = [
        ['one id', ['crossword']],
        ['a non-default subset', ['read-the-article', 'comprehension-check']],
        ['all 15 ids reversed', [...EXPECTED_IDS].reverse()],
    ];

    it.each(lists)('keeps %s with its exact value and order', (_name, list) => {
        const input = { ...baseLesson(), section_order: [...list] };
        const snapshot = JSON.stringify(input);
        const result = WorkbookLessonSchema.safeParse(input);
        expect(result.success).toBe(true);
        if (!result.success) return;
        expect(result.data.section_order).toEqual(list);
        expect(JSON.stringify(input)).toBe(snapshot);
    });
});

describe('SO3: id contract', () => {
    it('holds the 15 ids in the expected order', () => {
        expect(EXPECTED_IDS.length).toBeGreaterThan(0);
        expect(new Set(EXPECTED_IDS).size).toBe(EXPECTED_IDS.length);
        expect([...LESSON_SECTION_IDS]).toEqual(EXPECTED_IDS);
    });

    it.each(EXPECTED_IDS)('accepts %s alone', (id) => {
        const result = WorkbookLessonSchema.safeParse({ ...baseLesson(), section_order: [id] });
        expect(result.success).toBe(true);
    });

    it.each(['match-image', 'match-the-image'])('rejects %s', (id) => {
        onlySectionOrderIssues(
            WorkbookLessonSchema.safeParse({ ...baseLesson(), section_order: [id] }),
        );
    });
});

describe('SO4: unknown ids', () => {
    const badIds = [
        'intro', '', 'Before-You-Read', 'before_you_read', 'Introduction',
        'vocab_match', 'sentence_order_questions', 'cover', 'certificate',
    ];

    it.each(badIds)('rejects the string %j with invalid_value at index 0', (id) => {
        const issues = onlySectionOrderIssues(
            WorkbookLessonSchema.safeParse({ ...baseLesson(), section_order: [id] }),
        );
        expect(issues[0].code).toBe('invalid_value');
        expect(issues[0].path).toEqual(['section_order', 0]);
    });

    it.each([1, null, {}])('rejects the member %j', (member) => {
        const issues = onlySectionOrderIssues(
            WorkbookLessonSchema.safeParse({ ...baseLesson(), section_order: [member] }),
        );
        expect(issues[0].path).toEqual(['section_order', 0]);
    });

    it('rejects one unknown id at the start of a valid list', () => {
        const issues = onlySectionOrderIssues(
            WorkbookLessonSchema.safeParse({
                ...baseLesson(),
                section_order: ['intro', 'crossword', 'word-search'],
            }),
        );
        expect(issues[0].code).toBe('invalid_value');
        expect(issues[0].path).toEqual(['section_order', 0]);
    });

    it('rejects one unknown id at the end of a valid list', () => {
        const issues = onlySectionOrderIssues(
            WorkbookLessonSchema.safeParse({
                ...baseLesson(),
                section_order: ['crossword', 'word-search', 'intro'],
            }),
        );
        expect(issues[0].code).toBe('invalid_value');
        expect(issues[0].path).toEqual(['section_order', 2]);
    });

    it.each(['crossword', {}, null])('rejects the non-array %j', (value) => {
        onlySectionOrderIssues(
            WorkbookLessonSchema.safeParse({ ...baseLesson(), section_order: value }),
        );
    });
});

describe('SO5: duplicates', () => {
    const duplicateLists: Array<[string, string[]]> = [
        ['adjacent', ['crossword', 'crossword']],
        ['non-adjacent', ['crossword', 'word-search', 'crossword']],
        ['a whole list repeated', ['before-you-read', 'key-vocabulary', 'before-you-read', 'key-vocabulary']],
        ['repeated new ids', ['word-search', 'crossword', 'word-search']],
    ];

    it.each(duplicateLists)('rejects %s duplicates with a Duplicate message', (_name, list) => {
        const issues = onlySectionOrderIssues(
            WorkbookLessonSchema.safeParse({ ...baseLesson(), section_order: list }),
        );
        expect(issues.some((issue) => issue.message.includes('Duplicate'))).toBe(true);
    });

    it('accepts all 15 distinct ids', () => {
        const result = WorkbookLessonSchema.safeParse({
            ...baseLesson(),
            section_order: [...EXPECTED_IDS],
        });
        expect(result.success).toBe(true);
    });
});

describe('SO6: empty and boundary', () => {
    it('rejects an empty list with too_small', () => {
        const issues = onlySectionOrderIssues(
            WorkbookLessonSchema.safeParse({ ...baseLesson(), section_order: [] }),
        );
        expect(issues.some((issue) => issue.code === 'too_small')).toBe(true);
    });

    it('accepts a one-element list', () => {
        const result = WorkbookLessonSchema.safeParse({
            ...baseLesson(),
            section_order: ['word-search'],
        });
        expect(result.success).toBe(true);
    });
});

describe('SO7: explicit undefined', () => {
    it('parses section_order undefined', () => {
        const result = WorkbookLessonSchema.safeParse({ ...baseLesson(), section_order: undefined });
        expect(result.success).toBe(true);
    });
});

describe('SO8: type export', () => {
    it('exports VocabularyItem as the inferred vocabulary schema type (checked by tsc only)', () => {
        expectTypeOf<VocabularyItem>().toEqualTypeOf<z.infer<typeof VocabularyItemSchema>>();
        // Run-time anchor so the test body is not empty. The type check itself runs under tsc.
        expect(VocabularyItemSchema.safeParse({ word: 'fire', definition: 'burning' }).success).toBe(true);
    });
});
