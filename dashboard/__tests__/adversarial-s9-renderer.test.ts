import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { getChibiQuestStyles } from '../lib/document-wrapper/chibi-quest-styles';
import { renderLessonTemplate, renderMultipleLessons } from '../lib/template-renderer';
import { wrapWorkbookDocument } from '../lib/workbook-document-wrapper';
import { WorkbookLessonSchema, type WorkbookLesson } from '../lib/workbook-schema';

const chibi = { type: 'primary', look: 'chibi-quest' } as const;
const classic = { type: 'primary', look: 'classic' } as const;
const special = `Café, 雪 & "rain" <em>O'Brien</em> {{score_total}} {{#if score_show}}`;
const longLabel = 'Élan & <span>water</span> '.repeat(160).trim();

function lesson(count: number, paragraphs = 2): WorkbookLesson {
  return WorkbookLessonSchema.parse({
    lesson_title: 'Weather',
    section_order: ['read-the-article', 'comprehension-check'],
    vocabulary: [],
    article_images: [{ position: 'hero', url: 'data:,sun', caption: 'Sun' }],
    article_paragraphs: Array.from({ length: paragraphs }, (_, i) => ({ number: i + 1, text: `Part ${i + 1}` })),
    comprehension_questions: Array.from({ length: count }, (_, i) => ({
      number: 7, // Duplicate numbers must not reduce the count.
      question: i === 1 ? '' : special,
      options: [longLabel, '1 < 2', '{{score_good}}'],
    })),
    short_answer_question: 'Why?',
    writing_prompt: 'Describe the sky.',
  });
}

function parse(html: string) {
  return new DOMParser().parseFromString(html, 'text/html');
}

