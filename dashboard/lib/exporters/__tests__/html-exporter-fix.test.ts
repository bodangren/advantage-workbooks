import { describe, expect, it } from 'vitest';
import { generateStandaloneHtml } from '../html-exporter';
import { getDigitalExportCss } from '../shared-styles';
import { fullLesson, makeProjectMeta, secondLesson } from './fixtures/digital-lessons';
import { loadPage, must } from './fixtures/load-page';

/**
 * Phase 2 fix round (PM cap). W1 pins the lesson boundary of the vocab-match
 * drag: a drag payload must never resolve against cards of another lesson.
 * W2 pins the sidebar navigation: a styled outer nav with touch-sized links,
 * an accessible name, a link per lesson and a back link inside each lesson.
 *
 * Guards are named `guard:` and must pass before and after the fix. The whole
 * exported document is loaded with its inline scripts, as in Task 5.
 */

type AnyElement = any;
type AnyWindow = any;

/** One parsed CSS rule, including rules nested inside a media query. */
interface CssRule {
  selector: string;
  body: string;
}

/** The match-card state classes that a drag must not change across lessons. */
const STATE_CLASSES = ['wrong', 'matched', 'paired', 'selected'];

function renderTwo(): string {
  return generateStandaloneHtml([fullLesson, secondLesson], makeProjectMeta());
}

function renderOne(): string {
  return generateStandaloneHtml([fullLesson], makeProjectMeta());
}

/**
 * Find the outer lesson nav. The per-lesson `Lesson navigation` landmark is a
 * text-only nav inside `.digital-export`, so it is not the sidebar.
 */
function lessonNav(doc: Document): AnyElement | null {
  const navs = Array.from(doc.querySelectorAll('nav'));
  return navs.find(nav =>
    !nav.closest('.digital-export') && nav.querySelector('a[href^="#lesson-"]'),
  ) ?? null;
}

/** Select a match card by its data key, never by its shuffled position. */
function card(doc: Document, lesson: number, kind: 'word' | 'definition', key: string): AnyElement {
  const attribute = kind === 'word' ? 'number' : 'letter';
  return must(doc, `#lesson-${lesson} .match-${kind}[data-${attribute}="${key}"]`);
}

/** A minimal DataTransfer, because jsdom has no DragEvent or DataTransfer. */
class DataTransferStub {
  private readonly values = new Map<string, string>();

  setData(type: string, value: string): void {
    this.values.set(type.toLowerCase(), String(value));
  }

  getData(type: string): string {
    return this.values.get(type.toLowerCase()) ?? '';
  }
}

function dragEvent(window: AnyWindow, type: string, data: DataTransferStub): Event {
  const event = new window.Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'dataTransfer', { value: data });
  return event;
}

/** Dispatch dragstart on the source and dragover then drop on the target. */
function dragDrop(source: AnyElement, target: AnyElement, window: AnyWindow): void {
  const data = new DataTransferStub();
  source.dispatchEvent(dragEvent(window, 'dragstart', data));
  target.dispatchEvent(dragEvent(window, 'dragover', data));
  target.dispatchEvent(dragEvent(window, 'drop', data));
}

/** Capture every user-visible state of one lesson's match and score area. */
function snapshotLesson(doc: Document, lesson: number): unknown {
  const section = must(doc, `#lesson-${lesson}`);
  const cards = Array.from(section.querySelectorAll('.match-word, .match-definition')).map(c => ({
    state: STATE_CLASSES.filter(name => c.classList.contains(name)),
    ariaLabel: c.getAttribute('aria-label'),
    dataPaired: c.getAttribute('data-paired'),
    dataSubmit: c.getAttribute('data-submit'),
  }));
  const scoreBox = must(section, '.score-box');
  const matchResult = must(section, '[data-match-section] .mc-result');
  return {
    cards,
    scoreHidden: scoreBox.hasAttribute('hidden'),
    scoreText: scoreBox.textContent,
    matchResultHidden: matchResult.hasAttribute('hidden'),
    matchResultText: matchResult.textContent,
  };
}

/** Extract CSS rules without losing rules nested inside a media query. */
function cssRules(css: string): CssRule[] {
  const rules: CssRule[] = [];
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const pattern = /([^{}]*)\{([^{}]*)\}/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(withoutComments)) !== null) {
    const selector = match[1].trim();
    if (selector) { rules.push({ selector, body: match[2] }); }
  }
  return rules;
}

/** Parse a declared min-height as pixels, or null when it is not declared. */
function minHeightPx(body: string): number | null {
  const match = /(?:^|;)\s*min-height:\s*(\d+(?:\.\d+)?)\s*(rem|px)\b/i.exec(body);
  if (!match) { return null; }
  const value = Number(match[1]);
  return match[2].toLowerCase() === 'rem' ? value * 16 : value;
}

