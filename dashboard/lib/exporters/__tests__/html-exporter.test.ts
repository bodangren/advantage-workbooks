import { mkdtempSync, rmSync } from 'fs';
import os from 'os';
import path from 'path';
import vm from 'vm';
import Handlebars from 'handlebars';
import { describe, expect, it, vi } from 'vitest';
import { WorkbookLessonSchema, type WorkbookLesson } from '../../workbook-schema';
import { generateStandaloneHtml } from '../html-exporter';
import { getDigitalExportCss } from '../shared-styles';
import {
  FIXTURES,
  HOSTILE_TEXT,
  fullLesson,
  hostileLesson,
  hostileMeta,
  makeLesson,
  makeProjectMeta,
  secondLesson,
} from './fixtures/digital-lessons';
import { loadPage, must } from './fixtures/load-page';

/**
 * Whole contract of generateStandaloneHtml. The module is absent at Red, so
 * every test fails on the unresolved ../html-exporter import. Green builds
 * against this file and must not change it.
 */

const CSS = getDigitalExportCss();
const THIRD_LESSON = makeLesson({
  lesson_title: 'A Third Lesson',
  comprehension_questions: [{ number: 1, question: 'Ready?', options: ['yes', 'no'] }],
});
const THREE_LESSONS = [fullLesson, secondLesson, THIRD_LESSON];

function render(lessons: WorkbookLesson[], meta = makeProjectMeta()): string {
  return generateStandaloneHtml(lessons, meta);
}

function countOccurrences(haystack: string, needle: string): number {
  let count = 0;
  let from = 0;
  while (true) {
    const at = haystack.indexOf(needle, from);
    if (at === -1) { return count; }
    count++;
    from = at + needle.length;
  }
}

function radioCount(lesson: WorkbookLesson): number {
  return lesson.comprehension_questions.reduce((total, q) => total + q.options.length, 0);
}

function hasOnAttribute(element: Element): boolean {
  for (const attr of Array.from(element.attributes)) {
    if (attr.name.toLowerCase().startsWith('on')) { return true; }
  }
  return false;
}

