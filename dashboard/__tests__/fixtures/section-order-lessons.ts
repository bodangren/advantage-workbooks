import type { WorkbookLesson } from '../../lib/workbook-schema';

/**
 * Data only: the lessons and the case table of the section-order byte-equality guard.
 * This file imports no renderer, so a scratch script can render the cases with any renderer copy.
 * It is frozen at the guard commit of Phase 3 (track advanced_layout_component_customization_20260408).
 * All text is English and synthetic. Every `thai_definition` holds an ASCII marker.
 */

/** The full lesson: every optional field that the print templates read, the answer fields, images, and translation paragraphs. */
export const FULL: WorkbookLesson = {
  lesson_number: 'Lesson 7',
  lesson_title: 'Guard Full Lesson',
  level_name: 'Guard Level',
  cefr_level: 'A2',
  article_type: 'Guard Article Type',
  genre: 'Guard Genre',
  vocabulary: [
    { word: 'harbor', phonetic: '/h-ar-bor/', definition: 'a place where boats stay safe', thai_definition: 'TH-MARK-HARBOR' },
    { word: 'lantern', phonetic: '/lan-tern/', definition: 'a light that you can carry', thai_definition: 'TH-MARK-LANTERN' },
    { word: 'voyage', definition: 'a long trip by sea', thai_definition: 'TH-MARK-VOYAGE' },
    { word: 'anchor', phonetic: '/an-kor/', definition: 'a heavy tool that holds a boat in place' },
    { word: 'compass', definition: 'a tool that shows the direction' },
    { word: 'island', phonetic: '/eye-land/', definition: 'land with water on every side', thai_definition: 'TH-MARK-ISLAND' },
  ],
  article_image_url: 'https://example.test/images/legacy-article.png',
  article_caption: 'Guard article caption',
  article_url: 'https://example.test/articles/guard-full',
  article_images: [
    { url: 'https://example.test/images/hero.png', caption: 'Hero caption', position: 'hero' },
    { url: 'https://example.test/images/vocabulary.png', caption: 'Vocabulary caption', position: 'vocabulary' },
    { url: 'https://example.test/images/writing.png', caption: 'Writing prompt caption', position: 'writing-prompt' },
    { url: 'https://example.test/images/inline-1.png', caption: 'Inline caption one', position: 'inline-para-1' },
    { url: 'https://example.test/images/inline-2.png', caption: 'Inline caption two', position: 'inline-para-2' },
    { url: 'https://example.test/images/inline-3.png', caption: 'Inline caption three', position: 'inline-para-3' },
  ],
  article_paragraphs: [
    { number: 1, text: 'The old harbor was quiet at dawn. A small boat waited near the wall.' },
    { number: 2, text: 'Mina lit the lantern and checked the compass. The voyage would start soon.' },
    { number: 3, text: 'The anchor came up from the water. The boat moved toward the island.' },
    { number: 4, text: 'At noon they reached the shore. Everyone was tired and happy.' },
  ],
  comprehension_questions: [
    { number: 1, question: 'Where did the boat wait?', options: ['Near the wall', 'On the island', 'In the town'] },
    { number: 2, question: 'What did Mina light?', options: ['A fire', 'The lantern', 'A candle', 'A lamp'] },
    { number: 3, question: 'Where did the boat go?', options: ['To the island', 'To the harbor'] },
  ],
  short_answer_question: 'Why did Mina check the compass?',
  short_answer_hint: 'Think about the direction of the trip.',
  sentence_starters: ['Mina checked the compass because', 'The voyage was', 'At the end of the trip'],
  vocab_match: [
    { number: 1, word: 'harbor', letter: 'C', definition: 'a place where boats stay safe', thai_definition: 'TH-MARK-MATCH-1' },
    { number: 2, word: 'lantern', letter: 'A', definition: 'a light that you can carry' },
    { number: 3, word: 'voyage', letter: 'D', definition: 'a long trip by sea', thai_definition: 'TH-MARK-MATCH-3' },
    { number: 4, word: 'anchor', letter: 'B', definition: 'a heavy tool that holds a boat in place' },
  ],
  vocab_fill: [
    { number: 1, sentence: 'The boat stayed in the ______ all night.' },
    { number: 2, sentence: 'Mina held the ______ in her hand.' },
    { number: 3, sentence: 'The ______ lasted two days.' },
    { number: 4, sentence: 'The sailors dropped the ______ into the sea.' },
  ],
  vocab_word_bank: ['harbor', 'lantern', 'voyage', 'anchor'],
  sentence_order_questions: [
    { words: ['the', 'boat', 'left', 'the', 'harbor'] },
    { words: ['Mina', 'carried', 'a', 'lantern'] },
  ],
  sentence_completion_prompts: [
    { number: 1, prompt: 'The island was ______.' },
    { number: 2, prompt: 'The sailors felt ______.' },
  ],
  writing_prompt: 'Write about a trip that you remember.',
  writing_practice_url: 'https://example.test/writing/guard-full',
  writing_plan_prompts: ['Where did you go?', 'Who went with you?', 'What did you see?'],
  writing_sentence_frames: ['I went to ______.', 'I saw ______.', 'It was ______ because ______.'],
  connection_question: 'Have you ever been on a boat?',
  grammar_search_term: 'past tense verbs',
  phonics_focus: 'the sound ar',
  discussion_question: 'Would you like to sail to an island? Why?',
  reflection_focus: 'what I learned about boats',
  mc_answers: [
    { number: 1, letter: 'A', text: 'Near the wall' },
    { number: 2, letter: 'B', text: 'The lantern' },
    { number: 3, letter: 'A', text: 'To the island' },
  ],
  vocab_match_answer_string: '1-C, 2-A, 3-D, 4-B',
  vocab_fill_answer_string: '1-harbor, 2-lantern, 3-voyage, 4-anchor',
  sentence_order_answers: [
    { number: 1, sentence: 'The boat left the harbor.' },
    { number: 2, sentence: 'Mina carried a lantern.' },
  ],
  translation_paragraphs: [
    { label: 'Paragraph 1', text: 'TH-MARK-PARAGRAPH-ONE' },
    { label: 'Paragraph 2', text: 'TH-MARK-PARAGRAPH-TWO' },
  ],
};

