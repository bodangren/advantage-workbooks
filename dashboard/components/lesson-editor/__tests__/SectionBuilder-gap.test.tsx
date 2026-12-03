import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useState } from 'react';
import { render, screen, fireEvent, within, act } from '@testing-library/react';
import { SectionBuilder } from '../SectionBuilder';
import { LESSON_SECTION_IDS } from '@/lib/workbook-schema';
import {
  drag,
  isValidOrder,
} from '../../../__tests__/fixtures/section-builder-dnd';
import LessonEditor from '../../../app/projects/[projectId]/lessons/[lessonId]/page';

/**
 * Gap tests of the Section Builder (track
 * advanced_layout_component_customization_20260408, remediation round r5). The stored
 * `section_order` can be any JSON value, because the GET route returns unvalidated data.
 * The builder must survive such a value and hand a corrected array back to the page.
 */

type LessonSectionId = (typeof LESSON_SECTION_IDS)[number];

/** The 13 default ids, written by hand. */
const DEFAULT_IDS: LessonSectionId[] = [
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
];

/** The list after a drag of read-the-article onto before-you-read, written by hand. */
const DRAGGED: LessonSectionId[] = [
  'read-the-article',
  'before-you-read',
  'key-vocabulary',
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
];

/** The list after the trash click on lesson-reflection, written by hand. */
const AFTER_TRASH: LessonSectionId[] = [
  'read-the-article',
  'before-you-read',
  'key-vocabulary',
  'collect-vocabulary',
  'deep-reading-notes',
  'collect-sentences',
  'comprehension-check',
  'short-answer',
  'vocabulary-practice',
  'sentence-practice',
  'writing-practice',
  'language-questions',
];

/** The list after the trash click on lesson-reflection before any drag, written by hand. */
const AFTER_TRASH_FIRST: LessonSectionId[] = [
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
];

const allMocks: Array<ReturnType<typeof vi.fn>> = [];

afterEach(() => {
  for (const mock of allMocks) {
    for (const call of mock.mock.calls) {
      expect(isValidOrder(call[0])).toBe(true);
    }
  }
  allMocks.length = 0;
});

interface EchoingProps {
  /** The stored value that the page would hand to the builder. */
  initial: unknown;
  /** Records every emission of the builder. */
  onCall: (next: unknown) => void;
}

/**
 * A parent that echoes every emission back into the `section_order` prop, the way
 * the lesson editor page does.
 * @param props The stored value and the emission recorder.
 * @returns The Section Builder with the echoing parent.
 */
function EchoingParent({ initial, onCall }: EchoingProps) {
  const [order, setOrder] = useState<unknown>(initial);
  const handleChange = (next: LessonSectionId[] | undefined) => {
    onCall(next);
    if (next !== undefined) setOrder(next);
  };
  return (
    <SectionBuilder
      section_order={order as readonly LessonSectionId[]}
      onChange={handleChange}
    />
  );
}

/** The ids of the active cards, in document order. */
function activeIds(): string[] {
  return within(screen.getByTestId('active-sections'))
    .getAllByTestId('section-card')
    .map((card) => card.getAttribute('data-section-id') ?? '');
}

/** One active card by its id. */
function cardElement(id: string): HTMLElement {
  const cards = within(screen.getByTestId('active-sections')).getAllByTestId('section-card');
  const found = cards.find((card) => card.getAttribute('data-section-id') === id);
  if (!found) {
    throw new Error(`card not found: ${id}`);
  }
  return found;
}

/** One palette item by its id. */
function paletteElement(id: string): HTMLElement {
  const items = within(screen.getByTestId('available-sections')).getAllByTestId('palette-item');
  const found = items.find((item) => item.getAttribute('data-section-id') === id);
  if (!found) {
    throw new Error(`palette item not found: ${id}`);
  }
  return found;
}

/**
 * Mounts the echoing parent with a malformed stored value, drags one card, removes one
 * card, and checks that every emission is the hand-built literal.
 * @param value The stored value that is not a list of ids.
 * @returns Nothing.
 */
function expectDragThenTrash(value: unknown): void {
  const onCall = vi.fn();
  allMocks.push(onCall);
  const view = render(<EchoingParent initial={value} onCall={onCall} />);
  expect(activeIds()).toEqual(DEFAULT_IDS);
  expect(() => {
    drag(cardElement('read-the-article'), cardElement('before-you-read'));
  }).not.toThrow();
  expect(onCall.mock.calls.length).toBe(1);
  expect(onCall.mock.calls[0][0]).toEqual(DRAGGED);
  expect(activeIds()).toEqual(DRAGGED);
  expect(() => {
    fireEvent.click(within(cardElement('lesson-reflection')).getByRole('button'));
  }).not.toThrow();
  expect(onCall.mock.calls.length).toBe(2);
  expect(onCall.mock.calls[1][0]).toEqual(AFTER_TRASH);
  expect(activeIds()).toEqual(AFTER_TRASH);
  view.unmount();
}

/**
 * Mounts the echoing parent with a malformed stored value, removes one card, drags one
 * card, and checks that every emission is the hand-built literal. The first emission
 * holds 12 ids, so a stored value of 12 characters crashes a comparison that reads the
 * length of the stored value.
 * @param value The stored value that is not a list of ids.
 * @returns Nothing.
 */
