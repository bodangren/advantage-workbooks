// @vitest-environment node
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { NextRequest } from 'next/server';
import { PUT, GET } from '../route';

/**
 * Guard tests of the lesson save route (track
 * advanced_layout_component_customization_20260408). The route validates with
 * the schema today, so this file passes at the base. Group UI7, rows U1 to
 * U8, of `test-strategy.md` 7.6.
 */

const PROJECT = 'p4-proj';
const LESSON = 'lesson_a_workbook';
const LESSON_URL = `http://localhost/api/projects/${PROJECT}/lessons/${LESSON}`;

const baseLesson = {
  lesson_title: 'Builder Lesson',
  vocabulary: [{ word: 'map', definition: 'a drawing of a place' }],
  article_paragraphs: [{ number: 1, text: 'The map shows the library.' }],
  comprehension_questions: [
    { number: 1, question: 'What does the map show?', options: ['North', 'South'] },
  ],
  short_answer_question: 'Describe the map.',
  writing_prompt: 'Write about a map.',
};

const VALID_ORDER = ['read-the-article', 'crossword', 'before-you-read'];

let root = '';

function lessonPath(): string {
  return path.join(root, 'primary', PROJECT, `${LESSON}.json`);
}

async function writeLessonFile(data: unknown): Promise<void> {
  await fs.writeFile(lessonPath(), JSON.stringify(data, null, 2), 'utf-8');
}

async function readLessonBytes(): Promise<string> {
  return fs.readFile(lessonPath(), 'utf-8');
}

