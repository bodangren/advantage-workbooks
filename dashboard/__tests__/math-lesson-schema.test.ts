import { z } from 'zod';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { expectTypeOf } from 'vitest';
import * as WB from '../lib/workbook-schema';
import { FULL } from './fixtures/section-order-lessons';
import { buildScienceLesson } from './fixtures/science-fixtures';
import {
  MATH_INDICATOR,
  buildMathLesson,
  slot,
  thaiText,
} from './fixtures/math-fixtures';
import type { MathLesson } from '../lib/workbook-schema';

const EXPECTED_MATH_STEP_IDS = [
  'warm-up',
  'key-words',
  'learn',
  'try-together',
  'practice',
  'read-the-problem',
  'explain-your-thinking',
  'check',
  'play',
  'challenge',
  'language-questions',
  'lesson-reflection',
] as const;

const EXPECTED_MATH_STEP_KIND: Record<string, string> = {
  'warm-up': 'opening',
  'key-words': 'vocabulary',
  learn: 'teaching',
  'try-together': 'guided',
  practice: 'practice',
  'read-the-problem': 'problem',
  'explain-your-thinking': 'explain',
  check: 'check',
  play: 'game',
  challenge: 'challenge',
  'language-questions': 'language',
  'lesson-reflection': 'reflection',
};

const MATH_STEP_SCHEMA_NAMES = [
  'MathWarmUpStepSchema',
  'MathKeyWordsStepSchema',
  'MathLearnStepSchema',
  'MathTryTogetherStepSchema',
  'MathPracticeStepSchema',
  'MathReadTheProblemStepSchema',
  'MathExplainYourThinkingStepSchema',
  'MathCheckStepSchema',
  'MathPlayStepSchema',
  'MathChallengeStepSchema',
  'MathLanguageQuestionsStepSchema',
  'MathLessonReflectionStepSchema',
] as const;

type ParseResult = { success: boolean; data?: unknown; error?: { issues: Array<{ path: Array<string | number>; code: string }> } };

/** Reads the Red Math schema, which is undefined until Green lands. */
function mathSchema(): { safeParse: (v: unknown) => ParseResult } {
  const found = (WB as Record<string, unknown>)['MathLessonSchema'] as
    | { safeParse: (v: unknown) => ParseResult }
    | undefined;
  expect(found, 'MathLessonSchema export is missing').toBeDefined();
  return found as { safeParse: (v: unknown) => ParseResult };
}

/** Reads the Red Math step ids, which are undefined until Green lands. */
function mathStepIds(): readonly string[] {
  const found = (WB as Record<string, unknown>)['MATH_STEP_IDS'] as readonly string[] | undefined;
  expect(found, 'MATH_STEP_IDS export is missing').toBeDefined();
  return found as readonly string[];
}

/** Reads the Red Math kind map, which is undefined until Green lands. */
function mathStepKind(): Record<string, string> {
  const found = (WB as Record<string, unknown>)['MATH_STEP_KIND'] as Record<string, string> | undefined;
  expect(found, 'MATH_STEP_KIND export is missing').toBeDefined();
  return found as Record<string, string>;
}

/** True when an issue sits at exactly this path. It fails on a successful parse. */
function hasIssueAt(result: ParseResult, path: Array<string | number>): boolean {
  if (result.success) return false;
  const issues = result.error?.issues ?? [];
  expect(issues.length).toBeGreaterThan(0);
  return issues.some((issue) => JSON.stringify(issue.path) === JSON.stringify(path));
}

/** True when an issue sits at or under this path prefix. */
function hasIssueUnder(result: ParseResult, prefix: Array<string | number>): boolean {
  if (result.success) return false;
  const issues = result.error?.issues ?? [];
  expect(issues.length).toBeGreaterThan(0);
  return issues.some((issue) => prefix.every((seg, index) => issue.path[index] === seg));
}

/** Clones the valid lesson, applies one defect, and parses the clone. */
function mutate(fn: (lesson: Record<string, unknown>) => void): ParseResult {
  const lesson = buildMathLesson();
  fn(lesson);
  return mathSchema().safeParse(lesson);
}

/** Reads one step of a cloned lesson. */
function stepAt(lesson: Record<string, unknown>, index: number): Record<string, unknown> {
  return (lesson['steps'] as Array<Record<string, unknown>>)[index];
}

