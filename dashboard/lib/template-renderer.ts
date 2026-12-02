import Handlebars from 'handlebars';
import { icon, type IconName } from './document-wrapper/icons';
import fs from 'fs/promises';
import path from 'path';
import type { ArticleImage, WorkbookLesson } from './workbook-schema';
import type { WorkbookLook } from './document-wrapper/types';
import { generateQRCodeDataURL } from './qr-generator';
import { generateCrossword } from './activities/crossword-generator';
import { generateWordSearch } from './activities/word-search-generator';
import { LESSON_SECTION_IDS } from './workbook-schema';

type WorkbookType = 'primary' | 'secondary';

const cachedTemplates: Record<WorkbookType, HandlebarsTemplateDelegate | null> = {
  primary: null,
  secondary: null,
};

const registeredPartials = new Set<string>();
let partialsReady = false;

/**
 * Register the section partials of every group with Handlebars.
 * In development the files load on each render. In production they load once.
 * @param isDevelopment True when `NODE_ENV` is `development`.
 */
async function registerPartials(isDevelopment: boolean): Promise<void> {
  if (partialsReady && !isDevelopment) return;
  const base = path.join(process.cwd(), 'templates', 'partials');
  for (const group of ['primary', 'secondary', 'shared']) {
    let files: string[] = [];
    try {
      files = await fs.readdir(path.join(base, group));
    } catch {
      files = [];
    }
    for (const file of files) {
      if (!file.endsWith('.html')) continue;
      const name = group + '/' + file.slice(0, -'.html'.length);
      Handlebars.registerPartial(name, await fs.readFile(path.join(base, group, file), 'utf-8'));
      registeredPartials.add(name);
    }
  }
  partialsReady = true;
}

/** The section ids that `section_order` may hold: the 13 lesson ids and the two activity ids. */
const KNOWN_SECTION_IDS: ReadonlySet<string> = new Set<string>(LESSON_SECTION_IDS);
/** The 13 lesson ids in today's order, for a lesson without `section_order`. */
const DEFAULT_SECTION_IDS: readonly string[] = LESSON_SECTION_IDS.slice(0, 13);

/** One entry of the `lesson_sections` list that the template loops over. */
type LessonSection = { id: string; number: number; partial: string };

/**
 * Build the ordered section list of one lesson render.
 * `undefined` and `null` give the default order. A bad value throws.
 * @param lesson The workbook lesson.
 * @param type The template type, for the partial prefix.
 * @returns The ids and the numbered entries with their partial names.
 */
function buildLessonSections(lesson: WorkbookLesson, type: WorkbookType): { ids: readonly string[]; sections: LessonSection[] } {
  const order: unknown = (lesson as Record<string, unknown>).section_order;
  let ids: readonly string[];
  if (order === undefined || order === null) {
    ids = DEFAULT_SECTION_IDS;
  } else if (!Array.isArray(order)) {
    throw new Error('section_order must be an array of section ids');
  } else if (order.length === 0) {
    throw new Error('section_order must hold at least one section id');
  } else {
    for (const id of order) {
      if (typeof id !== 'string' || !KNOWN_SECTION_IDS.has(id)) {
        throw new Error('section_order holds an unknown section id: ' + String(id));
      }
    }
    ids = order as string[];
  }
  const sections = ids.map((id, index) => ({
    id,
    number: index + 1,
    partial: (id === 'crossword' || id === 'word-search' ? 'shared' : type) + '/' + id,
  }));
  return { ids, sections };
}

/**
 * Number the start cells of a crossword grid, row by row, with the P2-D4 rule.
 * A cell that starts an across entry or a down entry takes the next number.
 * @param grid The rows of the grid. An empty string is an empty cell.
 * @returns The number of each start cell, keyed `row,col`.
 */
function numberCells(grid: string[][]): Map<string, number> {
  const numbers = new Map<string, number>();
  let next = 1;
  for (let r = 0; r < grid.length; r += 1) {
    for (let c = 0; c < grid[r].length; c += 1) {
      if (grid[r][c] === '') continue;
      const leftEmpty = c === 0 || grid[r][c - 1] === '';
      const rightLetter = c + 1 < grid[r].length && grid[r][c + 1] !== '';
      const aboveEmpty = r === 0 || grid[r - 1][c] === '';
      const belowLetter = r + 1 < grid.length && grid[r + 1][c] !== '';
      if ((leftEmpty && rightLetter) || (aboveEmpty && belowLetter)) {
        numbers.set(r + ',' + c, next);
        next += 1;
      }
    }
  }
  return numbers;
}

