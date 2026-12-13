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

// ---------------------------------------------------------------------------
// The Science lesson shape (track science_p3_book1_lesson1_20261204, Phase 1).
// Additions only. No line above this block changes.
// ---------------------------------------------------------------------------

/** A Thai character: the Thai block runs from U+0E00 to U+0E7F. */
const THAI_CHARACTER = /[\u0E00-\u{0E7F}]/u;

/** A Thai slot marker: the text `[TH: `, a hint of 1 to 80 characters, then `]`. */
const THAI_SLOT_MARKER = /^\[TH: [^\]]{1,80}\]$/;

/** The 12 Science step ids, in the order of the spec table. */
export const SCIENCE_STEP_IDS = [
    'before-you-explore', 'key-vocabulary', 'read-the-article', 'collect-vocabulary',
    'investigate', 'record-data', 'comprehension-check', 'explain',
    'vocabulary-practice', 'apply', 'language-questions', 'lesson-reflection',
] as const;

/** The kind of a Science step: an English step or an inquiry step. */
export type ScienceStepKind = 'english' | 'inquiry';

/** One Science step id. */
export type ScienceStepId = (typeof SCIENCE_STEP_IDS)[number];

/** The kind of each Science step id. */
export const SCIENCE_STEP_KIND: Record<ScienceStepId, ScienceStepKind> = {
    'before-you-explore': 'english',
    'key-vocabulary': 'english',
    'read-the-article': 'english',
    'collect-vocabulary': 'english',
    'investigate': 'inquiry',
    'record-data': 'inquiry',
    'comprehension-check': 'english',
    'explain': 'inquiry',
    'vocabulary-practice': 'english',
    'apply': 'inquiry',
    'language-questions': 'english',
    'lesson-reflection': 'english',
};

/**
 * Builds an English text field.
 * @returns A schema that needs one non-space character and holds no Thai character.
 */
function englishText() {
    return z.string()
        .refine((value) => value.trim().length > 0, 'The text needs one non-space character.')
        .refine((value) => !THAI_CHARACTER.test(value), 'The English text holds no Thai character.');
}

/**
 * Reads a Thai side of a bilingual field.
 * @param value The Thai side: a slot marker or Thai text.
 * @returns True when the value is a valid slot marker or holds Thai text.
 */
function isThaiSlotOrText(value: string): boolean {
    if (!value.startsWith('[TH:')) return THAI_CHARACTER.test(value);
    if (!THAI_SLOT_MARKER.test(value)) return false;
    return !THAI_CHARACTER.test(value.slice(5, -1));
}

/** A bilingual field: a Thai slot marker or Thai text, and the English text. */
export const BilingualSchema = z.strictObject({
    th: z.string().refine(isThaiSlotOrText, 'The Thai side is a slot marker or Thai text.'),
    en: englishText(),
});

/** A Mastery node id: `sci` and two or more lowercase segments. */
export const ScienceNodeIdSchema = z.string().regex(/^sci\.[a-z0-9-]+(\.[a-z0-9-]+)+$/);

/** The answer of an inquiry step: a model answer, or the open flag. */
export const InquiryAnswerSchema = z.discriminatedUnion('kind', [
    z.strictObject({ kind: z.literal('model'), text: BilingualSchema }),
    z.strictObject({ kind: z.literal('open') }),
]);

/** One placeholder picture of a Science lesson. */
export const SciencePictureSchema = z.strictObject({
    slot_id: z.string().regex(/^[a-z0-9-]+$/),
    step: z.enum(SCIENCE_STEP_IDS),
    caption: BilingualSchema,
    forge_brief: englishText(),
});

/**
 * Builds the fields that every Science step holds.
 * @param id The step id.
 * @param number The step number, from 1 to 12.
 * @param kind The step kind.
 * @returns The step fields without the fields of that step.
 */
function stepBase(id: ScienceStepId, number: number, kind: ScienceStepKind) {
    return {
        id: z.literal(id),
        number: z.literal(number),
        kind: z.literal(kind),
        title: BilingualSchema,
        objectives: z.array(ScienceNodeIdSchema).min(1),
    };
}