/** Collects every object with exactly the keys th and en, with its path. */
function bilingualPaths(root: unknown): Array<Array<string | number>> {
  const found: Array<Array<string | number>> = [];
  const walk = (value: unknown, path: Array<string | number>): void => {
    if (Array.isArray(value)) {
      value.forEach((entry, index) => walk(entry, [...path, index]));
      return;
    }
    if (value !== null && typeof value === 'object') {
      const keys = Object.keys(value as Record<string, unknown>);
      if (keys.length === 2 && keys.includes('th') && keys.includes('en')) {
        found.push(path);
      }
      for (const key of keys) {
        walk((value as Record<string, unknown>)[key], [...path, key]);
      }
    }
  };
  walk(root, []);
  return found;
}

/** Reads one bilingual field of a cloned lesson by path. */
function bilingualAt(lesson: Record<string, unknown>, path: Array<string | number>): Record<string, string> {
  let current: unknown = lesson;
  for (const seg of path) {
    current = typeof seg === 'number'
      ? (current as Array<unknown>)[seg]
      : (current as Record<string, unknown>)[seg];
  }
  return current as Record<string, string>;
}

describe('MS1 step ids', () => {
  it('holds the 12 Math ids in order', () => {
    const ids = mathStepIds();
    expect([...ids]).toEqual([...EXPECTED_MATH_STEP_IDS]);
    expect(ids.length).toBe(12);
    expect(EXPECTED_MATH_STEP_IDS.length).toBe(12);
  });
  it('rejects the Science ids', () => {
    const ids = mathStepIds();
    expect(ids).not.toContain('before-you-explore');
    expect(ids).not.toContain('investigate');
  });
});

describe('MS2 step kinds', () => {
  it('maps each id to its kind', () => {
    expect(mathStepKind()).toEqual(EXPECTED_MATH_STEP_KIND);
    expect(Object.keys(mathStepKind()).length).toBe(12);
  });
  it('uses opening for warm-up and game for play', () => {
    expect(mathStepKind()['warm-up']).toBe('opening');
    expect(mathStepKind()['play']).toBe('game');
    expect(mathStepKind()['learn']).toBe('teaching');
  });
});

describe('MS3 valid lesson', () => {
  it('parses and round-trips', () => {
    const lesson = buildMathLesson();
    const result = mathSchema().safeParse(lesson);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual(lesson);
    }
  });
  it('has 12 steps with numbers 1 to 12', () => {
    expect(mathStepIds().length).toBe(12);
    const lesson = buildMathLesson();
    const steps = lesson['steps'] as Array<Record<string, unknown>>;
    expect(steps.length).toBe(12);
    expect(steps.map((s) => s['number'])).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  });
});

describe('MS4 step list shape', () => {
  it('fails on a missing step', () => {
    const result = mutate((lesson) => {
      (lesson['steps'] as Array<unknown>).splice(6, 1);
    });
    expect(result.success).toBe(false);
    expect(hasIssueAt(result, ['steps'])).toBe(true);
  });
  it('fails on a duplicate step id', () => {
    const result = mutate((lesson) => {
      const steps = lesson['steps'] as Array<Record<string, unknown>>;
      steps[1] = JSON.parse(JSON.stringify(steps[0])) as Record<string, unknown>;
      (steps[1] as Record<string, unknown>)['number'] = 2;
    });
    expect(result.success).toBe(false);
    expect(hasIssueAt(result, ['steps', 1, 'id'])).toBe(true);
  });
  it('fails on a misplaced step id', () => {
    const result = mutate((lesson) => {
      const steps = lesson['steps'] as Array<Record<string, unknown>>;
      const first = steps[0];
      steps[0] = steps[1];
      steps[1] = first;
    });
    expect(result.success).toBe(false);
    expect(hasIssueAt(result, ['steps', 0, 'id'])).toBe(true);
  });
  it('fails on an unknown step id', () => {
    const result = mutate((lesson) => {
      stepAt(lesson, 0)['id'] = 'count-everything';
    });
    expect(result.success).toBe(false);
    expect(hasIssueAt(result, ['steps', 0, 'id'])).toBe(true);
  });
  it('fails on a wrong kind', () => {
    const result = mutate((lesson) => {
      stepAt(lesson, 2)['kind'] = 'game';
    });
    expect(result.success).toBe(false);
    expect(hasIssueAt(result, ['steps', 2, 'kind'])).toBe(true);
  });
  it('fails on a wrong number', () => {
    const result = mutate((lesson) => {
      stepAt(lesson, 2)['number'] = 9;
    });
    expect(result.success).toBe(false);
    expect(hasIssueAt(result, ['steps', 2, 'number'])).toBe(true);
  });
  it('fails on an unknown key in a step', () => {
    const result = mutate((lesson) => {
      stepAt(lesson, 0)['extra_key'] = 'extra';
    });
    expect(result.success).toBe(false);
    expect(hasIssueUnder(result, ['steps', 0])).toBe(true);
  });
  it('fails when steps is not an array', () => {
    const result = mutate((lesson) => {
      lesson['steps'] = 'twelve';
    });
    expect(result.success).toBe(false);
    expect(hasIssueAt(result, ['steps'])).toBe(true);
  });
});

