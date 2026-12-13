import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'fs';
import path from 'path';
import { createHash } from 'crypto';
import { execFileSync } from 'child_process';
import type { ProjectMetadata } from '@/lib/filesystem';

/**
 * The rows S9-R01 to S9-R16 of test-strategy.md (part "Phase S9: Interiors of the other 10 Primary
 * books"), shared by the 10 book test files of track primary_v2_look_20261020.
 *
 * A book file is a short config that calls `describeBookProject`. This file has no `.test.ts`
 * suffix, so Vitest does not collect it. Every assertion prints English values only: counts, keys,
 * numbers, addresses, and digests. This file holds no Thai character.
 */

/** The repository root, one level above the dashboard folder. */
const REPO = path.resolve(process.cwd(), '..');
const PRIMARY = path.join(REPO, 'primary');
const CONTENT = path.join(REPO, 'content', 'primary');
const MEDIA_BASE = '/api/files?root=content&path=';
const ARTICLE_BASE = 'https://primary.reading-advantage.com/b/';

/** The 6 project folders that existed before phase S9. Their bytes may not change. */
export const OLD_PROJECT_FOLDERS = [
  'origins-2-a0',
  'adventures-1.0-a1',
  'origins-3.1-a0',
  'origins-3.2-a0',
  'quest-4-a1',
  'quest-5-a1',
];

/** The 10 project folders of phase S9 (decision D-S9-1: the folder name drops the CEFR sign). */
export const S9_PROJECT_FOLDERS = [
  'quest-6.1-a1',
  'quest-6.2-a1',
  'adventure-7.1-a2',
  'adventure-7.2-a2',
  'adventure-8.1-a2',
  'adventure-8.2-a2',
  'adventure-8.3-a2',
  'adventure-9.1-a2',
  'adventure-9.2-a2',
  'adventure-9.3-a2',
];

/** The `PRINT_BOOKS` entries that existed before phase S9 (dashboard/lib/print/book-lessons.ts). */
export const OLD_PRINT_BOOKS: Record<string, { project?: string; name?: string }> = {
  'origins-1': { name: 'Origins 1' },
  'origins-2': { project: 'origins-2-a0' },
  'origins-3.1': { project: 'origins-3.1-a0' },
  'origins-3.2': { project: 'origins-3.2-a0' },
  'quest-4': { project: 'quest-4-a1' },
  'quest-5': { project: 'quest-5-a1' },
};

/**
 * The `PRINT_BOOKS` keys of the 10 S9 books, derived from the project folder names: the project
 * folder drops the CEFR suffix of the package folder (`quest-6.1-a1` to `quest-6.1`).
 */
export const S9_PRINT_BOOK_KEYS = S9_PROJECT_FOLDERS.map((folder) => folder.replace(/-(a1|a2)$/, ''));

/** The commit that closed phase S6. Row S9-R11 compares the print kit against it. */
export const S6_CLOSE_KIT_SHA = 'ca3c598b22e197c51dde06a0880cf755e9fc4d07';

/** The kit CSS file. Its rules are the only kit rules that the S9 fix rounds may change. */
export const KIT_CSS_FILE = 'dashboard/lib/document-wrapper/chibi-quest-styles.ts';

/**
 * The shared partial of step 7 (fix round 3, finding N11: the score box total follows the
 * scored items of the lesson, in the chibi-quest look only). It is the one template file that
 * the S9 fix rounds may change.
 */
export const SCORE_BOX_PARTIAL = 'dashboard/templates/partials/primary/comprehension-check.html';

/**
 * The kit files that the S9 fix rounds may change (decisions D-S9-5, D-S9-9, and the fix round 3
 * decisions): the kit CSS file and the step 7 partial. Row S9-R11 checks that every other kit
 * file keeps its bytes.
 */
export const S9_FIX_KIT_FILES = [KIT_CSS_FILE, SCORE_BOX_PARTIAL];

/**
 * The hero row rules of fix round 3 (rule B-4): the row and its first paragraph may change
 * their two break declarations and nothing else.
 */