/** Step 1: Before You Explore. */
export const ScienceBeforeYouExploreStepSchema = z.strictObject({
    ...stepBase('before-you-explore', 1, 'english'),
    question: BilingualSchema,
    prediction_prompt: BilingualSchema,
});

/** Step 2: Key Vocabulary. */
export const ScienceKeyVocabularyStepSchema = z.strictObject({
    ...stepBase('key-vocabulary', 2, 'english'),
    words: z.array(z.strictObject({
        word: englishText(),
        definition: BilingualSchema,
    })).min(1),
});

/** Step 3: Read the Article. */
export const ScienceReadTheArticleStepSchema = z.strictObject({
    ...stepBase('read-the-article', 3, 'english'),
    paragraphs: z.array(z.strictObject({
        number: z.number().int().min(1),
        text: BilingualSchema,
    })).min(1),
});

/** Step 4: Collect Vocabulary. */
export const ScienceCollectVocabularyStepSchema = z.strictObject({
    ...stepBase('collect-vocabulary', 4, 'english'),
    prompt: BilingualSchema,
    rows: z.number().int().min(1),
});

/** Step 5: Investigate. */
export const ScienceInvestigateStepSchema = z.strictObject({
    ...stepBase('investigate', 5, 'inquiry'),
    materials: z.array(BilingualSchema).min(1),
    safety: BilingualSchema,
    procedure: z.array(BilingualSchema).min(1),
    answer: InquiryAnswerSchema,
});

/** Step 6: Record Data. */
export const ScienceRecordDataStepSchema = z.strictObject({
    ...stepBase('record-data', 6, 'inquiry'),
    mode: z.enum(['table', 'drawing']),
    columns: z.array(BilingualSchema),
    rows: z.number().int().min(1),
    answer: InquiryAnswerSchema,
}).superRefine((value, ctx) => {
    if (value.mode === 'table' && value.columns.length < 1) {
        ctx.addIssue({ code: 'custom', path: ['columns'], message: 'A table needs one column.' });
    }
});

/** Step 7: Comprehension Check. */
export const ScienceComprehensionCheckStepSchema = z.strictObject({
    ...stepBase('comprehension-check', 7, 'english'),
    questions: z.array(z.strictObject({
        number: z.number().int().min(1),
        question: BilingualSchema,
        options: z.array(z.strictObject({
            id: z.string().regex(/^[a-z0-9-]+$/),
            text: BilingualSchema,
        })).min(2),
        answer_option_id: z.string(),
    }).superRefine((question, ctx) => {
        const optionIds = question.options.map((option) => option.id);
        if (!optionIds.includes(question.answer_option_id)) {
            ctx.addIssue({
                code: 'custom',
                path: ['answer_option_id'],
                message: 'The answer names no option of this question.',
            });
        }
        if (new Set(optionIds).size !== optionIds.length) {
            ctx.addIssue({
                code: 'custom',
                path: ['options'],
                message: 'The option ids of one question are unique.',
            });
        }
    })).min(1),
});

/** Step 8: Explain. */
export const ScienceExplainStepSchema = z.strictObject({
    ...stepBase('explain', 8, 'inquiry'),
    claim_frame: BilingualSchema,
    evidence_frame: BilingualSchema,
    reasoning_frame: BilingualSchema,
    answer: InquiryAnswerSchema,
});