describe('Phase 2 fix round: W1 drag boundary and W2 sidebar navigation', () => {
  it('W1-1: a cross-lesson drag changes nothing in the target lesson (both directions)', () => {
    // Lesson 1 word 1 is dog; lesson 2 word 1 is roof. The current handler
    // resolves the dragged data-number against the target lesson, so both
    // drops below mark a card of a lesson the student never touched.
    const forward = loadPage(renderTwo());
    try {
      expect(forward.errors, 'guard: no script errors').toEqual([]);
      const before = snapshotLesson(forward.document, 2);
      dragDrop(
        card(forward.document, 1, 'word', '1'),
        card(forward.document, 2, 'definition', 'c'),
        forward.window,
      );
      expect(snapshotLesson(forward.document, 2), 'W1-1 lesson 1 to lesson 2: no change').toEqual(before);
    } finally {
      forward.close();
    }

    const backward = loadPage(renderTwo());
    try {
      expect(backward.errors, 'guard: no script errors').toEqual([]);
      const before = snapshotLesson(backward.document, 1);
      dragDrop(
        card(backward.document, 2, 'word', '1'),
        card(backward.document, 1, 'definition', 'a'),
        backward.window,
      );
      expect(snapshotLesson(backward.document, 1), 'W1-1 lesson 2 to lesson 1: no change').toEqual(before);
    } finally {
      backward.close();
    }
  });

  it('W1-1 guard: a same-lesson drag still pairs the word and definition', () => {
    const page = loadPage(renderTwo());
    try {
      expect(page.errors, 'guard: no script errors').toEqual([]);
      // Lesson 2 key names word 1 with letter b, so this drop is key-correct.
      dragDrop(
        card(page.document, 2, 'word', '1'),
        card(page.document, 2, 'definition', 'b'),
        page.window,
      );
      expect(card(page.document, 2, 'word', '1').classList.contains('matched')).toBe(true);
      expect(card(page.document, 2, 'definition', 'b').classList.contains('matched')).toBe(true);
    } finally {
      page.close();
    }
  });

  it('W2-1: the multi-lesson nav is a styled sidebar with 44px links and a name', () => {
    const css = getDigitalExportCss();
    const page = loadPage(renderTwo());
    try {
      expect(page.errors, 'guard: no script errors').toEqual([]);
      const nav = lessonNav(page.document);
      expect(nav, 'guard: two lessons have an outer nav').not.toBeNull();
      if (!nav) { return; }

      const label: string = String(nav.getAttribute('aria-label') || '').trim();
      const labelledBy: string = String(nav.getAttribute('aria-labelledby') || '');
      const labelledText: string = labelledBy
        .split(/\s+/)
        .map((id: string) => page.document.getElementById(id)?.textContent || '')
        .join(' ')
        .trim();
      expect(label || labelledText, 'guard: nav has an accessible name').not.toBe('');

      const tokens: string[] = String(nav.getAttribute('class') || '').trim().split(/\s+/).filter(Boolean);
      expect(tokens.length, 'W2-1 nav needs a styling class').toBeGreaterThan(0);

      const rules = cssRules(css);
      const navBodies = rules
        .filter(rule => tokens.some((token: string) => rule.selector.includes(`.${token}`)))
        .map(rule => rule.body);
      expect(navBodies.length, 'W2-1 css must style the nav class').toBeGreaterThan(0);

      const sticky = navBodies.some(body => /position:\s*sticky\b/i.test(body));
      const wideColumns = /@media[^{}]*min-width/i.test(css)
        && navBodies.some(body => /(display:\s*(grid|flex)|grid-template-columns|float:\s*left|width:)/i.test(body));
      expect(sticky || wideColumns, 'W2-1 nav css must be sticky or a wide-screen column').toBe(true);

      const links = Array.from(nav.querySelectorAll('a[href^="#lesson-"]')) as AnyElement[];
      expect(links.length, 'guard: nav holds one link per lesson').toBe(2);
      const linkTokens: string[] = links.flatMap((link: AnyElement) =>
        String(link.getAttribute('class') || '').trim().split(/\s+/).filter(Boolean),
      );
      const linkBodies = rules
        .filter(rule => {
          const selector = rule.selector;
          const navWithAnchor = tokens.some((token: string) => selector.includes(`.${token}`))
            && /(^|[\s>,+~])a(?=$|[\s,{:.\[>+~])/.test(selector);
          const ownClass = linkTokens.some(token => token && selector.includes(`.${token}`));
          return navWithAnchor || ownClass;
        })
        .map(rule => rule.body);
      const heights = linkBodies.map(minHeightPx).filter((value): value is number => value !== null);
      expect(heights.length, 'W2-1 css must declare a nav link min-height').toBeGreaterThan(0);
      expect(Math.max(...heights), 'W2-1 nav links must be at least 44 px high').toBeGreaterThanOrEqual(44);
    } finally {
      page.close();
    }
  });

  it('W2-1 guard: a one-lesson export has no navigation links', () => {
    const page = loadPage(renderOne());
    try {
      expect(page.errors, 'guard: no script errors').toEqual([]);
      expect(lessonNav(page.document), 'guard: one lesson has no outer nav').toBeNull();
      expect(
        page.document.querySelectorAll('a[href^="#lesson-"]').length,
        'guard: one lesson has no lesson links',
      ).toBe(0);
    } finally {
      page.close();
    }
  });

  it('W2-2: every lesson section holds a back link to the nav id', () => {
    const page = loadPage(renderTwo());
    try {
      expect(page.errors, 'guard: no script errors').toEqual([]);
      const nav = lessonNav(page.document);
      expect(nav, 'guard: nav exists').not.toBeNull();
      if (!nav) { return; }

      const navId = (nav.getAttribute('id') || '').trim();
      expect(navId, 'W2-2 nav needs an id for the back link').not.toBe('');
      expect(page.document.getElementById(navId), 'W2-2 nav id must resolve').toBe(nav);

      for (let n = 1; n <= 2; n++) {
        const section = must(page.document, `#lesson-${n}`);
        const links = Array.from(section.querySelectorAll('a[href]')) as AnyElement[];
        const back = links.find(link =>
          /back to lessons/i.test(link.textContent || '') && link.getAttribute('href') === `#${navId}`,
        );
        expect(back, `W2-2 lesson ${n} holds a back link to #${navId}`).toBeTruthy();
      }
      // aria-current is not required by the strategy, so no assertion here.
    } finally {
      page.close();
    }
  });
});
