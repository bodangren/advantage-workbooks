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
 * Geometry budget for one crossword page (millimetres, measured in Chrome with the
 * embedded fonts). The content box is 170 by 245 mm; an 8 mm reserve stays free, so
 * the estimate targets 237 mm. A 60-char unbroken W token measures 180.06 mm at
 * 8pt (about 3.0 mm per character in a 77 mm clue column), so a single line fits
 * at most about 25 such characters; the wrap uses 24 so the estimate stays
 * conservative for every input at both text sizes.
 * Single-line clue heights measure 3.68 mm at 8pt and 3.21 mm at 7pt; the estimate
 * rounds both up. Rows add one border.
 */
const CROSSWORD_CONTENT_W_MM = 170;
const CROSSWORD_BUDGET_H_MM = 237;
const CROSSWORD_HEADER_H_MM = 18;
const CROSSWORD_CLUE_HEAD_H_MM = 10;
const CROSSWORD_CHARS_PER_LINE = 24;
const CROSSWORD_LINE_H_MM: Record<8 | 7, number> = { 8: 4.0, 7: 3.5 };
const CROSSWORD_CELL_MAX_MM = 8;
const CROSSWORD_CELL_MIN_MM = 4.5;
const CROSSWORD_ROW_BORDER_MM = 0.3;
const CROSSWORD_ELIGIBLE_WORD = /^[A-Za-z]{2,}$/;
/**
 * The longest word the grid admits, in characters. A single word at the minimum
 * cell size must fit the 170 mm content width: floor(170 / (4.5 + 0.3)) = 35.
 * Longer words are left out before the first generate call; an empty vocabulary
 * then renders the existing header-only block, never an error.
 */
const CROSSWORD_MAX_WORD_LEN = Math.floor(CROSSWORD_CONTENT_W_MM / (CROSSWORD_CELL_MIN_MM + CROSSWORD_ROW_BORDER_MM));
/**
 * The most vocabulary items that reach masking and generation. Real lessons hold
 * at most 15 items, so this cap changes no real output; it bounds the drop loop
 * below at 39 regenerations for adversarial lists.
 */
const CROSSWORD_MAX_WORDS = 40;
/**
 * The most definition characters kept after masking. The generator prints only the
 * first 60 characters of a clue, so the tail is irrelevant to the printed page;
 * cutting it after masking keeps the per-item downstream work bounded. Masking runs
 * on the full definition first, so a long token that collapses to the 4-char blank
 * never removes the meaningful text after it. The escaped literal regex has no
 * nested quantifier and no pattern after the `\w*` tail, so masking is linear in
 * definition length; with at most 40 candidates the total masking work is linear
 * in the input. The cut after masking cannot change the first 60 masked
 * characters, because a cut at 500 keeps every output character before 500.
 */
const CROSSWORD_MAX_DEF_LEN = 500;

/**
 * Count the printed lines of one clue with a greedy word wrap. The number prefix
 * ("12. ") occupies the first line. A word longer than a full line spans whole lines.
 * @param prefix The number prefix, with its trailing space.
 * @param text The clue text.
 * @returns The estimated line count, at least 1.
 */
function wrappedLines(prefix: string, text: string): number {
  const words = text.split(/\s+/).filter((word) => word.length > 0);
  if (words.length === 0) return 1;
  let lines = 1;
  let cur = prefix.length;
  let first = true;
  for (const word of words) {
    const cost = first ? word.length : 1 + word.length;
    first = false;
    if (cur + cost <= CROSSWORD_CHARS_PER_LINE) {
      cur += cost;
      continue;
    }
    if (word.length >= CROSSWORD_CHARS_PER_LINE) {
      const span = Math.ceil(word.length / CROSSWORD_CHARS_PER_LINE);
      lines += span;
      const rest = word.length % CROSSWORD_CHARS_PER_LINE;
      cur = rest === 0 ? CROSSWORD_CHARS_PER_LINE : rest;
      continue;
    }
    lines += 1;
    cur = word.length;
  }
  return lines;
}

