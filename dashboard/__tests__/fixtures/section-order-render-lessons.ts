import type { WorkbookLesson } from '../../lib/workbook-schema';

/**
 * Data only: the lessons, the ids, and the literal titles of the Phase 3 renderer tests
 * (track advanced_layout_component_customization_20260408). All text is English and synthetic.
 */

/** The 13 lesson section ids in today's order. */
export const SECTION_IDS = [
  'before-you-read', 'key-vocabulary', 'read-the-article', 'collect-vocabulary',
  'deep-reading-notes', 'collect-sentences', 'comprehension-check', 'short-answer',
  'vocabulary-practice', 'sentence-practice', 'writing-practice',
  'language-questions', 'lesson-reflection',
];

/** The two new activity ids. */
export const NEW_IDS = ['crossword', 'word-search'];

/** The 15 known ids. */
export const ALL_IDS = [...SECTION_IDS, ...NEW_IDS];

/** The titles of the new pages, the same in every look. */
export const NEW_TITLES: Record<string, string> = { crossword: 'Crossword Puzzle', 'word-search': 'Word Search' };

/** One way to render: a name and the render options. */
export type Variant = { name: 'classic' | 'chibi-quest' | 'secondary'; options: { type: 'primary' | 'secondary'; look?: 'chibi-quest' } };

/** The three variants: primary classic, primary chibi-quest, and secondary. */
export const VARIANTS: Variant[] = [
  { name: 'classic', options: { type: 'primary' } },
  { name: 'chibi-quest', options: { type: 'primary', look: 'chibi-quest' } },
  { name: 'secondary', options: { type: 'secondary' } },
];

/** The 13 literal titles of each look, in default order (read once from the unsplit templates). */
export const TITLES: Record<Variant['name'], string[]> = {
  classic: [
    'Before You Read', 'Key Vocabulary', 'Read the Article', 'Collect Vocabulary',
    'Deep Reading Notes', 'Collect Sentences', 'Comprehension Check', 'Guided Response',
    'Vocabulary Practice', 'Sentence Practice', 'Guided Writing',
    'Language Questions', 'Lesson Reflection',
  ],
  'chibi-quest': [
    'Introduction', 'Preview Vocabulary', 'First Reading', 'Vocabulary Collection',
    'Deep Reading', 'Sentence Collection', 'Multiple Choice', 'Short Answer',
    'Vocabulary Practice', 'Sentence Practice', 'Guided Writing',
    'Language Questions', 'Lesson Summary',
  ],
  secondary: [
    'Before You Read', 'Key Vocabulary', 'Read the Article', 'Collect Vocabulary',
    'Deep Reading Notes', 'Collect Sentences', 'Comprehension Check', 'Short Answer Question',
    'Vocabulary Practice', 'Sentence Practice', 'Writing Practice',
    'Language Questions', 'Lesson Reflection',
  ],
};

/** The title of one id in one look. */
export function titleOf(variant: Variant['name'], id: string): string {
  const at = SECTION_IDS.indexOf(id);
  return at >= 0 ? TITLES[variant][at] : NEW_TITLES[id];
}

/** The unique ASCII markers of the five answer fields (test-strategy 6.8a). */
export const KEY_MARKERS = {
  mc: 'MCKEY-ONE',
  /** The book answer key prints the number and the letter of an MC answer, never its text. */
  mcBook: '47. Z',
  vocabMatch: 'VMKEY 1-B',
  vocabFill: 'VFKEY a-c',
  sentenceOrder: 'SOKEY sentence',
  shortAnswer: 'SAKEY hint',
};

/**
 * 15 eligible words. `responsibilities` has 16 letters, so it is eligible but cannot sit in the
 * 15 by 15 word search. No definition holds its own word.
 */
export const REORDER_VOCABULARY = [
  { word: 'harbor', definition: 'a place where ships stay safe' },
  { word: 'lantern', definition: 'a light that you can carry' },
  { word: 'voyage', definition: 'a long trip by sea' },
  { word: 'anchor', definition: 'a heavy tool that holds a ship in place' },
  { word: 'compass', definition: 'a tool that shows the direction' },
  { word: 'island', definition: 'land with water on every side' },
  { word: 'captain', definition: 'the leader of a ship' },
  { word: 'journey', definition: 'a trip from one place to another' },
  { word: 'harvest', definition: 'the time when farmers pick the crops' },
  { word: 'mountain', definition: 'a very high hill' },
  { word: 'river', definition: 'water that flows to the sea' },
  { word: 'forest', definition: 'a large area with many trees' },
  { word: 'bridge', definition: 'a way across water' },
  { word: 'garden', definition: 'a place where plants grow' },
  { word: 'responsibilities', definition: 'duties that a person must do' },
];