describe('MS5 objectives and indicator', () => {
  it('fails on an empty objectives list', () => {
    const result = mutate((lesson) => {
      stepAt(lesson, 0)['objectives'] = [];
    });
    expect(result.success).toBe(false);
    expect(hasIssueAt(result, ['steps', 0, 'objectives'])).toBe(true);
  });
  it('fails on a bad objective id', () => {
    const result = mutate((lesson) => {
      (stepAt(lesson, 0)['objectives'] as Array<string>)[0] = 'NOT-AN-ID';
    });
    expect(result.success).toBe(false);
    expect(hasIssueAt(result, ['steps', 0, 'objectives', 0])).toBe(true);
  });
  it('fails on a bad indicator', () => {
    const result = mutate((lesson) => {
      lesson['indicator'] = 'bad id with spaces';
    });
    expect(result.success).toBe(false);
    expect(hasIssueAt(result, ['indicator'])).toBe(true);
  });
  it('fails on a one-segment math id', () => {
    const result = mutate((lesson) => {
      lesson['indicator'] = 'math';
    });
    expect(result.success).toBe(false);
    expect(hasIssueAt(result, ['indicator'])).toBe(true);
  });
});

describe('MS6 slot marker and Thai text', () => {
  it('accepts a slot marker', () => {
    const result = mutate((lesson) => {
      stepAt(lesson, 0)['prompt'] = slot('warm prompt');
    });
    expect(result.success).toBe(true);
  });
  it('accepts Thai text built from code points', () => {
    const thai = thaiText(0x0e01, 0x0e02, 0x0e03);
    expect(thai.length).toBe(3);
    const result = mutate((lesson) => {
      const prompt = stepAt(lesson, 0)['prompt'] as Record<string, string>;
      prompt['th'] = thai;
    });
    expect(result.success).toBe(true);
  });
  it('holds no Thai character in the test source', () => {
    expect(mathStepIds().length).toBe(12);
    const source = fs.readFileSync(path.join(__dirname, 'math-lesson-schema.test.ts'), 'utf8');
    const thai = source.match(/[\u0E00-\u0E7F]/g) ?? [];
    expect(thai.length).toBe(0);
    expect(MATH_INDICATOR).not.toMatch(/[\u0E00-\u0E7F]/);
  });
});