export const S9_HERO_ROW_SELECTORS = ['.look-chibi-quest .chibi-hero-row', '.look-chibi-quest .chibi-hero-row .paragraph'];

/** The only properties that the hero row rules may change (rule B-4). */
export const S9_HERO_ROW_PROPERTIES = ['break-inside', 'page-break-inside'];

/**
 * Every kit selector that the S9 fix rounds 1 to 3 may change, as exact strings: the badge
 * rules, the table of contents rules, and the two hero row rules of rule B-4. The last two are
 * limited to their two break properties.
 *
 * Review A finding R-A4: a word test (`badge`, `.section-toc`) accepted unrelated selectors,
 * for example `.look-chibi-quest .read-article-step:not(.badge)`, which can hide the article
 * with `display: none`, and `.look-chibi-quest .section-toc-other`. The list is exact now.
 */
export const S9_ALLOWED_KIT_SELECTORS = [
  '.look-chibi-quest .badge',
  '.look-chibi-quest .level-badges',
  '.look-chibi-quest .section-toc',
  '.look-chibi-quest .section-toc h2.section-header',
  '.look-chibi-quest .section-toc ul.toc-list',
  '.look-chibi-quest .chibi-hero-row',
  '.look-chibi-quest .chibi-hero-row .paragraph',
];

/**
 * Whether the selector of a kit rule may change in the S9 fix rounds. Every part of a selector
 * list must equal one allowed selector string. The test reads the selector, not the declarations
 * text, so a word in a comment cannot let a wrong rule pass, and an extra class, a `:not()`, or
 * a longer selector cannot reach the list through a partial match.
 * @param selector The selector list of a kit rule (with its at-rule scope when it has one).
 * @returns True when every part of the selector list is on the allowed list.
 */
export function isAllowedKitSelector(selector: string): boolean {
  const parts = selector.split(',').map((part) => part.trim());
  return parts.length > 0 && parts.every((part) => S9_ALLOWED_KIT_SELECTORS.includes(part));
}

/**
 * The verdict of row S9-R11 on one changed kit rule.
 *
 * Review A finding R2-A2: a selector list can add a hero selector to another allowed rule, so the
 * exact-selector test alone accepted `.look-chibi-quest .chibi-hero-row` grouped with the table of
 * contents header and `display: none`. When any part of the list is one of the exact hero
 * selectors, the hero property restriction applies to the whole rule: every changed declaration
 * must be one of the two break properties.
 * @param selector The selector list of the changed rule (with its at-rule scope).
 * @param properties The changed properties of the rule.
 * @returns null when the change is allowed, or the reason it is not allowed.
 */
export function changedKitRuleViolation(selector: string, properties: string[]): string | null {
  if (!isAllowedKitSelector(selector)) return `not an allowed selector: ${selector}`;
  const parts = selector.split(',').map((part) => part.trim());
  if (parts.some((part) => S9_HERO_ROW_SELECTORS.includes(part))) {
    for (const property of properties) {
      if (!S9_HERO_ROW_PROPERTIES.includes(property)) {
        return `property ${property} is not allowed on the hero rule ${selector}`;
      }
    }
  }
  return null;
}

/** The print kit paths that row S9-R11 guards (the six kit paths of S6 R11). */
export const PRINT_KIT_PATHS = [
  'dashboard/templates',
  'dashboard/lib/document-wrapper',
  'dashboard/lib/styles',
  'dashboard/lib/icons',
  'dashboard/lib/print-fonts',
  'dashboard/assets/print-fonts',
];

/** The print kit files that row S9-R11 names. S9 allows no change to any of them. */
export const PRINT_KIT_FILES = [
  'dashboard/lib/document-wrapper/chibi-quest-styles.ts',
  'dashboard/templates/primary_template.html',
  'dashboard/lib/preface-loader.ts',
  'dashboard/app/api/projects/[projectId]/compile/route.ts',
  'dashboard/templates/partials/primary/read-the-article.html',
];

/** This file, relative to the repository root. Row S9-R15 pins it. */
export const HELPER_PATH = 'dashboard/__tests__/helpers/book-project-rows.ts';

/** The Thai block, U+0E00 to U+0E7F. */
const THAI_BLOCK = /[\u0E00-\u0E7F]/;