/** The lesson of the order tests. First question number 9, second 4. Content in every section. */
export const REORDER: WorkbookLesson = {
  lesson_title: 'Seed Title One',
  level_name: 'Test Level',
  cefr_level: 'A1',
  genre: 'Test Genre',
  vocabulary: REORDER_VOCABULARY,
  article_paragraphs: [
    { number: 1, text: 'The harbor was quiet in the morning.' },
    { number: 2, text: 'The captain lit the lantern and read the compass.' },
    { number: 3, text: 'The voyage to the island began at noon.' },
  ],
  comprehension_questions: [
    { number: 9, question: 'Where was the harbor quiet?', options: ['In the morning', 'At night', 'At noon'] },
    { number: 4, question: 'Who lit the lantern?', options: ['The captain', 'The farmer'] },
    { number: 6, question: 'When did the voyage begin?', options: ['At noon', 'At dawn'] },
  ],
  short_answer_question: 'Why did the captain read the compass?',
  short_answer_hint: 'SAKEY hint',
  sentence_starters: ['The captain read the compass because', 'The voyage was'],
  vocab_match: [
    { number: 1, word: 'harbor', letter: 'C', definition: 'a place where ships stay safe' },
    { number: 2, word: 'lantern', letter: 'A', definition: 'a light that you can carry' },
    { number: 3, word: 'voyage', letter: 'B', definition: 'a long trip by sea' },
  ],
  vocab_fill: [
    { number: 1, sentence: 'The ship stayed in the ______ all night.' },
    { number: 2, sentence: 'The captain held the ______.' },
  ],
  vocab_word_bank: ['harbor', 'lantern', 'voyage'],
  sentence_order_questions: [{ words: ['the', 'ship', 'left', 'the', 'harbor'] }],
  sentence_completion_prompts: [{ number: 1, prompt: 'The island was ______.' }],
  writing_prompt: 'Write about a trip that you remember.',
  writing_plan_prompts: ['Where did you go?', 'Who went with you?'],
  writing_sentence_frames: ['I went to ______.', 'I saw ______.'],
  connection_question: 'Have you ever been on a ship?',
  phonics_focus: 'the sound ar',
  discussion_question: 'Would you like to sail to an island?',
  reflection_focus: 'what I learned about ships',
  mc_answers: [
    { number: 47, letter: 'Z', text: 'MCKEY-ONE' },
    { number: 4, letter: 'A', text: 'The captain' },
  ],
  vocab_match_answer_string: 'VMKEY 1-B',
  vocab_fill_answer_string: 'VFKEY a-c',
  sentence_order_answers: [{ number: 1, sentence: 'SOKEY sentence' }],
  translation_paragraphs: [
    { label: 'Paragraph 1', text: 'TH-MARK-ONE' },
    { label: 'Paragraph 2', text: 'TH-MARK-TWO' },
  ],
};

/** The same lesson with an empty `comprehension_questions`. */
export const NO_QUESTIONS: WorkbookLesson = { ...REORDER, comprehension_questions: [] };

/** The six hostile definitions of the escaping tests. The last one is longer than 60 characters. */
export const HOSTILE_DEFINITIONS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  'A & B "q" \'r\'',
  '</td></tr></table>',
  '{{>x}}',
  '<i onmouseover=alert(1)>' + 'abcdefghij'.repeat(8),
];

/** Words with common letters, so the generator places every one. */
const HOSTILE_WORDS = ['alpha', 'delta', 'gamma', 'sigma', 'omega', 'kappa'];

/** The lesson with hostile clue text. */
export const HOSTILE: WorkbookLesson = {
  ...REORDER,
  lesson_title: 'Hostile Lesson',
  vocabulary: HOSTILE_WORDS.map((word, index) => ({ word, definition: HOSTILE_DEFINITIONS[index] })),
};

/** Two lessons that differ only by a trailing space in the title. The generator seed is the title. */
export const TITLE_PAIR: [WorkbookLesson, WorkbookLesson] = [
  { ...REORDER, lesson_title: 'Seed Title One' },
  { ...REORDER, lesson_title: 'Seed Title One ' },
];

/**
 * Copy a lesson with another `section_order`.
 * @param lesson The base lesson.
 * @param order The list of ids, or `undefined` for none.
 * @returns The copy. The list is cast, so tests can pass a bad value.
 */
export function withOrder(lesson: WorkbookLesson, order: unknown): WorkbookLesson {
  return { ...lesson, section_order: order as WorkbookLesson['section_order'] };
}
