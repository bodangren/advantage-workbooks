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

/**
 * The kit files that the S9 fix rounds may change (decisions D-S9-5 and D-S9-9): the badge
 * rules and the table of contents rules of the chibi-quest look. Row S9-R11 checks that every
 * other kit file keeps its bytes.
 */
export const S9_FIX_KIT_FILES = ['dashboard/lib/document-wrapper/chibi-quest-styles.ts'];

/**
 * The kit line rule of row S9-R11: every line that the fix rounds change in a kit file names
 * a badge or the table of contents. A change to any other rule of the kit fails the row.
 */
export const S9_FIX_LINE = /badge|\.section-toc|table of contents/i;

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

    it('S9-R11: the print kit keeps its bytes, except the badge and table of contents rules of the S9 fix rounds', () => {
      expect(() => git(['cat-file', '-e', `${S6_CLOSE_KIT_SHA}^{commit}`])).not.toThrow();
      for (const file of PRINT_KIT_FILES) {
        expect(fs.existsSync(path.join(REPO, file))).toBe(true);
      }
      const changed = lineList(git(['diff', '--name-only', S6_CLOSE_KIT_SHA, '--', ...PRINT_KIT_PATHS, ...PRINT_KIT_FILES]));
      for (const file of changed) {
        expect(S9_FIX_KIT_FILES).toContain(file);
      }
      for (const file of S9_FIX_KIT_FILES) {
        const diff = git(['diff', '--unified=0', S6_CLOSE_KIT_SHA, '--', file]);
        const lines = diff
          .split('\n')
          .filter((line) => (line.startsWith('+') || line.startsWith('-')) && !line.startsWith('+++') && !line.startsWith('---'))
          // A blank line is no rule change, so the row ignores it.
          .filter((line) => line.slice(1).trim().length > 0);
        for (const line of lines) {
          expect(S9_FIX_LINE.test(line), `Kit line: ${line}`).toBe(true);
        }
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

    it('S9-R15: the helper stays pinned to three commits and no uncommitted edit', () => {
      const commits = lineList(git(['log', '--format=%H', '--', HELPER_PATH]));
      // The first commit wrote the rows. The second commit updated rows R11 and R15 for the
      // S9 fix round 1. The third commit updated them for the S9 fix round 2. No fourth commit
      // may change the shared rows.
      expect(commits.length, `Helper commits: ${commits.length}`).toBeLessThanOrEqual(3);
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