/**
 * Blank the answer word in one clue definition. Every case-insensitive token that starts
 * with the word at a word boundary (`dog`, `Dog`, `dogs`) becomes `____`. The grid depends
 * only on the words, so the grid and the seed stay unchanged.
 * @param word The answer word of the entry.
 * @param definition The clue definition of the entry.
 * @returns The definition with the answer word blanked.
 */
function maskAnswerInDefinition(word: string, definition: string): string {
  const trimmed = word.trim();
  if (!trimmed) return definition;
  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return definition.replace(new RegExp(`\\b${escaped}\\w*`, 'gi'), '____');
}

/**
 * Size one crossword cell so the section block always fits one content page (170 by
 * 245 mm). The block holds the section header, the grid, and the clue lists side by
 * side; the clue height is estimated from the longer of the two lists. The width term
 * caps the cell at 8 mm. The 5 mm minimum applies only when header, grid, and clues
 * still fit at 5 mm; otherwise the largest fitting cell wins (no floor below fit). When
 * the clue block alone leaves too little height, the clue text steps down from 8pt to
 * 7pt before the cells shrink further.
 * @param width The grid width in cells.
 * @param height The grid height in cells.
 * @param acrossLines The estimated clue lines of the across list.
 * @param downLines The estimated clue lines of the down list.
 * @returns The cell size in millimetres, the clue text size in points, the estimated
 * block height in millimetres, and the estimated grid width in millimetres.
 */
export function crosswordFit(
  width: number,
  height: number,
  acrossLines: number,
  downLines: number
): { cell_mm: number; clue_pt: 8 | 7; total_mm: number; grid_w_mm: number } {
  const CONTENT_W_MM = 170;
  const CONTENT_H_MM = 245;
  const HEADER_H_MM = 22;
  const CLUE_HEAD_H_MM = 10;
  const CLUE_LINE_H_MM: Record<8 | 7, number> = { 8: 5, 7: 3.3 };
  const CELL_MAX_MM = 8;
  const CELL_MIN_MM = 5;
  const clueH = (pt: 8 | 7): number => CLUE_HEAD_H_MM + Math.max(acrossLines, downLines) * CLUE_LINE_H_MM[pt];
  const fitsAt = (cell: number, pt: 8 | 7): boolean =>
    HEADER_H_MM + Math.max(height, 1) * cell + clueH(pt) <= CONTENT_H_MM;
  const byWidth = CONTENT_W_MM / Math.max(width, 1);
  const byHeight = (pt: 8 | 7): number => (CONTENT_H_MM - HEADER_H_MM - clueH(pt)) / Math.max(height, 1);
  let cell_mm: number;
  let clue_pt: 8 | 7;
  if (fitsAt(CELL_MIN_MM, 8)) {
    cell_mm = Math.min(CELL_MAX_MM, byWidth, Math.max(CELL_MIN_MM, byHeight(8)));
    clue_pt = 8;
  } else if (fitsAt(CELL_MIN_MM, 7)) {
    cell_mm = Math.min(CELL_MAX_MM, byWidth, Math.max(CELL_MIN_MM, byHeight(7)));
    clue_pt = 7;
  } else {
    cell_mm = Math.min(byWidth, byHeight(7));
    clue_pt = 7;
  }
  return {
    cell_mm,
    clue_pt,
    total_mm: HEADER_H_MM + Math.max(height, 1) * cell_mm + clueH(clue_pt),
    grid_w_mm: Math.max(width, 1) * cell_mm,
  };
}

/**
 * Count the clue lines of one list for the cell size estimate.
 * @param clues The clues with their printed text.
 * @returns The estimated line count.
 */
export function clueLineCount(clues: Array<{ clue: string }>): number {
  const CHARS_PER_LINE = 38;
  return clues.reduce((total, entry) => total + Math.max(1, Math.ceil(String(entry.clue).length / CHARS_PER_LINE)), 0);
}

/**
 * Build the crossword view of a lesson. The cells carry numbers but no letters (P3-D6).
 * The clue definitions hide their answer word (W1). The cell size fits the header, the
 * grid, and the clue lists on one content page (P3-D14).
 * @param lesson The workbook lesson. The seed is the exact lesson title.
 * @returns The view for the crossword partial.
 */
function crosswordView(lesson: WorkbookLesson) {
  const masked = lesson.vocabulary.map((item) => ({ ...item, definition: maskAnswerInDefinition(item.word, item.definition) }));
  const result = generateCrossword(masked, lesson.lesson_title);
  const numbers = numberCells(result.grid);
  const fit = crosswordFit(result.width, result.height, clueLineCount(result.clues_across), clueLineCount(result.clues_down));
  const cell = fit.cell_mm;
  return {
    width: result.width,
    height: result.height,
    cell_mm: cell,
    clue_pt: fit.clue_pt,
    rows: result.grid.map((row, r) => row.map((letter, c) => ({ black: letter === '', number: numbers.get(r + ',' + c) }))),
    across: result.clues_across.map(({ number, clue }) => ({ number, clue })),
    down: result.clues_down.map(({ number, clue }) => ({ number, clue })),
  };
}

