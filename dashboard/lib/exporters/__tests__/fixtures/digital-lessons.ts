import type { ProjectMetadata } from '../../../filesystem';
import { WorkbookLessonSchema, type WorkbookLesson } from '../../../workbook-schema';

/**
 * English, synthetic fixtures for the digital exporters.
 * Every lesson is validated against the dashboard Zod schema so a fixture cannot
 * drift away from the real content shape. No lesson JSON is read from a book.
 */

/** The exact blank marker that `lib/lesson-package/build.ts` emits for `___`. */
export const BLANK_MARKER = '<span class="blank"></span>';

/** Text that exercises every Handlebars escaped sink and the U+2028 round trip. */
export const HOSTILE_TEXT = '</script><script>window.__pwned=1</script> " & < {{x}} \u2028';

/**
 * Build a valid WorkbookLesson with overridable fields.
 * @param overrides Fields to replace on the base lesson.
 * @returns A lesson that passes WorkbookLessonSchema.parse.
 */
export function makeLesson(overrides: Partial<WorkbookLesson> = {}): WorkbookLesson {
  const base: WorkbookLesson = {
    lesson_title: 'Pets at the Park',
    article_paragraphs: [
      { number: 1, text: 'The dog and the cat are pets.' },
      { number: 2, text: 'They play together in the park.' },
    ],
    vocabulary: [{ word: 'pet', definition: 'an animal kept at home' }],
    comprehension_questions: [],
    short_answer_question: 'Write one sentence about a pet.',
    writing_prompt: 'Write about your favourite pet.',
  };
  return { ...base, ...overrides };
}

/**
 * Build project metadata for the exporters.
 * @param overrides Fields to replace on the base metadata.
 * @returns Project metadata with a series name and a level number.
 */
export function makeProjectMeta(overrides: Partial<ProjectMetadata> = {}): ProjectMetadata {
  return {
    seriesName: 'Origins',
    levelNumber: '3.1',
    cefrLevel: 'A1',
    ...overrides,
  };
}

const FULL_VOCABULARY = [
  { word: 'park', definition: 'a place with trees and grass' },
  { word: 'dog', definition: 'a friendly animal' },
  { word: 'cat', definition: 'a small pet' },
  { word: 'ball', definition: 'a round toy' },
  { word: 'run', definition: 'to move fast on foot' },
  { word: 'sun', definition: 'the light in the sky' },
];

const FULL_MATCH = [
  { number: 1, word: 'dog', letter: 'a', definition: 'a friendly animal' },
  { number: 2, word: 'cat', letter: 'b', definition: 'a small pet' },
  { number: 3, word: 'park', letter: 'c', definition: 'a place with trees' },
  { number: 4, word: 'ball', letter: 'd', definition: 'a round toy' },
];

const FULL_FILL = [
  { number: 1, sentence: `The ${BLANK_MARKER} sleeps.` },
  { number: 2, sentence: `We play with a ${BLANK_MARKER}.` },
  { number: 3, sentence: `The ${BLANK_MARKER} is warm.` },
  { number: 4, sentence: `I run in the ${BLANK_MARKER}.` },
  { number: 5, sentence: `The ${BLANK_MARKER} is round.` },
];

/** Three questions with 3, 4 and 2 options: nine radios in total. */
export const fullLesson = makeLesson({
  lesson_title: 'Pets at the Park',
  vocabulary: FULL_VOCABULARY,
  comprehension_questions: [
    { number: 1, question: 'Where do they play?', options: ['park', 'school', 'shop'] },
    { number: 2, question: 'What can a dog do?', options: ['run', 'fly', 'swim', 'sing'] },
    { number: 3, question: 'Is the cat small?', options: ['yes', 'no'] },
  ],
  mc_answers: [
    { number: 1, letter: 'b', text: 'school' },
    { number: 2, letter: 'c', text: 'swim' },
    { number: 3, letter: 'a', text: 'yes' },
  ],
  vocab_match: FULL_MATCH,
  vocab_match_answer_string: '1. c, 2. a, 3. d, 4. b',
  vocab_fill: FULL_FILL,
  vocab_fill_answer_string: '1. cat, 2. ball, 3. sun, 4. park, 5. dog',
});