/** Step 9: Vocabulary Practice. */
export const ScienceVocabularyPracticeStepSchema = z.strictObject({
    ...stepBase('vocabulary-practice', 9, 'english'),
    match: z.array(z.strictObject({
        id: z.string().regex(/^[a-z0-9-]+$/),
        number: z.number().int().min(1),
        word: englishText(),
        definition: BilingualSchema,
    })).min(1),
    definition_order: z.array(z.string()),
    fill: z.array(z.strictObject({
        number: z.number().int().min(1),
        sentence: BilingualSchema,
        answer_word: englishText(),
    })).min(1),
    word_bank: z.array(englishText()).min(1),
}).superRefine((value, ctx) => {
    const matchIds = value.match.map((item) => item.id);
    if (new Set(matchIds).size !== matchIds.length) {
        ctx.addIssue({ code: 'custom', path: ['match'], message: 'The match ids of one step are unique.' });
    }
    const orderIds = new Set(value.definition_order);
    const isPermutation = value.definition_order.length === matchIds.length
        && orderIds.size === matchIds.length
        && matchIds.every((id) => orderIds.has(id));
    if (!isPermutation) {
        ctx.addIssue({
            code: 'custom',
            path: ['definition_order'],
            message: 'The definition order is a permutation of the match ids.',
        });
    }
    value.fill.forEach((item, index) => {
        if (!value.word_bank.includes(item.answer_word)) {
            ctx.addIssue({
                code: 'custom',
                path: ['fill', index, 'answer_word'],
                message: 'The answer word is not in the word bank.',
            });
        }
    });
});

/** Step 10: Apply. */
export const ScienceApplyStepSchema = z.strictObject({
    ...stepBase('apply', 10, 'inquiry'),
    question: BilingualSchema,
    answer: InquiryAnswerSchema,
});

/** Step 11: Language Questions. */
export const ScienceLanguageQuestionsStepSchema = z.strictObject({
    ...stepBase('language-questions', 11, 'english'),
    questions: z.array(z.strictObject({
        number: z.number().int().min(1),
        question: BilingualSchema,
        model_answer: BilingualSchema,
    })).min(1),
});

/** Step 12: Lesson Reflection. */
export const ScienceLessonReflectionStepSchema = z.strictObject({
    ...stepBase('lesson-reflection', 12, 'english'),
    prompts: z.array(BilingualSchema).min(1),
});

/** A Science lesson: 12 steps in their fixed order, with its pictures. */
export const ScienceLessonSchema = z.strictObject({
    lesson_shape: z.literal('science-12'),
    lesson_number: z.number().int().min(1),
    lesson_title: BilingualSchema,
    grade: z.number().int().min(1).max(6),
    indicator: ScienceNodeIdSchema,
    steps: z.tuple([
        ScienceBeforeYouExploreStepSchema,
        ScienceKeyVocabularyStepSchema,
        ScienceReadTheArticleStepSchema,
        ScienceCollectVocabularyStepSchema,
        ScienceInvestigateStepSchema,
        ScienceRecordDataStepSchema,
        ScienceComprehensionCheckStepSchema,
        ScienceExplainStepSchema,
        ScienceVocabularyPracticeStepSchema,
        ScienceApplyStepSchema,
        ScienceLanguageQuestionsStepSchema,
        ScienceLessonReflectionStepSchema,
    ]),
    pictures: z.array(SciencePictureSchema),
}).superRefine((value, ctx) => {
    const slotIds = value.pictures.map((picture) => picture.slot_id);
    if (new Set(slotIds).size !== slotIds.length) {
        ctx.addIssue({ code: 'custom', path: ['pictures'], message: 'The picture slot ids of one lesson are unique.' });
    }
});

/** A bilingual field. */
export type Bilingual = z.infer<typeof BilingualSchema>;

/** A Science lesson. */
export type ScienceLesson = z.infer<typeof ScienceLessonSchema>;

// ---------------------------------------------------------------------------
// The Math lesson shape (track math_p3_b1_lesson1_20261205, Phase 1).
// Additions only. No line above this block changes.
// ---------------------------------------------------------------------------

/** The 12 Math step ids, in the order of the spec table. */
export const MATH_STEP_IDS = [
    'warm-up', 'key-words', 'learn', 'try-together', 'practice', 'read-the-problem',
    'explain-your-thinking', 'check', 'play', 'challenge', 'language-questions',
    'lesson-reflection',
] as const;

/** The kind of a Math step. */
export type MathStepKind =
    | 'opening' | 'vocabulary' | 'teaching' | 'guided' | 'practice' | 'problem'
    | 'explain' | 'check' | 'game' | 'challenge' | 'language' | 'reflection';

