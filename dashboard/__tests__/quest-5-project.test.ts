import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'fs';
import path from 'path';
import { createHash } from 'crypto';
import { execFileSync } from 'child_process';
import type { ProjectMetadata } from '@/lib/filesystem';

// Track primary_v2_look_20261020, phase S6: the Quest 5 printer file.
// The rows R01 to R12 come from test-strategy.md, part "Phase S6: Quest 5 printer file".
// Every assertion prints English values only: counts, keys, numbers, addresses, and digests.
// The file holds no Thai character. The project folder primary/quest-5-a1/ is built by Green.

const REPO = path.resolve(process.cwd(), '..');
const PRIMARY = path.join(REPO, 'primary');
const CONTENT = path.join(REPO, 'content', 'primary');
const PROJECT_ID = 'quest-5-a1';
const PROJECT_DIR = path.join(PRIMARY, PROJECT_ID);
const PROJECT_JSON = path.join(PROJECT_DIR, 'project.json');
const BOOK = 'quest-5';
const LESSON_COUNT = 14;
const MEDIA_BASE = '/api/files?root=content&path=';
const ARTICLE_BASE = 'https://primary.reading-advantage.com/b/q5/';
const CLASSIC_PROJECT = 'primary/quest-4-a1/project.json';
const RED_LOG = 'measure/runs/primary_v2_look_20261020/mid-red-s6-f9670911.log';
const TEST_FILE = 'dashboard/__tests__/quest-5-project.test.ts';

/** Decision D-S6-1, set A: the derived printed name is seriesName plus levelNumber. */
const EXPECTED_META = {
  seriesName: 'Quest',
  levelNumber: '5',
  cefrLevel: 'A1',
  type: 'primary',
  look: 'chibi-quest',
};

/** The print kit paths that R11 guards. A file under one of them may not change. */
const PRINT_KIT_PATHS = [
  'dashboard/templates',
  'dashboard/lib/document-wrapper',
  'dashboard/lib/styles',
  'dashboard/lib/icons',
  'dashboard/lib/print-fonts',
  'dashboard/assets/print-fonts',
];

/**
 * The print kit files that this round may change (decisions D-S6-3 and D-S6-2).
 * Amendment 1 adds the compile route: it holds the series name that the preface rule needs.
 * Amendment 2 adds the read-the-article partial: it holds the keep container. The match is by exact path.
 * Amendment 3 (S9 fix round 3, finding N11) adds the step 7 partial: it holds the score box total.
 */
const ALLOWED_PRINT_KIT_FILES = [
  'dashboard/lib/document-wrapper/chibi-quest-styles.ts',
  'dashboard/templates/primary_template.html',
  'dashboard/lib/preface-loader.ts',
  'dashboard/app/api/projects/[projectId]/compile/route.ts',
  'dashboard/templates/partials/primary/read-the-article.html',
  'dashboard/templates/partials/primary/comprehension-check.html',
];

/** The Thai block, U+0E00 to U+0E7F. The source holds no Thai character. */
const THAI_BLOCK = /[\u0E00-\u0E7F]/;

function sha256(data: string | Buffer): string {
  return createHash('sha256').update(data).digest('hex');
}

function countThai(text: string): number {
  return (text.match(THAI_BLOCK) || []).length;
}

