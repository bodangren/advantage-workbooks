/**
 * SCORM 1.2 package exporter for the digital export track.
 *
 * Template pattern (mirrors `lib/template-renderer.ts`):
 * - The exporter resolves the template file from `process.cwd()` (for example
 *   `path.join(process.cwd(), 'templates', 'digital', 'lesson-interactive.html')`),
 *   so every gate runs with `cd dashboard`.
 * - The compiled template uses the isolated `Handlebars.create()` instance from
 *   `html-exporter.ts`, so no helper registers on the global Handlebars object
 *   and print output is untouched.
 * - The compiled template stays cached outside development and is recompiled on
 *   every load while `NODE_ENV` is `development`.
 *
 * The static wrapper `scorm-api.js` in this folder is copied verbatim into the
 * zip at `shared/scorm-api.js`; each lesson page loads it with a relative
 * script tag and works offline inside any LMS. The zip is built in memory with
 * the ESM-only `import { ZipArchive } from 'archiver'` form.
 */

import { ZipArchive } from 'archiver';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { ProjectMetadata } from '../filesystem';
import type { WorkbookLesson } from '../workbook-schema';
import { loadLessonTemplate, sanitizeFillSentence } from './html-exporter';
import { getDigitalExportCss } from './shared-styles';

/**
 * Escape a string for an XML text or double-quoted attribute sink.
 * @param value The raw string to escape.
 * @returns The string with `&`, `<`, `>`, `"` and `'` replaced by entities.
 */
function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Derive the deterministic path-safe zip folder id of a lesson title.
 * Non-alphanumeric runs become one `-`, with one leading and trailing `-`
 * trimmed; a blank result falls back to `lesson`. Matches strategy D9.
 * @param title The lesson title from the lesson JSON.
 * @returns The ASCII-safe folder id.
 */
function slugLessonTitle(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return slug === '' ? 'lesson' : slug;
}

/**
 * Derive one unique folder id per lesson, in input order.
 * A repeated slug gains a numeric suffix (`slug-2`, `slug-3`).
 * Each id is derived against the set of ids already used, so a title whose
 * own slug already equals an earlier suffixed id gains another unused suffix.
 * @param lessons The lessons to export, in order.
 * @returns The folder id of each lesson.
 */
function lessonEntryIds(lessons: WorkbookLesson[]): string[] {
  const used = new Set<string>();
  return lessons.map(lesson => {
    const base = slugLessonTitle(lesson.lesson_title);
    let id = base;
    let suffix = 1;
    while (used.has(id)) {
      suffix += 1;
      id = `${base}-${suffix}`;
    }
    used.add(id);
    return id;
  });
}

/**
 * Derive the manifest identifier from the project metadata.
 * Spaces become hyphens: `Origins Advanced` at `4.2` gives
 * `Origins-Advanced-4.2`.
 * @param projectMeta The project metadata for the package.
 * @returns The identifier string before XML escaping.
 */
function manifestIdentifier(projectMeta: ProjectMetadata): string {
  return `${projectMeta.seriesName}-${projectMeta.levelNumber}`.replace(/\s+/g, '-');
}

/**
 * Build the SCORM 1.2 `imsmanifest.xml` document for the package.
 * One `<item>` and one SCO `<resource>` exist per lesson. The first
 * resource also lists the two shared files, so every non-manifest zip
 * entry appears in exactly one `<file>` element.
 * @param ids The folder id of each lesson, in order.
 * @param lessons The lessons to export, in order.
 * @param projectMeta The project metadata for the identifier and title.
 * @returns The manifest XML document as a string.
 */