/**
 * Count the clue lines of one list for the cell size estimate.
 * @param clues The clues with their numbers and printed text.
 * @returns The estimated line count.
 */
export function clueLineCount(clues: Array<{ number: number; clue: string }>): number {
  return clues.reduce((total, entry) => total + wrappedLines(`${entry.number}. `, entry.clue), 0);
}

/**
 * Check one crossword block against the page budget.
 * @param width The grid width in cells.
 * @param height The grid height in cells.
 * @param acrossLines The estimated clue lines of the across list.
 * @param downLines The estimated clue lines of the down list.
 * @param cell The cell size in millimetres.
 * @param pt The clue text size in points.
 * @returns True when the header, the grid, and the clues fit.
 */
function crosswordBlockFits(
  width: number,
  height: number,
  acrossLines: number,
  downLines: number,
  cell: number,
  pt: 8 | 7
): boolean {
  const clueH = CROSSWORD_CLUE_HEAD_H_MM + Math.max(acrossLines, downLines) * CROSSWORD_LINE_H_MM[pt];
  const gridH = Math.max(height, 1) * (cell + CROSSWORD_ROW_BORDER_MM);
  return Math.max(width, 1) * cell <= CROSSWORD_CONTENT_W_MM && CROSSWORD_HEADER_H_MM + gridH + clueH <= CROSSWORD_BUDGET_H_MM;
}

/**
 * Size one crossword cell so the section block always fits one content page. The
 * 5 mm minimum is not a safe floor, so fit always wins here: the 4.5 mm from D1 is
 * the smallest cell the layout may use, and the drop loop in crosswordView shrinks
 * the puzzle instead of going below it. The function prefers 8pt clues, then 7pt;
 * only a degenerate single-word grid that still does not fit falls back further.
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
  const byWidth = CROSSWORD_CONTENT_W_MM / Math.max(width, 1);
  const heightCell = (pt: 8 | 7): number => {
    const clueH = CROSSWORD_CLUE_HEAD_H_MM + Math.max(acrossLines, downLines) * CROSSWORD_LINE_H_MM[pt];
    return (CROSSWORD_BUDGET_H_MM - CROSSWORD_HEADER_H_MM - clueH) / Math.max(height, 1) - CROSSWORD_ROW_BORDER_MM;
  };
  let cell_mm: number;
  let clue_pt: 8 | 7;
  if (crosswordBlockFits(width, height, acrossLines, downLines, CROSSWORD_CELL_MIN_MM, 8)) {
    clue_pt = 8;
    cell_mm = Math.min(CROSSWORD_CELL_MAX_MM, byWidth, Math.max(CROSSWORD_CELL_MIN_MM, heightCell(8)));
  } else {
    // crosswordView only passes grids that fit at 4.5 mm, so the 7pt branch always
    // holds there. Floor unconditionally anyway: no caller ever receives a cell below
    // the minimum, even for a degenerate direct call.
    clue_pt = 7;
    cell_mm = Math.min(CROSSWORD_CELL_MAX_MM, Math.max(CROSSWORD_CELL_MIN_MM, byWidth), Math.max(CROSSWORD_CELL_MIN_MM, heightCell(7)));
  }
  const clueH = CROSSWORD_CLUE_HEAD_H_MM + Math.max(acrossLines, downLines) * CROSSWORD_LINE_H_MM[clue_pt];
  return {
    cell_mm,
    clue_pt,
    total_mm: CROSSWORD_HEADER_H_MM + Math.max(height, 1) * (cell_mm + CROSSWORD_ROW_BORDER_MM) + clueH,
    grid_w_mm: Math.max(width, 1) * cell_mm,
  };
}

/**
 * Find the last listed eligible word, the first candidate to drop. Eligibility mirrors
 * the generator rule: trimmed letters only, two or more.
 * @param words The vocabulary items, masked or not.
 * @returns The index, or -1 when no word is eligible.
 */
function findLastEligibleIndex(words: Array<{ word: string }>): number {
  for (let index = words.length - 1; index >= 0; index -= 1) {
    if (CROSSWORD_ELIGIBLE_WORD.test(words[index].word.trim())) return index;
  }
  return -1;
}

