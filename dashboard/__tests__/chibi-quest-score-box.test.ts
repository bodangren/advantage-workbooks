import fs from 'fs';
import path from 'path';
import { createHash } from 'crypto';
import { describe, it, expect } from 'vitest';
import { renderMultipleLessons } from '../lib/template-renderer';
import { LessonPackageSchema } from '../lib/lesson-package/schema';
import { buildWorkbookLesson } from '../lib/lesson-package/build';
import type { WorkbookLesson } from '../lib/workbook-schema';
import {
  CONTENT,
  REPO,
  chibiQuestRenderOptions,
  fixtureLesson,
  lessonDocumentHtml,
  stripThai,
} from './helpers/chibi-lesson-fixture';

// Track primary_v2_look_20261020, phase S9 fix round 3, finding N11: the score box of step 7 prints
// "/ 5" and the three performance labels "Excellent (5/5)", "Good (4/5)", "Review needed (3 or
// less)" for every lesson, while the lessons of the 11 chibi-quest books hold 4 scored items (the
// printed multiple choice questions). The judges counted 4 questions per lesson.
//
// PM ruling (2026-12-13): the score box total of each lesson equals the number of scored items of
// that lesson (the length of `comprehension_questions`), and the labels use that total:
// "Excellent (N/N)", "Good (N-1/N)", "Review needed (N-2 or less)". A lesson that holds 5 scored
// items prints what it prints today. The change is for the chibi-quest look only.
//
// What separates the chibi-quest look from the classic print: the render option `look` equals
// `chibi-quest` (the compile route sets it from `projectLook(metadata)`); `prepareLessonData`
// then sets the template context flag `chibi_quest`. The classic print gets no flag (`look` is
// absent or `classic`). The classic Secondary template has its own partial and never reads the flag.
//
// R37 and R38 render the lessons through the real template renderer and the real document
// wrapper and read the HTML. R39 pins the classic print. R40 reads the packages and prints counts.
// This file holds no Thai character. Each assertion prints English values and counts only.

/** The 11 chibi-quest books of the fix round. */
const BOOKS = [
  'quest-5',
  'quest-6.1',
  'quest-6.2',
  'adventure-7.1',
  'adventure-7.2',
  'adventure-8.1',
  'adventure-8.2',
  'adventure-8.3',
  'adventure-9.1',
  'adventure-9.2',
  'adventure-9.3',
];

/** The lessons of Adventure 9.3 of the live row R37 (each holds 4 scored items; row R40 checks it). */
const LIVE_LESSONS = [1, 7, 14];
/** The counts of scored items of the label row R38. 5 is the count that must print as today. */
const LABEL_COUNTS = [3, 4, 5, 6];

/** The score box as the lesson HTML prints it. */
interface ScoreBoxRead {
  /** The text of `.score-divider`, whitespace collapsed. */
  divider: string;
  /** The three performance labels, whitespace collapsed. */
  labels: string[];
  /** The count of question boxes in the section of the score box. */
  questionBoxes: number;
}

/**
 * Reads the score box, the performance labels, and the question boxes of step 7.
 * @param html A lesson fragment or a document.
 * @returns The read values.
 */
function readScoreBox(html: string): ScoreBoxRead {
  const doc = new DOMParser().parseFromString(html.replace(/<style[\s\S]*?<\/style>/g, ''), 'text/html');
  const box = doc.querySelector('.score-box');
  if (box === null) throw new Error('the lesson holds no score box');
  const text = (element: Element | null) => (element?.textContent ?? '').replace(/\s+/g, ' ').trim();
  return {
    divider: text(box.querySelector('.score-divider')),
    labels: Array.from(doc.querySelectorAll('.performance-check .perf-option')).map((option) => text(option)),
    questionBoxes: box.closest('section')?.querySelectorAll('.question-box').length ?? 0,
  };
}

/**
 * The step 7 section of a lesson HTML, with whitespace collapsed.
 * @param html A lesson fragment.
 * @returns The section text, from its opening tag to its closing tag.
 */
function step7Section(html: string): string {
  const mark = html.indexOf('class="score-box');
  if (mark < 0) throw new Error('the lesson holds no score box');
  const start = html.lastIndexOf('<section', mark);
  const end = html.indexOf('</section>', mark);
  if (start < 0 || end < 0) throw new Error('the score box sits in no section');
  return html.slice(start, end + '</section>'.length).replace(/\s+/g, ' ').trim();
}

/**
 * The score box and the performance strip of a lesson HTML, with whitespace collapsed. The strip
 * holds three option rows, so its end is the fourth closing div after its opening tag.
 * @param html A lesson fragment.
 * @returns The block text.
 */