/** The table values of one book (test-strategy.md, "The per-book table"). */
export interface BookConfig {
  /** The package folder, for example `quest-6.1`. */
  packageFolder: string;
  /** The project folder, for example `quest-6.1-a1`. */
  projectId: string;
  seriesName: string;
  /** The dotted string of the folder, for example `6.1` (not the package `raLevel`). */
  levelNumber: string;
  /** The package CEFR text, with its sign, for example `A1+`. */
  cefrLevel: string;
  /** The printed name, for example `Quest 6.1`. */
  printedName: string;
  /** The QR key, for example `q6-1`. */
  qrKey: string;
  /** The `PRINT_BOOKS` key, for example `quest-6.1`. */
  printBookKey: string;
  /** The lesson count, 14 for every S9 book. */
  lessonCount: number;
  /** The test file, relative to the repository root. Row S9-R12 reads it. */
  testFile: string;
  /** The Red run log, relative to the repository root. Row S9-R12 reads it. */
  redLog: string;
}

/** @param data A string or a buffer. @returns The SHA-256 digest as lower-case hex. */
function sha256(data: string | Buffer): string {
  return createHash('sha256').update(data).digest('hex');
}

/** @param text Any text. @returns The count of Thai characters (U+0E00 to U+0E7F). */
function countThai(text: string): number {
  return (text.match(THAI_BLOCK) || []).length;
}