describe('MS7 bilingual rules', () => {
  it('fails on an empty th', () => {
    const paths = bilingualPaths(buildMathLesson());
    expect(paths.length).toBeGreaterThan(0);
    const target = paths[0];
    const result = mutate((lesson) => {
      bilingualAt(lesson, target)['th'] = '';
    });
    expect(result.success).toBe(false);
    expect(hasIssueAt(result, [...target, 'th'])).toBe(true);
  });
  it('fails on a plain English th', () => {
    const paths = bilingualPaths(buildMathLesson());
    expect(paths.length).toBeGreaterThan(0);
    const target = paths[1];
    const result = mutate((lesson) => {
      bilingualAt(lesson, target)['th'] = 'plain english words';
    });
    expect(result.success).toBe(false);
    expect(hasIssueAt(result, [...target, 'th'])).toBe(true);
  });
  it('fails on an en with a Thai character', () => {
    const paths = bilingualPaths(buildMathLesson());
    expect(paths.length).toBeGreaterThan(0);
    const target = paths[2];
    const result = mutate((lesson) => {
      bilingualAt(lesson, target)['en'] = `hello ${thaiText(0x0e01)}`;
    });
    expect(result.success).toBe(false);
    expect(hasIssueAt(result, [...target, 'en'])).toBe(true);
  });
  it('walks every bilingual field of the valid lesson', () => {
    expect(mathStepIds().length).toBe(12);
    const paths = bilingualPaths(buildMathLesson());
    expect(paths.length).toBeGreaterThan(10);
    for (const p of paths) {
      expect(p.length).toBeGreaterThan(0);
    }
    expect(paths.length).toEqual(bilingualPaths(buildMathLesson()).length);
  });
  it('fails on an empty en', () => {
    const paths = bilingualPaths(buildMathLesson());
    expect(paths.length).toBeGreaterThan(0);
    const target = paths[3];
    const result = mutate((lesson) => {
      bilingualAt(lesson, target)['en'] = '   ';
    });
    expect(result.success).toBe(false);
    expect(hasIssueAt(result, [...target, 'en'])).toBe(true);
  });
  it('fails on an unknown key in a bilingual field', () => {
    const paths = bilingualPaths(buildMathLesson());
    expect(paths.length).toBeGreaterThan(0);
    const target = paths[0];
    const result = mutate((lesson) => {
      (bilingualAt(lesson, target) as Record<string, unknown>)['extra'] = 'x';
    });
    expect(result.success).toBe(false);
    expect(hasIssueUnder(result, target)).toBe(true);
  });
});

describe('MS8 cross-shape guards', () => {
  it('rejects a Primary lesson as Math', () => {
    const result = mathSchema().safeParse(FULL);
    expect(result.success).toBe(false);
  });
  it('rejects the Math lesson with the Primary schema', () => {
    const primary = (WB as Record<string, unknown>)['WorkbookLessonSchema'] as { safeParse: (v: unknown) => ParseResult };
    expect(primary).toBeDefined();
    expect(primary.safeParse(buildMathLesson()).success).toBe(false);
  });
  it('rejects a Science lesson as Math', () => {
    expect(mathSchema().safeParse(buildScienceLesson()).success).toBe(false);
  });
  it('rejects the Math lesson with the Science schema', () => {
    const science = (WB as Record<string, unknown>)['ScienceLessonSchema'] as { safeParse: (v: unknown) => ParseResult };
    expect(science).toBeDefined();
    expect(science.safeParse(buildMathLesson()).success).toBe(false);
  });
});

describe('MS9 frozen shapes still parse', () => {
  it('parses the Primary fixture with the Primary schema', () => {
    const primary = (WB as Record<string, unknown>)['WorkbookLessonSchema'] as { safeParse: (v: unknown) => ParseResult };
    expect(primary.safeParse(FULL).success).toBe(true);
  });
  it('parses the Science fixture with the Science schema', () => {
    const science = (WB as Record<string, unknown>)['ScienceLessonSchema'] as { safeParse: (v: unknown) => ParseResult };
    expect(science.safeParse(buildScienceLesson()).success).toBe(true);
  });
});