/** The sparse lesson: the required fields only, no comprehension questions, and no optional field. */
export const SPARSE: WorkbookLesson = {
  lesson_title: 'Guard Sparse Lesson',
  vocabulary: [{ word: 'river', definition: 'water that flows to the sea' }],
  article_paragraphs: [{ number: 1, text: 'The river is long.' }],
  comprehension_questions: [],
  short_answer_question: 'What is a river?',
  writing_prompt: 'Write about a river.',
};

/** The middle lesson: some optional fields, and `section_order` set to `undefined` as an own property. */
export const ABSENT: WorkbookLesson = {
  lesson_title: 'Guard Absent Lesson',
  genre: 'Guard Genre',
  vocabulary: [
    { word: 'garden', phonetic: '/gar-den/', definition: 'a place where plants grow' },
    { word: 'seed', definition: 'a small thing that grows into a plant', thai_definition: 'TH-MARK-SEED' },
  ],
  article_paragraphs: [
    { number: 1, text: 'Ben planted a seed in the garden.' },
    { number: 2, text: 'He gave it water every day.' },
  ],
  comprehension_questions: [
    { number: 1, question: 'What did Ben plant?', options: ['A seed', 'A tree'] },
  ],
  short_answer_question: 'What did Ben do every day?',
  sentence_starters: ['Ben gave the seed'],
  writing_prompt: 'Write about a garden.',
  reflection_focus: 'how plants grow',
  mc_answers: [{ number: 1, letter: 'A', text: 'A seed' }],
  section_order: undefined,
};

/** The legacy-picture lesson: no `article_images` list, only the legacy `article_image_url` string, so the picture fallback branches render. */
export const LEGACY: WorkbookLesson = {
  lesson_title: 'Guard Legacy Lesson',
  vocabulary: [{ word: 'bridge', definition: 'a way across a river' }],
  article_image_url: 'https://example.test/images/legacy-only.png',
  article_caption: 'Legacy picture caption',
  article_paragraphs: [
    { number: 1, text: 'The bridge is old.' },
    { number: 2, text: 'People cross it every day.' },
  ],
  comprehension_questions: [
    { number: 1, question: 'Is the bridge old?', options: ['Yes', 'No'] },
  ],
  short_answer_question: 'Who uses the bridge?',
  writing_prompt: 'Write about a bridge.',
};

/** The three render options of one single-lesson case. */
export type GuardVariant = 'primary' | 'secondary' | 'chibi-quest';

/** The render options of a case, as plain data. */
export type GuardOptions = {
  type: 'primary' | 'secondary';
  look?: 'chibi-quest';
  firstLessonNumber?: number;
  headerStrip?: string;
};

/** One case of the guard: a key, the lessons to render, and how to render them. */
export type GuardCase = {
  /** The key of the hash in `section-order-hashes.json`: `<lesson>/<variant>` or `multi/<variant>`. */
  key: string;
  /** `single` goes through `renderLessonTemplate`; `multi` goes through `renderMultipleLessons`. */
  kind: 'single' | 'multi';
  lessons: WorkbookLesson[];
  options: GuardOptions;
};

/** The options that one variant name stands for. */
const VARIANT_OPTIONS: Record<GuardVariant, GuardOptions> = {
  primary: { type: 'primary' },
  secondary: { type: 'secondary' },
  'chibi-quest': { type: 'primary', look: 'chibi-quest' },
};

const VARIANTS: GuardVariant[] = ['primary', 'secondary', 'chibi-quest'];

/** The label of the header strip in the strip cases. */
const STRIP = 'Guard insert strip';

/** The cases, in render order. The order mixes the three variants, so a global partial clash shows. */
const SINGLE_LESSONS: Array<[string, WorkbookLesson]> = [['FULL', FULL], ['SPARSE', SPARSE], ['ABSENT', ABSENT], ['LEGACY', LEGACY]];

export const GUARD_CASES: GuardCase[] = [
  ...SINGLE_LESSONS.flatMap(([name, lesson]) =>
    VARIANTS.map((variant): GuardCase => ({
      key: `${name}/${variant}`,
      kind: 'single',
      lessons: [lesson],
      options: { ...VARIANT_OPTIONS[variant] },
    })),
  ),
  ...VARIANTS.map((variant): GuardCase => ({
    key: `FULL-strip/${variant}`,
    kind: 'single',
    lessons: [FULL],
    options: { ...VARIANT_OPTIONS[variant], headerStrip: STRIP },
  })),
  ...(['primary', 'secondary'] as const).map((variant): GuardCase => ({
    key: `multi/${variant}`,
    kind: 'multi',
    lessons: [FULL, SPARSE],
    options: { ...VARIANT_OPTIONS[variant], firstLessonNumber: 12, headerStrip: STRIP },
  })),
];