/** One Math step id. */
export type MathStepId = (typeof MATH_STEP_IDS)[number];

/** The kind of each Math step id. */
export const MATH_STEP_KIND: Record<MathStepId, MathStepKind> = {
    'warm-up': 'opening',
    'key-words': 'vocabulary',
    'learn': 'teaching',
    'try-together': 'guided',
    'practice': 'practice',
    'read-the-problem': 'problem',
    'explain-your-thinking': 'explain',
    'check': 'check',
    'play': 'game',
    'challenge': 'challenge',
    'language-questions': 'language',
    'lesson-reflection': 'reflection',
};

/** A Mastery node id of the Math domain: `math` and two or more lowercase segments. */
export const MathNodeIdSchema = z.string().regex(/^math\.[a-z0-9-]+(\.[a-z0-9-]+)+$/);

/**
 * Builds the fields that every Math step holds.
 * @param id The step id.
 * @param number The step number, from 1 to 12.
 * @param kind The step kind.
 * @returns The step fields without the fields of that step.
 */
function mathStepBase(id: MathStepId, number: number, kind: MathStepKind) {
    return {
        id: z.literal(id),
        number: z.literal(number),
        kind: z.literal(kind),
        title: BilingualSchema,
        objectives: z.array(MathNodeIdSchema).min(1),
    };
}

/** Step 1: Warm-Up. A talk prompt, not graded. */
export const MathWarmUpStepSchema = z.strictObject({
    ...mathStepBase('warm-up', 1, 'opening'),
    prompt: BilingualSchema,
    items: z.array(z.strictObject({
        id: z.string().regex(/^[a-z0-9-]+$/),
        text: BilingualSchema,
    })).min(1),
});

/** Step 2: Key Words. The bilingual math vocabulary. */
export const MathKeyWordsStepSchema = z.strictObject({
    ...mathStepBase('key-words', 2, 'vocabulary'),
    words: z.array(z.strictObject({
        word: englishText(),
        definition: BilingualSchema,
    })).min(1),
});

/** Step 3: Learn. The worked example and its steps. */
export const MathLearnStepSchema = z.strictObject({
    ...mathStepBase('learn', 3, 'teaching'),
    worked_example: BilingualSchema,
    steps: z.array(BilingualSchema).min(1),
});

/** Step 4: Try Together. A guided task, graded by the answer of each item. */
export const MathTryTogetherStepSchema = z.strictObject({
    ...mathStepBase('try-together', 4, 'guided'),
    prompt: BilingualSchema,
    items: z.array(z.strictObject({
        id: z.string().regex(/^[a-z0-9-]+$/),
        text: BilingualSchema,
        answer: BilingualSchema,
    })).min(1),
});

/** Step 5: Practice. The printed items, graded by the answer of each item. */
export const MathPracticeStepSchema = z.strictObject({
    ...mathStepBase('practice', 5, 'practice'),
    items: z.array(z.strictObject({
        id: z.string().regex(/^[a-z0-9-]+$/),
        prompt: BilingualSchema,
        answer: BilingualSchema,
    })).min(1),
});

/** Step 6: Read the Problem. A short story problem, graded by its answer. */
export const MathReadTheProblemStepSchema = z.strictObject({
    ...mathStepBase('read-the-problem', 6, 'problem'),
    problem: BilingualSchema,
    question: BilingualSchema,
    answer: BilingualSchema,
});

/** Step 7: Explain Your Thinking. The frames, graded by the model or open answer. */
export const MathExplainYourThinkingStepSchema = z.strictObject({
    ...mathStepBase('explain-your-thinking', 7, 'explain'),
    claim_frame: BilingualSchema,
    evidence_frame: BilingualSchema,
    reasoning_frame: BilingualSchema,
    answer: InquiryAnswerSchema,
});