function scoreBlock(html: string): string {
  const start = html.indexOf('<div class="score-box');
  const strip = html.indexOf('class="performance-check"');
  if (start < 0 || strip < 0) throw new Error('the lesson holds no score block');
  let cursor = strip;
  for (let i = 0; i < 4; i++) {
    const close = html.indexOf('</div>', cursor);
    if (close < 0) throw new Error('the performance strip is not closed');
    cursor = close + '</div>'.length;
  }
  return html.slice(start, cursor).replace(/\s+/g, ' ').trim();
}

/** @param text Any text. @returns The SHA-256 digest as lower-case hex. */
function sha256(text: string): string {
  return createHash('sha256').update(text).digest('hex');
}

/**
 * A copy of a lesson with exactly N scored items.
 * @param lesson A workbook lesson with at least one question.
 * @param count The count of scored items.
 * @returns The lesson with N numbered questions.
 */
function withScoredItems(lesson: WorkbookLesson, count: number): WorkbookLesson {
  const questions = lesson.comprehension_questions ?? [];
  if (questions.length === 0) throw new Error('the lesson holds no question');
  const items = Array.from({ length: count }, (_, i) => ({ ...questions[i % questions.length], number: i + 1 }));
  return { ...lesson, comprehension_questions: items };
}

/**
 * The step 7 hashes of the classic print at the Red base (2026-12-13), by lesson of Quest 4
 * (the first two lesson files, in file order) and by template. The block hash covers the score
 * box and the performance strip. The section hash covers the whole step 7 section.
 */
const CLASSIC_BLOCK_SHA256: Record<string, string> = {
  primary: '07db255fbd3029f02cd5ff1e41a7c294dde02a95e088cbab4a05e7b2d09e5bcc',
  secondary: '07db255fbd3029f02cd5ff1e41a7c294dde02a95e088cbab4a05e7b2d09e5bcc',
};
const CLASSIC_SECTION_SHA256: Record<string, string> = {
  'primary-1': 'ad3262a0176b5768e1e8ae83b4a02ddc8f81ce440fcb1ce8a47f1132111bb93f',
  'primary-2': '3129995c6db6e12e4168a16756b74192342b6c0cb496085f0a7fbe983dadec88',
  'secondary-1': '31d25114552b3de00151ff06cae69bb22322f89f5c4ea807a8f2dd4a8c3fa7a8',
  'secondary-2': 'f40b35b97f825049c05a506d08ef0ff66ba68ce773ba8a338b1205caf0195e38',
};

/**
 * One Quest 4 lesson, with the Thai text dropped.
 * @param index The zero-based index of the lesson file.
 * @returns The lesson.
 */
function quest4Lesson(index: number): WorkbookLesson {
  const folder = path.join(REPO, 'primary', 'quest-4-a1');
  const names = fs
    .readdirSync(folder)
    .filter((name) => name.endsWith('_workbook.json'))
    .sort();
  const raw = JSON.parse(fs.readFileSync(path.join(folder, names[index]), 'utf8'));
  return stripThai(raw) as WorkbookLesson;
}