function buildManifest(
  ids: string[],
  lessons: WorkbookLesson[],
  projectMeta: ProjectMetadata,
): string {
  const identifier = escapeXml(manifestIdentifier(projectMeta));
  const orgTitle = escapeXml(projectMeta.seriesName);
  const items = lessons
    .map(
      (lesson, index) =>
        `    <item identifier="ITEM-${index + 1}" identifierref="RES-${index + 1}"><title>${escapeXml(lesson.lesson_title)}</title></item>`,
    )
    .join('\n');
  const resources = lessons
    .map((lesson, index) => {
      const files =
        index === 0
          ? [
              `lessons/${ids[index]}/index.html`,
              'shared/scorm-api.js',
              'shared/styles.css',
            ]
          : [`lessons/${ids[index]}/index.html`];
      const fileElements = files.map(file => `<file href="${escapeXml(file)}"/>`).join('');
      return `    <resource identifier="RES-${index + 1}" type="webcontent" adlcp:scormtype="sco" href="lessons/${ids[index]}/index.html">${fileElements}</resource>`;
    })
    .join('\n');
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<manifest identifier="${identifier}" version="1.2" xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2" xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2">\n` +
    `  <metadata>\n` +
    `    <schema>ADL SCORM</schema>\n` +
    `    <schemaversion>1.2</schemaversion>\n` +
    `  </metadata>\n` +
    `  <organizations default="ORG-1">\n` +
    `    <organization identifier="ORG-1">\n` +
    `      <title>${orgTitle}</title>\n` +
    `${items}\n` +
    `    </organization>\n` +
    `  </organizations>\n` +
    `  <resources>\n` +
    `${resources}\n` +
    `  </resources>\n` +
    `</manifest>`
  );
}

/**
 * Render one lesson page: the shared shell (doctype, `lang`, charset-first
 * head, viewport, one style, `main` wrapper) around the lesson fragment
 * rendered with `scorm: true`. The shell owns `SCORM.init()` on load and
 * `SCORM.finish()` on unload; the fragment owns the Submit writes.
 * @param template The compiled lesson fragment template.
 * @param lesson The lesson to render.
 * @param lessonIndex The 1-based lesson number, unique across the package.
 * @param totalLessons The total lesson count for the `Lesson n of N` label.
 * @param css The shared digital-export CSS for the one head style block.
 * @returns The complete lesson HTML page as a string.
 */
function renderLessonPage(
  template: HandlebarsTemplateDelegate,
  lesson: WorkbookLesson,
  lessonIndex: number,
  totalLessons: number,
  css: string,
  projectMeta: ProjectMetadata,
): string {
  const safeLesson: WorkbookLesson = {
    ...lesson,
    vocab_fill: lesson.vocab_fill?.map(item => ({
      ...item,
      sentence: sanitizeFillSentence(item.sentence),
    })),
  };
  const fragment = template({
    lesson: safeLesson,
    scorm: true,
    lessonIndex,
    totalLessons,
  });
  const title = escapeXml(
    `${lesson.lesson_title} - ${projectMeta.seriesName} ${projectMeta.levelNumber}`,
  );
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
    `<main>\n<section id="lesson-${lessonIndex}">${fragment}</section>\n</main>\n` +
    `<script src="../../shared/scorm-api.js"></script>\n` +
    `<script>if(typeof SCORM!=="undefined"){SCORM.init();window.addEventListener("beforeunload",function(){SCORM.finish();});}</script>\n` +
    `</body>\n` +
    `</html>`
  );
}

/**
 * Generate an in-memory SCORM 1.2 content package for the given lessons.
 * The Buffer starts with the zip local-file magic bytes. Entry names are
 * deterministic: `imsmanifest.xml`, the two shared files, and one
 * `lessons/<slug>/index.html` page per lesson. The module reads no file on
 * import; the template and the wrapper load on the first call from
 * `process.cwd()`, so callers run with `cd dashboard`.
 * @param lessons The lessons to export, in order.
 * @param projectMeta The project metadata for the manifest.
 * @returns A promise of the zip package as a Buffer.
 * @throws An error naming `lesson-interactive.html` when the template is missing.
 */
export async function generateScormPackage(
  lessons: WorkbookLesson[],
  projectMeta: ProjectMetadata,
): Promise<Buffer> {
  const template = loadLessonTemplate();
  const wrapperPath = path.join(process.cwd(), 'lib', 'exporters', 'scorm-api.js');
  let wrapper: string;
  try {
    wrapper = readFileSync(wrapperPath, 'utf8');
  } catch {
    throw new Error(`SCORM API wrapper not found: ${wrapperPath}`);
  }
  const css = getDigitalExportCss();
  const ids = lessonEntryIds(lessons);
  const totalLessons = lessons.length;
  const pages = lessons.map((lesson, index) =>
    renderLessonPage(template, lesson, index + 1, totalLessons, css, projectMeta),
  );
  const manifest = buildManifest(ids, lessons, projectMeta);
  const archive = new ZipArchive({ zlib: { level: 9 } });
  const chunks: Buffer[] = [];
  const drained = new Promise<void>((resolve, reject) => {
    archive.on('data', (chunk: Buffer) => {
      chunks.push(chunk);
    });
    archive.on('end', () => {
      resolve();
    });
    archive.on('error', (cause: Error) => {
      reject(cause);
    });
  });
  archive.append(manifest, { name: 'imsmanifest.xml' });
  archive.append(wrapper, { name: 'shared/scorm-api.js' });
  archive.append(css, { name: 'shared/styles.css' });
  pages.forEach((page, index) => {
    archive.append(page, { name: `lessons/${ids[index]}/index.html` });
  });
  await archive.finalize();
  await drained;
  return Buffer.concat(chunks);
}