/** Step 8: Check. The three-option items, graded by the answer option of each item. */
export const MathCheckStepSchema = z.strictObject({
    ...mathStepBase('check', 8, 'check'),
    items: z.array(z.strictObject({
        id: z.string().regex(/^[a-z0-9-]+$/),
        prompt: BilingualSchema,
        options: z.tuple([
            z.strictObject({
                id: z.string().regex(/^[a-z0-9-]+$/),
                text: BilingualSchema,
            }),
            z.strictObject({
                id: z.string().regex(/^[a-z0-9-]+$/),
                text: BilingualSchema,
            }),
            z.strictObject({
                id: z.string().regex(/^[a-z0-9-]+$/),
                text: BilingualSchema,
            }),
        ]),
        answer_option_id: z.string(),
    }).superRefine((item, ctx) => {
        const optionIds = item.options.map((option) => option.id);
        if (!optionIds.includes(item.answer_option_id)) {
            ctx.addIssue({
                code: 'custom',
                path: ['answer_option_id'],
                message: 'The answer names no option of this item.',
            });
        }
        if (new Set(optionIds).size !== optionIds.length) {
            ctx.addIssue({
                code: 'custom',
                path: ['options'],
                message: 'The option ids of one item are unique.',
            });
        }
    })).min(1),
});

/** Step 9: Play. A game, not graded. */
export const MathPlayStepSchema = z.strictObject({
    ...mathStepBase('play', 9, 'game'),
    prompt: BilingualSchema,
    items: z.array(z.strictObject({
        id: z.string().regex(/^[a-z0-9-]+$/),
        text: BilingualSchema,
    })).min(1),
});

/** Step 10: Challenge. A hard task, graded by the answer of each item. */
export const MathChallengeStepSchema = z.strictObject({
    ...mathStepBase('challenge', 10, 'challenge'),
    prompt: BilingualSchema,
    items: z.array(z.strictObject({
        id: z.string().regex(/^[a-z0-9-]+$/),
        text: BilingualSchema,
        answer: BilingualSchema,
    })).min(1),
});

/** Step 11: Language Questions. The English math words, graded by each model answer. */
export const MathLanguageQuestionsStepSchema = z.strictObject({
    ...mathStepBase('language-questions', 11, 'language'),
    questions: z.array(z.strictObject({
        question: BilingualSchema,
        model_answer: BilingualSchema,
    })).min(1),
});

/** Step 12: Lesson Reflection. The prompts, not graded. */
export const MathLessonReflectionStepSchema = z.strictObject({
    ...mathStepBase('lesson-reflection', 12, 'reflection'),
    prompts: z.array(BilingualSchema).min(1),
});

/** One placeholder picture of a Math lesson. */
export const MathPictureSchema = z.strictObject({
    slot_id: z.string().regex(/^[a-z0-9-]+$/),
    step: z.enum(MATH_STEP_IDS),
    caption: BilingualSchema,
    forge_brief: englishText(),
});

/** A Math lesson: 12 steps in their fixed order, with its pictures. */
export const MathLessonSchema = z.strictObject({
    lesson_shape: z.literal('math-12'),
    lesson_number: z.number().int().min(1),
    lesson_title: BilingualSchema,
    grade: z.number().int().min(1).max(6),
    indicator: MathNodeIdSchema,
    steps: z.tuple([
        MathWarmUpStepSchema,
        MathKeyWordsStepSchema,
        MathLearnStepSchema,
        MathTryTogetherStepSchema,
        MathPracticeStepSchema,
        MathReadTheProblemStepSchema,
        MathExplainYourThinkingStepSchema,
        MathCheckStepSchema,
        MathPlayStepSchema,
        MathChallengeStepSchema,
        MathLanguageQuestionsStepSchema,
        MathLessonReflectionStepSchema,
    ]),
    pictures: z.array(MathPictureSchema),
}).superRefine((value, ctx) => {
    const slotIds = value.pictures.map((picture) => picture.slot_id);
    if (new Set(slotIds).size !== slotIds.length) {
        ctx.addIssue({ code: 'custom', path: ['pictures'], message: 'The picture slot ids of one lesson are unique.' });
    }
});

/** A Math lesson. */
export type MathLesson = z.infer<typeof MathLessonSchema>;
