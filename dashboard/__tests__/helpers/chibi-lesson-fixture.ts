import fs from 'fs';
import path from 'path';
import { LessonPackageSchema } from '../../lib/lesson-package/schema';
import { buildWorkbookLesson } from '../../lib/lesson-package/build';
import { renderMultipleLessons } from '../../lib/template-renderer';
import { wrapWorkbookDocument, type TocEntry } from '../../lib/workbook-document-wrapper';
import type { WorkbookLesson } from '../../lib/workbook-schema';

/**
 * The lesson fixtures of the S9 fix round 3 rows (track primary_v2_look_20261020): the step 3
 * group rows R31 to R34 and the score box rows R37 to R40. The packages hold Thai text. The
 * code here masks every Thai character before any HTML is made, and it holds no Thai literal.
 * It has no `.test.ts` suffix, so Vitest does not collect it.
 */

/** The repository root, one level above the dashboard folder. */
export const REPO = path.resolve(process.cwd(), '..');
/** The content folder of the books. */
export const CONTENT = path.join(REPO, 'content', 'primary');
/** The Thai block, U+0E00 to U+0E7F. */
export const THAI_BLOCK = new RegExp(`[${String.fromCharCode(0x0e00)}-${String.fromCharCode(0x0e7f)}]`);
/** A white picture of 1 by 1 pixel. The CSS gives each picture its real width. */
export const ONE_PX_PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

/** @param text Any text. @returns The count of Thai characters (U+0E00 to U+0E7F). */
export function countThai(text: string): number {
  return (text.match(new RegExp(THAI_BLOCK.source, 'g')) || []).length;
}

/**
 * Drops the Thai text of a JSON value. A key named `th`, a key that ends with `_th`, a key
 * that holds `thai`, and every string with a Thai character go. An array loses the dropped items.
 * @param node A JSON value.
 * @returns A copy of the value with no Thai text, or `undefined` when the value is a Thai string.
 */
export function stripThai(node: unknown): unknown {
  if (typeof node === 'string') return THAI_BLOCK.test(node) ? undefined : node;
  if (Array.isArray(node)) return node.map((item) => stripThai(item)).filter((item) => item !== undefined);
  if (typeof node === 'object' && node !== null) {
    const out: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(node)) {
      if (key === 'th' || key.endsWith('_th') || key.toLowerCase().includes('thai')) continue;
      const cleaned = stripThai(value);
      if (cleaned !== undefined) out[key] = cleaned;
    }
    return out;
  }
  return node;
}

/**
 * Replaces the Thai characters of a JSON value by the letter x, with a space after each run of 5
 * characters, so a masked string wraps like the Thai text it replaces and a layout keeps its
 * line count. A string with no Thai character stays as it is.
 * @param node A JSON value.
 * @returns A copy of the value with no Thai character.
 */
export function maskThai(node: unknown): unknown {
  if (typeof node === 'string') {
    if (!THAI_BLOCK.test(node)) return node;
    let run = 0;
    let out = '';
    for (const char of node) {
      if (THAI_BLOCK.test(char)) {
        out += 'x';
        run += 1;
        if (run % 5 === 0) out += ' ';
      } else {
        out += char;
        run = 0;
      }
    }
    return out;
  }
  if (Array.isArray(node)) return node.map((item) => maskThai(item));
  if (typeof node === 'object' && node !== null) {
    return Object.fromEntries(Object.entries(node).map(([key, value]) => [key, maskThai(value)]));
  }
  return node;
}

/** One lesson of a book: the masked workbook lesson and the facts the rows need. */
export interface FixtureLesson {
  /** The package folder, for example `adventure-9.3`. */
  folder: string;
  /** The lesson number, 1 to 14. */
  number: number;
  /** The workbook lesson with no Thai character: each Thai character is masked by a letter. */
  lesson: WorkbookLesson;
  /** The count of scored items of the lesson (the printed multiple choice questions). */
  scoredItems: number;
  /** The package CEFR text. */
  cefrLevel: string;
  /** The Thai characters left in the stripped lesson. A row asserts 0. */
  thaiLeft: number;
  /** The table of contents entry of the lesson. */
  tocEntry: TocEntry;
}

/**
 * Reads one package, builds its workbook lesson, and drops the Thai text.
 * @param folder The package folder, for example `adventure-9.3`.
 * @param number The lesson number.
 * @returns The fixture lesson.
 */
export function fixtureLesson(folder: string, number: number): FixtureLesson {
  const file = path.join(CONTENT, folder, `l${String(number).padStart(2, '0')}.json`);
  const pkg = LessonPackageSchema.parse(JSON.parse(fs.readFileSync(file, 'utf8')));
  const built = buildWorkbookLesson(pkg, { mediaBase: '/api/files?root=content&path=' });
  const lesson = maskThai(built) as WorkbookLesson;
  const scoredItems = built.comprehension_questions?.length ?? 0;
  const entryTitle = (lesson as { lesson_title?: string }).lesson_title ?? '';
  return {
    folder,
    number,
    lesson,
    scoredItems,
    cefrLevel: pkg.meta.cefrLevel,
    thaiLeft: countThai(JSON.stringify(lesson)),
    tocEntry: {
      id: 'lesson-0',
      title: `Lesson ${number}: ${entryTitle}`,
      genre: String(pkg.meta.genre),
      articleType: String(pkg.meta.textType),
    },
  };
}

/** The compile route options of a Primary book with the chibi-quest look. */
export function chibiQuestRenderOptions(fixture: FixtureLesson, bookName: string) {
  return { seriesName: bookName, seriesLevel: fixture.cefrLevel, type: 'primary' as const, look: 'chibi-quest' as const };
}

/**
 * Replaces every picture source that is not a data address by the white 1 by 1 picture. No
 * network call runs.
 * @param html An HTML text.
 * @returns The HTML with local pictures only.
 */
export function withLocalPictures(html: string): string {
  return html.replace(/(<img\b[^>]*?\bsrc=")([^"]*)(")/g, (match, head: string, src: string, tail: string) =>
    src.startsWith('data:') ? match : `${head}${ONE_PX_PNG}${tail}`,
  );
}

/**
 * The document of one lesson, as the compile route makes it for a Primary book: the front
 * matter with the progress tracker, no preface, and the lesson. The Paged.js script tag is
 * removed, because the row loads the local copy.
 * @param fixture The fixture lesson.
 * @param bookName The printed book name, for example `Adventure 9.3`.
 * @returns The HTML document.
 */
export async function lessonDocumentHtml(fixture: FixtureLesson, bookName: string): Promise<string> {
  const options = chibiQuestRenderOptions(fixture, bookName);
  const lessonsHtml = await renderMultipleLessons([fixture.lesson], options);
  const document = wrapWorkbookDocument(lessonsHtml, [fixture.tocEntry], {
    ...options,
    seriesTagline: 'Learning Made Fun',
    includeProgressTracker: true,
  });
  return withLocalPictures(document).replace(/<script src="https:\/\/unpkg[^>]*><\/script>/, '');
}
