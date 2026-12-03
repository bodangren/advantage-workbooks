import { describe, it, expect, vi, afterEach } from 'vitest';
import { useState } from 'react';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { SectionBuilder } from '../SectionBuilder';
import { LESSON_SECTION_IDS } from '@/lib/workbook-schema';
import {
  NEW_TITLES,
  titleOf,
  REORDER,
  VARIANTS,
} from '../../../__tests__/fixtures/section-order-render-lessons';
import {
  sectionTitles,
  clean,
} from '../../../__tests__/fixtures/section-order-html';
import { renderLessonTemplate } from '@/lib/template-renderer';
import {
  makeTransfer,
  garbageTransfer,
  drag,
  dropOnly,
  isValidOrder,
} from '../../../__tests__/fixtures/section-builder-dnd';

/**
 * Red tests of the Section Builder (track
 * advanced_layout_component_customization_20260408). The component does not
 * exist yet, so this file fails at the unresolved import. Groups UI1, UI1h,
 * UI2, UI3, UI4, UI5, UI8, and UI9 of `test-strategy.md` 7.6.
 */

type LessonSectionId = (typeof LESSON_SECTION_IDS)[number];

type BuilderProps = {
  section_order?: readonly LessonSectionId[];
  onChange: (next: LessonSectionId[] | undefined) => void;
};

const READ_THE_ARTICLE = 'read-the-article';
const COMPREHENSION_CHECK = 'comprehension-check';
const SHORT_ANSWER = 'short-answer';
const WRITING_PRACTICE = 'writing-practice';
const LESSON_REFLECTION = 'lesson-reflection';

const FIVE: LessonSectionId[] = [
  READ_THE_ARTICLE,
  COMPREHENSION_CHECK,
  SHORT_ANSWER,
  WRITING_PRACTICE,
  LESSON_REFLECTION,
];

/** The 13 default ids in order, written by hand. */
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