/** @param file An absolute path. @returns The parsed JSON value. */
function readJson(file: string): unknown {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

/** @param args Git arguments. @returns The command output as text. */
function git(args: string[]): string {
  return execFileSync('git', args, { cwd: REPO, encoding: 'utf8' });
}

/** @param text A command output. @returns The non-empty lines. */
function lineList(text: string): string[] {
  return text.split('\n').filter((line) => line.length > 0);
}

/** One kit CSS rule, with its declarations by property and the at-rule blocks around it. */
interface KitRule {
  selector: string;
  /** The at-rule preludes around the rule, joined by a space and with a trailing space; empty at the root. */
  scope: string;
  declarations: Map<string, string>;
}

/**
 * The CSS text of the kit file: the template literal `KIT_CSS`. The literal holds no
 * interpolation, so the text between the first backtick after `const KIT_CSS = ` and the next
 * backtick is the CSS.
 * @param source The text of `chibi-quest-styles.ts`.
 * @returns The CSS text, or an empty string when the literal is missing.
 */
function kitCssText(source: string): string {
  const marker = 'const KIT_CSS = `';
  const start = source.indexOf(marker);
  if (start < 0) return '';
  const from = start + marker.length;
  const end = source.indexOf('`', from);
  return end < 0 ? '' : source.slice(from, end);
}

/**
 * The rules of a CSS text, without comments. A rule inside an at-rule block counts too, and it
 * keeps the at-rule preludes in its scope, so a rule moved into `@media screen` is a new rule
 * and not the same rule (Review A finding R-B4).
 * @param css The CSS text.
 * @param scope The at-rule preludes around the text; empty at the root.
 * @returns The rules in file order.
 */
function kitRules(css: string, scope = ''): KitRule[] {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const rules: KitRule[] = [];
  let index = 0;
  while (index < text.length) {
    const open = text.indexOf('{', index);
    if (open < 0) break;
    const prelude = text.slice(index, open).trim();
    let depth = 1;
    let cursor = open + 1;
    while (cursor < text.length && depth > 0) {
      if (text[cursor] === '{') depth++;
      else if (text[cursor] === '}') depth--;
      cursor++;
    }
    const body = text.slice(open + 1, cursor - 1);
    if (prelude.startsWith('@')) {
      rules.push(...kitRules(body, `${scope}${prelude} `));
    } else {
      const declarations = new Map<string, string>();
      for (const part of body.split(';')) {
        const colon = part.indexOf(':');
        if (colon < 0) continue;
        const property = part.slice(0, colon).trim().toLowerCase();
        const value = part.slice(colon + 1).replace(/\s+/g, ' ').trim();
        if (property.length > 0) declarations.set(property, value);
      }
      rules.push({ selector: prelude.replace(/\s+/g, ' '), scope, declarations });
    }
    index = cursor;
  }
  return rules;
}

/**
 * The count of rules of a kit CSS text, at-rules included.
 * @param css The CSS text.
 * @returns The count of rules.
 */
export function kitRuleCount(css: string): number {
  return kitRules(css).length;
}

/**
 * Compares two kit rule lists by rule and not by line. The identity of a rule is its at-rule
 * scope and its selector, so a rule that moves into an at-rule is a removed rule and a new rule.
 * @param before The rules of the S6 close.
 * @param after The rules of the working tree.
 * @returns For each rule identity whose rules changed, the sorted list of changed properties. A
 *   rule that is new or removed lists every property it holds, so a new rule never hides.
 */
function changedKitRules(before: KitRule[], after: KitRule[]): Map<string, string[]> {
  const changed = new Map<string, string[]>();
  const identity = (rule: KitRule) => `${rule.scope}${rule.selector}`;
  const selectors = new Set([...before, ...after].map((rule) => identity(rule)));
  for (const selector of selectors) {
    const oldRules = before.filter((rule) => identity(rule) === selector);
    const newRules = after.filter((rule) => identity(rule) === selector);
    const properties = new Set<string>();
    const count = Math.max(oldRules.length, newRules.length);
    for (let i = 0; i < count; i++) {
      const oldMap = oldRules[i]?.declarations ?? new Map<string, string>();
      const newMap = newRules[i]?.declarations ?? new Map<string, string>();
      for (const key of new Set([...oldMap.keys(), ...newMap.keys()])) {
        if (oldMap.get(key) !== newMap.get(key)) properties.add(key);
      }
      // An empty rule on one side only (no property) still counts as a change.
      if (oldRules[i] === undefined || newRules[i] === undefined) properties.add('(rule)');
    }
    if (properties.size > 0) changed.set(selector, [...properties].sort());
  }
  return changed;
}

/**
 * The changed rules between two kit CSS texts, by rule identity (the at-rule scope and the
 * selector). The per-book row S9-R11 reads the two committed texts; the guard rows S9-R17 and
 * S9-R18 read short synthetic texts.
 * @param beforeCss The CSS text of the S6 close.
 * @param afterCss The CSS text of the working tree.
 * @returns For each changed rule identity, the sorted list of changed properties.
 */
export function changedKitCss(beforeCss: string, afterCss: string): Map<string, string[]> {
  return changedKitRules(kitRules(beforeCss), kitRules(afterCss));
}

/** @param node A JSON value. @param out The collected strings. */
function collectStrings(node: unknown, out: string[]): void {
  if (typeof node === 'string') {
    out.push(node);
    return;
  }
  if (Array.isArray(node)) {
    for (const item of node) collectStrings(item, out);
    return;
  }
  if (typeof node === 'object' && node !== null) {
    for (const value of Object.values(node)) collectStrings(value, out);
  }
}

/**
 * Reads a project.json value as the metadata type. The row reports a boolean only.
 * @param value The parsed project.json value.
 * @returns The metadata, or null when a value has the wrong type.
 */
function asProjectMetadata(value: unknown): ProjectMetadata | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  if (typeof raw.seriesName !== 'string') return null;
  if (typeof raw.levelNumber !== 'string') return null;
  if (typeof raw.cefrLevel !== 'string') return null;
  if (raw.type !== undefined && raw.type !== 'primary' && raw.type !== 'secondary') return null;
  if (raw.look !== undefined && raw.look !== 'classic' && raw.look !== 'chibi-quest') return null;
  return raw as unknown as ProjectMetadata;
}

/**
 * Registers the 16 rows S9-R01 to S9-R16 for one book.
 * @param config The table values of the book.
 */