describe('html-exporter contract', () => {
  it('G9: a missing template throws an error that names lesson-interactive.html', async () => {
    const cwdSpy = vi.spyOn(process, 'cwd');
    vi.resetModules();
    const fresh = await import('../html-exporter');
    const emptyDir = mkdtempSync(path.join(os.tmpdir(), 'ide-p2-g9-'));
    cwdSpy.mockReturnValue(emptyDir);
    try {
      expect(() => fresh.generateStandaloneHtml([fullLesson], makeProjectMeta()))
        .toThrow(/lesson-interactive\.html/);
    } finally {
      cwdSpy.mockRestore();
      vi.resetModules();
      rmSync(emptyDir, { recursive: true, force: true });
    }
  });

  describe('G1 plan assertions', () => {
    it('returns a string with exactly one leading doctype', () => {
      const out = render([fullLesson]);
      expect(typeof out).toBe('string');
      expect(out.startsWith('<!DOCTYPE html>')).toBe(true);
      expect(countOccurrences(out, '<!DOCTYPE html>')).toBe(1);
    });

    it('renders the fixture title and the fixture radio count', () => {
      const out = render([fullLesson]);
      const page = loadPage(out);
      try {
        expect(page.errors).toEqual([]);
        expect(must(page.document, 'h1').textContent).toBe(fullLesson.lesson_title);
        expect(radioCount(fullLesson)).toBe(9);
        expect(page.document.querySelectorAll('input[type="radio"]').length)
          .toBe(radioCount(fullLesson));
      } finally {
        page.close();
      }
    });

    it('renders no SCORM call or SCORM token in a standalone file', () => {
      const out = render([fullLesson, secondLesson]);
      expect(out).not.toContain('SCORM.setvalue');
      expect(/scorm/i.test(out)).toBe(false);
    });
  });

  describe('G2 document shell', () => {
    it('sets lang, charset first in head, viewport, title and one style in head', () => {
      const out = render([fullLesson]);
      const page = loadPage(out);
      try {
        expect(page.errors).toEqual([]);
        expect(must(page.document, 'html').getAttribute('lang')).toBe('en');
        const head = must(page.document, 'head');
        const first = head.firstElementChild;
        expect(first).not.toBeNull();
        expect(first?.tagName.toLowerCase()).toBe('meta');
        expect(first?.getAttribute('charset')?.toLowerCase()).toBe('utf-8');
        const viewport = must(page.document, 'head meta[name="viewport"]');
        expect(viewport.getAttribute('content')).toBe('width=device-width, initial-scale=1');
        const meta = makeProjectMeta();
        const title = must(page.document, 'title').textContent ?? '';
        expect(title.length).toBeGreaterThan(0);
        expect(title).toContain(meta.seriesName);
        expect(title).toContain(meta.levelNumber);
        const styles = page.document.querySelectorAll('head style');
        expect(styles.length).toBe(1);
        expect(styles[0].textContent).toBe(CSS);
        expect(page.document.querySelectorAll('body style').length).toBe(0);
      } finally {
        page.close();
      }
    });
  });

  describe('G3 offline and no SCORM', () => {
    it('has no remote target, no external tag, only fragment links, and no SCORM', () => {
      const out = render([fullLesson, secondLesson]);
      const page = loadPage(out);
      try {
        expect(page.errors).toEqual([]);
        for (const attr of ['src', 'href', 'action', 'srcset']) {
          for (const element of Array.from(page.document.querySelectorAll(`[${attr}]`))) {
            expect(element.getAttribute(attr) ?? '').not.toMatch(/https?:|\/\//);
          }
        }
        expect(CSS).not.toMatch(/@import|url\(\s*['"]?(https?:|\/\/)/i);
        for (const tag of ['link', 'img', 'iframe', 'object', 'embed', 'form']) {
          expect(page.document.querySelectorAll(tag).length).toBe(0);
        }
        for (const anchor of Array.from(page.document.querySelectorAll('a[href]'))) {
          expect((anchor.getAttribute('href') ?? '').startsWith('#')).toBe(true);
        }
        expect(/scorm/i.test(out)).toBe(false);
      } finally {
        page.close();
      }
    });
  });

  describe('G4 lessons and indices', () => {
    it('gives three lessons 1-based hooks and unique ids and radio names', () => {
      const page = loadPage(render(THREE_LESSONS));
      try {
        expect(page.errors).toEqual([]);
        for (let n = 1; n <= THREE_LESSONS.length; n++) {
          const section = must(page.document, `[id="lesson-${n}"]`);
          const shell = must(section, '.digital-export');
          expect(shell.getAttribute('data-lesson-index')).toBe(String(n));
          expect(shell.getAttribute('data-total-lessons')).toBe(String(THREE_LESSONS.length));
        }
        const ids = Array.from(page.document.querySelectorAll('[id]'))
          .map(element => element.getAttribute('id') ?? '');
        expect(new Set(ids).size).toBe(ids.length);
        const radios = Array.from(page.document.querySelectorAll('input[type="radio"]')) as HTMLInputElement[];
        expect(radios.length).toBeGreaterThan(0);
        const byName = new Map<string, HTMLInputElement[]>();
        for (const radio of radios) {
          const name = radio.name;
          expect(name.length).toBeGreaterThan(0);
          const group = byName.get(name) ?? [];
          group.push(radio);
          byName.set(name, group);
        }
        const questionCount = THREE_LESSONS.reduce(
          (total, lesson) => total + lesson.comprehension_questions.length, 0,
        );
        expect(questionCount).toBe(6);
        expect(byName.size).toBe(questionCount);
        for (const group of byName.values()) {
          expect(group.length).toBeGreaterThan(1);
          expect(new Set(group.map(radio => radio.closest('.mc-question'))).size).toBe(1);
          expect(new Set(group.map(radio => radio.closest('.digital-export'))).size).toBe(1);
        }
      } finally {
        page.close();
      }
    });
  });

  describe('G5 sidebar navigation', () => {
    it('renders three resolving links and none for one or zero lessons', () => {
      const three = loadPage(render(THREE_LESSONS));
      try {
        expect(three.errors).toEqual([]);
        const navs = three.document.querySelectorAll('nav[aria-label="Lessons"]');
        expect(navs.length).toBe(1);
        const links = navs[0].querySelectorAll('a[href]');
        expect(links.length).toBe(THREE_LESSONS.length);
        THREE_LESSONS.forEach((lesson, index) => {
          const link = links[index];
          expect(link.getAttribute('href')).toBe(`#lesson-${index + 1}`);
          expect((link.textContent ?? '').trim()).toBe(lesson.lesson_title);
          expect(three.document.querySelectorAll(`[id="lesson-${index + 1}"]`).length).toBe(1);
        });
      } finally {
        three.close();
      }
      for (const lessons of [[fullLesson], []]) {
        const page = loadPage(render(lessons));
        try {
          expect(page.errors).toEqual([]);
          expect(page.document.querySelectorAll('nav[aria-label="Lessons"] a[href]').length).toBe(0);
        } finally {
          page.close();
        }
      }
    });
  });

  describe('G6 scripts', () => {
    it('renders one inline, compilable script per lesson and no lesson text in a script', () => {
      const page = loadPage(render([fullLesson, secondLesson]));
      try {
        expect(page.errors).toEqual([]);
        const scripts = page.document.querySelectorAll('script');
        expect(scripts.length).toBe(2);
        for (const script of Array.from(scripts)) {
          expect(script.hasAttribute('src')).toBe(false);
          const text = script.textContent ?? '';
          expect(text.length).toBeGreaterThan(0);
          expect(text).not.toContain(fullLesson.lesson_title);
          expect(text).not.toContain(secondLesson.lesson_title);
          expect(() => new vm.Script(text)).not.toThrow();
        }
      } finally {
        page.close();
      }
    });
  });

  describe('G7 hostile text', () => {
    it('escapes title, paragraph, vocabulary, question, option and writing sinks', () => {
      const page = loadPage(render([hostileLesson], hostileMeta));
      try {
        expect(page.errors).toEqual([]);
        expect(page.document.scripts.length).toBe(1);
        expect(page.window.__pwned).toBeUndefined();
        expect(must(page.document, 'h1').textContent).toBe(HOSTILE_TEXT);
        expect(must(page.document, '.article-text').textContent).toBe(HOSTILE_TEXT);
        expect(must(page.document, '.vocab-list li').textContent ?? '').toContain(HOSTILE_TEXT);
        expect(must(page.document, '.mc-question legend').textContent ?? '').toContain(HOSTILE_TEXT);
        for (const label of Array.from(page.document.querySelectorAll('.mc-option'))) {
          expect(label.textContent ?? '').toContain(HOSTILE_TEXT);
        }
        expect(must(page.document, '.writing-prompt').textContent).toBe(HOSTILE_TEXT);
        expect(page.document.title).toContain(hostileMeta.seriesName);
        expect(must(page.document, 'head').querySelectorAll('script').length).toBe(0);
        expect(must(page.document, '[data-match-section]').getAttribute('data-match-key'))
          .toBe(hostileLesson.vocab_match_answer_string);
        for (const element of Array.from(page.document.querySelectorAll('*'))) {
          expect(hasOnAttribute(element)).toBe(false);
        }
      } finally {
        page.close();
      }
    });

    it('keeps the blank marker and escapes every other sentence sink', () => {
      const page = loadPage(render([hostileLesson], hostileMeta));
      try {
        expect(page.errors).toEqual([]);
        const fill = must(page.document, '[data-fill-section]');
        const inputs = fill.querySelectorAll('input.fill-input');
        expect(inputs.length).toBe(6);
        const paragraphs = fill.querySelectorAll('p');
        expect(paragraphs[0].querySelectorAll('.blank').length).toBe(0);
        expect(paragraphs[0].querySelectorAll('input.fill-input').length).toBe(1);
        expect(paragraphs[1].querySelectorAll('b').length).toBe(0);
        expect(paragraphs[1].textContent ?? '').toContain('a <b>bold</b> & "q" it\'s');
        expect(paragraphs[1].textContent ?? '').not.toContain('&amp;');
        expect(fill.querySelectorAll('script').length).toBe(0);
        expect(fill.querySelectorAll('img').length).toBe(0);
        expect(paragraphs[4].textContent ?? '').toContain('<span class="blank" onclick=');
        expect(paragraphs[5].textContent ?? '').toContain('<span class="blank">x</span>');
        const walker = page.document.createTreeWalker(fill, 128 /* SHOW_COMMENT */);
        expect(walker.nextNode()).toBeNull();
        expect(page.window.__pwned).toBeUndefined();
      } finally {
        page.close();
      }
    });
  });

  describe('G8 radio isolation', () => {
    it('keeps a lesson 1 radio unchecked when a lesson 2 radio is checked', () => {
      const page = loadPage(render([fullLesson, secondLesson]));
      try {
        expect(page.errors).toEqual([]);
        const first = must<HTMLInputElement>(page.document, '#lesson-1 input[type="radio"]');
        const second = must<HTMLInputElement>(page.document, '#lesson-2 input[type="radio"]');
        expect(first.getAttribute('name')).not.toBe(second.getAttribute('name'));
        second.checked = true;
        expect(first.checked).toBe(false);
      } finally {
        page.close();
      }
    });
  });

  describe('G10 environment isolation', () => {
    it('does not add a global Handlebars helper', () => {
      const before = Object.keys(Handlebars.helpers).sort();
      render([fullLesson]);
      expect(Object.keys(Handlebars.helpers).sort()).toEqual(before);
    });
  });

  describe('G11 fixture contract', () => {
    it('every named fixture parses and the radio counts are non-zero and distinct', () => {
      for (const [name, lesson] of Object.entries(FIXTURES)) {
        expect(() => WorkbookLessonSchema.parse(lesson), name).not.toThrow();
      }
      const counts = [radioCount(fullLesson), radioCount(secondLesson), radioCount(hostileLesson)];
      for (const count of counts) { expect(count).toBeGreaterThan(0); }
      expect(new Set(counts).size).toBeGreaterThan(1);
    });
  });
});