function expectTrashThenDrag(value: unknown): void {
  const onCall = vi.fn();
  allMocks.push(onCall);
  const view = render(<EchoingParent initial={value} onCall={onCall} />);
  expect(activeIds()).toEqual(DEFAULT_IDS);
  expect(() => {
    fireEvent.click(within(cardElement('lesson-reflection')).getByRole('button'));
  }).not.toThrow();
  expect(onCall.mock.calls.length).toBe(1);
  expect(onCall.mock.calls[0][0]).toEqual(AFTER_TRASH_FIRST);
  expect(activeIds()).toEqual(AFTER_TRASH_FIRST);
  expect(() => {
    drag(cardElement('read-the-article'), cardElement('before-you-read'));
  }).not.toThrow();
  expect(onCall.mock.calls.length).toBe(2);
  expect(onCall.mock.calls[1][0]).toEqual(AFTER_TRASH);
  expect(activeIds()).toEqual(AFTER_TRASH);
  view.unmount();
}

describe('SectionBuilder malformed stored order (gap)', () => {
  it('echoes a corrected order back after a drag and a trash click with a 13-character string', () => {
    expectDragThenTrash('not-an-array!');
  });

  it('echoes a corrected order back after a trash click and a drag with a 12-character string', () => {
    expectTrashThenDrag('not-an-array');
  });

  it('survives a number', () => {
    expectTrashThenDrag(42);
  });

  it('survives an object', () => {
    expectTrashThenDrag({ order: 1 });
  });

  it('survives an object whose length matches the order', () => {
    expectTrashThenDrag({ length: 12 });
  });

  it('survives null', () => {
    expectTrashThenDrag(null);
  });

  it('survives an array that holds a non-string', () => {
    const onCall = vi.fn();
    allMocks.push(onCall);
    render(<EchoingParent initial={['crossword', 7]} onCall={onCall} />);
    expect(activeIds()).toEqual(['crossword']);
    expect(() => {
      drag(paletteElement('read-the-article'), cardElement('crossword'));
    }).not.toThrow();
    expect(onCall.mock.calls.length).toBe(1);
    expect(onCall.mock.calls[0][0]).toEqual(['read-the-article', 'crossword']);
    expect(() => {
      fireEvent.click(within(cardElement('crossword')).getByRole('button'));
    }).not.toThrow();
    expect(onCall.mock.calls.length).toBe(2);
    expect(onCall.mock.calls[1][0]).toEqual(['read-the-article']);
  });
});

const LESSON_URL = '/api/projects/p4-proj/lessons/lesson-a';

const pageLesson = {
  lesson_title: 'Builder Page Lesson',
  vocabulary: [{ word: 'map', definition: 'a drawing of a place' }],
  article_paragraphs: [{ number: 1, text: 'The map shows the library.' }],
  comprehension_questions: [
    { number: 1, question: 'What does the map show?', options: ['North', 'South'] },
  ],
  short_answer_question: 'Describe the map.',
  writing_prompt: 'Write about a map.',
  section_order: 'not-an-array!',
};

let fetchMock: ReturnType<typeof vi.fn>;
let puts: unknown[];

/** The params promise of the page route. */
function makeParams() {
  const value = { projectId: 'p4-proj', lessonId: 'lesson-a' };
  const pending = Promise.resolve(value) as Promise<typeof value> & {
    status?: string;
    value?: unknown;
  };
  pending.status = 'fulfilled';
  pending.value = value;
  return pending as Promise<typeof value>;
}

/** The fetch mock of the page route. */
function routeFetch(input: unknown, init?: { method?: string; body?: string }) {
  const url = String(input);
  if (url === LESSON_URL && (!init?.method || init.method === 'GET')) {
    return Promise.resolve({ ok: true, json: async () => ({ ...pageLesson }) });
  }
  if (url === LESSON_URL && init?.method === 'PUT') {
    puts.push(JSON.parse(init.body ?? '{}'));
    return Promise.resolve({ ok: true, json: async () => ({}) });
  }
  if (url === '/api/render') {
    return Promise.resolve({ ok: true, json: async () => ({ html: '<div>preview</div>' }) });
  }
  throw new Error(`unexpected fetch ${url}`);
}

beforeEach(() => {
  puts = [];
  fetchMock = vi.fn();
  global.fetch = fetchMock as unknown as typeof fetch;
  fetchMock.mockImplementation(routeFetch);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('lesson page with a malformed stored order (gap)', () => {
  it('saves the corrected array', async () => {
    render(<LessonEditor params={makeParams()} />);
    await screen.findByRole('button', { name: /Save Changes/ });
    expect(activeIds()).toEqual(DEFAULT_IDS);
    expect(() => {
      drag(cardElement('read-the-article'), cardElement('before-you-read'));
    }).not.toThrow();
    expect(puts.length).toBe(0);
    fireEvent.click(screen.getByRole('button', { name: /Save Changes/ }));
    await act(async () => {});
    await act(async () => {});
    expect(puts.length).toBe(1);
    const body = puts[0] as Record<string, unknown>;
    expect(body.section_order).toEqual(DRAGGED);
  });
});
