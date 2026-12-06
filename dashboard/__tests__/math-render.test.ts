import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, expectTypeOf, it } from 'vitest';
import { MATH_STEP_IDS, MATH_STEP_KIND } from '../lib/workbook-schema';
import {
  MATH_PAGE_SIZE,
  mathDocumentTitle,
  renderMathDocument,
  renderMathLesson,
} from '../lib/math/render';
import { getMathStyles } from '../lib/math/styles';
import { checkMathOutputPath, mathRepoRoot } from '../lib/math/output-path';
import { renderLessonTemplate } from '../lib/template-renderer';
import { FULL } from './fixtures/section-order-lessons';
import { MATH_INDICATOR, MATH_LABEL, thaiText } from './fixtures/math-fixtures';
import {
  answerSentinels,
  buildHostileLesson,
  buildRenderLesson,
  buildRenderPackage,
} from './fixtures/math-render-fixtures';

const dashboardRoot = path.resolve(__dirname, '..');

const STEP_IDS = [
  'warm-up',
  'key-words',
  'learn',
  'try-together',
  'practice',
  'read-the-problem',
  'explain-your-thinking',
  'check',
  'play',
  'challenge',
  'language-questions',
  'lesson-reflection',
];

const STEP_KINDS: Record<string, string> = {
  'warm-up': 'opening',
  'key-words': 'vocabulary',
  learn: 'teaching',
  'try-together': 'guided',
  practice: 'practice',
  'read-the-problem': 'problem',
  'explain-your-thinking': 'explain',
  check: 'check',
  play: 'game',
  challenge: 'challenge',
  'language-questions': 'language',
  'lesson-reflection': 'reflection',
};

const PINNED_TITLE = 'Math Advantage Workbook - Lesson 1: Counting Pebbles To Ten';
const THAI_CHAR = thaiText(0x0e01);

function parse(html: string): Document {
  return new DOMParser().parseFromString(html, 'text/html');
}

