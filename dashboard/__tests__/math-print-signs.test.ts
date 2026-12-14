import { createHash } from 'node:crypto';
import Handlebars from 'handlebars';
import { describe, expect, it } from 'vitest';
import { getMathStyles } from '../lib/math/styles';
import { renderMathLesson } from '../lib/math/render';
import { buildMathLesson } from './fixtures/math-fixtures';

type Field = { id: string; get: (lesson: Record<string, any>) => Record<string, any> };
const fields: Field[] = [
  { id: 'V1', get: (l) => l.steps[0].prompt },
  { id: 'V2', get: (l) => l.steps[0].items[0].text },
  { id: 'V3', get: (l) => l.steps[1].words[0].definition },
  { id: 'V4', get: (l) => l.steps[2].worked_example },
  { id: 'V5', get: (l) => l.steps[2].steps[0] },
  { id: 'V6', get: (l) => l.steps[3].prompt },
  { id: 'V7', get: (l) => l.steps[3].items[0].text },
  { id: 'V8', get: (l) => l.steps[4].items[0].prompt },
  { id: 'V9', get: (l) => l.steps[5].problem },
  { id: 'V10', get: (l) => l.steps[5].question },
  { id: 'V11', get: (l) => l.steps[6].claim_frame },
  { id: 'V12', get: (l) => l.steps[6].evidence_frame },
  { id: 'V13', get: (l) => l.steps[6].reasoning_frame },
  { id: 'V14', get: (l) => l.steps[7].items[0].prompt },
  { id: 'V15', get: (l) => l.steps[7].items[0].options[0].text },
  { id: 'V16', get: (l) => l.steps[8].prompt },
  { id: 'V17', get: (l) => l.steps[8].items[0].text },
  { id: 'V18', get: (l) => l.steps[9].prompt },
  { id: 'V19', get: (l) => l.steps[9].items[0].text },
  { id: 'V20', get: (l) => l.steps[10].questions[0].question },
  { id: 'V21', get: (l) => l.steps[11].prompts[0] },
];
const forms = {
  fraction: '1/2',
  mixed: '2 1/3',
  signs: '12 ÷ 4; 3 × 4; 9 − 5; 4 + 5',
  prose: '0.75; 125,000; km/h; and/or; well-known; 10-20',
};
function setField(lesson: Record<string, any>, field: Field, value: string): void {
  field.get(lesson).en = value;
}
function doc(html: string): Document {
  return new DOMParser().parseFromString(html, 'text/html');
}
async function printed(field: Field, text: string, grade = 4): Promise<Element> {
  const lesson = structuredClone(buildMathLesson()) as Record<string, any>;
  lesson.grade = grade;
  const marker = `${field.id}-TARGET`;
  setField(lesson, field, `${text} ${marker}`);
  const rendered = doc(await renderMathLesson(lesson as never));
  const target = Array.from(rendered.querySelectorAll('.bl-en')).find((node) =>
    node.textContent?.includes(marker),
  );
  if (!target) throw new Error(`${field.id} did not render`);
  return target;
}
function styles(): string { return getMathStyles(); }
function escaped(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
/** The global Handlebars helper list at module load, before any render of this file. */
const globalHelpersAtLoad = Object.keys(Handlebars.helpers).sort();
const gradeInput = '1/2 and 2 1/3 and 12 ÷ 4 and 3 × 4 and 9 − 5 and 4 + 5 and km/h and 0.75';
/** The sha256 of the grade 3 body of the lesson built by `gradeLesson`, taken at the sign Red base. */
const GRADE3_BODY_SHA256 = 'a886e7ca323aaddf9e7ee36d8b3d61ead0db5561ebf606c131b012f83627436e';
function gradeLesson(grade: number): Record<string, any> {
  const lesson = structuredClone(buildMathLesson()) as Record<string, any>;
  lesson.grade = grade;
  for (const field of fields) setField(lesson, field, `${field.id} ${gradeInput}`);
  return lesson;
}
function withoutStyle(html: string): string {
  return html.replace(/<style data-math>[\s\S]*?<\/style>/, '');
}

describe('Math print sign contract', () => {
  it.each(fields)('S1 %s prints a structured fraction', async (field) => {
    const el = await printed(field, forms.fraction);
    const frac = el.querySelector('[data-frac]');
    expect(frac).not.toBeNull();
    expect(frac?.children[0]?.getAttribute('data-frac-num')).not.toBeNull();
    expect(frac?.children[1]?.getAttribute('data-frac-den')).not.toBeNull();
    expect(frac?.children[0]?.textContent).toBe('1');
    expect(frac?.children[1]?.textContent).toBe('2');
    expect(el.textContent).not.toContain(forms.fraction);
  });
  it.each(fields)('S2 %s prints a structured mixed number', async (field) => {
    const el = await printed(field, forms.mixed);
    const mixed = el.querySelector('[data-mixed]');
    expect(mixed).not.toBeNull();
    expect(mixed?.textContent).toContain('2');
    expect(mixed?.querySelector('[data-frac]')).not.toBeNull();
    expect(el.querySelectorAll(':scope > [data-frac]')).toHaveLength(0);
  });
  it.each(fields)('S3 %s preserves all four signs', async (field) => {
    const el = await printed(field, forms.signs);
    expect(el.textContent).toBe(`${forms.signs} ${field.id}-TARGET`);
    expect(el.textContent).toContain('÷');
    expect(el.textContent).toContain('×');
    expect(el.textContent).toContain('−');
    expect(el.textContent).toContain('+');
    expect(el.querySelector('[data-frac], [data-mixed]')).toBeNull();
  });
  it.each(fields)('S4 %s preserves prose and decimal text', async (field) => {
    const el = await printed(field, forms.prose);
    expect(el.innerHTML).toContain('0.75');
    expect(el.innerHTML).toContain('125,000');
    expect(el.innerHTML).toContain('km/h');
    expect(el.innerHTML).toContain('and/or');
    expect(el.innerHTML).toContain('well-known');
    expect(el.innerHTML).toContain('10-20');
    expect(el.querySelector('[data-frac], [data-mixed]')).toBeNull();
  });
  it('S5 leaves malformed fraction-like text unchanged', async () => {
    const el = await printed(fields[0], '1/2/3 0.5/2 1/2.5 1 / 2 1 /2 1/ 2 a/b');
    expect(el.textContent).toContain('1/2/3 0.5/2 1/2.5 1 / 2 1 /2 1/ 2 a/b');
    expect(el.querySelector('[data-frac], [data-mixed]')).toBeNull();
  });
  it('S6 converts punctuation-terminated fractions but not decimals', async () => {
    const el = await printed(fields[0], '1/2. 1/2, 1/2? 1/2) 0.5/2');
    expect(el.querySelectorAll('[data-frac]')).toHaveLength(4);
    expect(el.textContent).toContain('0.5/2');
  });
  it('S7 converts multiple fractions and mixed plus plain fractions', async () => {
    const multiple = await printed(fields[0], '1/2 and 3/4');
    expect(multiple.querySelectorAll('[data-frac]')).toHaveLength(2);
    const mixedAndPlain = await printed(fields[0], '2 1/3 and 5/6');
    expect(mixedAndPlain.querySelectorAll('[data-mixed]')).toHaveLength(1);
    expect(mixedAndPlain.querySelectorAll('[data-frac]')).toHaveLength(2);
  });
  it.each([1, 2, 3, 5, 6])('S8 keeps typed text at grade %s', async (grade) => {
    const el = await printed(fields[0], '1/2 and 2 1/3', grade);
    expect(el.textContent).toContain('1/2 and 2 1/3');
    expect(el.querySelector('[data-frac], [data-mixed]')).toBeNull();
    const html = await renderMathLesson(gradeLesson(grade) as never);
    const spans = Array.from(doc(html).querySelectorAll('.bl-en'));
    expect(spans.length).toBeGreaterThanOrEqual(fields.length);
    for (const field of fields) {
      const source = `${field.id} ${gradeInput}`;
      const matches = spans.filter((span) => span.textContent === source);
      expect(matches, `${field.id} source text at grade ${grade}`).toHaveLength(1);
      expect(matches[0].children).toHaveLength(0);
      expect(matches[0].innerHTML).toBe(escaped(source));
    }
    for (const span of spans) {
      expect(span.children).toHaveLength(0);
      expect(span.innerHTML).toBe(escaped(span.textContent ?? ''));
    }
    expect(withoutStyle(html)).not.toMatch(/data-frac|data-mixed/);
  });
  it('S8 pins the grade 3 body', async () => {
    const html = withoutStyle(await renderMathLesson(gradeLesson(3) as never));
    expect(createHash('sha256').update(html).digest('hex')).toBe(GRADE3_BODY_SHA256);
  });
  it.each(fields)('S15 %s keeps a comma-grouped mixed number inside one element', async (field) => {
    const el = await printed(field, '1,000 1/2');
    expect(el.querySelectorAll('[data-mixed]')).toHaveLength(1);
    expect(el.querySelectorAll(':scope > [data-mixed]')).toHaveLength(1);
    const mixed = el.querySelector('[data-mixed]');
    expect(el.firstChild).toBe(mixed);
    expect(mixed?.firstChild?.textContent).toBe('1,000 ');
    expect(mixed?.children).toHaveLength(1);
    const frac = mixed?.querySelector('[data-frac]');
    expect(frac).not.toBeNull();
    expect(frac?.parentElement).toBe(mixed);
    expect(frac?.children[0]?.getAttribute('data-frac-num')).not.toBeNull();
    expect(frac?.children[1]?.getAttribute('data-frac-den')).not.toBeNull();
    expect(frac?.children[0]?.textContent).toBe('1');
    expect(frac?.children[1]?.textContent).toBe('2');
    expect(el.childNodes).toHaveLength(2);
    expect((el.childNodes[1] as Text).textContent).toBe(` ${field.id}-TARGET`);
  });
  it.each(fields)('S16 %s keeps a 7-digit grouped mixed number inside one element', async (field) => {
    const el = await printed(field, '1,234,567 1/2');
    expect(el.querySelectorAll('[data-mixed]')).toHaveLength(1);
    expect(el.querySelectorAll(':scope > [data-mixed]')).toHaveLength(1);
    const mixed = el.querySelector('[data-mixed]');
    expect(el.firstChild).toBe(mixed);
    expect(mixed?.firstChild?.textContent).toBe('1,234,567 ');
    expect(mixed?.querySelectorAll('[data-frac]')).toHaveLength(1);
    expect(mixed?.querySelector('[data-frac-num]')?.textContent).toBe('1');
    expect(mixed?.querySelector('[data-frac-den]')?.textContent).toBe('2');
    expect(el.childNodes).toHaveLength(2);
    expect((el.childNodes[1] as Text).textContent).toBe(` ${field.id}-TARGET`);
  });
  it.each(fields)('S17 %s leaves a grouped number without a fraction as typed', async (field) => {
    const el = await printed(field, '1,000');
    expect(el.querySelector('[data-frac], [data-mixed]')).toBeNull();
    expect(el.textContent).toBe(`1,000 ${field.id}-TARGET`);
    expect(el.innerHTML).toBe(`1,000 ${field.id}-TARGET`);
  });
  it.each(fields)('S18 %s leaves a decimal with a comma neighbour as typed', async (field) => {
    const el = await printed(field, '0.75 1,000');
    expect(el.querySelector('[data-frac], [data-mixed]')).toBeNull();
    expect(el.innerHTML).toBe(`0.75 1,000 ${field.id}-TARGET`);
  });
  for (const grade of [3, 5, 6]) {
    it.each(fields)(`S19 grade ${grade} %s keeps a grouped mixed number typed`, async (field) => {
      const el = await printed(field, '1,000 1/2', grade);
      expect(el.querySelector('[data-frac], [data-mixed]')).toBeNull();
      expect(el.innerHTML).toBe(`1,000 1/2 ${field.id}-TARGET`);
    });
  }
  it('S9 leaves Thai-side slot text untouched', async () => {
    const lesson = structuredClone(buildMathLesson()) as Record<string, any>;
    lesson.grade = 4;
    setField(lesson, fields[0], '1/2 V1-TARGET');
    lesson.steps[0].prompt.th = '1/2';
    const rendered = doc(await renderMathLesson(lesson as never));
    const th = Array.from(rendered.querySelectorAll('.bl')).find((box) =>
      box.querySelector('.bl-en')?.textContent?.includes('V1-TARGET'),
    )?.querySelector('.bl-th');
    expect(th?.textContent).toBe('1/2');
    expect(th?.querySelector('[data-frac], [data-mixed]')).toBeNull();
  });
  it('S10 excludes answer fields from the student output', async () => {
    const lesson = structuredClone(buildMathLesson()) as Record<string, any>;
    lesson.grade = 4;
    lesson.steps[3].items[0].answer.en = 'SIGN-ANSWER-SENTINEL 1/2';
    const rendered = await renderMathLesson(lesson as never);
    expect(rendered).not.toContain('SIGN-ANSWER-SENTINEL');
  });
  it('S11 does not add helpers to global Handlebars', async () => {
    await renderMathLesson(buildMathLesson() as never);
    expect(Object.keys(Handlebars.helpers).sort()).toEqual(globalHelpersAtLoad);
  });
  it('S12 renders the same expression deterministically', async () => {
    const a = await printed(fields[0], 'Add 1/2 and 2 1/3.');
    const b = await printed(fields[0], 'Add 1/2 and 2 1/3.');
    expect(a.outerHTML).toBe(b.outerHTML);
  });
  it('S13 escapes hostile markup and still converts the fraction', async () => {
    const el = await printed(fields[0], '<img src=x onerror=alert(1)> 1/2 & "q"');
    expect(el.querySelector('img')).toBeNull();
    expect(el.innerHTML).toContain('&lt;img');
    expect(el.querySelector('[data-frac]')).not.toBeNull();
    expect(el.textContent).toContain('<img');
  });
  it('S14 fraction defect fails when asserted', async () => {
    const fraction = await printed(fields[0], forms.fraction);
    expect(fraction.querySelector('[data-frac]')).not.toBeNull();
  });
  it('S14 mixed-number defect fails when asserted', async () => {
    const mixed = await printed(fields[0], forms.mixed);
    expect(mixed.querySelector('[data-mixed]')).not.toBeNull();
  });
  it('SC1 has the fraction and mixed-number CSS selectors', () => {
    expect(styles()).toMatch(/\[data-frac\]/);
    expect(styles()).toMatch(/\[data-frac-num\]/);
    expect(styles()).toMatch(/\[data-frac-den\]/);
    expect(styles()).toMatch(/\[data-mixed\]/);
  });
  it('SC2 draws a visible rule between fraction parts', () => {
    expect(styles()).toMatch(/\[data-frac-(?:num|den)\][^{]*\{[^}]*border-(?:top|bottom):\s*(?!0(?:px|pt|em))[\d.]+(?:px|pt|em)\s+solid\s+#[\da-f]{3,8}/i);
  });
  it('SC3 stacks the fraction parts', () => {
    expect(styles()).toMatch(/\[data-frac\][^{]*\{[^}]*display:\s*(?:inline-flex|inline-block)/i);
    expect(styles()).toMatch(/\[data-frac\][^{]*\{[^}]*flex-direction:\s*column/i);
  });
  it('SC4 keeps fraction numerals at 14pt or larger', () => {
    const css = styles();
    for (const part of ['num', 'den']) {
      expect(css).toMatch(new RegExp(`\\[data-frac-${part}\\][^{]*\\{[^}]*font-size:\\s*(?:1[4-9]|[2-9][0-9])(?:pt|px)`, 'i'));
    }
  });
  it('SC5 keeps the mixed number together on one baseline', () => {
    expect(styles()).toMatch(/\[data-mixed\][^{]*\{[^}]*white-space:\s*nowrap/i);
    expect(styles()).toMatch(/\[data-mixed\][^{]*\{[^}]*vertical-align:/i);
  });
});
