import { readFileSync } from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import type { WorkbookLesson } from '../../workbook-schema';
import { generateStandaloneHtml } from '../html-exporter';
import { getDigitalExportCss } from '../shared-styles';
import {
  fullLesson,
  hostileLesson,
  makeLesson,
  makeProjectMeta,
  noFillLesson,
  noMatchLesson,
} from './fixtures/digital-lessons';
import { loadPage, must } from './fixtures/load-page';

/**
 * Edge-case guards for the standalone exporter (E1 to E8). An empty array and
 * a single lesson must produce a valid shell. Omitted activities must not take
 * the other sections with them.
 */

const CSS = getDigitalExportCss();

function render(lessons: WorkbookLesson[]): string {
  return generateStandaloneHtml(lessons, makeProjectMeta());
}

function has(page: ReturnType<typeof loadPage>, selector: string): boolean {
  return page.document.querySelectorAll(selector).length > 0;
}

describe('html-exporter edge cases', () => {
  it('E1: one lesson has one section and no sidebar links', () => {
    const page = loadPage(render([fullLesson]));
    try {
      expect(page.errors).toEqual([]);
      expect(page.document.querySelectorAll('[id^="lesson-"]').length).toBe(1);
      expect(page.document.querySelectorAll('nav[aria-label="Lessons"] a[href]').length).toBe(0);
      expect(has(page, '[data-mc-section]')).toBe(true);
    } finally {
      page.close();
    }
  });

  it('E2: an empty array returns a valid shell with one style and no script', () => {
    let out = '';
    expect(() => { out = render([]); }).not.toThrow();
    expect(out.startsWith('<!DOCTYPE html>')).toBe(true);
    const page = loadPage(out);
    try {
      expect(page.errors).toEqual([]);
      expect(must(page.document, 'html').getAttribute('lang')).toBe('en');
      expect(page.document.querySelectorAll('head style').length).toBe(1);
      expect(page.document.querySelectorAll('script').length).toBe(0);
      expect(page.document.querySelectorAll('[id^="lesson-"]').length).toBe(0);
      expect(page.document.querySelectorAll('nav[aria-label="Lessons"] a[href]').length).toBe(0);
    } finally {
      page.close();
    }
  });

  it('E3: no vocab_match omits only the match section', () => {
    const page = loadPage(render([noMatchLesson]));
    try {
      expect(page.errors).toEqual([]);
      expect(has(page, '[data-match-section]')).toBe(false);
      for (const selector of [
        '[data-mc-section]', '[data-fill-section]', '.article-text',
        '.vocab-list', '.writing-prompt', '.submit-button',
      ]) {
        expect(has(page, selector), selector).toBe(true);
      }
    } finally {
      page.close();
    }
  });

  it('E4: no vocab_fill omits only the fill section', () => {
    const page = loadPage(render([noFillLesson]));
    try {
      expect(page.errors).toEqual([]);
      expect(has(page, '[data-fill-section]')).toBe(false);
      for (const selector of [
        '[data-mc-section]', '[data-match-section]', '.article-text',
        '.vocab-list', '.writing-prompt', '.submit-button',
      ]) {
        expect(has(page, selector), selector).toBe(true);
      }
    } finally {
      page.close();
    }
  });

  it('E5: no comprehension questions omits only the MC section', () => {
    const noMc = makeLesson({
      comprehension_questions: [],
      vocab_match: fullLesson.vocab_match,
      vocab_match_answer_string: fullLesson.vocab_match_answer_string,
      vocab_fill: fullLesson.vocab_fill,
      vocab_fill_answer_string: fullLesson.vocab_fill_answer_string,
    });
    const page = loadPage(render([noMc]));
    try {
      expect(page.errors).toEqual([]);
      expect(has(page, '[data-mc-section]')).toBe(false);
      for (const selector of [
        '[data-match-section]', '[data-fill-section]', '.article-text',
        '.vocab-list', '.writing-prompt', '.submit-button',
      ]) {
        expect(has(page, selector), selector).toBe(true);
      }
    } finally {
      page.close();
    }
  });

  it('E6: the exporter leaves its input lessons unchanged', () => {
    for (const lesson of [fullLesson, hostileLesson]) {
      const before = JSON.stringify(lesson);
      render([lesson]);
      expect(JSON.stringify(lesson)).toBe(before);
    }
  });

  it('E7: two calls on the same input return the same string', () => {
    const lessons = [fullLesson, noMatchLesson];
    expect(render(lessons)).toBe(render(lessons));
  });

  it('E8: thirty lessons stay under a gross-growth limit', () => {
    // The limit is derived from the real template and CSS at runtime: one copy
    // of each per lesson, 30 lessons, 1.5x slack, rounded up to 50 KB. Green
    // records the measured exported size in its log (A5), not in this plan.
    const templateBytes = readFileSync(
      path.join(process.cwd(), 'templates', 'digital', 'lesson-interactive.html'),
      'utf8',
    ).length;
    const step = 50 * 1024;
    const limit = Math.ceil(((templateBytes + CSS.length) * 30 * 1.5) / step) * step;
    const out = render(Array.from({ length: 30 }, () => fullLesson));
    expect(out.length).toBeLessThan(limit);
  });
});
