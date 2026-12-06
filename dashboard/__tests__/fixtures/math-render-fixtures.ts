import { buildMathLesson, buildMathPackage, slot } from './math-fixtures';

/**
 * Builds a render lesson with every answer replaced by a sentinel.
 * @returns A plain lesson with ANSWER-ONLY sentinels in every answer.
 */
export function buildRenderLesson(): Record<string, unknown> {
  const lesson = buildMathLesson() as Record<string, unknown>;
  let counter = 0;
  const sentinel = (): { th: string; en: string } => {
    counter += 1;
    return { th: slot(`answer ${counter}`).th, en: `ANSWER-ONLY-${counter}` };
  };
  const steps = lesson['steps'] as Array<Record<string, unknown>>;
  for (const step of steps) {
    const id = String(step['id']);
    if (id === 'try-together' || id === 'practice' || id === 'challenge') {
      const items = step['items'] as Array<Record<string, unknown>>;
      for (const item of items) {
        item['answer'] = sentinel();
      }
    } else if (id === 'read-the-problem') {
      step['answer'] = sentinel();
    } else if (id === 'explain-your-thinking') {
      const text = sentinel();
      step['answer'] = { kind: 'model', text };
    } else if (id === 'language-questions') {
      const questions = step['questions'] as Array<Record<string, unknown>>;
      for (const question of questions) {
        question['model_answer'] = sentinel();
      }
    }
  }
  return lesson;
}

/**
 * Builds a render package with sentinel answers.
 * @returns A plain package with the render lesson inside.
 */
export function buildRenderPackage(): Record<string, unknown> {
  const pkg = buildMathPackage() as Record<string, unknown>;
  pkg['lesson'] = buildRenderLesson();
  return pkg;
}

/**
 * Builds a hostile lesson with every bilingual en set to text.
 * @param text The hostile text for every English field.
 * @returns A plain object with the same shape as buildRenderLesson.
 */
export function buildHostileLesson(text: string): Record<string, unknown> {
  const lesson = buildRenderLesson();
  const walk = (value: unknown): void => {
    if (Array.isArray(value)) {
      for (const entry of value) {
        walk(entry);
      }
      return;
    }
    if (value !== null && typeof value === 'object') {
      const record = value as Record<string, unknown>;
      const keys = Object.keys(record);
      if (
        keys.length === 2 &&
        typeof record['th'] === 'string' &&
        typeof record['en'] === 'string'
      ) {
        record['en'] = text;
        return;
      }
      for (const key of keys) {
        walk(record[key]);
      }
    }
  };
  walk(lesson);
  return lesson;
}

/**
 * Collects the answer sentinels of a render lesson.
 * @param lesson The render lesson.
 * @returns Every ANSWER-ONLY string found in the lesson.
 */
export function answerSentinels(lesson: Record<string, unknown>): string[] {
  const out: string[] = [];
  const walk = (value: unknown): void => {
    if (typeof value === 'string') {
      if (value.startsWith('ANSWER-ONLY-')) {
        out.push(value);
      }
      return;
    }
    if (Array.isArray(value)) {
      for (const entry of value) {
        walk(entry);
      }
      return;
    }
    if (value !== null && typeof value === 'object') {
      const record = value as Record<string, unknown>;
      for (const key of Object.keys(record)) {
        walk(record[key]);
      }
    }
  };
  walk(lesson);
  return out;
}
