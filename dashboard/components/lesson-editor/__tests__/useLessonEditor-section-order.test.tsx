import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useLessonEditor, type UseLessonEditorParams } from '../useLessonEditor';
import type { WorkbookLesson } from '@/lib/workbook-schema';

/**
 * Guard tests of the `section_order` preview and save flow (track
 * advanced_layout_component_customization_20260408). The hook is unchanged in
 * Phase 4, so this file passes at the base. Group UI6 of
 * `test-strategy.md` 7.6.
 */

const params: UseLessonEditorParams = {
  projectId: 'proj%201',
  lessonId: 'less%201',
  decodedProjectId: 'proj 1',
  decodedLessonId: 'less 1',
};

const baseLesson = {
  lesson_title: 'The Library Map',
  vocabulary: [{ word: 'map', definition: 'a drawing of a place' }],
  article_paragraphs: [{ number: 1, text: 'The map shows the library.' }],
  comprehension_questions: [
    { number: 1, question: 'What does the map show?', options: ['A', 'B'] },
  ],
  short_answer_question: 'Describe the map.',
  writing_prompt: 'Write about a map.',
};

const LIST: NonNullable<WorkbookLesson['section_order']> = [
  'read-the-article',
  'crossword',
  'before-you-read',
];

const LIST_TWO: NonNullable<WorkbookLesson['section_order']> = [
  'lesson-reflection',
  'word-search',
];

type PendingCall = {
  resolve: (value: unknown) => void;
  reject: (reason: unknown) => void;
};

