import { z } from "zod";

export const VocabularyItemSchema = z.object({
    word: z.string(),
    phonetic: z.string().optional(),
    definition: z.string(),
    thai_definition: z.string().optional(),
});

export const ParagraphSchema = z.object({
    number: z.number().int(),
    text: z.string(),
});

export const QuestionSchema = z.object({
    number: z.number().int(),
    question: z.string(),
    options: z.array(z.string()),
});

export const MatchItemSchema = z.object({
    number: z.number().int(),
    word: z.string(),
    letter: z.string(),
    definition: z.string(),
    thai_definition: z.string().optional(),
});

export const FillItemSchema = z.object({
    number: z.number().int(),
    sentence: z.string(),
});

export const OrderQuestionSchema = z.object({
    words: z.array(z.string()),
});

export const CompletionPromptSchema = z.object({
    number: z.number().int(),
    prompt: z.string(),
});

export const McAnswerSchema = z.object({
    number: z.number().int(),
    letter: z.string(),
    text: z.string(),
});

export const OrderAnswerSchema = z.object({
    number: z.number().int(),
    sentence: z.string(),
});

export const TranslationParagraphSchema = z.object({
    label: z.string(),
    text: z.string(),
});

export const ArticleImageSchema = z.object({
    url: z.string(),
    caption: z.string(),
    image_prompt: z.string().optional(),
    position: z.enum([
        'hero',
        'vocabulary',
        'inline-para-1',
        'inline-para-2',
        'inline-para-3',
        'inline-para-4',
        'inline-para-5',
        'writing-prompt',
    ]),
});

export const LESSON_SECTION_IDS = [
    "before-you-read", "key-vocabulary", "read-the-article", "collect-vocabulary",
    "deep-reading-notes", "collect-sentences", "comprehension-check", "short-answer",
    "vocabulary-practice", "sentence-practice", "writing-practice",
    "language-questions", "lesson-reflection",
    "crossword", "word-search",
] as const;

export const WorkbookLessonSchema = z.object({
    lesson_number: z.string().optional(),
    lesson_title: z.string(),
    level_name: z.string().optional(),
    cefr_level: z.string().optional(),
    article_type: z.string().optional(),
    genre: z.string().optional(),

    vocabulary: z.array(VocabularyItemSchema),

    // A string, or a list of bucket URLs in the lessons that came from the legacy Primary app
    // (template-renderer.ts reads the list as legacy article images).
    article_image_url: z.union([z.string(), z.array(z.string())]).optional(),
    article_caption: z.string().optional(),
    article_url: z.string().optional().or(z.literal("")),
    article_images: z.array(ArticleImageSchema).optional(),

    article_paragraphs: z.array(ParagraphSchema),

    comprehension_questions: z.array(QuestionSchema),
    short_answer_question: z.string(),
    short_answer_hint: z.string().optional(),

    sentence_starters: z.array(z.string()).optional(),

    vocab_match: z.array(MatchItemSchema).optional(),
    vocab_fill: z.array(FillItemSchema).optional(),
    vocab_word_bank: z.array(z.string()).optional(),

    sentence_order_questions: z.array(OrderQuestionSchema).optional(),
    sentence_completion_prompts: z.array(CompletionPromptSchema).optional(),

    writing_prompt: z.string(),
    writing_practice_url: z.string().optional(),
    writing_plan_prompts: z.array(z.string()).optional(),
    writing_sentence_frames: z.array(z.string()).optional(),

    connection_question: z.string().optional(),
    grammar_search_term: z.string().optional(),
    phonics_focus: z.string().optional(),
    discussion_question: z.string().optional(),

    reflection_focus: z.string().optional(),

    mc_answers: z.array(McAnswerSchema).optional(),
    vocab_match_answer_string: z.string().optional(),
    vocab_fill_answer_string: z.string().optional(),
    sentence_order_answers: z.array(OrderAnswerSchema).optional(),

    translation_paragraphs: z.array(TranslationParagraphSchema).optional(),

    section_order: z.array(z.enum(LESSON_SECTION_IDS)).min(1)
        .refine((ids) => new Set(ids).size === ids.length, "Duplicate section id").optional(),
});

export type WorkbookLesson = z.infer<typeof WorkbookLessonSchema>;
export type ArticleImage = z.infer<typeof ArticleImageSchema>;
export type VocabularyItem = z.infer<typeof VocabularyItemSchema>;