/**
 * Build the word search view of a lesson.
 * @param lesson The workbook lesson. The seed is the exact lesson title.
 * @returns The view for the word search partial.
 */
function wordSearchView(lesson: WorkbookLesson) {
  const result = generateWordSearch(lesson.vocabulary, lesson.lesson_title);
  return { rows: result.grid, words: result.words };
}

async function getTemplate(type: WorkbookType = 'secondary'): Promise<HandlebarsTemplateDelegate> {
  // Disable caching in development for hot-reloading
  const isDevelopment = process.env.NODE_ENV === 'development';

  if (cachedTemplates[type] && !isDevelopment) {
    return cachedTemplates[type];
  }

  // Register helpers (idempotent, safe to call multiple times)
  // Inline SVG icons instead of emoji (track print_ready_pdf_20261002): {{icon "timer"}},
  // {{icon "star" filled=true}}.
  Handlebars.registerHelper('icon', function(name: IconName, options: Handlebars.HelperOptions) {
    return new Handlebars.SafeString(icon(name, { filled: options.hash?.filled === true }));
  });

  Handlebars.registerHelper('concat', function(...args) {
    // Slice off the options object at the end
    return args.slice(0, -1).join('');
  });

  await registerPartials(isDevelopment);

  const templateFileName = type === 'primary' ? 'primary_template.html' : 'secondary_template.html';
  const templatePath = path.join(process.cwd(), 'templates', templateFileName);
  const templateContent = await fs.readFile(templatePath, 'utf-8');
  const compiledTemplate = Handlebars.compile(templateContent);

  if (!isDevelopment) {
    cachedTemplates[type] = compiledTemplate;
  }

  return compiledTemplate;
}

export interface RenderOptions {
  seriesName?: string;
  seriesLevel?: string;
  seriesTagline?: string;
  type?: WorkbookType;
  /** The number of the first lesson (default 1); an insert for lesson 12 renders as "Lesson 12". */
  firstLessonNumber?: number;
  /** A line above the first lesson's header, for example the insert label. */
  headerStrip?: string;
  /** The print look of the book; `classic` when absent. */
  look?: WorkbookLook;
}

type ArticleImages = NonNullable<WorkbookLesson['article_images']>;

type PreparedLessonData = Omit<WorkbookLesson, 'article_image_url' | 'article_images'> & {
  lesson_number: string;
  header_strip?: string;
  /** The print look; the template reads `chibi_quest` for the parts that differ. */
  look: WorkbookLook;
  chibi_quest: boolean;
  series_name: string;
  series_level: string;
  series_tagline: string;
  article_image_url?: string;
  article_images?: ArticleImages;
  qr_code_url?: string;
  writing_qr_code_url?: string;
  images_hero: ArticleImages;
  images_vocabulary: ArticleImages;
  images_writing_prompt: ArticleImages;
  images_inline: Record<string, ArticleImages>;
};

function getArticleImageUrl(lesson: WorkbookLesson): string | undefined {
  const value = (lesson as Record<string, unknown>).article_image_url;
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined;
}

function getLegacyArticleImageUrls(lesson: WorkbookLesson): string[] {
  const value = (lesson as Record<string, unknown>).article_image_url;
  if (!Array.isArray(value)) return [];

  return value
    .filter((url): url is string => typeof url === 'string' && url.trim() !== '')
    .map(url => url.trim());
}

function normalizeArticleImages(lesson: WorkbookLesson): ArticleImages {
  const articleImages = lesson.article_images ?? [];
  if (articleImages.length > 0) return articleImages;

  return getLegacyArticleImageUrls(lesson).map((url, index) => ({
    url,
    caption: lesson.article_caption || `Article image ${index + 1}`,
    position: `inline-para-${Math.min(index + 1, 5)}` as ArticleImage['position'],
  }));
}

