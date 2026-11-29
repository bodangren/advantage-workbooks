import { describe, expect, it } from 'vitest';
import { generateStandaloneHtml } from '../html-exporter';
import { fullLesson, makeProjectMeta, secondLesson } from './fixtures/digital-lessons';
import { loadPage, must } from './fixtures/load-page';

/**
 * Tap-path guards (P1 to P5) in a two-lesson document. Every interaction uses
 * click and pointer events only. No HTML5 drag event is dispatched, so this
 * file proves the tap fallback on its own.
 */

type AnyElement = any;
type AnyWindow = any;

function renderTwo(): string {
  return generateStandaloneHtml([fullLesson, secondLesson], makeProjectMeta());
}

function word(doc: Document, number: number): AnyElement {
  return must(doc, `#lesson-2 .match-word[data-number="${number}"]`);
}

function definition(doc: Document, letter: string): AnyElement {
  return must(doc, `#lesson-2 .match-definition[data-letter="${letter}"]`);
}

function tapTouch(element: AnyElement, window: AnyWindow): void {
  for (const type of ['pointerdown', 'pointerup', 'click']) {
    const event = type === 'click'
      ? new window.MouseEvent('click', { bubbles: true, cancelable: true })
      : new window.Event(type, { bubbles: true, cancelable: true });
    if (type !== 'click') {
      Object.defineProperty(event, 'pointerType', { value: 'touch' });
    }
    element.dispatchEvent(event);
  }
}

describe('html-exporter tap path', () => {
  it('P1: clicking a word then its definition pairs them in lesson 2 only', () => {
    const page = loadPage(renderTwo());
    try {
      expect(page.errors).toEqual([]);
      word(page.document, 1).click();
      definition(page.document, 'b').click();
      expect(word(page.document, 1).classList.contains('matched')).toBe(true);
      expect(definition(page.document, 'b').classList.contains('matched')).toBe(true);
      expect(word(page.document, 1).getAttribute('aria-pressed')).toBe('false');
      expect(definition(page.document, 'b').getAttribute('aria-pressed')).toBe('false');
      for (const card of Array.from(page.document.querySelectorAll('#lesson-1 .match-word, #lesson-1 .match-definition'))) {
        for (const state of ['matched', 'wrong', 'paired', 'selected']) {
          expect((card as AnyElement).classList.contains(state), state).toBe(false);
        }
      }
    } finally {
      page.close();
    }
  });

  it('P2: a touch pointer sequence pairs the cards once', () => {
    const page = loadPage(renderTwo());
    try {
      expect(page.errors).toEqual([]);
      tapTouch(word(page.document, 2), page.window);
      tapTouch(definition(page.document, 'c'), page.window);
      expect(word(page.document, 2).classList.contains('matched')).toBe(true);
      expect(definition(page.document, 'c').classList.contains('matched')).toBe(true);
      expect(word(page.document, 2).getAttribute('aria-pressed')).toBe('false');
      expect(definition(page.document, 'c').getAttribute('aria-pressed')).toBe('false');
    } finally {
      page.close();
    }
  });

  it('P3: a wrong pair flashes for 1500 ms and resets while a matched pair stays matched', () => {
    const page = loadPage(renderTwo());
    try {
      expect(page.errors).toEqual([]);
      word(page.document, 3).click();
      definition(page.document, 'a').click();
      expect(word(page.document, 3).classList.contains('matched')).toBe(true);

      word(page.document, 1).click();
      definition(page.document, 'c').click();
      expect(word(page.document, 1).classList.contains('wrong')).toBe(true);
      expect(definition(page.document, 'c').classList.contains('wrong')).toBe(true);
      expect(page.timers.length).toBe(1);
      expect(page.timers[0].delay).toBe(1500);

      page.runTimers();
      expect(word(page.document, 1).classList.contains('wrong')).toBe(false);
      expect(definition(page.document, 'c').classList.contains('wrong')).toBe(false);
      expect(word(page.document, 3).classList.contains('matched')).toBe(true);
      expect(definition(page.document, 'a').classList.contains('matched')).toBe(true);
    } finally {
      page.close();
    }
  });

  it('P4: Submit in lesson 2 scores lesson 2 and leaves lesson 1 hidden', () => {
    const page = loadPage(renderTwo());
    try {
      expect(page.errors).toEqual([]);
      (must(page.document, '#lesson-2 .submit-button') as AnyElement).click();
      expect(must(page.document, '#lesson-2 .score-box').textContent ?? '').toMatch(/^Score: \d+ \/ \d+$/);
      expect((must(page.document, '#lesson-1 .score-box') as AnyElement).hidden).toBe(true);
    } finally {
      page.close();
    }
  });
});