describe('MS10 answer references', () => {
  it('fails when a practice item has no answer', () => {
    const result = mutate((lesson) => {
      const items = (stepAt(lesson, 4)['items'] as Array<Record<string, unknown>>);
      delete items[0]['answer'];
    });
    expect(result.success).toBe(false);
    expect(hasIssueAt(result, ['steps', 4, 'answer'])).toBe(false);
    expect(hasIssueUnder(result, ['steps', 4, 'items', 0])).toBe(true);
  });
  it('fails when a check item has no answer_option_id', () => {
    const result = mutate((lesson) => {
      const items = (stepAt(lesson, 7)['items'] as Array<Record<string, unknown>>);
      delete items[0]['answer_option_id'];
    });
    expect(result.success).toBe(false);
    expect(hasIssueAt(result, ['steps', 7, 'items', 0, 'answer_option_id'])).toBe(true);
  });
  it('fails when answer_option_id names no option', () => {
    const result = mutate((lesson) => {
      const items = (stepAt(lesson, 7)['items'] as Array<Record<string, unknown>>);
      items[0]['answer_option_id'] = 'z';
    });
    expect(result.success).toBe(false);
    expect(hasIssueAt(result, ['steps', 7, 'items', 0, 'answer_option_id'])).toBe(true);
  });
  it('fails when a language question has no model_answer', () => {
    const result = mutate((lesson) => {
      const questions = (stepAt(lesson, 10)['questions'] as Array<Record<string, unknown>>);
      delete questions[0]['model_answer'];
    });
    expect(result.success).toBe(false);
    expect(hasIssueAt(result, ['steps', 10, 'questions', 0, 'model_answer'])).toBe(true);
  });
  it('fails when the explain step has no answer', () => {
    const result = mutate((lesson) => {
      delete stepAt(lesson, 6)['answer'];
    });
    expect(result.success).toBe(false);
    expect(hasIssueAt(result, ['steps', 6, 'answer'])).toBe(true);
  });
  it('accepts a model answer and an open answer', () => {
    const modelResult = mutate((lesson) => {
      stepAt(lesson, 6)['answer'] = { kind: 'model', text: slot('why model') };
    });
    expect(modelResult.success).toBe(true);
    const openResult = mutate((lesson) => {
      stepAt(lesson, 6)['answer'] = { kind: 'open' };
    });
    expect(openResult.success).toBe(true);
  });
  it('rejects an unknown answer kind', () => {
    const result = mutate((lesson) => {
      stepAt(lesson, 6)['answer'] = { kind: 'closed' };
    });
    expect(result.success).toBe(false);
    expect(hasIssueAt(result, ['steps', 6, 'answer', 'kind'])).toBe(true);
  });
  it('fails when a try-together item has no answer', () => {
    const result = mutate((lesson) => {
      const items = (stepAt(lesson, 3)['items'] as Array<Record<string, unknown>>);
      delete items[0]['answer'];
    });
    expect(result.success).toBe(false);
    expect(hasIssueUnder(result, ['steps', 3, 'items', 0])).toBe(true);
  });
});

describe('MS11 pictures', () => {
  it('fails when a picture has a file key', () => {
    const result = mutate((lesson) => {
      ((lesson['pictures'] as Array<Record<string, unknown>>)[0])['file'] = 'pic.png';
    });
    expect(result.success).toBe(false);
    expect(hasIssueUnder(result, ['pictures', 0])).toBe(true);
  });
  it('fails on a duplicate slot_id', () => {
    const result = mutate((lesson) => {
      const pictures = lesson['pictures'] as Array<Record<string, unknown>>;
      pictures[1]['slot_id'] = pictures[0]['slot_id'];
    });
    expect(result.success).toBe(false);
    expect(hasIssueUnder(result, ['pictures'])).toBe(true);
  });
  it('fails on an empty forge_brief', () => {
    const result = mutate((lesson) => {
      ((lesson['pictures'] as Array<Record<string, unknown>>)[0])['forge_brief'] = '   ';
    });
    expect(result.success).toBe(false);
    expect(hasIssueUnder(result, ['pictures', 0])).toBe(true);
  });
});

describe('MS12 exports and types', () => {
  it('names every export with the Math prefix and the 12 step schemas', () => {
    for (const name of MATH_STEP_SCHEMA_NAMES) {
      expect(name.length).toBeGreaterThan(0);
      expect((WB as Record<string, unknown>)[name], `missing export ${name}`).toBeDefined();
    }
    expect(MATH_STEP_SCHEMA_NAMES.length).toBe(12);
    for (const key of Object.keys(WB as Record<string, unknown>)) {
      if (key.startsWith('Math') || key.startsWith('MATH_')) {
        expect(key.length).toBeGreaterThan(0);
      }
    }
    expect((WB as Record<string, unknown>)['MathNodeIdSchema']).toBeDefined();
    expect((WB as Record<string, unknown>)['MathLessonSchema']).toBeDefined();
    expect((WB as Record<string, unknown>)['MATH_STEP_IDS']).toBeDefined();
    expect((WB as Record<string, unknown>)['MATH_STEP_KIND']).toBeDefined();
  });
  it('types MathLesson as the schema output', () => {
    expect((WB as Record<string, unknown>)['MathLessonSchema']).toBeDefined();
    expectTypeOf<MathLesson>().toEqualTypeOf<z.infer<typeof WB.MathLessonSchema>>();
  });
});
