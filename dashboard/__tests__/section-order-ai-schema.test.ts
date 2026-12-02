import { describe, it, expect, vi, beforeEach } from 'vitest';
import { z } from 'zod';
import { GoogleGenAI } from '@google/genai';
import { generateLessonFromSource, LessonGenerationError } from '../lib/lesson-generator';
import { LESSON_SECTION_IDS, WorkbookLessonSchema } from '../lib/workbook-schema';

vi.mock('@google/genai', () => {
    return {
        GoogleGenAI: vi.fn(),
    };
});

const SOURCE_TEXT =
    'Fire was discovered millions of years ago. Early humans learned to control fire and use it for warmth.';

function baseLesson(): Record<string, unknown> {
    return {
        lesson_title: 'The Discovery of Fire',
        cefr_level: 'B1',
        vocabulary: [{ word: 'fire', definition: 'the state of burning' }],
        article_paragraphs: [{ number: 1, text: 'Fire was discovered long ago.' }],
        comprehension_questions: [
            { number: 1, question: 'When was fire found?', options: ['A. Long ago', 'B. Today'] },
        ],
        short_answer_question: 'Why was fire important?',
        writing_prompt: 'Write about an important discovery.',
    };
}

describe('section_order through the mocked lesson generator', () => {
    const mockGenerateContent = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
        (GoogleGenAI as unknown as any).mockImplementation(function (this: any) {
            return { models: { generateContent: mockGenerateContent } };
        });
    });

    it('AI1: keeps a valid section_order from the model response', async () => {
        const order = ['read-the-article', 'crossword', 'comprehension-check'];
        mockGenerateContent.mockResolvedValue({
            text: JSON.stringify({ ...baseLesson(), section_order: order }),
        });
        const lesson = await generateLessonFromSource(SOURCE_TEXT, 'B1');
        expect(lesson.section_order).toEqual(order);
    });

    it.each([
        ['an unknown id', ['intro']],
        ['a duplicate id', ['crossword', 'word-search', 'crossword']],
        ['an empty list', []],
    ])('AI2: rejects %s and names section_order', async (_name, order) => {
        mockGenerateContent.mockResolvedValue({
            text: JSON.stringify({ ...baseLesson(), section_order: order }),
        });
        const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
        try {
            const attempt = generateLessonFromSource(SOURCE_TEXT, 'B1');
            await expect(attempt).rejects.toBeInstanceOf(LessonGenerationError);
            await expect(attempt).rejects.toThrow(/section_order/);
        } finally {
            spy.mockRestore();
        }
    });

    it('AI3: invents no section_order when the model sends none', async () => {
        mockGenerateContent.mockResolvedValue({ text: JSON.stringify(baseLesson()) });
        const lesson = await generateLessonFromSource(SOURCE_TEXT, 'B1');
        expect(Object.prototype.hasOwnProperty.call(lesson, 'section_order')).toBe(false);
    });
});

describe('AI4: native JSON Schema of the lesson schema', () => {
    it('defines section_order as an optional enum array with at least 1 item', () => {
        const json = z.toJSONSchema(WorkbookLessonSchema) as any;
        const field = json.properties?.section_order;
        expect(field).toBeDefined();
        expect(field.type).toBe('array');
        expect(field.minItems).toBe(1);
        expect(field.items.enum).toEqual([...LESSON_SECTION_IDS]);
        expect(json.required).not.toContain('section_order');
        expect(Object.prototype.hasOwnProperty.call(field, 'default')).toBe(false);
    });
});