function prepareLessonData(
  lesson: WorkbookLesson,
  index: number,
  options: RenderOptions = {}
): PreparedLessonData & Record<string, unknown> {
  const { ids, sections } = buildLessonSections(lesson, options.type ?? 'secondary');
  const {
    seriesName = 'Reading Advantage',
    seriesLevel = 'A1',
    seriesTagline = 'Learning Made Fun'
  } = options;
  const articleImageUrl = getArticleImageUrl(lesson);
  const articleImages = normalizeArticleImages(lesson);
  
  const existingQRCodeUrl = (lesson as Record<string, unknown>).qr_code_url;
  let qrCodeUrl: string | undefined;
  
  if (typeof existingQRCodeUrl === 'string' && existingQRCodeUrl.trim() !== '') {
    qrCodeUrl = existingQRCodeUrl;
  } else if (lesson.article_url) {
    qrCodeUrl = generateQRCodeDataURL(lesson.article_url) ?? undefined;
  }

  let writingQrCodeUrl: string | undefined;
  const existingWritingQrCodeUrl = (lesson as Record<string, unknown>).writing_qr_code_url;
  if (typeof existingWritingQrCodeUrl === 'string' && existingWritingQrCodeUrl.trim() !== '') {
    writingQrCodeUrl = existingWritingQrCodeUrl;
  } else if (lesson.writing_practice_url) {
    writingQrCodeUrl = generateQRCodeDataURL(lesson.writing_practice_url) ?? undefined;
  } else if (lesson.article_url) {
    const baseUrl = lesson.article_url.endsWith('/') ? lesson.article_url.slice(0, -1) : lesson.article_url;
    writingQrCodeUrl = generateQRCodeDataURL(`${baseUrl}/writing`) ?? undefined;
  }

  // Force sequential lesson numbering regardless of JSON field
  const forcedLessonNumber = `Lesson ${(options.firstLessonNumber ?? 1) + index}`;

  return {
    ...lesson,
    lesson_number: forcedLessonNumber,
    header_strip: index === 0 ? options.headerStrip : undefined,
    look: options.look ?? 'classic',
    lesson_sections: sections,
    answer_key_mc: ids.includes('comprehension-check'),
    answer_key_vocab: ids.includes('vocabulary-practice'),
    answer_key_sentence: ids.includes('sentence-practice'),
    answer_key_page: ids.includes('comprehension-check') || ids.includes('vocabulary-practice') || ids.includes('sentence-practice'),
    crossword: ids.includes('crossword') ? crosswordView(lesson) : undefined,
    word_search: ids.includes('word-search') ? wordSearchView(lesson) : undefined,
    chibi_quest: options.look === 'chibi-quest',
    series_name: seriesName,
    series_level: seriesLevel,
    series_tagline: seriesTagline,
    article_image_url: articleImageUrl,
    article_images: articleImages,
    qr_code_url: qrCodeUrl,
    writing_qr_code_url: writingQrCodeUrl,
    // Pre-process images for the template
    images_hero: articleImages.filter(img => img.position === 'hero'),
    images_vocabulary: articleImages.filter(img => img.position === 'vocabulary'),
    images_writing_prompt: articleImages.filter(img => img.position === 'writing-prompt'),
    // Group inline images by paragraph index
    images_inline: articleImages.reduce<Record<string, typeof articleImages>>((acc, img) => {
      if (img.position.startsWith('inline-para-')) {
        const key = img.position; // e.g., 'inline-para-1'
        if (!acc[key]) acc[key] = [];
        acc[key].push(img);
      }
      return acc;
    }, {}),
  };
}

/**
 * Render one lesson through its print template.
 * @param lesson The workbook lesson.
 * @param options The render options: type, look, series names, and header strip.
 * @returns The rendered lesson HTML.
 */
export async function renderLessonTemplate(
  lesson: WorkbookLesson,
  options: RenderOptions = {}
): Promise<string> {
  const template = await getTemplate(options.type ?? 'secondary');
  const lessonData = prepareLessonData(lesson, 0, options);
  return template(lessonData);
}

/**
 * Render several lessons through one print template, each wrapped in its own section.
 * Each lesson keeps its own section list.
 * @param lessons The workbook lessons in book order.
 * @param options The render options: type, look, series names, and first lesson number.
 * @returns The rendered lessons joined in order.
 */
export async function renderMultipleLessons(
  lessons: WorkbookLesson[],
  options: RenderOptions = {}
): Promise<string> {
  const template = await getTemplate(options.type ?? 'secondary');
  
  const renderedLessons = lessons.map((lesson, index) => {
    const lessonData = prepareLessonData(lesson, index, options);
    const lessonHtml = template(lessonData);
    return `<div id="lesson-${index}" class="lesson-section">${lessonHtml}</div>`;
  });

  const fullHtml = renderedLessons.join('\n');
  return fullHtml;
}

/**
 * Clear the compiled templates and the registered section partials. The next render
 * reads every file again.
 */
export function clearTemplateCache(): void {
  for (const name of registeredPartials) Handlebars.unregisterPartial(name);
  registeredPartials.clear();
  partialsReady = false;
  cachedTemplates.primary = null;
  cachedTemplates.secondary = null;
}