function textOf(el: Element | null | undefined): string {
  return (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
}

function mathSections(doc: Document): Element[] {
  return Array.from(doc.querySelectorAll('section.math-step'));
}

type BilingualFound = { stepId: string; en: string; th: string };

function walkBilingual(lesson: Record<string, unknown>): BilingualFound[] {
  const out: BilingualFound[] = [];
  const steps = lesson['steps'] as Array<Record<string, unknown>>;
  const visit = (value: unknown, stepId: string): void => {
    if (Array.isArray(value)) {
      for (const entry of value) {
        visit(entry, stepId);
      }
      return;
    }
    if (value !== null && typeof value === 'object') {
      const record = value as Record<string, unknown>;
      const keys = Object.keys(record).sort();
      if (keys.length === 2 && keys[0] === 'en' && keys[1] === 'th') {
        out.push({ stepId, en: String(record['en']), th: String(record['th']) });
        return;
      }
      for (const key of Object.keys(record)) {
        if (key === 'answer' || key === 'model_answer' || key === 'answer_option_id') {
          continue;
        }
        visit(record[key], stepId);
      }
    }
  };
  for (const step of steps) {
    visit(step, String(step['id']));
  }
  const pictures = lesson['pictures'] as Array<Record<string, unknown>>;
  for (const picture of pictures) {
    visit(picture['caption'], 'picture');
  }
  return out;
}

function bilingualFloor(): number {
  return walkBilingual(buildRenderLesson()).length;
}

function lessonOf(pkg: Record<string, unknown>): Record<string, unknown> {
  return pkg['lesson'] as Record<string, unknown>;
}

describe('MR1 steps in order', () => {
  it('renders exactly 12 math-step sections with numbers 1 to 12 and kinds', async () => {
    expect([...MATH_STEP_IDS]).toEqual(STEP_IDS);
    expect({ ...MATH_STEP_KIND }).toEqual(STEP_KINDS);
    const html = await renderMathLesson(buildRenderLesson() as never);
    const doc = parse(html);
    const sections = mathSections(doc);
    expect(sections.length).toBe(12);
    expect(STEP_IDS.length).toBe(12);
    sections.forEach((section, index) => {
      expect(section.getAttribute('data-step-id')).toBe(STEP_IDS[index]);
      expect(section.getAttribute('data-step-number')).toBe(String(index + 1));
      expect(section.getAttribute('data-step-kind')).toBe(STEP_KINDS[STEP_IDS[index]]);
      expect(textOf(section.querySelector('[data-step-badge]'))).toBe(String(index + 1));
    });
  });
});

describe('MR2 bilingual order', () => {
  it('prints th before en in every bilingual box', async () => {
    const lesson = buildRenderLesson();
    const found = walkBilingual(lesson);
    const floor = bilingualFloor();
    expect(floor).toBeGreaterThan(0);
    expect(found.length).toBeGreaterThanOrEqual(floor);
    expect(found.length).toBe(floor);
    const html = await renderMathLesson(lesson as never);
    const doc = parse(html);
    const boxes = Array.from(doc.querySelectorAll('section.math-step span.bl'));
    expect(boxes.length).toBeGreaterThanOrEqual(floor);
    for (const box of boxes) {
      const children = Array.from(box.children).map((el) => el.className);
      expect(children.slice(0, 2)).toEqual(['bl-th', 'bl-en']);
    }
    for (const entry of found) {
      const ok = boxes.some(
        (box) =>
          textOf(box.querySelector('.bl-en')) === entry.en &&
          textOf(box.querySelector('.bl-th')) === entry.th,
      );
      expect(ok).toBe(true);
    }
    expect(doc.querySelectorAll('section.math-step .bl-en').length).toBeGreaterThanOrEqual(floor);
  });
});

describe('MR3 brand', () => {
  it('holds the Math Advantage brand with no Primary or Reading string', async () => {
    const pkg = buildRenderPackage();
    const html = await renderMathDocument(pkg as never);
    const doc = parse(html);
    expect(textOf(doc.querySelector('[data-brand]'))).toBe('Math Advantage');
    expect(html).not.toContain('Primary Advantage');
    expect(html).not.toContain('Reading Advantage');
    expect(doc.querySelectorAll('style[data-math]').length).toBe(1);
    expect(new RegExp(THAI_CHAR).test(html)).toBe(false);
    expect(new RegExp(THAI_CHAR).test(JSON.stringify(pkg))).toBe(false);
  });
});

describe('MR4 document title and page size', () => {
  it('titles the document once with the pinned Math title at 210mm 285mm', async () => {
    expect(MATH_PAGE_SIZE).toBe('210mm 285mm');
    const pkg = buildRenderPackage();
    expect(mathDocumentTitle(pkg as never)).toBe(PINNED_TITLE);
    const html = await renderMathDocument(pkg as never);
    const doc = parse(html);
    expect(doc.querySelectorAll('title').length).toBe(1);
    expect(doc.title).toBe(PINNED_TITLE);
    expect(html).toContain('size: 210mm 285mm');
    expect(html).not.toContain('210mm 297mm');
    const again = await renderMathDocument(pkg as never);
    expect(again).toBe(html);
  });
  it('keeps a hostile title as text with no inline script', async () => {
    for (const hostile of ['Fish & Chips', 'A < B', 'X</title><script>alert(1)</script>']) {
      const pkg = buildRenderPackage() as Record<string, unknown>;
      (pkg['meta'] as Record<string, unknown>)['title'] = hostile;
      const html = await renderMathDocument(pkg as never);
      const doc = parse(html);
      expect(doc.querySelectorAll('title').length).toBe(1);
      expect(doc.title).toBe(`Math Advantage Workbook - Lesson 1: ${hostile}`);
      const inline = Array.from(doc.querySelectorAll('script')).filter(
        (el) => !el.getAttribute('src'),
      );
      expect(inline.length).toBe(0);
    }
  });
});

describe('MR5 pictures', () => {
  it('prints one labeled placeholder box per picture with no img element', async () => {
    const lesson = buildRenderLesson();
    const pictures = lesson['pictures'] as Array<Record<string, unknown>>;
    expect(pictures.length).toBe(3);
    const html = await renderMathLesson(lesson as never);
    const doc = parse(html);
    expect(doc.querySelector('img')).toBeNull();
    expect(html).not.toContain('src=');
    expect(html).not.toContain('url(');
    expect(html).not.toContain('data:image');
    for (const picture of pictures) {
      expect(html).not.toContain(String(picture['forge_brief']));
    }
    for (const picture of pictures) {
      const slot = String(picture['slot_id']);
      const boxes = doc.querySelectorAll(`figure[data-picture-slot="${slot}"]`);
      expect(boxes.length).toBe(1);
      expect(boxes[0].className).toContain('math-picture');
      expect(textOf(boxes[0].querySelector('[data-picture-label]'))).toContain(slot);
      const caption = picture['caption'] as { th: string; en: string };
      expect(textOf(boxes[0])).toContain(caption.en);
      expect(textOf(boxes[0])).toContain(caption.th);
      const thIndex = textOf(boxes[0]).indexOf(caption.th);
      const enIndex = textOf(boxes[0]).indexOf(caption.en);
      expect(thIndex).toBeGreaterThanOrEqual(0);
      expect(enIndex).toBeGreaterThan(thIndex);
      expect(boxes[0].closest('section.math-step')?.getAttribute('data-step-id')).toBe(
        String(picture['step']),
      );
    }
  });
});

describe('MR6 no answer key', () => {
  it('prints no key marker, no sentinel and no option marker', async () => {
    const pkg = buildRenderPackage();
    const sentinels = answerSentinels(lessonOf(pkg));
    expect(sentinels.length).toBeGreaterThan(0);
    const html = await renderMathDocument(pkg as never);
    const doc = parse(html);
    expect(doc.querySelector('[data-answer-key]')).toBeNull();
    expect(html).not.toContain('Answer Key');
    expect(html).not.toContain('data-correct');
    expect(html).not.toContain('aria-checked');
    expect(doc.querySelector('[checked]')).toBeNull();
    for (const sentinel of sentinels) {
      expect(html).not.toContain(sentinel);
    }
    expect(
      fs.existsSync(path.join(dashboardRoot, 'templates', 'partials', 'math', 'answer-key.html')),
    ).toBe(false);
  });
});

describe('MR7 no leak', () => {
  it('prints no node id, release label, sha256 or objectives text', async () => {
    const pkg = buildRenderPackage() as Record<string, unknown>;
    const lesson = lessonOf(pkg);
    const release = pkg['release'] as Record<string, unknown>;
    const html = await renderMathDocument(pkg as never);
    expect(html).not.toContain('math.test.');
    expect(html).not.toContain(String(lesson['indicator']));
    expect(html).not.toContain(String(MATH_INDICATOR));
    expect(html).not.toContain(String(MATH_LABEL));
    expect(html).not.toContain(String(release['knowledge_space_sha256']));
    expect(html).not.toContain('objectives');
  });
});

describe('MR8 render surface (static)', () => {
  it('names no forbidden template and no foreign partial path', () => {
    expect(typeof mathRepoRoot).toBe('function');
    expect(typeof checkMathOutputPath).toBe('function');
    const banned = ['primary' + '_template', 'partials' + '/primary', 'partials' + '/science'];
    const surface = [
      path.join(dashboardRoot, 'lib', 'math', 'render.ts'),
      path.join(dashboardRoot, 'lib', 'math', 'styles.ts'),
      path.join(dashboardRoot, 'lib', 'math', 'output-path.ts'),
      path.join(dashboardRoot, 'scripts', 'print', 'make-math-lesson-pdf.ts'),
    ];
    for (const file of surface) {
      expect(fs.existsSync(file)).toBe(true);
    }
    const partialDir = path.join(dashboardRoot, 'templates', 'partials', 'math');
    expect(fs.existsSync(partialDir)).toBe(true);
    const names = fs.readdirSync(partialDir).sort();
    expect(names).toEqual([
      'bilingual.html',
      'challenge.html',
      'check.html',
      'explain-your-thinking.html',
      'key-words.html',
      'language-questions.html',
      'learn.html',
      'lesson-reflection.html',
      'picture.html',
      'play.html',
      'practice.html',
      'read-the-problem.html',
      'shell.html',
      'try-together.html',
      'warm-up.html',
    ]);
    const texts = [
      ...surface.map((file) => fs.readFileSync(file, 'utf8')),
      ...names.map((name) => fs.readFileSync(path.join(partialDir, name), 'utf8')),
    ];
    for (const text of texts) {
      for (const token of banned) {
        expect(text).not.toContain(token);
      }
    }
    const hits: string[] = [];
    for (const text of texts) {
      for (const match of text.match(/templates\/partials\/[a-z-]+/g) ?? []) {
        hits.push(match);
      }
    }
    for (const hit of hits) {
      expect(hit).toBe('templates/partials/math');
    }
  });
});

describe('MR9 isolation', () => {
  it('keeps the Primary render byte-equal with clean global partials', async () => {
    const before = await renderLessonTemplate(FULL, { type: 'primary', look: 'chibi-quest' });
    const handlebars = (await import('handlebars')).default;
    const beforePartials = Object.keys(handlebars.partials).sort();
    const beforeHelpers = Object.keys(handlebars.helpers).sort();
    await renderMathLesson(buildRenderLesson() as never);
    const after = await renderLessonTemplate(FULL, { type: 'primary', look: 'chibi-quest' });
    expect(after).toBe(before);
    expect(Object.keys(handlebars.partials).sort()).toEqual(beforePartials);
    expect(Object.keys(handlebars.helpers).sort()).toEqual(beforeHelpers);
    expect(Object.keys(handlebars.partials).filter((name) => name.startsWith('math/'))).toEqual([]);
  });
});

describe('MR10 CSS (static)', () => {
  it('sets 14pt body type with a write space and no forbidden token', () => {
    const raw = getMathStyles();
    expect(new RegExp(THAI_CHAR).test(raw)).toBe(false);
    const css: string = raw.replace(/\/\*[\s\S]*?\*\//g, '');
    for (const token of [
      '@import',
      'url(',
      'url(http',
      'filter:',
      'box-shadow',
      'text-shadow',
      'gradient',
      'rgba(',
      'hsla(',
      'opacity:',
    ]) {
      expect(css.includes(token), `forbidden ${token}`).toBe(false);
    }
    const bodyMatch = css.match(/\.math-lesson[^{]*\{[^}]*font-size:\s*([\d.]+)pt/);
    expect(bodyMatch).not.toBeNull();
    expect(Number(bodyMatch?.[1])).toBeGreaterThanOrEqual(14);
    const enMatch = css.match(/\.bl-en[^{]*\{[^}]*font-size:\s*([\d.]+)pt/);
    expect(enMatch).not.toBeNull();
    expect(Number(enMatch?.[1])).toBeGreaterThanOrEqual(14);
    const writeRule = css.split('}').find((rule) => rule.includes('write-space'));
    expect(writeRule).toBeDefined();
    const height = writeRule?.match(/min-height:\s*([\d.]+)(mm|pt|px)/);
    expect(height).not.toBeNull();
    expect(Number(height?.[1])).toBeGreaterThan(0);
  });
});

describe('MR11 document shape and types', () => {
  it('holds one title, one math style and 12 sections', async () => {
    expectTypeOf<ReturnType<typeof mathDocumentTitle>>().toEqualTypeOf<string>();
    expectTypeOf<Awaited<ReturnType<typeof renderMathDocument>>>().toEqualTypeOf<string>();
    expectTypeOf<Awaited<ReturnType<typeof renderMathLesson>>>().toEqualTypeOf<string>();
    const pkg = buildRenderPackage();
    const html = await renderMathDocument(pkg as never);
    const doc = parse(html);
    expect(doc.querySelectorAll('title').length).toBe(1);
    expect(doc.querySelectorAll('style[data-math]').length).toBe(1);
    expect(mathSections(doc).length).toBe(12);
  });
});

describe('MR12 escaping', () => {
  it('prints hostile English as text with no img or inline script', async () => {
    const hostile = '<img src=x onerror=1> & "quotes"';
    const lesson = buildHostileLesson(hostile);
    const html = await renderMathLesson(lesson as never);
    const doc = parse(html);
    expect(doc.querySelector('img')).toBeNull();
    const inline = Array.from(doc.querySelectorAll('script')).filter(
      (el) => !el.getAttribute('src'),
    );
    expect(inline.length).toBe(0);
    const boxes = Array.from(doc.querySelectorAll('section.math-step span.bl > .bl-en'));
    expect(boxes.length).toBeGreaterThanOrEqual(bilingualFloor());
    for (const box of boxes) {
      expect(textOf(box)).toBe(hostile);
    }
    expect(html).toContain('&lt;img');
    expect(html).toContain('&amp;');
  });
});