export function describeBookProject(config: BookConfig): void {
  const projectDir = path.join(PRIMARY, config.projectId);
  const projectJson = path.join(projectDir, 'project.json');
  const packageDir = path.join(CONTENT, config.packageFolder);
  const articleBase = `${ARTICLE_BASE}${config.qrKey}/`;

  /** @param n A lesson number. @returns The package file of that number. */
  function packageFile(n: number): string {
    return path.join(packageDir, `l${String(n).padStart(2, '0')}.json`);
  }

  /** @returns The 14 parsed packages, in lesson order. */
  async function readPackages() {
    const { LessonPackageSchema } = await import('@/lib/lesson-package/schema');
    const parsed = [];
    for (let n = 1; n <= config.lessonCount; n++) {
      parsed.push(LessonPackageSchema.parse(readJson(packageFile(n))));
    }
    return parsed;
  }

  describe(`S9 ${config.printedName} project (phase S9, track primary_v2_look_20261020)`, () => {
    let savedRoot: string | undefined;

    beforeAll(() => {
      savedRoot = process.env.WORKBOOKS_ROOT;
      process.env.WORKBOOKS_ROOT = REPO;
    });

    afterAll(() => {
      if (savedRoot === undefined) delete process.env.WORKBOOKS_ROOT;
      else process.env.WORKBOOKS_ROOT = savedRoot;
    });

    it('S9-R01: the project folder and its project.json exist, and project.json holds an object', () => {
      expect(fs.existsSync(projectDir)).toBe(true);
      expect(fs.existsSync(projectJson)).toBe(true);
      const parsed = readJson(projectJson);
      expect(typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)).toBe(true);
    });

    it('S9-R02: listLessons gives 14 files in lesson order, and each file name starts with its number', async () => {
      const { listLessons } = await import('@/lib/filesystem');
      const files = await listLessons(config.projectId);
      expect(files.length).toBe(config.lessonCount);
      const onDisk = fs.readdirSync(packageDir).filter((file) => /^l\d{2}\.json$/.test(file));
      expect(files.length).toBe(onDisk.length);
      const numbers = files.map((file) => Number((readJson(file.path) as { lesson_number?: string }).lesson_number));
      expect(numbers).toEqual(Array.from({ length: config.lessonCount }, (_, i) => i + 1));
      expect(new Set(numbers).size).toBe(config.lessonCount);
      for (let i = 0; i < files.length; i++) {
        const prefix = `${String(i + 1).padStart(2, '0')}-`;
        expect(path.basename(files[i].path).startsWith(prefix)).toBe(true);
      }
    });

    it('S9-R03: project.json holds exactly the five decided keys with the table values', async () => {
      expect(fs.existsSync(projectJson)).toBe(true);
      const meta = readJson(projectJson) as Record<string, unknown>;
      const expected: Record<string, string> = {
        seriesName: config.seriesName,
        levelNumber: config.levelNumber,
        cefrLevel: config.cefrLevel,
        type: 'primary',
        look: 'chibi-quest',
      };
      expect(meta.seriesName === expected.seriesName).toBe(true);
      expect(meta.levelNumber === expected.levelNumber).toBe(true);
      expect(meta.cefrLevel === expected.cefrLevel).toBe(true);
      expect(meta.type === expected.type).toBe(true);
      expect(meta.look === expected.look).toBe(true);
      expect(typeof meta.levelNumber).toBe('string');
      expect(typeof meta.cefrLevel).toBe('string');
      expect(Object.keys(meta).length).toBe(Object.keys(expected).length);
      expect(Object.keys(expected).every((key) => Object.prototype.hasOwnProperty.call(meta, key))).toBe(true);
      const packages = await readPackages();
      const levels = [...new Set(packages.map((pkg) => pkg.meta.cefrLevel))];
      expect(levels.length).toBe(1);
      expect(levels[0] === meta.cefrLevel).toBe(true);
      const separator = config.packageFolder.indexOf('-');
      const folderPrefix = config.packageFolder.slice(0, separator);
      const folderSuffix = config.packageFolder.slice(separator + 1);
      expect(meta.levelNumber === folderSuffix).toBe(true);
      expect(String(meta.seriesName).toLowerCase() === folderPrefix).toBe(true);
      for (const pkg of packages) {
        const raLevel = String(pkg.meta.raLevel);
        if (!raLevel.includes('.')) expect(meta.levelNumber === raLevel).toBe(false);
      }
    });

    it('S9-R04: projectLook and bookLook give the chibi-quest look', async () => {
      const { projectLook, bookLook } = await import('@/lib/look');
      expect(fs.existsSync(projectJson)).toBe(true);
      const meta = readJson(projectJson) as ProjectMetadata;
      expect(projectLook(meta)).toBe('chibi-quest');
      expect(bookLook(config.packageFolder)).toBe('chibi-quest');
    });

    it('S9-R05: every lesson file holds the article address of its own number and book key', async () => {
      const { listLessons } = await import('@/lib/filesystem');
      const files = await listLessons(config.projectId);
      expect(files.length).toBe(config.lessonCount);
      const expected = Array.from({ length: config.lessonCount }, (_, i) => `${articleBase}${i + 1}`);
      const actual = files.map((file) => (readJson(file.path) as { article_url?: string }).article_url);
      expect(actual).toEqual(expected);
    });

    it('S9-R06: every package holds its own number and key, and the project lesson number matches', async () => {
      const { listLessons } = await import('@/lib/filesystem');
      const { LessonPackageSchema } = await import('@/lib/lesson-package/schema');
      const { buildWorkbookLesson, stableLessonUrl } = await import('@/lib/lesson-package/build');
      expect(fs.existsSync(projectDir)).toBe(true);
      const files = await listLessons(config.projectId);
      expect(files.length).toBe(config.lessonCount);
      for (let n = 1; n <= config.lessonCount; n++) {
        const parsed = LessonPackageSchema.safeParse(readJson(packageFile(n)));
        expect(parsed.success).toBe(true);
        if (!parsed.success) continue;
        const pkg = parsed.data;
        expect(pkg.meta.number === n).toBe(true);
        expect(pkg.meta.key === `${config.qrKey}/${n}`).toBe(true);
        const built = buildWorkbookLesson(pkg, { mediaBase: MEDIA_BASE });
        expect(built.article_url === stableLessonUrl(pkg)).toBe(true);
        expect(built.article_url === `${articleBase}${n}`).toBe(true);
        const lesson = readJson(files[n - 1].path) as { lesson_number?: string };
        expect(Number(lesson.lesson_number) === pkg.meta.number).toBe(true);
      }
    });

    it('S9-R07: every lesson parses with the lesson schema, and project.json matches the metadata type', async () => {
      const { listLessons } = await import('@/lib/filesystem');
      const { WorkbookLessonSchema } = await import('@/lib/workbook-schema');
      expect(fs.existsSync(projectJson)).toBe(true);
      const files = await listLessons(config.projectId);
      expect(files.length).toBe(config.lessonCount);
      for (const file of files) {
        const lesson = readJson(file.path);
        expect(WorkbookLessonSchema.safeParse(lesson).success).toBe(true);
        // The print QR box needs a non-empty address; WorkbookLessonSchema leaves article_url optional.
        expect(typeof (lesson as { article_url?: unknown }).article_url === 'string').toBe(true);
      }
      expect(asProjectMetadata(readJson(projectJson)) !== null).toBe(true);
    });

    it('S9-R08: the built lesson equals the committed lesson file byte for byte', async () => {
      const { listLessons } = await import('@/lib/filesystem');
      const { LessonPackageSchema } = await import('@/lib/lesson-package/schema');
      const { buildWorkbookLesson } = await import('@/lib/lesson-package/build');
      const files = await listLessons(config.projectId);
      expect(files.length).toBe(config.lessonCount);
      for (let n = 1; n <= config.lessonCount; n++) {
        const parsed = LessonPackageSchema.safeParse(readJson(packageFile(n)));
        expect(parsed.success).toBe(true);
        if (!parsed.success) continue;
        const built = buildWorkbookLesson(parsed.data, { mediaBase: MEDIA_BASE });
        const builtDigest = sha256(`${JSON.stringify(built, null, 2)}\n`);
        const committedDigest = sha256(fs.readFileSync(files[n - 1].path, 'utf8'));
        expect(builtDigest).toBe(committedDigest);
      }
    });

    it(`S9-R09: the printed book name is exactly ${config.printedName}, and bookLessons gives the table values`, async () => {
      const { bookLessons } = await import('@/lib/print/book-lessons');
      expect(fs.existsSync(projectJson)).toBe(true);
      const meta = readJson(projectJson) as { seriesName?: string; levelNumber?: string };
      const seriesName = meta.seriesName || 'Reading Advantage';
      const levelNumber = meta.levelNumber || '';
      expect(`${seriesName}${levelNumber ? ` ${levelNumber}` : ''}`).toBe(config.printedName);
      const book = await bookLessons(config.printBookKey, CONTENT);
      expect(book.name).toBe(config.printedName);
      expect(book.level).toBe(config.cefrLevel);
      expect(book.look).toBe('chibi-quest');
      expect(book.lessons.length).toBe(config.lessonCount);
    });

    it('S9-R10: the old projects stay untouched, and only the S9 folders are new', () => {
      const base = (process.env.MEASURE_PHASE_BASE_SHA || '').trim();
      const range = base === '' ? [] : [base];
      for (const folder of OLD_PROJECT_FOLDERS) {
        expect(lineList(git(['diff', '--name-only', ...range, '--', `primary/${folder}`])).length).toBe(0);
        expect(lineList(git(['status', '--porcelain', '--', `primary/${folder}`])).length).toBe(0);
      }
      const allowed = [...OLD_PROJECT_FOLDERS, ...S9_PROJECT_FOLDERS].map((folder) => `primary/${folder}/`);
      const listed = git(['status', '--porcelain', '-z', '--', 'primary/'])
        .split('\0')
        .filter((line) => line.length > 0)
        .filter((line) => /^[ MADRCU?!]{2} /.test(line))
        .map((line) => line.slice(3));
      const outside = listed.filter((file) => !allowed.some((prefix) => file.startsWith(prefix)));
      expect(outside.length).toBe(0);
      for (const folder of S9_PROJECT_FOLDERS.filter((name) => name !== config.projectId)) {
        const statuses = lineList(git(['diff', '--name-status', ...range, '--', `primary/${folder}`])).map((line) =>
          line.charAt(0)
        );
        expect(statuses.every((status) => status === 'A')).toBe(true);
      }
    });

    it('S9-R11: the print kit keeps its bytes, except the rules and the partial of the S9 fix rounds', () => {
      expect(() => git(['cat-file', '-e', `${S6_CLOSE_KIT_SHA}^{commit}`])).not.toThrow();
      for (const file of PRINT_KIT_FILES) {
        expect(fs.existsSync(path.join(REPO, file))).toBe(true);
      }
      // Every other kit file keeps its bytes: only the kit CSS file and the step 7 partial may differ.
      const changed = lineList(git(['diff', '--name-only', S6_CLOSE_KIT_SHA, '--', ...PRINT_KIT_PATHS, ...PRINT_KIT_FILES]));
      for (const file of changed) {
        expect(S9_FIX_KIT_FILES).toContain(file);
      }
      // The kit CSS compares by rule, not by line: a line regex cannot name a removed line such as
      // `break-inside: avoid;`. A changed rule must hold only exact allowed selectors, and a hero
      // row rule may change its two break properties only. The identity of a rule holds its at-rule
      // scope, so a rule moved into `@media screen` counts as a change (findings R-A4 and R-B4).
      const beforeCss = kitCssText(git(['show', `${S6_CLOSE_KIT_SHA}:${KIT_CSS_FILE}`]));
      const afterCss = kitCssText(fs.readFileSync(path.join(REPO, KIT_CSS_FILE), 'utf8'));
      // A parse that finds no rule would pass every comparison, so the row needs a real rule count.
      expect(kitRuleCount(beforeCss), 'kit rules at the S6 close').toBeGreaterThan(50);
      expect(kitRuleCount(afterCss), 'kit rules now').toBeGreaterThan(50);
      for (const [selector, properties] of changedKitCss(beforeCss, afterCss)) {
        // One verdict for a rule: the exact-selector list, and the hero property restriction on
        // the whole rule when any selector of the list is a hero selector (finding R2-A2).
        expect(changedKitRuleViolation(selector, properties), `Changed kit rule: ${selector}`).toBeNull();
      }
    });

    it('S9-R12: the test file, the helper, and the Red log hold no Thai character', () => {
      const files = [config.testFile, HELPER_PATH, config.redLog].map((file) => path.join(REPO, file));
      expect(files.length).toBe(3);
      expect(files.filter((file) => fs.existsSync(file)).length).toBe(3);
      for (const file of files) {
        expect(countThai(fs.readFileSync(file, 'utf8'))).toBe(0);
      }
    });

    it('S9-R13: the print registry holds this book and the old entries stay', async () => {
      const { PRINT_BOOKS } = await import('@/lib/print/book-lessons');
      const entry = PRINT_BOOKS[config.printBookKey] as Record<string, unknown> | undefined;
      expect(entry !== undefined).toBe(true);
      if (entry !== undefined) {
        expect(JSON.stringify(entry)).toBe(JSON.stringify({ project: config.projectId }));
      }
      for (const key of Object.keys(OLD_PRINT_BOOKS)) {
        expect(JSON.stringify(PRINT_BOOKS[key])).toBe(JSON.stringify(OLD_PRINT_BOOKS[key]));
      }
      const known = new Set([...Object.keys(OLD_PRINT_BOOKS), ...S9_PRINT_BOOK_KEYS]);
      expect(Object.keys(PRINT_BOOKS).filter((key) => !known.has(key)).length).toBe(0);
      for (const key of S9_PRINT_BOOK_KEYS) {
        if (!Object.prototype.hasOwnProperty.call(PRINT_BOOKS, key)) continue;
        const registered = PRINT_BOOKS[key].project;
        expect(typeof registered === 'string' && fs.existsSync(path.join(PRIMARY, String(registered)))).toBe(true);
      }
    });

    it('S9-R14: every media address of the 14 lesson files resolves under content/', async () => {
      const { listLessons } = await import('@/lib/filesystem');
      const files = await listLessons(config.projectId);
      expect(files.length).toBe(config.lessonCount);
      const strings: string[] = [];
      for (const file of files) collectStrings(readJson(file.path), strings);
      const media = strings.filter((value) => value.startsWith(MEDIA_BASE));
      expect(media.length).toBeGreaterThan(0);
      // The file route root `content` is content/primary (lib/lesson-package/files.ts).
      const missing = media
        .map((value) => path.join(CONTENT, value.slice(MEDIA_BASE.length)))
        .filter((target) => !fs.existsSync(target));
      expect(missing.length).toBe(0);
    });

    it('S9-R15: the helper stays pinned to six commits and no uncommitted edit', () => {
      const commits = lineList(git(['log', '--format=%H', '--', HELPER_PATH]));
      // The first commit wrote the rows. The second commit updated rows R11 and R15 for the
      // S9 fix round 1. The third commit updated them for the S9 fix round 2. The fourth commit
      // updated them for the S9 fix round 3 (R11 compares the kit CSS by rule). The fifth commit
      // updated them for the S9 fix round 4 (the Review A findings R-A4 and R-B4: an exact
      // selector list and the at-rule scope in the identity of a rule). The sixth commit is the
      // Review A r2 finding R2-A2: a hero selector grouped in a selector list keeps the hero
      // property restriction on the whole rule. No seventh commit may change the shared rows.
      expect(commits.length, `Helper commits: ${commits.length}`).toBeLessThanOrEqual(6);
      let exit = 0;
      try {
        execFileSync('git', ['diff', '--quiet', 'HEAD', '--', HELPER_PATH], { cwd: REPO });
      } catch (error) {
        exit = (error as { status?: number }).status ?? 1;
      }
      expect(exit).toBe(0);
    });

    it('S9-R16: the book prints no preface', async () => {
      const { getPrefaceBySeries } = await import('@/lib/preface-loader');
      expect(fs.existsSync(projectJson)).toBe(true);
      const meta = readJson(projectJson) as { seriesName?: string; cefrLevel?: string };
      expect(getPrefaceBySeries(meta.seriesName, meta.cefrLevel)).toBeNull();
    });
  });
}