function readJson(file: string): unknown {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function packageFile(n: number): string {
  return path.join(CONTENT, BOOK, `l${String(n).padStart(2, '0')}.json`);
}

function git(args: string[]): string {
  return execFileSync('git', args, { cwd: REPO, encoding: 'utf8' });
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

describe('S6 Quest 5 project (phase S6, track primary_v2_look_20261020)', () => {
  let savedRoot: string | undefined;

  beforeAll(() => {
    savedRoot = process.env.WORKBOOKS_ROOT;
    process.env.WORKBOOKS_ROOT = REPO;
  });

  afterAll(() => {
    if (savedRoot === undefined) delete process.env.WORKBOOKS_ROOT;
    else process.env.WORKBOOKS_ROOT = savedRoot;
  });

  it('R01: the Quest 5 folder and its project.json exist, and project.json holds an object', () => {
    expect(fs.existsSync(PROJECT_DIR)).toBe(true);
    expect(fs.existsSync(PROJECT_JSON)).toBe(true);
    const parsed = readJson(PROJECT_JSON);
    expect(typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)).toBe(true);
  });

  it('R02: listLessons gives 14 lesson files whose order is the lesson numbers 1 to 14', async () => {
    const { listLessons } = await import('@/lib/filesystem');
    const files = await listLessons(PROJECT_ID);
    expect(files.length).toBe(LESSON_COUNT);
    const numbers = files.map((file) => {
      const lesson = readJson(file.path) as { lesson_number?: string };
      return Number(lesson.lesson_number);
    });
    expect(numbers).toEqual(Array.from({ length: LESSON_COUNT }, (_, i) => i + 1));
    expect(new Set(numbers).size).toBe(LESSON_COUNT);
  });

  it('R03: project.json holds the decided metadata values and no other key', () => {
    expect(fs.existsSync(PROJECT_JSON)).toBe(true);
    const meta = readJson(PROJECT_JSON) as Record<string, unknown>;
    expect(meta.seriesName === EXPECTED_META.seriesName).toBe(true);
    expect(meta.levelNumber === EXPECTED_META.levelNumber).toBe(true);
    expect(meta.cefrLevel === EXPECTED_META.cefrLevel).toBe(true);
    expect(meta.type === EXPECTED_META.type).toBe(true);
    expect(meta.look === EXPECTED_META.look).toBe(true);
    expect(typeof meta.levelNumber).toBe('string');
    expect(typeof meta.cefrLevel).toBe('string');
    expect(Object.keys(meta).length).toBe(Object.keys(EXPECTED_META).length);
    expect(Object.keys(EXPECTED_META).every((key) => Object.prototype.hasOwnProperty.call(meta, key))).toBe(true);
  });

  it('R04: projectLook gives the Quest 5 project the chibi-quest look', async () => {
    const { projectLook } = await import('@/lib/look');
    expect(fs.existsSync(PROJECT_JSON)).toBe(true);
    const meta = readJson(PROJECT_JSON) as ProjectMetadata;
    expect(projectLook(meta)).toBe('chibi-quest');
  });

  it('R05: every lesson file holds the article address of its own lesson number', async () => {
    const { listLessons } = await import('@/lib/filesystem');
    const files = await listLessons(PROJECT_ID);
    expect(files.length).toBe(LESSON_COUNT);
    for (let i = 0; i < files.length; i++) {
      const lesson = readJson(files[i].path) as { article_url?: string };
      expect(lesson.article_url).toBe(`${ARTICLE_BASE}${i + 1}`);
    }
  });

  it('R06: every package holds its own number and key, and the project lesson matches the package', async () => {
    const { listLessons } = await import('@/lib/filesystem');
    const { LessonPackageSchema } = await import('@/lib/lesson-package/schema');
    const { buildWorkbookLesson, stableLessonUrl } = await import('@/lib/lesson-package/build');
    expect(fs.existsSync(PROJECT_DIR)).toBe(true);
    const files = await listLessons(PROJECT_ID);
    expect(files.length).toBe(LESSON_COUNT);
    for (let n = 1; n <= LESSON_COUNT; n++) {
      const parsed = LessonPackageSchema.safeParse(readJson(packageFile(n)));
      expect(parsed.success).toBe(true);
      if (!parsed.success) continue;
      const pkg = parsed.data;
      expect(pkg.meta.number === n).toBe(true);
      expect(pkg.meta.key === `q5/${n}`).toBe(true);
      const built = buildWorkbookLesson(pkg, { mediaBase: MEDIA_BASE });
      expect(built.article_url === stableLessonUrl(pkg)).toBe(true);
      expect(built.article_url === `${ARTICLE_BASE}${n}`).toBe(true);
      const lesson = readJson(files[n - 1].path) as { lesson_number?: string };
      expect(Number(lesson.lesson_number) === pkg.meta.number).toBe(true);
    }
  });

  it('R07: every lesson file parses with the lesson schema, and project.json matches the metadata type', async () => {
    const { listLessons } = await import('@/lib/filesystem');
    const { WorkbookLessonSchema } = await import('@/lib/workbook-schema');
    expect(fs.existsSync(PROJECT_JSON)).toBe(true);
    const files = await listLessons(PROJECT_ID);
    expect(files.length).toBe(LESSON_COUNT);
    for (const file of files) {
      const parsed = WorkbookLessonSchema.safeParse(readJson(file.path));
      expect(parsed.success).toBe(true);
    }
    const typed = asProjectMetadata(readJson(PROJECT_JSON));
    expect(typed !== null).toBe(true);
  });

  it('R08: the built lesson equals the committed lesson file byte for byte', async () => {
    const { listLessons } = await import('@/lib/filesystem');
    const { LessonPackageSchema } = await import('@/lib/lesson-package/schema');
    const { buildWorkbookLesson } = await import('@/lib/lesson-package/build');
    const files = await listLessons(PROJECT_ID);
    expect(files.length).toBe(LESSON_COUNT);
    for (let n = 1; n <= LESSON_COUNT; n++) {
      const parsed = LessonPackageSchema.safeParse(readJson(packageFile(n)));
      expect(parsed.success).toBe(true);
      if (!parsed.success) continue;
      const built = buildWorkbookLesson(parsed.data, { mediaBase: MEDIA_BASE });
      const builtText = `${JSON.stringify(built, null, 2)}\n`;
      const committedText = fs.readFileSync(files[n - 1].path, 'utf8');
      expect(sha256(builtText)).toBe(sha256(committedText));
    }
  });

  it('R09: the printed book name is exactly Quest 5', () => {
    expect(fs.existsSync(PROJECT_JSON)).toBe(true);
    const meta = readJson(PROJECT_JSON) as { seriesName?: string; levelNumber?: string };
    const seriesName = meta.seriesName || 'Reading Advantage';
    const levelNumber = meta.levelNumber || '';
    const bookName = `${seriesName}${levelNumber ? ` ${levelNumber}` : ''}`;
    expect(bookName).toBe('Quest 5');
  });

  it('R10: the classic projects stay untouched', () => {
    const head = execFileSync('git', ['show', `HEAD:${CLASSIC_PROJECT}`], { cwd: REPO });
    const now = fs.readFileSync(path.join(REPO, CLASSIC_PROJECT));
    expect(sha256(now)).toBe(sha256(head));
    // Phase S9 (decision D-S9-1): a new project folder of one of the 10 S9 books is allowed by exact name.
    const s9ProjectPrefixes = [
      'primary/quest-6.1-a1/',
      'primary/quest-6.2-a1/',
      'primary/adventure-7.1-a2/',
      'primary/adventure-7.2-a2/',
      'primary/adventure-8.1-a2/',
      'primary/adventure-8.2-a2/',
      'primary/adventure-8.3-a2/',
      'primary/adventure-9.1-a2/',
      'primary/adventure-9.2-a2/',
      'primary/adventure-9.3-a2/',
    ];
    const listed = git(['status', '--porcelain', '-z', '--', 'primary/'])
      .split('\0')
      .filter((line) => line.length > 0)
      .filter((line) => /^[ MADRCU?!]{2} /.test(line))
      .map((line) => line.slice(3));
    const others = listed.filter(
      (file) => !file.startsWith(`primary/${PROJECT_ID}/`) && !s9ProjectPrefixes.some((prefix) => file.startsWith(prefix))
    );
    expect(others.length).toBe(0);
  });

  it('R11: the print kit files stay untouched, except for the named files of this round', () => {
    const base = (process.env.MEASURE_PHASE_BASE_SHA || '').trim();
    const names = (base === ''
      ? git(['diff', '--name-only', 'HEAD', '--'])
      : git(['diff', '--name-only', `${base}..HEAD`, '--']))
      .split('\n')
      .filter((line) => line.length > 0);
    const kit = names
      .filter((file) => PRINT_KIT_PATHS.some((kitPath) => file.startsWith(kitPath)))
      .filter((file) => !ALLOWED_PRINT_KIT_FILES.includes(file));
    expect(kit.length).toBe(0);
  });

  it('R12: the test file and the Red run log hold no Thai character', () => {
    const testFile = path.join(REPO, TEST_FILE);
    const logFile = path.join(REPO, RED_LOG);
    expect(fs.existsSync(testFile)).toBe(true);
    expect(fs.existsSync(logFile)).toBe(true);
    expect(countThai(fs.readFileSync(testFile, 'utf8'))).toBe(0);
    expect(countThai(fs.readFileSync(logFile, 'utf8'))).toBe(0);
  });
});