/** The 15 known ids in canonical order, written by hand. */
const ALL_IDS: LessonSectionId[] = [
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

/** Recursively freezes a prop value, so a mutation of the prop throws. */
function frozen<T>(value: T): T {
  if (Array.isArray(value)) {
    for (const item of value) {
      if (typeof item === 'object' && item !== null) {
        frozen(item);
      }
    }
    Object.freeze(value);
  }
  return value;
}

function renderBuilder(props: { section_order?: readonly LessonSectionId[] }) {
  const onChange = vi.fn();
  allMocks.push(onChange);
  const view = render(
    <SectionBuilder section_order={frozen(props.section_order)} onChange={onChange} />
  );
  return { onChange, ...view };
}

function activeColumn(): HTMLElement {
  return screen.getByTestId('active-sections');
}

function activeIds(): Array<string | null> {
  return within(activeColumn())
    .getAllByTestId('section-card')
    .map((card) => card.getAttribute('data-section-id'));
}

function paletteIds(): Array<string | null> {
  return within(screen.getByTestId('available-sections'))
    .queryAllByTestId('palette-item')
    .map((item) => item.getAttribute('data-section-id'));
}

function cardLabels(): string[] {
  return within(activeColumn())
    .getAllByTestId('section-card')
    .map((card) => clean(card.textContent));
}

function cardElement(id: string): HTMLElement {
  const cards = within(activeColumn()).getAllByTestId('section-card');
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

describe('SectionBuilder lists (UI1)', () => {
  it('renders the given order and the other ids in the palette', () => {
    renderBuilder({ section_order: [COMPREHENSION_CHECK, 'before-you-read', 'crossword'] });
    expect(activeIds()).toEqual(['comprehension-check', 'before-you-read', 'crossword']);
    expect(paletteIds()).toEqual([
      'key-vocabulary',
      'read-the-article',
      'collect-vocabulary',
      'deep-reading-notes',
      'collect-sentences',
      'short-answer',
      'vocabulary-practice',
      'sentence-practice',
      'writing-practice',
      'language-questions',
      'lesson-reflection',
      'word-search',
    ]);
    for (const card of within(activeColumn()).getAllByTestId('section-card')) {
      expect(card).toHaveAttribute('draggable', 'true');
    }
  });

  it('shows the 13 default ids with no prop and two palette items', () => {
    renderBuilder({});
    expect(activeIds()).toEqual(DEFAULT_IDS);
    expect(paletteIds()).toEqual(['crossword', 'word-search']);
  });

  it('shows 15 cards and no palette item for the full reversed list', () => {
    renderBuilder({
      section_order: [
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
      ],
    });
    expect(activeIds()).toEqual([...ALL_IDS].reverse());
    expect(paletteIds()).toEqual([]);
  });

  it('labels every card with its secondary title', () => {
    renderBuilder({ section_order: [...ALL_IDS].reverse() });
    const cards = within(activeColumn()).getAllByTestId('section-card');
    expect(cards.length).toBe(15);
    expect(cards.length).toBeGreaterThan(0);
    for (const card of cards) {
      const id = card.getAttribute('data-section-id') ?? '';
      expect(clean(card.textContent)).toBe(titleOf('secondary', id));
    }
  });

  it('keeps no id in both columns', () => {
    renderBuilder({ section_order: [COMPREHENSION_CHECK, 'before-you-read', 'crossword'] });
    const active = new Set(activeIds());
    const palette = new Set(paletteIds());
    expect(active.size).toBeGreaterThan(0);
    for (const id of palette) {
      expect(active.has(id)).toBe(false);
    }
  });

  it('emits nothing on mount or on a rerender with the same props', () => {
    const prop: LessonSectionId[] = [COMPREHENSION_CHECK, 'before-you-read'];
    const { onChange, rerender } = renderBuilder({ section_order: prop });
    rerender(<SectionBuilder section_order={prop} onChange={onChange} />);
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('SectionBuilder hostile prop (UI1h)', () => {
  it('normalizes unknown, duplicate, and prototype ids and emits nothing', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { onChange } = renderBuilder({
      section_order: ['intro', 'crossword', 'crossword', 'before-you-read', '__proto__'] as unknown as LessonSectionId[],
    });
    expect(activeIds()).toEqual(['crossword', 'before-you-read']);
    expect(onChange).not.toHaveBeenCalled();
    expect(errorSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it('falls back to the 13 defaults for an empty or fully unknown list', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const first = renderBuilder({ section_order: [] });
    expect(activeIds()).toEqual(DEFAULT_IDS);
    expect(first.onChange).not.toHaveBeenCalled();
    first.unmount();
    const second = renderBuilder({ section_order: ['intro'] as unknown as LessonSectionId[] });
    expect(activeIds()).toEqual(DEFAULT_IDS);
    expect(second.onChange).not.toHaveBeenCalled();
    expect(errorSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });
});

describe('SectionBuilder drag and drop (UI2)', () => {
  it('moves a card before the drop target', () => {
    const { onChange } = renderBuilder({ section_order: [...FIVE] });
    const flags = drag(cardElement(READ_THE_ARTICLE), cardElement(WRITING_PRACTICE), makeTransfer());
    expect(flags.overPrevented).toBe(true);
    expect(flags.dropPrevented).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toEqual([
      'comprehension-check',
      'short-answer',
      'read-the-article',
      'writing-practice',
      'lesson-reflection',
    ]);
    expect(activeIds()).toEqual([
      'comprehension-check',
      'short-answer',
      'read-the-article',
      'writing-practice',
      'lesson-reflection',
    ]);
  });

  it('moves the last card to the front', () => {
    const { onChange } = renderBuilder({ section_order: [...FIVE] });
    drag(cardElement(LESSON_REFLECTION), cardElement(COMPREHENSION_CHECK));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toEqual([
      'read-the-article',
      'lesson-reflection',
      'comprehension-check',
      'short-answer',
      'writing-practice',
    ]);
  });

  it('appends on a drop on the end zone', () => {
    const { onChange } = renderBuilder({ section_order: [...FIVE] });
    drag(cardElement(COMPREHENSION_CHECK), screen.getByTestId('active-drop-end'));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toEqual([
      'read-the-article',
      'short-answer',
      'writing-practice',
      'lesson-reflection',
      'comprehension-check',
    ]);
  });

  it('swaps two middle cards', () => {
    const { onChange } = renderBuilder({ section_order: [...FIVE] });
    drag(cardElement(WRITING_PRACTICE), cardElement(SHORT_ANSWER));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toEqual([
      'read-the-article',
      'comprehension-check',
      'writing-practice',
      'short-answer',
      'lesson-reflection',
    ]);
  });

  it('inserts a palette item before the drop target', () => {
    const { onChange } = renderBuilder({ section_order: [...FIVE] });
    drag(paletteElement('crossword'), cardElement(SHORT_ANSWER));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toEqual([
      'read-the-article',
      'comprehension-check',
      'crossword',
      'short-answer',
      'writing-practice',
      'lesson-reflection',
    ]);
    expect(activeIds()).toEqual([
      'read-the-article',
      'comprehension-check',
      'crossword',
      'short-answer',
      'writing-practice',
      'lesson-reflection',
    ]);
    expect(paletteIds()).toEqual([
      'before-you-read',
      'key-vocabulary',
      'collect-vocabulary',
      'deep-reading-notes',
      'collect-sentences',
      'vocabulary-practice',
      'sentence-practice',
      'language-questions',
      'word-search',
    ]);
  });

  it('appends a palette item dropped on the end zone', () => {
    const { onChange } = renderBuilder({ section_order: [...FIVE] });
    drag(paletteElement('word-search'), screen.getByTestId('active-drop-end'));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toEqual([
      'read-the-article',
      'comprehension-check',
      'short-answer',
      'writing-practice',
      'lesson-reflection',
      'word-search',
    ]);
  });

  it('inserts a palette item first when dropped on the first card', () => {
    const { onChange } = renderBuilder({ section_order: [...FIVE] });
    drag(paletteElement('crossword'), cardElement(READ_THE_ARTICLE));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toEqual([
      'crossword',
      'read-the-article',
      'comprehension-check',
      'short-answer',
      'writing-practice',
      'lesson-reflection',
    ]);
  });

  it('appends on a drop on the active column itself', () => {
    const { onChange } = renderBuilder({ section_order: [...FIVE] });
    const flags = drag(cardElement(COMPREHENSION_CHECK), activeColumn());
    expect(flags.overPrevented).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toEqual([
      'read-the-article',
      'short-answer',
      'writing-practice',
      'lesson-reflection',
      'comprehension-check',
    ]);
  });

  it('moves the last default card first with no prop', () => {
    const { onChange } = renderBuilder({});
    drag(cardElement(LESSON_REFLECTION), cardElement('before-you-read'));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toEqual([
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

  it('leaves the list unchanged on no-op drops', () => {
    const { onChange } = renderBuilder({ section_order: [...FIVE] });
    drag(cardElement(SHORT_ANSWER), cardElement(WRITING_PRACTICE));
    drag(cardElement(READ_THE_ARTICLE), cardElement(READ_THE_ARTICLE));
    drag(cardElement(LESSON_REFLECTION), screen.getByTestId('active-drop-end'));
    expect(onChange).not.toHaveBeenCalled();
    expect(activeIds()).toEqual([...FIVE]);
  });

  it('ignores a card dropped on the palette', () => {
    const { onChange } = renderBuilder({ section_order: [...FIVE] });
    const before = activeIds();
    drag(cardElement(READ_THE_ARTICLE), screen.getByTestId('available-sections'));
    expect(onChange).not.toHaveBeenCalled();
    expect(activeIds()).toEqual(before);
  });

  it('prevents dragover on valid targets but not on the palette', () => {
    renderBuilder({ section_order: [...FIVE] });
    for (const card of within(activeColumn()).getAllByTestId('section-card')) {
      const flags = dropOnly(card, makeTransfer());
      expect(flags.overPrevented).toBe(true);
    }
    expect(dropOnly(screen.getByTestId('active-drop-end'), makeTransfer()).overPrevented).toBe(true);
    expect(dropOnly(activeColumn(), makeTransfer()).overPrevented).toBe(true);
    expect(dropOnly(screen.getByTestId('available-sections'), makeTransfer()).overPrevented).toBe(false);
  });

  it('emits exactly once per card drop', () => {
    const { onChange } = renderBuilder({ section_order: [...FIVE] });
    const flags = drag(cardElement(READ_THE_ARTICLE), cardElement(WRITING_PRACTICE));
    expect(flags.dropPrevented).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('reads the local copy on a second drag with a fixed prop', () => {
    const { onChange } = renderBuilder({ section_order: [...FIVE] });
    drag(cardElement(READ_THE_ARTICLE), cardElement(WRITING_PRACTICE));
    expect(onChange.mock.calls[0][0]).toEqual([
      'comprehension-check',
      'short-answer',
      'read-the-article',
      'writing-practice',
      'lesson-reflection',
    ]);
    drag(cardElement(LESSON_REFLECTION), cardElement(COMPREHENSION_CHECK));
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange.mock.calls[1][0]).toEqual([
      'lesson-reflection',
      'comprehension-check',
      'short-answer',
      'read-the-article',
      'writing-practice',
    ]);
    expect(activeIds()).toEqual([
      'lesson-reflection',
      'comprehension-check',
      'short-answer',
      'read-the-article',
      'writing-practice',
    ]);
  });

  it('matches an echoing parent drag for drag', () => {
    function EchoingParent() {
      const [order, setOrder] = useState<LessonSectionId[]>([...FIVE]);
      const handleChange: BuilderProps['onChange'] = (next) => {
        if (next !== undefined) {
          setOrder(next);
        }
      };
      return <SectionBuilder section_order={order} onChange={handleChange} />;
    }
    const onChange = vi.fn();
    allMocks.push(onChange);
    render(<EchoingParent />);
    drag(cardElement(READ_THE_ARTICLE), cardElement(WRITING_PRACTICE));
    expect(activeIds()).toEqual([
      'comprehension-check',
      'short-answer',
      'read-the-article',
      'writing-practice',
      'lesson-reflection',
    ]);
    drag(cardElement(LESSON_REFLECTION), cardElement(COMPREHENSION_CHECK));
    expect(activeIds()).toEqual([
      'lesson-reflection',
      'comprehension-check',
      'short-answer',
      'read-the-article',
      'writing-practice',
    ]);
  });

  it('emits nothing on dragstart followed by dragend alone', () => {
    const { onChange } = renderBuilder({ section_order: [...FIVE] });
    const before = activeIds();
    const card = cardElement(READ_THE_ARTICLE);
    const transfer = makeTransfer();
    fireEvent.dragStart(card, { dataTransfer: transfer });
    fireEvent.dragEnd(card, { dataTransfer: transfer });
    expect(onChange).not.toHaveBeenCalled();
    expect(activeIds()).toEqual(before);
  });
});

describe('SectionBuilder trash (UI3)', () => {
  it('removes the card and emits the rest in order', () => {
    const { onChange } = renderBuilder({ section_order: [READ_THE_ARTICLE, COMPREHENSION_CHECK] });
    fireEvent.click(screen.getByRole('button', { name: 'Remove Read the Article' }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toEqual(['comprehension-check']);
    expect(activeIds()).toEqual(['comprehension-check']);
    expect(paletteIds()).toEqual([
      'before-you-read',
      'key-vocabulary',
      'read-the-article',
      'collect-vocabulary',
      'deep-reading-notes',
      'collect-sentences',
      'short-answer',
      'vocabulary-practice',
      'sentence-practice',
      'writing-practice',
      'language-questions',
      'lesson-reflection',
      'crossword',
      'word-search',
    ]);
  });

  it('disables the remove button on a lone card', () => {
    const { onChange } = renderBuilder({ section_order: [SHORT_ANSWER] });
    const button = screen.getByRole('button', { name: 'Remove Short Answer Question' });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(onChange).not.toHaveBeenCalled();
    expect(activeIds()).toEqual(['short-answer']);
  });

  it('emits the 12-id list when removing from the defaults', () => {
    const { onChange } = renderBuilder({});
    fireEvent.click(screen.getByRole('button', { name: 'Remove Short Answer Question' }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toEqual([
      'before-you-read',
      'key-vocabulary',
      'read-the-article',
      'collect-vocabulary',
      'deep-reading-notes',
      'collect-sentences',
      'comprehension-check',
      'vocabulary-practice',
      'sentence-practice',
      'writing-practice',
      'language-questions',
      'lesson-reflection',
    ]);
  });

  it('disables the last remove button with an echoing parent', () => {
    function EchoingParent() {
      const [order, setOrder] = useState<LessonSectionId[]>([...DEFAULT_IDS]);
      const handleChange: BuilderProps['onChange'] = (next) => {
        if (next !== undefined) {
          setOrder(next);
        }
      };
      return <SectionBuilder section_order={order} onChange={handleChange} />;
    }
    render(<EchoingParent />);
    for (let remaining = 13; remaining > 1; remaining -= 1) {
      const first = within(activeColumn()).getAllByTestId('section-card')[0];
      fireEvent.click(within(first).getByRole('button'));
    }
    expect(activeIds().length).toBe(1);
    const last = within(activeColumn()).getAllByTestId('section-card')[0];
    expect(within(last).getByRole('button')).toBeDisabled();
  });
});

describe('SectionBuilder reset (UI4)', () => {
  it('emits undefined and shows the defaults without a parent update', () => {
    const { onChange } = renderBuilder({
      section_order: [COMPREHENSION_CHECK, 'before-you-read', 'crossword'],
    });
    fireEvent.click(screen.getByRole('button', { name: 'Reset to default' }));
    expect(onChange.mock.calls).toEqual([[undefined]]);
    expect(activeIds()).toEqual(DEFAULT_IDS);
  });
});

describe('SectionBuilder foreign drops (UI5)', () => {
  const FOREIGN: unknown[] = [
    '',
    '<script>alert(1)</script>',
    'constructor',
    '__proto__',
    'toString',
    'Crossword',
    'crossword ',
    ' crossword',
    'crossword,word-search',
    'intro',
    '1',
    '{"id":"crossword"}',
    'https://example.com',
  ];

  it('ignores foreign payloads on the column, a card, and the end zone', () => {
    renderBuilder({ section_order: [...FIVE] });
    expect(FOREIGN.length).toBeGreaterThan(0);
    for (const value of FOREIGN) {
      const before = activeIds();
      const transfer = garbageTransfer(value);
      dropOnly(activeColumn(), transfer);
      dropOnly(cardElement(SHORT_ANSWER), transfer);
      dropOnly(screen.getByTestId('active-drop-end'), transfer);
      expect(activeIds()).toEqual(before);
    }
  });

  it('does not throw on a drop event with no dataTransfer', () => {
    const { onChange } = renderBuilder({ section_order: [...FIVE] });
    const before = activeIds();
    expect(() => {
      fireEvent.drop(cardElement(SHORT_ANSWER));
    }).not.toThrow();
    expect(onChange).not.toHaveBeenCalled();
    expect(activeIds()).toEqual(before);
  });

  it('keeps ids unique when the same drop repeats', () => {
    const { onChange } = renderBuilder({ section_order: [...FIVE] });
    const transfer = makeTransfer();
    drag(paletteElement('crossword'), cardElement(SHORT_ANSWER), transfer);
    expect(onChange).toHaveBeenCalledTimes(1);
    fireEvent.drop(cardElement(SHORT_ANSWER), { dataTransfer: transfer });
    const ids = activeIds();
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('SectionBuilder prop resync (UI8)', () => {
  it('shows a new prop value and emits nothing', () => {
    const { onChange, rerender } = renderBuilder({ section_order: [...FIVE] });
    const next: LessonSectionId[] = ['crossword', 'before-you-read'];
    rerender(<SectionBuilder section_order={frozen(next)} onChange={onChange} />);
    expect(activeIds()).toEqual(['crossword', 'before-you-read']);
    expect(paletteIds()).toEqual([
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
      'word-search',
    ]);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('falls back to the defaults when the prop becomes undefined', () => {
    const { onChange, rerender } = renderBuilder({ section_order: [...FIVE] });
    rerender(<SectionBuilder section_order={undefined} onChange={onChange} />);
    expect(activeIds()).toEqual(DEFAULT_IDS);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('keeps the local list on an equal-value prop', () => {
    const { onChange, rerender } = renderBuilder({ section_order: [...FIVE] });
    rerender(<SectionBuilder section_order={[...FIVE]} onChange={onChange} />);
    expect(activeIds()).toEqual([...FIVE]);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('keeps a user drag after a rerender with the old prop', () => {
    const { onChange, rerender } = renderBuilder({ section_order: [...FIVE] });
    drag(cardElement(READ_THE_ARTICLE), cardElement(WRITING_PRACTICE));
    expect(onChange).toHaveBeenCalledTimes(1);
    rerender(<SectionBuilder section_order={[...FIVE]} onChange={onChange} />);
    expect(activeIds()).toEqual([
      'comprehension-check',
      'short-answer',
      'read-the-article',
      'writing-practice',
      'lesson-reflection',
    ]);
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});

describe('SectionBuilder default order (UI9)', () => {
  it('matches the renderer default order and the palette labels', async () => {
    const secondary = VARIANTS.find((variant) => variant.name === 'secondary');
    if (!secondary) {
      throw new Error('secondary variant missing');
    }
    const html = await renderLessonTemplate(REORDER, secondary.options);
    const titles = sectionTitles(html);
    expect(titles.length).toBe(13);
    renderBuilder({});
    expect(cardLabels()).toEqual(titles);
    const palette = within(screen.getByTestId('available-sections'))
      .getAllByTestId('palette-item')
      .map((item) => clean(item.textContent));
    expect(palette).toEqual([NEW_TITLES.crossword, NEW_TITLES['word-search']]);
  });
});