describe('chibi-quest score box (S9 fix round 3, finding N11)', () => {
  describe('R37: the score box total equals the scored items of the lesson', () => {
    it.each(LIVE_LESSONS.map((n) => [n] as const))(
      'R37: lesson %i of Adventure 9.3 prints a score box total equal to its scored items',
      async (n) => {
        const fixture = fixtureLesson('adventure-9.3', n);
        expect(fixture.thaiLeft, 'Thai characters left in the lesson').toBe(0);
        const read = readScoreBox(await lessonDocumentHtml(fixture, 'Adventure 9.3'));
        const printed = /^\/\s*(\d+)$/.exec(read.divider);
        console.log(`lesson ${n} scored_items ${fixture.scoredItems} question_boxes ${read.questionBoxes} score_box_total ${printed ? printed[1] : 'none'}`);
        expect(printed, `score box divider of lesson ${n}`).not.toBeNull();
        expect(fixture.scoredItems, `scored items of lesson ${n}`).toBeGreaterThan(0);
        expect(read.questionBoxes, `question boxes of lesson ${n}`).toBe(fixture.scoredItems);
        expect(Number(printed?.[1]), `score box total of lesson ${n}`).toBe(fixture.scoredItems);
      },
      120_000,
    );
  });

  describe('R38: the three performance labels use the total', () => {
    it.each(LABEL_COUNTS.map((count) => [count] as const))(
      'R38: a chibi-quest lesson with %i scored items prints Excellent, Good, and Review needed with that total',
      async (count) => {
        const fixture = fixtureLesson('adventure-9.3', 1);
        const lesson = withScoredItems(fixture.lesson, count);
        const html = await renderMultipleLessons([lesson], chibiQuestRenderOptions(fixture, 'Adventure 9.3'));
        const read = readScoreBox(html);
        console.log(`scored_items ${count} question_boxes ${read.questionBoxes} labels ${read.labels.join(' | ')}`);
        expect(read.questionBoxes, 'question boxes').toBe(count);
        expect(read.divider, 'score box divider').toBe(`/ ${count}`);
        expect(read.labels, 'performance labels').toEqual([
          `Excellent (${count}/${count})`,
          `Good (${count - 1}/${count})`,
          `Review needed (${count - 2} or less)`,
        ]);
      },
      120_000,
    );
  });

  describe('R39: the classic print keeps the step 7 score box as it is today', () => {
    it.each([
      ['primary', 1],
      ['primary', 2],
      ['secondary', 1],
      ['secondary', 2],
    ] as const)('R39: the %s classic print of Quest 4 lesson %i keeps the step 7 digests', async (kind, number) => {
      const lesson = quest4Lesson(number - 1);
      const options = kind === 'primary' ? { type: 'primary' as const } : { type: 'secondary' as const };
      const html = await renderMultipleLessons([lesson], options);
      const explicit = await renderMultipleLessons([lesson], { ...options, look: 'classic' });
      expect(step7Section(explicit), 'explicit classic look equals the default look').toBe(step7Section(html));
      const read = readScoreBox(html);
      console.log(`classic ${kind} lesson ${number} question_boxes ${read.questionBoxes} divider ${read.divider} labels ${read.labels.length}`);
      console.log(`digest ${kind}-${number} block ${sha256(scoreBlock(html))} section ${sha256(step7Section(html))}`);
      // The classic print keeps the fixed total of 5, even for a lesson that holds 4 scored items.
      expect(read.divider, 'classic score box divider').toBe('/ 5');
      expect(read.labels, 'classic performance labels').toEqual(['Excellent (5/5)', 'Good (4/5)', 'Review needed (3 or less)']);
      expect(sha256(scoreBlock(html)), `sha256 of the ${kind} score block`).toBe(CLASSIC_BLOCK_SHA256[kind]);
      expect(sha256(step7Section(html)), `sha256 of the ${kind} step 7 section of lesson ${number}`).toBe(
        CLASSIC_SECTION_SHA256[`${kind}-${number}`],
      );
    });
  });

  describe('R40: the scored items of the 11 books', () => {
    it('R40: reads the count of scored items of every lesson of the 11 books and prints the counts', () => {
      let lessons = 0;
      const tally = new Map<number, number>();
      for (const book of BOOKS) {
        const counts: number[] = [];
        for (let n = 1; n <= 14; n++) {
          const file = path.join(CONTENT, book, `l${String(n).padStart(2, '0')}.json`);
          const pkg = LessonPackageSchema.parse(JSON.parse(fs.readFileSync(file, 'utf8')));
          const built = buildWorkbookLesson(pkg, { mediaBase: '' });
          // The scored items are the printed multiple choice questions: one definition in two places.
          expect(pkg.print.mcq.length, `${book} lesson ${n} printed questions`).toBe(built.comprehension_questions?.length);
          counts.push(pkg.print.mcq.length);
        }
        lessons += counts.length;
        const bookTally = new Map<number, number>();
        for (const count of counts) {
          bookTally.set(count, (bookTally.get(count) ?? 0) + 1);
          tally.set(count, (tally.get(count) ?? 0) + 1);
        }
        const text = [...bookTally.entries()].sort((a, b) => a[0] - b[0]).map(([size, many]) => `${many}_with_${size}`).join(' ');
        console.log(`book ${book} lessons ${counts.length} ${text}`);
        expect(counts.length, `lessons of ${book}`).toBe(14);
        expect(counts.every((count) => Number.isInteger(count) && count >= 1 && count <= 10), `counts of ${book}`).toBe(true);
      }
      const total = [...tally.entries()].sort((a, b) => a[0] - b[0]).map(([size, many]) => `${many}_with_${size}`).join(' ');
      console.log(`all_books lessons ${lessons} ${total}`);
      expect(lessons, 'lessons read').toBe(154);
      // The live rows R37 use the lessons 1, 7, and 14 of Adventure 9.3, so those hold the same count.
      const live = LIVE_LESSONS.map((n) => fixtureLesson('adventure-9.3', n));
      expect(live.every((fixture) => fixture.scoredItems === 4), 'the lessons of the live row hold 4 scored items').toBe(true);
    });
  });
});