function assertAssessment(root: Document | Element, count: number) {
  expect(root.querySelectorAll('.question-box')).toHaveLength(count);
  for (const selector of ['.score-box', '.score-label', '.score-divider', '.performance-check']) {
    expect(root.querySelectorAll(selector), selector).toHaveLength(count ? 1 : 0);
  }
  const labels = Array.from(root.querySelectorAll('.perf-option'), node => node.textContent?.trim());
  if (!count) {
    expect(labels).toEqual([]);
    const body = root instanceof Document ? root.body : root;
    expect(/MY SCORE:|(?:Excellent|Good|Review needed) \(\d/.test(body.textContent ?? '')).toBe(false);
    return;
  }
  expect(root.querySelector('.score-box .score-divider')?.textContent?.trim()).toBe(`/ ${count}`);
  expect(labels).toEqual([
    `Excellent (${count}/${count})`,
    ...(count === 1 ? [] : [`Good (${count - 1}/${count})`]),
    `Review needed (${Math.max(0, count - 2)} or less)`,
  ]);
  const covered = labels.flatMap(label => {
    const n = Number(label?.match(/\((\d+)/)?.[1]);
    return label?.startsWith('Review') ? Array.from({ length: n + 1 }, (_, i) => i) : [n];
  });
  expect(covered.sort((a, b) => a - b)).toEqual(Array.from({ length: count + 1 }, (_, i) => i));
}

function assertClassic(html: string) {
  // SHA-256 of the unmodified score block from the 5b34a772 Primary partial, including indentation.
  const blocks = html.match(/^ *<div class="score-box mt-4">[\s\S]*?(?=\n\n)/gm) ?? [];
  expect(blocks).toHaveLength(1);
  expect(createHash('sha256').update(blocks[0]!).digest('hex')).toBe(
    '7c3fe61d4e15b35ba780bbf4cfd64b34fa33c0c97392daab56d3ce6a334cfc74',
  );
}

describe('S9: Primary assessments', () => {
  it.each([0, 1, 2, 3, 4, 5, 6, 7])('counts %i rows, preserves literal text and keeps classic bytes', async n => {
    const data = lesson(n);
    const [current, old] = await Promise.all([renderLessonTemplate(data, chibi), renderLessonTemplate(data, classic)]);
    assertClassic(old);
    assertAssessment(parse(current), n);
    for (const html of [current, old]) {
      const rows = parse(html).querySelectorAll('.question-box');
      expect(rows).toHaveLength(n);
      rows.forEach((row, i) => {
        const text = row.querySelector('.question-text')!;
        expect(text.children).toHaveLength(1);
        expect(text.querySelector('.question-number')?.textContent).toBe('7');
        text.firstElementChild!.remove();
        expect(text.textContent?.trim() === data.comprehension_questions[i].question).toBe(true);
        const options = Array.from(row.querySelectorAll('.option'), el => el.textContent?.trim());
        expect(options.every((value, j) => value === data.comprehension_questions[i].options[j])).toBe(true);
        expect(options).toHaveLength(3);
      });
    }
  });

  it.each(['missing', 'null', 'undefined'])('handles a legacy %s question list', async state => {
    const data = lesson(1);
    if (state === 'missing') Reflect.deleteProperty(data, 'comprehension_questions');
    else Reflect.set(data, 'comprehension_questions', state === 'null' ? null : undefined);
    expect(WorkbookLessonSchema.safeParse(data).success).toBe(false);
    const doc = parse(await renderLessonTemplate(data, chibi));
    expect(doc.querySelectorAll('.practice-grid')).toHaveLength(1);
    assertAssessment(doc, 0);
    assertClassic(await renderLessonTemplate(data, classic));
  });

  it('isolates counts across lessons and omits the assessment when the section is absent', async () => {
    const omitted = WorkbookLessonSchema.parse({ ...lesson(7), section_order: ['read-the-article'] });
    const data = [lesson(1), omitted, lesson(0), lesson(7), lesson(2)];
    const [a, b] = await Promise.all([renderMultipleLessons(data, chibi), renderMultipleLessons(data, classic)]);
    const roots = parse(a).querySelectorAll('.lesson-section');
    expect(roots).toHaveLength(5);
    roots.forEach((root, i) => assertAssessment(root, [1, 0, 0, 7, 2][i]));
    for (const doc of [parse(a), parse(b)]) {
      const skipped = doc.querySelector('#lesson-1')!;
      expect(skipped.querySelectorAll('.read-article-step')).toHaveLength(1);
      expect(skipped.querySelectorAll('.practice-grid')).toHaveLength(0);
      assertAssessment(skipped, 0);
    }
    expect(parse(b).querySelectorAll('.score-divider')).toHaveLength(4);
  });

  it('rejects mixed question types at the schema boundary', () => {
    const data = lesson(1);
    const mixed = [...data.comprehension_questions, { number: 8, question: 42, options: ['a', 2] }];
    const result = WorkbookLessonSchema.safeParse({ ...data, comprehension_questions: mixed });
    expect(result.error?.issues.map(issue => issue.path)).toEqual([
      ['comprehension_questions', 1, 'question'],
      ['comprehension_questions', 1, 'options', 1],
    ]);
  });
});

describe('S9: rule B-4 in the Primary wrapper', () => {
  it.each([0, 2])('groups the header and image with %i available paragraphs', async n => {
    const data = lesson(0, n);
    for (const options of [chibi, classic]) {
      const wrapped = wrapWorkbookDocument(await renderMultipleLessons([data], options), [], {
        ...options, lessonsOnly: true, seriesName: 'Weather', seriesLevel: 'A1', seriesTagline: 'Read',
      });
      const doc = parse(wrapped);
      expect(doc.querySelectorAll('.read-article-step .paragraph')).toHaveLength(n);
      expect(doc.querySelectorAll('.hero-img-box img')).toHaveLength(1);
      if (options.look === 'classic') {
        expect(doc.querySelectorAll('[data-look], .chibi-step3-keep, .chibi-hero-row')).toHaveLength(0);
        expect(/\.chibi-(?:step3-keep|hero-row)\b/.test(wrapped)).toBe(false);
        continue;
      }
      expect(doc.querySelector('style[data-look="chibi-quest"]')?.textContent?.includes(getChibiQuestStyles())).toBe(true);
      const group = doc.querySelector('.look-chibi-quest .read-article-step > .chibi-step3-keep')!;
      for (const selector of ['.section-header', '.qr-box', '.marking-legend', '.chibi-hero-row .hero-img-box']) {
        expect(group.querySelectorAll(selector), selector).toHaveLength(1);
      }
      const numbers = (selector: string) => Array.from(doc.querySelectorAll(selector), el => el.textContent?.trim());
      expect(numbers('.chibi-hero-row .para-number')).toEqual(n ? ['1'] : []);
      expect(numbers('.article-text .para-number')).toEqual(n ? ['2'] : []);
    }
  });

  it.each([[0, true], [2, true], [1, false]] as const)(
    'applies both break properties to a row with %i paragraphs and anchor=%s',
    (n, anchor) => {
      const style = document.createElement('style');
      style.textContent = getChibiQuestStyles();
      const host = document.createElement('div');
      host.className = 'look-chibi-quest';
      host.innerHTML = `<div class="chibi-step3-keep">
        ${anchor ? '<div class="marking-legend">save this sentence</div>' : ''}
        <div class="chibi-hero-row"><div class="article-image-area"></div>${'<p class="paragraph">Text</p>'.repeat(n)}</div>
      </div>`;
      document.head.append(style);
      document.body.append(host);
      try {
        expect(host.querySelectorAll('.paragraph')).toHaveLength(n);
        expect(host.querySelectorAll('.marking-legend')).toHaveLength(Number(anchor));
        const elements = host.querySelectorAll('.chibi-step3-keep, .chibi-hero-row, .paragraph');
        expect(elements).toHaveLength(2 + n);
        elements.forEach((el, i) => {
          const computed = getComputedStyle(el);
          for (const prop of ['break-inside', 'page-break-inside']) {
            expect(computed.getPropertyValue(prop), `${el.className} ${prop}`).toBe(i ? 'auto' : 'avoid');
          }
        });
      } finally {
        host.remove();
        style.remove();
      }
    },
  );
});