/** Two questions with 2 and 3 options: five radios, three match items, one fill item. */
export const secondLesson = makeLesson({
  lesson_title: 'A Rainy Day',
  article_paragraphs: [{ number: 1, text: 'Rain falls on the roof.' }],
  vocabulary: [{ word: 'rain', definition: 'water from the sky' }],
  comprehension_questions: [
    { number: 1, question: 'What falls?', options: ['rain', 'snow'] },
    { number: 2, question: 'Where does it fall?', options: ['roof', 'road', 'river'] },
  ],
  mc_answers: [
    { number: 1, letter: 'a', text: 'rain' },
    { number: 2, letter: 'b', text: 'road' },
  ],
  vocab_match: [
    { number: 1, word: 'roof', letter: 'a', definition: 'the top of a house' },
    { number: 2, word: 'rain', letter: 'b', definition: 'water from the sky' },
    { number: 3, word: 'road', letter: 'c', definition: 'a path for cars' },
  ],
  vocab_match_answer_string: '1. b, 2. c, 3. a',
  vocab_fill: [{ number: 1, sentence: `The ${BLANK_MARKER} falls.` }],
  vocab_fill_answer_string: '1. rain',
});

/** The full lesson with the match activity removed. */
export const noMatchLesson = makeLesson({
  lesson_title: 'Pets at the Park',
  vocabulary: FULL_VOCABULARY,
  comprehension_questions: fullLesson.comprehension_questions,
  mc_answers: fullLesson.mc_answers,
  vocab_fill: FULL_FILL,
  vocab_fill_answer_string: fullLesson.vocab_fill_answer_string,
});

/** The full lesson with the fill activity removed. */
export const noFillLesson = makeLesson({
  lesson_title: 'Pets at the Park',
  vocabulary: FULL_VOCABULARY,
  comprehension_questions: fullLesson.comprehension_questions,
  mc_answers: fullLesson.mc_answers,
  vocab_match: FULL_MATCH,
  vocab_match_answer_string: fullLesson.vocab_match_answer_string,
});

/** The full lesson with every answer key removed; the keyed twin is the control. */
export const noKeyLesson = makeLesson({
  lesson_title: fullLesson.lesson_title,
  vocabulary: FULL_VOCABULARY,
  article_paragraphs: fullLesson.article_paragraphs,
  comprehension_questions: fullLesson.comprehension_questions,
  vocab_match: FULL_MATCH,
  vocab_fill: FULL_FILL,
});

/** Hostile text in every rendered string field; fill sentences cover the six sink rows. */
export const hostileLesson = makeLesson({
  lesson_title: HOSTILE_TEXT,
  article_paragraphs: [{ number: 1, text: HOSTILE_TEXT }],
  vocabulary: [{ word: HOSTILE_TEXT, definition: HOSTILE_TEXT }],
  comprehension_questions: [
    { number: 1, question: HOSTILE_TEXT, options: [HOSTILE_TEXT, HOSTILE_TEXT] },
  ],
  mc_answers: [{ number: 1, letter: 'a', text: HOSTILE_TEXT }],
  vocab_match: [
    { number: 1, word: HOSTILE_TEXT, letter: 'a', definition: HOSTILE_TEXT },
    { number: 2, word: HOSTILE_TEXT, letter: 'b', definition: HOSTILE_TEXT },
  ],
  vocab_match_answer_string: '1. a" onmouseover="window.__pwned=1',
  vocab_fill: [
    { number: 1, sentence: `The ${BLANK_MARKER} sleeps.` },
    { number: 2, sentence: 'a <b>bold</b> & "q" it\'s' },
    { number: 3, sentence: '</p><script>window.__pwned=1</script>' },
    { number: 4, sentence: '<img src=x onerror="window.__pwned=1">' },
    { number: 5, sentence: '<span class="blank" onclick="window.__pwned=1"></span>' },
    { number: 6, sentence: '<span class="blank">x</span> and <!-- c -->' },
  ],
  vocab_fill_answer_string: '1. cat',
  writing_prompt: HOSTILE_TEXT,
  short_answer_question: HOSTILE_TEXT,
});

/** Project metadata whose series name attacks the document title. */
export const hostileMeta = makeProjectMeta({
  seriesName: '</title><script>window.__pwned=1</script>',
  levelNumber: '1.0',
});

/** All named fixtures must satisfy the dashboard schema before a test uses them. */
export const FIXTURES: Record<string, WorkbookLesson> = {
  fullLesson,
  secondLesson,
  noMatchLesson,
  noFillLesson,
  noKeyLesson,
  hostileLesson,
};

for (const lesson of Object.values(FIXTURES)) {
  WorkbookLessonSchema.parse(lesson);
}