function deferred() {
  let resolve!: (value: unknown) => void;
  const promise = new Promise((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

async function flush() {
  await act(async () => {});
}

function abortError(): Error {
  const error = new Error('The operation was aborted.');
  error.name = 'AbortError';
  return error;
}

let fetchMock: ReturnType<typeof vi.fn>;
let pendingRenders: PendingCall[];

function routeFetch(input: unknown, init?: { method?: string; body?: string; signal?: AbortSignal }) {
  const url = String(input);
  if (url === '/api/render') {
    return new Promise((resolve, reject) => {
      const signal = init?.signal;
      if (signal?.aborted) {
        reject(abortError());
        return;
      }
      signal?.addEventListener('abort', () => {
        reject(abortError());
      });
      pendingRenders.push({ resolve, reject });
    });
  }
  if (init?.method === 'PUT') {
    return Promise.resolve({ ok: true, json: async () => ({}) });
  }
  throw new Error(`unexpected fetch ${url}`);
}

function renderCalls(): Array<{ lesson: Record<string, unknown>; projectId: string }> {
  return fetchMock.mock.calls
    .filter((call) => String(call[0]) === '/api/render')
    .map((call) => JSON.parse((call[1] as { body: string }).body));
}

beforeEach(() => {
  pendingRenders = [];
  fetchMock = vi.fn();
  global.fetch = fetchMock as unknown as typeof fetch;
  fetchMock.mockImplementation(routeFetch);
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

async function mountLoadedLesson(overrides: Record<string, unknown> = {}) {
  const { promise, resolve } = deferred();
  fetchMock.mockReturnValueOnce(promise);
  const rendered = renderHook(() => useLessonEditor(params));
  await act(async () => {
    resolve({ ok: true, json: async () => ({ ...baseLesson, ...overrides }) });
  });
  return rendered;
}

async function resolveRender(index: number, html: string) {
  await act(async () => {
    pendingRenders[index].resolve({ ok: true, json: async () => ({ html }) });
  });
}

describe('useLessonEditor section_order (UI6)', () => {
  it('renders the preview once at 500 ms and not at 499 ms (UI6a)', async () => {
    const { result } = await mountLoadedLesson();
    fetchMock.mockClear();

    act(() => {
      result.current.setShowPreview(true);
    });
    act(() => {
      result.current.setLessonField('section_order', LIST);
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(499);
    });
    expect(fetchMock).not.toHaveBeenCalled();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const bodies = renderCalls();
    expect(bodies.length).toBe(1);
    expect(bodies[0].lesson.section_order).toEqual([
      'read-the-article',
      'crossword',
      'before-you-read',
    ]);
  });

  it('merges two quick changes into one call with the second list (UI6b)', async () => {
    const { result } = await mountLoadedLesson();
    fetchMock.mockClear();

    act(() => {
      result.current.setShowPreview(true);
    });
    act(() => {
      result.current.setLessonField('section_order', LIST);
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(300);
    });
    act(() => {
      result.current.setLessonField('section_order', LIST_TWO);
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(499);
    });
    expect(fetchMock).not.toHaveBeenCalled();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(renderCalls()[0].lesson.section_order).toEqual([
      'lesson-reflection',
      'word-search',
    ]);
  });

  it('aborts the in-flight preview on a new change (UI6c)', async () => {
    const { result } = await mountLoadedLesson();
    fetchMock.mockClear();

    act(() => {
      result.current.setShowPreview(true);
    });
    act(() => {
      result.current.setLessonField('section_order', LIST);
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const firstSignal = (fetchMock.mock.calls[0][1] as { signal: AbortSignal }).signal;
    expect(firstSignal.aborted).toBe(false);

    act(() => {
      result.current.setLessonField('section_order', LIST_TWO);
    });
    expect(firstSignal.aborted).toBe(true);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    await resolveRender(1, '<p>second preview</p>');
    expect(result.current.previewHtml).toBe('<p>second preview</p>');
    expect(renderCalls()[1].lesson.section_order).toEqual([
      'lesson-reflection',
      'word-search',
    ]);
  });

  it('leaves no section_order key in the preview body after a reset (UI6d)', async () => {
    const { result } = await mountLoadedLesson();
    fetchMock.mockClear();

    act(() => {
      result.current.setShowPreview(true);
    });
    act(() => {
      result.current.setLessonField('section_order', LIST);
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });
    await resolveRender(0, '<p>first preview</p>');

    act(() => {
      result.current.setLessonField('section_order', undefined);
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect('section_order' in renderCalls()[1].lesson).toBe(false);
  });

  it('makes no render call when the preview is closed (UI6e)', async () => {
    const { result } = await mountLoadedLesson();
    fetchMock.mockClear();

    act(() => {
      result.current.setLessonField('section_order', LIST);
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(600);
    });
    expect(renderCalls().length).toBe(0);
  });

  it('sends the new order on save (UI6f)', async () => {
    const { result } = await mountLoadedLesson();
    fetchMock.mockClear();

    act(() => {
      result.current.setLessonField('section_order', LIST);
    });
    act(() => {
      result.current.validateAndSave();
    });
    await flush();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/projects/proj%201/lessons/less%201',
      expect.objectContaining({ method: 'PUT' })
    );
    const body = JSON.parse((fetchMock.mock.calls[0][1] as { body: string }).body);
    expect(body.section_order).toEqual([
      'read-the-article',
      'crossword',
      'before-you-read',
    ]);
  });

  it('sends no key on an untouched save (UI6g)', async () => {
    const { result } = await mountLoadedLesson();
    fetchMock.mockClear();

    act(() => {
      result.current.validateAndSave();
    });
    await flush();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const body = JSON.parse((fetchMock.mock.calls[0][1] as { body: string }).body);
    expect('section_order' in body).toBe(false);
  });

  it('sends no key when a reset follows a change (UI6h)', async () => {
    const { result } = await mountLoadedLesson();
    fetchMock.mockClear();

    act(() => {
      result.current.setLessonField('section_order', LIST);
    });
    act(() => {
      result.current.setLessonField('section_order', undefined);
    });
    act(() => {
      result.current.validateAndSave();
    });
    await flush();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const body = JSON.parse((fetchMock.mock.calls[0][1] as { body: string }).body);
    expect('section_order' in body).toBe(false);
  });

  it('sends nothing for a bad value and records a section_order error (UI6i)', async () => {
    const badValues: unknown[] = [['intro'], ['crossword', 'crossword'], []];
    expect(badValues.length).toBeGreaterThan(0);
    for (const bad of badValues) {
      const { result, unmount } = await mountLoadedLesson();
      fetchMock.mockClear();
      act(() => {
        (result.current.setLessonField as (field: string, value: unknown) => void)(
          'section_order',
          bad
        );
      });
      act(() => {
        result.current.validateAndSave();
      });
      await flush();
      expect(fetchMock).not.toHaveBeenCalled();
      const keys = Object.keys(result.current.errors);
      expect(keys.some((key) => key.startsWith('section_order'))).toBe(true);
      unmount();
    }
  });

  it('keeps a loaded order on the lesson (UI6j)', async () => {
    const { result } = await mountLoadedLesson({ section_order: LIST });
    expect(result.current.lesson.section_order).toEqual([
      'read-the-article',
      'crossword',
      'before-you-read',
    ]);
  });
});
