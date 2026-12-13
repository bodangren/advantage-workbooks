import { describe, expect, it, vi } from 'vitest';
import { MathLessonSchema, ScienceLessonSchema, WorkbookLessonSchema } from '../lib/workbook-schema';
import { checkMathPackage } from '../lib/math/checks';
import { MathPackageSchema } from '../lib/math/package';
import { renderMathDocument } from '../lib/math/render';
import { buildMathLesson, buildMathPackage, makeSyntheticSnapshot } from './fixtures/math-fixtures';
import { buildScienceLesson } from './fixtures/science-fixtures';
import { FULL } from './fixtures/section-order-lessons';

const wrapSpy = vi.hoisted(() => vi.fn());

vi.mock('../lib/workbook-document-wrapper', async (importOriginal) => {
  const original = await importOriginal<typeof import('../lib/workbook-document-wrapper')>();
  return {
    ...original,
    wrapSingleLessonDocument: (...args: Parameters<typeof original.wrapSingleLessonDocument>) => {
      wrapSpy(...args);
      return original.wrapSingleLessonDocument(...args);
    },
  };
});

type Report = {
  checks: Array<{ id: string; status: string }>;
  fails: number;
};

function lessonAtGrade(grade: unknown): Record<string, unknown> {
  const lesson = structuredClone(buildMathLesson());
  lesson['grade'] = grade;
  return lesson;
}

function packageAtGrade(metaGrade: unknown, lessonGrade: unknown): Record<string, unknown> {
  const pkg = structuredClone(buildMathPackage());
  pkg['meta'] = { ...(pkg['meta'] as Record<string, unknown>), grade: metaGrade };
  pkg['lesson'] = lessonAtGrade(lessonGrade);
  return pkg;
}

function row(report: Report, id: string): string | undefined {
  return report.checks.find((check) => check.id === id)?.status;
}

function issuePaths(error: { issues: unknown[] }): string[] {
  return error.issues.flatMap((issue) => {
    const detail = issue as { errors?: unknown; path?: unknown };
    const paths = Array.isArray(detail.errors)
      ? detail.errors.flatMap((errors) => issuePaths({ issues: errors as unknown[] }))
      : [];
    const path = Array.isArray(detail.path) ? [detail.path.map(String).join('.')] : [];
    return [...path, ...paths];
  });
}

describe('Math lesson grade contract', () => {
  it('G1 accepts a grade 4 Math lesson', () => {
    expect(MathLessonSchema.safeParse(lessonAtGrade(4)).success).toBe(true);
  });

  it.each([1, 2, 3, 4, 5, 6])('G2 accepts grade %s', (grade) => {
    expect(MathLessonSchema.safeParse(lessonAtGrade(grade)).success).toBe(true);
  });

  it.each([0, 7, -1, 8, 3.5, 4.5, '3', '4', null, undefined])(
    'G3 refuses invalid grade %s at path grade', (grade) => {
      const lesson = lessonAtGrade(grade);
      if (grade === undefined) delete lesson['grade'];
      const result = MathLessonSchema.safeParse(lesson);
      expect(result.success).toBe(false);
      if (!result.success) expect(issuePaths(result.error).some((path) => path === 'grade')).toBe(true);
    },
  );

  it('G4 accepts a package when meta and lesson use grade 4', () => {
    const report = checkMathPackage(packageAtGrade(4, 4), {
      snapshot: makeSyntheticSnapshot() as never,
    }) as unknown as Report;
    expect(report.fails).toBe(0);
    expect(row(report, 'schema')).toBe('pass');
  });

  it('G5 reports meta-agree when meta is 4 and lesson is 3', () => {
    const report = checkMathPackage(packageAtGrade(4, 3), {
      snapshot: makeSyntheticSnapshot() as never,
    }) as unknown as Report;
    expect(row(report, 'meta-agree')).toBe('fail');
    expect(row(report, 'schema')).toBe('pass');
  });

  it('G6 reports meta-agree when meta is 3 and lesson is 4', () => {
    const report = checkMathPackage(packageAtGrade(3, 4), {
      snapshot: makeSyntheticSnapshot() as never,
    }) as unknown as Report;
    expect(row(report, 'meta-agree')).toBe('fail');
    expect(row(report, 'schema')).toBe('pass');
  });

  it('G7 passes Grade 4 to the document wrapper', async () => {
    wrapSpy.mockClear();
    const parsed = MathPackageSchema.safeParse(packageAtGrade(4, 4));
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    await renderMathDocument(parsed.data);
    expect(wrapSpy).toHaveBeenCalled();
    expect(wrapSpy.mock.calls.at(-1)?.[2]).toMatchObject({ seriesLevel: 'Grade 4' });
  });

  it('G8 passes Grade 3 to the document wrapper', async () => {
    wrapSpy.mockClear();
    await renderMathDocument(packageAtGrade(3, 3) as never);
    expect(wrapSpy).toHaveBeenCalled();
    expect(wrapSpy.mock.calls.at(-1)?.[2]).toMatchObject({ seriesLevel: 'Grade 3' });
  });

  it.each([4, 3])('G9 preserves the document title for grade %s', async (grade) => {
    const pkg = packageAtGrade(grade, grade);
    const parsed = MathPackageSchema.safeParse(pkg);
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    const html = await renderMathDocument(parsed.data);
    const lessonTitle = (pkg['meta'] as Record<string, unknown>)['title'];
    expect(html.match(/<title>(.*?)<\/title>/)?.[1]).toBe(`Math Advantage Workbook - Lesson 1: ${lessonTitle}`);
  });

  it('G10 keeps Math, Primary, and Science lesson schemas distinct', async () => {
    expect(MathLessonSchema.safeParse(FULL).success).toBe(false);
    const science = buildScienceLesson();
    expect(MathLessonSchema.safeParse(science).success).toBe(false);
    const grade4Math = lessonAtGrade(4);
    expect(WorkbookLessonSchema.safeParse(grade4Math).success).toBe(false);
    expect(ScienceLessonSchema.safeParse(grade4Math).success).toBe(false);
  });
});
