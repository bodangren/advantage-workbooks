import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, within, act } from '@testing-library/react';
import LessonEditor from '../page';
import { drag } from '../../../../../../__tests__/fixtures/section-builder-dnd';

/**
 * Page wiring tests of the Section Builder (track
 * advanced_layout_component_customization_20260408). The page does not render
 * the builder yet, so rows P1, P2, P4, and P5 fail and row P3 passes at the
 * base. Group UI10, rows P1 to P5, of `test-strategy.md` 7.6.
 */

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
};

const DEFAULT_IDS = [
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

let fetchMock: ReturnType<typeof vi.fn>;
let puts: unknown[];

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

/** Renders the page and waits for the Save button. The builder may be absent. */
async function mountPage() {
  render(<LessonEditor params={makeParams()} />);
  await screen.findByRole('button', { name: /Save Changes/ });
}

function activeIds(): Array<string | null> {
  return within(screen.getByTestId('active-sections'))
    .getAllByTestId('section-card')
    .map((card) => card.getAttribute('data-section-id'));
}

function cardElement(id: string): HTMLElement {
  const cards = within(screen.getByTestId('active-sections')).getAllByTestId('section-card');
  const found = cards.find((card) => card.getAttribute('data-section-id') === id);
  if (!found) {
    throw new Error(`card not found: ${id}`);
  }
  return found;
}

function paletteElement(id: string): HTMLElement {
  const items = within(screen.getByTestId('available-sections')).getAllByTestId('palette-item');
  const found = items.find((item) => item.getAttribute('data-section-id') === id);
  if (!found) {
    throw new Error(`palette item not found: ${id}`);
  }
  return found;
}

async function saveChanges() {
  fireEvent.click(screen.getByRole('button', { name: /Save Changes/ }));
  await act(async () => {});
  await act(async () => {});
}

describe('lesson page section builder (UI10)', () => {
  it('shows the 13 defaults with no saved order (P1)', async () => {
    await mountPage();
    expect(activeIds()).toEqual(DEFAULT_IDS);
    expect(
      within(screen.getByTestId('available-sections'))
        .getAllByTestId('palette-item')
        .map((item) => item.getAttribute('data-section-id'))
    ).toEqual(['crossword', 'word-search']);
    expect(fetchMock).toHaveBeenCalledWith(LESSON_URL);
    expect(puts.length).toBe(0);
  });

  it('sends the dragged order on save (P2)', async () => {
    await mountPage();
    drag(cardElement('lesson-reflection'), cardElement('before-you-read'));
    expect(puts.length).toBe(0);
    await saveChanges();
    expect(puts.length).toBe(1);
    const body = puts[0] as Record<string, unknown>;
    expect(body.section_order).toEqual([
      'lesson-reflection',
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
    ]);
  });

  it('sends no key on an untouched save (P3)', async () => {
    await mountPage();
    await saveChanges();
    expect(puts.length).toBe(1);
    expect('section_order' in (puts[0] as Record<string, unknown>)).toBe(false);
  });

  it('sends a palette insert and a trash removal on save (P4)', async () => {
    await mountPage();
    drag(paletteElement('crossword'), cardElement('short-answer'));
    const writingCard = cardElement('writing-practice');
    fireEvent.click(within(writingCard).getByRole('button', { name: 'Remove Writing Practice' }));
    await saveChanges();
    expect(puts.length).toBe(1);
    const body = puts[0] as Record<string, unknown>;
    expect(body.section_order).toEqual([
      'before-you-read',
      'key-vocabulary',
      'read-the-article',
      'collect-vocabulary',
      'deep-reading-notes',
      'collect-sentences',
      'comprehension-check',
      'crossword',
      'short-answer',
      'vocabulary-practice',
      'sentence-practice',
      'language-questions',
      'lesson-reflection',
    ]);
  });

  it('sends no key after reset then save (P5)', async () => {
    await mountPage();
    drag(cardElement('lesson-reflection'), cardElement('before-you-read'));
    fireEvent.click(screen.getByRole('button', { name: 'Reset to default' }));
    expect(activeIds()).toEqual(DEFAULT_IDS);
    await saveChanges();
    expect(puts.length).toBe(1);
    expect('section_order' in (puts[0] as Record<string, unknown>)).toBe(false);
  });
});