/**
 * Build the crossword view of a lesson. The cells carry numbers but no letters (P3-D6).
 * The clue definitions hide their answer word (W1). Words longer than the grid admits
 * are left out first, so a giant word can never shrink the cells or break the page;
 * an empty vocabulary gives the header-only block. When the puzzle does not fit one
 * page at 4.5 mm cells with 7pt clues, the last listed eligible word is dropped and the
 * grid regenerates with the same seed, until it fits; one word always fits, so the loop
 * ends (P3-D14).
 * @param lesson The workbook lesson. The seed is the exact lesson title.
 * @returns The view for the crossword partial.
 */
export function crosswordView(lesson: WorkbookLesson) {
  // Bound the work before any per-character work runs: overlong and ineligible
  // words never reach masking, and at most 40 candidates reach the generator,
  // so the drop loop below runs at most 39 regenerations. Real lessons hold at
  // most 15 items, so this changes no real output.
  let words = lesson.vocabulary
    .filter((item) => {
      const word = typeof item.word === 'string' ? item.word.trim() : '';
      return word.length <= CROSSWORD_MAX_WORD_LEN && CROSSWORD_ELIGIBLE_WORD.test(word);
    })
    .slice(0, CROSSWORD_MAX_WORDS)
    .map((item) => {
      // Mask the full definition first so a long token that collapses to the blank
      // never removes the meaningful text after it; cut the masked text after.
      const masked = typeof item.definition === 'string' ? maskAnswerInDefinition(item.word, item.definition) : item.definition;
      return { ...item, definition: typeof masked === 'string' ? masked.slice(0, CROSSWORD_MAX_DEF_LEN) : masked };
    });
  let result = generateCrossword(words, lesson.lesson_title);
  let across = clueLineCount(result.clues_across);
  let down = clueLineCount(result.clues_down);
  while (words.length > 1 && !crosswordBlockFits(result.width, result.height, across, down, CROSSWORD_CELL_MIN_MM, 7)) {
    const at = findLastEligibleIndex(words);
    if (at < 0) break;
    words = [...words.slice(0, at), ...words.slice(at + 1)];
    result = generateCrossword(words, lesson.lesson_title);
    across = clueLineCount(result.clues_across);
    down = clueLineCount(result.clues_down);
  }
  const numbers = numberCells(result.grid);
  const fit = crosswordFit(result.width, result.height, across, down);
  return {
    width: result.width,
    height: result.height,
    cell_mm: fit.cell_mm,
    clue_pt: fit.clue_pt,
    total_mm: fit.total_mm,
    grid_w_mm: fit.grid_w_mm,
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
  /** The chibi-quest score box total (the scored items of the lesson); set for that look only. */
  score_total?: number;
  /** The chibi-quest "Good" count, one below the total; set for that look only. */
  score_good?: number;
  /** The chibi-quest "Review needed" count, two below the total; set for that look only. */
  score_review?: number;
  /** Print the score box and the rating strip; the chibi-quest look prints them for 1+ scored items. */
  score_show: boolean;
  /** Print the "Good" band; the chibi-quest look omits it for 1 scored item, where it equals "Review needed". */
  score_show_good: boolean;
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

  // N11 (fix round 3): the chibi-quest score box total follows the scored items of the lesson.
  // The classic print keeps its fixed total of 5, so the fields exist for the chibi look only.
  const chibiQuest = options.look === 'chibi-quest';
  const scoreTotal = lesson.comprehension_questions?.length ?? 0;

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
    chibi_quest: chibiQuest,
    score_total: chibiQuest ? scoreTotal : undefined,
    score_good: chibiQuest ? Math.max(scoreTotal - 1, 0) : undefined,
    score_review: chibiQuest ? Math.max(scoreTotal - 2, 0) : undefined,
    score_show: !chibiQuest || scoreTotal > 0,
    score_show_good: !chibiQuest || scoreTotal > 1,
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