function putRequest(body: unknown): NextRequest {
  return new NextRequest(LESSON_URL, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
}

function malformedRequest(): NextRequest {
  return new NextRequest(LESSON_URL, { method: 'PUT', body: '{' });
}

function context(projectId = PROJECT, lessonId = LESSON) {
  return { params: Promise.resolve({ projectId, lessonId }) };
}

beforeEach(async () => {
  root = await fs.mkdtemp(path.join(os.tmpdir(), 'test-workbooks-'));
  await fs.mkdir(path.join(root, 'primary', PROJECT), { recursive: true });
  await fs.writeFile(
    path.join(root, 'primary', PROJECT, 'project.json'),
    JSON.stringify({ seriesName: 'Probe', levelNumber: '1', cefrLevel: 'A1' }),
    'utf-8'
  );
  await writeLessonFile(baseLesson);
  vi.stubEnv('WORKBOOKS_ROOT', root);
  vi.stubEnv('WORKBOOKS_READ_ONLY', '');
});

afterEach(async () => {
  vi.unstubAllEnvs();
  await fs.rm(root, { recursive: true, force: true });
});

describe('PUT lessons/[lessonId] section_order (UI7)', () => {
  it('writes a valid order and reads it back in order (U1)', async () => {
    const response = await PUT(putRequest({ ...baseLesson, section_order: VALID_ORDER }), context());
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ success: true });

    const stored = JSON.parse(await readLessonBytes());
    expect(stored.section_order).toEqual([
      'read-the-article',
      'crossword',
      'before-you-read',
    ]);
    expect(stored.lesson_title).toBe('Builder Lesson');

    const getResponse = await GET(new NextRequest(LESSON_URL), context());
    expect(getResponse.status).toBe(200);
    expect((await getResponse.json()).section_order).toEqual([
      'read-the-article',
      'crossword',
      'before-you-read',
    ]);
  });

  it('writes all 15 ids reversed (U2)', async () => {
    const full = [
      'word-search',
      'crossword',
      'lesson-reflection',
      'language-questions',
      'writing-practice',
      'sentence-practice',
      'vocabulary-practice',
      'short-answer',
      'comprehension-check',
      'collect-sentences',
      'deep-reading-notes',
      'collect-vocabulary',
      'read-the-article',
      'key-vocabulary',
      'before-you-read',
    ];
    const response = await PUT(putRequest({ ...baseLesson, section_order: full }), context());
    expect(response.status).toBe(200);
    expect(JSON.parse(await readLessonBytes()).section_order).toEqual(full);
  });

  it('rejects bad values with 400 and leaves the file unchanged (U3)', async () => {
    const badBodies: unknown[] = [
      { ...baseLesson, section_order: ['intro'] },
      { ...baseLesson, section_order: ['crossword', 'crossword'] },
      { ...baseLesson, section_order: [] },
      { ...baseLesson, section_order: ['constructor'] },
      { ...baseLesson, section_order: ['__proto__'] },
      { ...baseLesson, section_order: 'crossword' },
      { ...baseLesson, section_order: null },
      {
        ...baseLesson,
        section_order: [
          'before-you-read',
          'key-vocabulary',
          'read-the-article',
          'collect-vocabulary',
          'deep-reading-notes',
          'collect-sentences',
          'comprehension-check',
          'short-answer',
          'vocabulary-practice',
          'sentence-practice',
          'writing-practice',
          'language-questions',
          'lesson-reflection',
          'crossword',
          'word-search',
          'crossword',
        ],
      },
    ];
    expect(badBodies.length).toBeGreaterThan(0);
    const before = await readLessonBytes();
    for (const body of badBodies) {
      const response = await PUT(putRequest(body), context());
      expect(response.status).toBe(400);
      const data = await response.json();
      expect(typeof data.error).toBe('string');
      expect(Array.isArray(data.details)).toBe(true);
      expect(data.details.length).toBeGreaterThan(0);
      expect(data.details[0].path[0]).toBe('section_order');
      expect(await readLessonBytes()).toBe(before);
    }
  });

  it('removes the key on a body without it (U4)', async () => {
    await writeLessonFile({ ...baseLesson, section_order: VALID_ORDER });
    const response = await PUT(putRequest({ ...baseLesson }), context());
    expect(response.status).toBe(200);
    const stored = JSON.parse(await readLessonBytes());
    expect('section_order' in stored).toBe(false);
  });

  it('blocks a lesson id outside the project and an unknown project (U5)', async () => {
    const before = await fs.readdir(root);
    const escapeResponse = await PUT(
      putRequest({ ...baseLesson, section_order: VALID_ORDER }),
      context(PROJECT, '../../escape')
    );
    expect(escapeResponse.status).toBeGreaterThanOrEqual(400);
    expect(await fs.readdir(root)).toEqual(before);
    await expect(fs.access(path.join(root, 'escape.json'))).rejects.toThrow();

    const unknownResponse = await PUT(
      putRequest({ ...baseLesson, section_order: VALID_ORDER }),
      context('no-such-project', LESSON)
    );
    expect(unknownResponse.status).toBeGreaterThanOrEqual(400);
    expect(await fs.readdir(root)).toEqual(before);
  });

  it('blocks the write under the cutover guard and allows it after (U6)', async () => {
    const before = await readLessonBytes();
    vi.stubEnv('WORKBOOKS_READ_ONLY', '1');
    const blocked = await PUT(
      putRequest({ ...baseLesson, section_order: VALID_ORDER }),
      context()
    );
    expect(blocked.status).toBeGreaterThanOrEqual(400);
    expect(await readLessonBytes()).toBe(before);

    vi.stubEnv('WORKBOOKS_READ_ONLY', '');
    const allowed = await PUT(
      putRequest({ ...baseLesson, section_order: VALID_ORDER }),
      context()
    );
    expect(allowed.status).toBe(200);
    expect(JSON.parse(await readLessonBytes()).section_order).toEqual(VALID_ORDER);
  });

  it('answers non-2xx on malformed JSON and leaves the file unchanged (U7)', async () => {
    const before = await readLessonBytes();
    const response = await PUT(malformedRequest(), context());
    expect(response.status).toBeGreaterThanOrEqual(400);
    expect(await readLessonBytes()).toBe(before);
  });

  it('strips an extra key and keeps the list (U8)', async () => {
    const response = await PUT(
      putRequest({ ...baseLesson, section_order: VALID_ORDER, evil: 'x' }),
      context()
    );
    expect(response.status).toBe(200);
    const stored = JSON.parse(await readLessonBytes());
    expect(stored.section_order).toEqual(VALID_ORDER);
    expect('evil' in stored).toBe(false);
  });
});
