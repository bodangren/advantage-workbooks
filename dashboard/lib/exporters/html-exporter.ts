/**
 * Standalone interactive HTML exporter for the digital export track.
 *
 * Template pattern (mirrors `lib/template-renderer.ts`):
 * - The exporter resolves the template file from `process.cwd()` (for example
 *   `path.join(process.cwd(), 'templates', 'digital', 'lesson-interactive.html')`),
 *   so every gate runs with `cd dashboard`.
 * - The compiled template uses an isolated `Handlebars.create()` instance, so no
 *   helper registers on the global Handlebars object and print output is untouched.
 * - The compiled template stays cached outside development and is recompiled on
 *   every load while `NODE_ENV` is `development`.
 *
 * One CSS source feeds both digital outputs: this exporter and the SCORM
 * exporter both call `getDigitalExportCss()`. The template stays a fragment and
 * receives no `css`, so the one `<style>` block sits in the shell `<head>`.
 */

import Handlebars from 'handlebars';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { ProjectMetadata } from '../filesystem';
import type { WorkbookLesson } from '../workbook-schema';
import { getDigitalExportCss } from './shared-styles';

/** The exact blank marker that `lib/lesson-package/build.ts` emits for `___`. */
const BLANK_MARKER = '<span class="blank"></span>';

/** The isolated Handlebars environment for the digital lesson template. */
const digitalHandlebars = Handlebars.create();

/** The cached compiled lesson template, loaded on the first export call. */
let cachedTemplate: HandlebarsTemplateDelegate | null = null;

/**
 * Escape a string for an HTML text or double-quoted attribute sink.
 * @param value The raw string to escape.
 * @returns The string with `&`, `<`, `>`, `"` and `'` replaced by entities.
 */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

/**
 * Sanitize one fill-in-the-blank sentence, keeping only the exact blank marker.
 * Every other `&`, `<`, `>`, `"` and `'` is escaped, so no markup besides the
 * exact `<span class="blank"></span>` marker survives into the raw `{{{sentence}}}` sink.
 * @param sentence The raw sentence from the lesson JSON.
 * @returns The sanitized sentence with the marker preserved.
 */
export function sanitizeFillSentence(sentence: string): string {
  return sentence.split(BLANK_MARKER).map(escapeHtml).join(BLANK_MARKER);
}

/**
 * Load and compile the interactive lesson template from the dashboard folder.
 * The path resolves from `process.cwd()`, so callers run with `cd dashboard`.
 * @returns The compiled Handlebars template for one lesson fragment.
 * @throws An error naming `lesson-interactive.html` when the file is missing.
 */
export function loadLessonTemplate(): HandlebarsTemplateDelegate {
  const isDevelopment = process.env.NODE_ENV === 'development';
  if (cachedTemplate && !isDevelopment) {
    return cachedTemplate;
  }
  const templatePath = path.join(
    process.cwd(),
    'templates',
    'digital',
    'lesson-interactive.html',
  );
  let source: string;
  try {
    source = readFileSync(templatePath, 'utf8');
  } catch {
    throw new Error(`Digital lesson template not found: ${templatePath}`);
  }
  const compiled = digitalHandlebars.compile(source);
  if (!isDevelopment) {
    cachedTemplate = compiled;
  }
  return compiled;
}

/**
 * Render one lesson fragment with `scorm: false` and sanitized fill sentences.
 * The input lesson is never mutated; fill items are copied before sanitizing.
 * @param template The compiled lesson template.
 * @param lesson The lesson to render.
 * @param lessonIndex The 1-based lesson number.
 * @param totalLessons The total lesson count for the `Lesson n of N` label.
 * @returns The rendered lesson fragment HTML.
 */
function renderLessonFragment(
  template: HandlebarsTemplateDelegate,
  lesson: WorkbookLesson,
  lessonIndex: number,
  totalLessons: number,
): string {
  const safeLesson: WorkbookLesson = {
    ...lesson,
    vocab_fill: lesson.vocab_fill?.map(item => ({
      ...item,
      sentence: sanitizeFillSentence(item.sentence),
    })),
  };
  return template({
    lesson: safeLesson,
    scorm: false,
    lessonIndex,
    totalLessons,
  });
}

/**
 * Generate a single self-contained HTML document with every lesson in sequence.
 * All CSS comes from `getDigitalExportCss()` in the one `<head>` style block;
 * all JavaScript is inline in one `<script>` per lesson, owned by the template.
 * @param lessons The lessons to render in order.
 * @param projectMeta The project metadata for the document title.
 * @returns The complete standalone HTML document as a string.
 */
export function generateStandaloneHtml(
  lessons: WorkbookLesson[],
  projectMeta: ProjectMetadata,
): string {
  const template = loadLessonTemplate();
  const css = getDigitalExportCss();
  const totalLessons = lessons.length;
  const title = escapeHtml(`${projectMeta.seriesName} ${projectMeta.levelNumber}`);

  const nav =
    totalLessons >= 2
      ? `<nav id="lesson-nav" class="nav-lessons" aria-label="Lessons"><ul>${lessons
          .map(
            (lesson, index) =>
              `<li><a href="#lesson-${index + 1}">${escapeHtml(lesson.lesson_title)}</a></li>`,
          )
          .join('')}</ul></nav>`
      : '';

  const sections = lessons
    .map((lesson, index) => {
      const n = index + 1;
      const backLink =
        totalLessons >= 2
          ? `<p class="back-to-lessons"><a href="#lesson-nav">Back to lessons</a></p>`
          : '';
      return `<section id="lesson-${n}">${renderLessonFragment(template, lesson, n, totalLessons)}${backLink}</section>`;
    })
    .join('\n');

  return (
    `<!DOCTYPE html>\n` +
    `<html lang="en">\n` +
    `<head>` +
    `<meta charset="utf-8">` +
    `<meta name="viewport" content="width=device-width, initial-scale=1">` +
    `<title>${title}</title>` +
    `<style>${css}</style>` +
    `</head>\n` +
    `<body>\n` +
    `${nav}\n` +
    `<main>\n${sections}\n</main>\n` +
    `</body>\n` +
    `</html>`
  );
}
