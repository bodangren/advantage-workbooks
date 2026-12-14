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
const numericTokens = ['7', '123', '1,234', '12,345', '1,234,567', '1234'] as const;
type Convert = { label: string; text: string; whole?: string; num: string; den: string };
/** Every fraction or mixed number whose parts are all complete whole-number tokens. */
const convertCases: Convert[] = [
  ...numericTokens.flatMap((t): Convert[] => [
    { label: `mixed whole ${t}`, text: `${t} 1/2`, whole: t, num: '1', den: '2' },
    { label: `mixed numerator ${t}`, text: `1 ${t}/2`, whole: '1', num: t, den: '2' },
    { label: `mixed denominator ${t}`, text: `1 1/${t}`, whole: '1', num: '1', den: t },
    { label: `fraction numerator ${t}`, text: `${t}/2`, num: t, den: '2' },
    { label: `fraction denominator ${t}`, text: `1/${t}`, num: '1', den: t },
  ]),
  { label: 'fraction both parts grouped', text: '12,345/67,890', num: '12,345', den: '67,890' },
  { label: 'mixed all parts grouped', text: '1,234 12,345/67,890', whole: '1,234', num: '12,345', den: '67,890' },
];
/** Every shape that has a part that is not a complete whole-number token. */
const typedShapes = [
  { shape: 'decimal numerator', text: '1.5/2' },
  { shape: 'decimal denominator', text: '1/2.5' },
  { shape: 'leading zero decimal numerator', text: '0.5/2' },
  { shape: 'leading zero decimal denominator', text: '1/0.5' },
  { shape: 'grouped decimal numerator', text: '1,234.5/2' },
  { shape: 'grouped decimal denominator', text: '1/1,234.5' },
  { shape: 'trailing comma', text: '1,234,/2' },
  { shape: 'trailing point', text: '1,234./2' },
  { shape: 'malformed group numerator', text: '12,34/2' },
  { shape: 'malformed group denominator', text: '1/12,34' },
  { shape: 'group of four after a comma', text: '1,2345/2' },
  { shape: 'numerator glued to a letter', text: '1x/2' },
  { shape: 'numerator after a letter', text: 'a1/2' },
  { shape: 'denominator before a letter', text: '1/2a' },
];
/** The five shapes of the early Review A, round 2, findings F31 to F35. */
const reviewerShapes: Array<{ id: string; shape: string; text: string; convert?: Convert }> = [
  { id: 'F31', shape: 'grouped numerator', text: '1,234/2', convert: { label: '', text: '1,234/2', num: '1,234', den: '2' } },
  { id: 'F32', shape: 'grouped denominator', text: '1/1,234', convert: { label: '', text: '1/1,234', num: '1', den: '1,234' } },
  { id: 'F33', shape: 'mixed grouped denominator', text: '1 1/1,234', convert: { label: '', text: '1 1/1,234', whole: '1', num: '1', den: '1,234' } },
  { id: 'F34', shape: 'both parts grouped', text: '12,345/67,890', convert: { label: '', text: '12,345/67,890', num: '12,345', den: '67,890' } },
  { id: 'F35', shape: 'grouped decimal denominator', text: '1/1,234.5' },
];
const gridFields = [fields[0], fields[1], fields[2]];
/** Gives the typed text of a node, with a fraction element read as numerator, slash, denominator. */
function roundTrip(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
  if (!(node instanceof Element)) return '';
  if (node.matches('[data-frac]')) {
    return `${node.querySelector('[data-frac-num]')?.textContent ?? ''}/${node.querySelector('[data-frac-den]')?.textContent ?? ''}`;
  }
  return Array.from(node.childNodes, roundTrip).join('');
}
function typedSource(el: Element): string {
  return Array.from(el.childNodes, roundTrip).join('');
}
/** Expects one element that holds the whole number, numerator and denominator in full and nothing else. */
function expectOneElement(el: Element, marker: string, c: Convert): void {
  expect(typedSource(el)).toBe(`${c.text} ${marker}`);
  expect(el.querySelectorAll('[data-mixed]')).toHaveLength(c.whole === undefined ? 0 : 1);
  expect(el.querySelectorAll('[data-frac]')).toHaveLength(1);
  expect(el.childNodes).toHaveLength(2);
  expect((el.childNodes[1] as Text).textContent).toBe(` ${marker}`);
  const frac = el.querySelector('[data-frac]');
  expect(frac?.children).toHaveLength(2);
  expect(frac?.children[0]?.getAttribute('data-frac-num')).not.toBeNull();
  expect(frac?.children[1]?.getAttribute('data-frac-den')).not.toBeNull();
  expect(frac?.children[0]?.textContent).toBe(c.num);
  expect(frac?.children[1]?.textContent).toBe(c.den);
  if (c.whole === undefined) {
    expect(el.childNodes[0]).toBe(frac);
  } else {
    const mixed = el.querySelector('[data-mixed]');
    expect(el.childNodes[0]).toBe(mixed);
    expect(mixed?.firstChild?.textContent).toBe(`${c.whole} `);
    expect(mixed?.children).toHaveLength(1);
    expect(frac?.parentElement).toBe(mixed);
  }
}
/** Expects the typed text exactly, with no fraction element and no moved character. */
function expectTyped(el: Element, marker: string, text: string): void {
  expect(el.querySelector('[data-frac], [data-mixed]')).toBeNull();
  expect(el.innerHTML).toBe(escaped(`${text} ${marker}`));
  expect(el.textContent).toBe(`${text} ${marker}`);
}
/** The source path of each visible English field, in the order the lesson prints it. */
const RENDERED_ORDER = [
  '$.lesson_title',
  '$.steps.0.title',
  '$.steps.0.prompt',
  '$.steps.0.items.0.text',
  '$.steps.0.items.1.text',
  '$.steps.1.title',
  '$.steps.1.words.0.definition',
  '$.steps.1.words.1.definition',
  '$.steps.2.title',
  '$.steps.2.worked_example',
  '$.steps.2.steps.0',
  '$.steps.2.steps.1',
  '$.pictures.0.caption',
  '$.steps.3.title',
  '$.steps.3.prompt',
  '$.steps.3.items.0.text',
  '$.steps.3.items.1.text',
  '$.pictures.1.caption',
  '$.steps.4.title',
  '$.steps.4.items.0.prompt',
  '$.steps.4.items.1.prompt',
  '$.steps.5.title',
  '$.steps.5.problem',
  '$.steps.5.question',
  '$.steps.6.title',
  '$.steps.6.claim_frame',
  '$.steps.6.evidence_frame',
  '$.steps.6.reasoning_frame',
  '$.steps.7.title',
  '$.steps.7.items.0.prompt',
  '$.steps.7.items.0.options.0.text',
  '$.steps.7.items.0.options.1.text',
  '$.steps.7.items.0.options.2.text',
  '$.steps.7.items.1.prompt',
  '$.steps.7.items.1.options.0.text',
  '$.steps.7.items.1.options.1.text',
  '$.steps.7.items.1.options.2.text',
  '$.steps.7.items.2.prompt',
  '$.steps.7.items.2.options.0.text',
  '$.steps.7.items.2.options.1.text',
  '$.steps.7.items.2.options.2.text',
  '$.steps.7.items.3.prompt',
  '$.steps.7.items.3.options.0.text',
  '$.steps.7.items.3.options.1.text',
  '$.steps.7.items.3.options.2.text',
  '$.steps.7.items.4.prompt',
  '$.steps.7.items.4.options.0.text',
  '$.steps.7.items.4.options.1.text',
  '$.steps.7.items.4.options.2.text',
  '$.steps.7.items.5.prompt',
  '$.steps.7.items.5.options.0.text',
  '$.steps.7.items.5.options.1.text',
  '$.steps.7.items.5.options.2.text',
  '$.steps.8.title',
  '$.steps.8.prompt',
  '$.steps.8.items.0.text',
  '$.steps.8.items.1.text',
  '$.pictures.2.caption',
  '$.steps.9.title',
  '$.steps.9.prompt',
  '$.steps.9.items.0.text',
  '$.steps.9.items.1.text',
  '$.steps.10.title',
  '$.steps.10.questions.0.question',
  '$.steps.10.questions.1.question',
  '$.steps.10.questions.2.question',
  '$.steps.11.title',
  '$.steps.11.prompts.0',
  '$.steps.11.prompts.1',
  '$.steps.11.prompts.2',
] as const;
function gradeLesson(grade: number): Record<string, any> {
  const lesson = structuredClone(buildMathLesson()) as Record<string, any>;
  lesson.grade = grade;
  for (const field of fields) setField(lesson, field, `${field.id} ${gradeInput}`);
  return lesson;
}
function withoutStyle(html: string): string {
  return html.replace(/<style data-math>[\s\S]*?<\/style>/, '');
}
type CssRule = { selectors: string[]; decls: Record<string, string> };
/** Reads the flat rules of a CSS string, in source order, with comments removed. */
function parseRules(css: string): CssRule[] {
  const rules: CssRule[] = [];
  for (const m of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const decls: Record<string, string> = {};
    for (const part of m[2].split(';')) {
      const at = part.indexOf(':');
      if (at < 0) continue;
      decls[part.slice(0, at).trim().toLowerCase()] = part.slice(at + 1).trim().replace(/\s+/g, ' ');
    }
    rules.push({ selectors: m[1].split(',').map((s) => s.trim().replace(/\s+/g, ' ')), decls });
  }
  return rules;
}
/** Gives the merged declarations of every rule that lists the selector, later rules winning. */
function declsOf(css: string, selector: string): Record<string, string> {
  const merged: Record<string, string> = {};
  for (const rule of parseRules(css)) if (rule.selectors.includes(selector)) Object.assign(merged, rule.decls);
  return merged;
}
/** A box spans the width of its container when it stretches or takes the full width. */
function spansWidth(d: Record<string, string>): boolean {
  return d['align-self'] === 'stretch' || d['width'] === '100%';
}
type Bar = { owner: string; spans: boolean; thickness: string; color: string };
const BAR_BORDER = /^(\d*\.?\d+)(pt|px|em) solid (#[\da-f]{3,8})$/i;
/**
 * Finds every fraction bar the CSS draws. A bar is a rule line on a fraction part, a rule line or
 * bar box on a pseudo-element of the fraction, or a gradient line on the fraction itself.
 */
function barsOf(css: string): Bar[] {
  const bars: Bar[] = [];
  for (const part of ['num', 'den']) {
    const d = declsOf(css, `[data-frac-${part}]`);
    for (const side of ['border-top', 'border-bottom']) {
      const m = BAR_BORDER.exec(d[side] ?? '');
      if (m && parseFloat(m[1]) > 0) {
        bars.push({ owner: `[data-frac-${part}]`, spans: spansWidth(d), thickness: m[1] + m[2], color: m[3].toLowerCase() });
      }
    }
  }
  for (const pseudo of ['::before', '::after', ':before', ':after']) {
    const d = declsOf(css, `[data-frac]${pseudo}`);
    const full = d['width'] === '100%' || (/^0(?:px|pt)?$/.test(d['left'] ?? '') && /^0(?:px|pt)?$/.test(d['right'] ?? ''));
    for (const side of ['border-top', 'border-bottom']) {
      const m = BAR_BORDER.exec(d[side] ?? '');
      if (m && parseFloat(m[1]) > 0) {
        bars.push({ owner: `[data-frac]${pseudo}`, spans: full, thickness: m[1] + m[2], color: m[3].toLowerCase() });
      }
    }
    const height = /^(\d*\.?\d+(?:pt|px|em))$/.exec(d['height'] ?? '');
    const fill = /#[\da-f]{3,8}/i.exec(d['background'] ?? d['background-color'] ?? '');
    if (height && fill) {
      bars.push({ owner: `[data-frac]${pseudo}`, spans: full, thickness: height[1], color: fill[0].toLowerCase() });
    }
  }
  const frac = declsOf(css, '[data-frac]');
  const gradient = `${frac['background'] ?? ''} ${frac['background-image'] ?? ''}`;
  if (/linear-gradient/i.test(gradient)) {
    const size = `${frac['background-size'] ?? ''} ${frac['background'] ?? ''}`;
    const thickness = /(\d*\.?\d+(?:pt|px))/.exec(size);
    const color = /#[\da-f]{3,8}/i.exec(gradient);
    bars.push({
      owner: '[data-frac] gradient',
      spans: /100%/.test(size),
      thickness: thickness?.[1] ?? '',
      color: color?.[0].toLowerCase() ?? '',
    });
  }
  return bars;
}
/** The bar must belong to a box that spans the whole fraction, not to the denominator alone. */
function expectBarSpansFraction(css: string): void {
  const bars = barsOf(css);
  expect(bars.length, 'the CSS draws a fraction bar').toBeGreaterThan(0);
  for (const bar of bars) {
    expect(bar.spans, `the bar on ${bar.owner} spans the full width of the fraction`).toBe(true);
  }
}
/** The parts stay centered over the bar. */
function expectPartsCentered(css: string): void {
  const frac = declsOf(css, '[data-frac]');
  expect(frac['align-items'], 'the fraction keeps align-items: center').toBe('center');
  expect(frac['flex-direction'], 'the fraction keeps its column direction').toBe('column');
  for (const part of ['num', 'den']) {
    const d = declsOf(css, `[data-frac-${part}]`);
    if (spansWidth(d)) {
      expect(d['text-align'], `the stretched [data-frac-${part}] centers its text`).toBe('center');
    }
  }
}
/** The bar keeps its thickness and colour. */
function expectBarLook(css: string): void {
  const bars = barsOf(css);
  expect(bars.length, 'the CSS draws a fraction bar').toBeGreaterThan(0);
  for (const bar of bars) {
    expect(bar.thickness, `the bar on ${bar.owner} is 0.8pt thick`).toBe('0.8pt');
    expect(bar.color, `the bar on ${bar.owner} is #1f2937`).toBe('#1f2937');
  }
}
/** The grade 4 cells whose numerator has more characters than its denominator. */
const wideNumeratorCells: Convert[] = [
  ...convertCases.filter((c) => c.num.length > c.den.length),
  { label: 'improper fraction ten over three', text: '10/3', num: '10', den: '3' },
  { label: 'improper mixed number two and ten over three', text: '2 10/3', whole: '2', num: '10', den: '3' },
];
function visibleSourceFields(value: unknown, path = '$', found: Array<{ path: string; field: { en: string } }> = []): typeof found {
  if (!value || typeof value !== 'object') return found;
  if ('en' in value && 'th' in value && typeof value.en === 'string' && typeof value.th === 'string') {
    if (!path.toLowerCase().includes('answer')) found.push({ path, field: value as { en: string } });
    return found;
  }
  for (const [key, child] of Object.entries(value)) {
    visibleSourceFields(child, `${path}.${key}`, found);
  }
  return found;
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
    const lesson = structuredClone(buildMathLesson()) as Record<string, any>;
    lesson.grade = grade;
    const sources = visibleSourceFields(lesson);
    expect(sources.map((source) => source.path).sort()).toEqual([...RENDERED_ORDER].sort());
    for (const { path, field: sourceField } of sources) sourceField.en = `${path} ${gradeInput}`;
    const html = await renderMathLesson(lesson as never);
    const spans = Array.from(doc(html).querySelectorAll('.bl-en'));
    expect(spans).toHaveLength(RENDERED_ORDER.length);
    for (const [index, path] of RENDERED_ORDER.entries()) {
      const expected = `${path} ${gradeInput}`;
      expect(spans[index].textContent, `${path} at position ${index}`).toBe(expected);
      expect(spans[index].children).toHaveLength(0);
      expect(spans[index].innerHTML).toBe(escaped(expected));
    }
    expect(withoutStyle(html)).not.toMatch(/data-frac|data-mixed/);
  });
  it('S8 pins the grade 3 body', async () => {
    const html = withoutStyle(await renderMathLesson(gradeLesson(3) as never));
    expect(createHash('sha256').update(html).digest('hex')).toBe(GRADE3_BODY_SHA256);
  });
  it.each(gridFields.flatMap((field) => convertCases.map((c) => ({ ...c, field }))))(
    'S20 $label converts to one element across $field.id',
    async ({ field, ...c }) => {
      expectOneElement(await printed(field, c.text), `${field.id}-TARGET`, c);
    },
  );
  it.each([3, 5, 6].flatMap((grade) => convertCases.map((c) => ({ ...c, grade }))))(
    'S24 $label stays typed at grade $grade',
    async ({ grade, ...c }) => {
      expectTyped(await printed(fields[0], c.text, grade), 'V1-TARGET', c.text);
    },
  );
  it.each(gridFields.flatMap((field) => typedShapes.map((t) => ({ ...t, field }))))(
    'S23 $shape stays exactly typed across $field.id',
    async ({ field, text }) => {
      expectTyped(await printed(field, text), `${field.id}-TARGET`, text);
    },
  );
  it.each([3, 5, 6].flatMap((grade) => typedShapes.map((t) => ({ ...t, grade }))))(
    'S25 $shape stays typed at grade $grade',
    async ({ grade, text }) => {
      expectTyped(await printed(fields[0], text, grade), 'V1-TARGET', text);
    },
  );
  it.each(reviewerShapes.flatMap((entry) => fields.map((field) => ({ ...entry, field }))))(
    '$id $shape stays complete across $field.id',
    async ({ convert, text, field }) => {
      const el = await printed(field, text);
      if (convert) expectOneElement(el, `${field.id}-TARGET`, convert);
      else expectTyped(el, `${field.id}-TARGET`, text);
    },
  );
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
  it('SC6 draws the fraction bar across the full width of the fraction', () => {
    expectBarSpansFraction(styles());
  });
  it('SC7 keeps both fraction parts centered over the bar', () => {
    expectPartsCentered(styles());
  });
  it('SC8 keeps the fraction bar at 0.8pt in #1f2937', () => {
    expectBarLook(styles());
  });
  it('SC9 keeps the mixed number on one line', () => {
    expect(declsOf(styles(), '[data-mixed]')['white-space']).toBe('nowrap');
  });
  it('SC10 keeps the fraction and the mixed number on the middle of the line', () => {
    expect(declsOf(styles(), '[data-frac]')['vertical-align']).toBe('middle');
    expect(declsOf(styles(), '[data-mixed]')['vertical-align']).toBe('middle');
  });
  it.each(gridFields.flatMap((field) => wideNumeratorCells.map((c) => ({ ...c, field }))))(
    'S26 $label prints with a bar as wide as the fraction across $field.id',
    async ({ field, ...c }) => {
      const lesson = structuredClone(buildMathLesson()) as Record<string, any>;
      lesson.grade = 4;
      const marker = `${field.id}-TARGET`;
      setField(lesson, field, `${c.text} ${marker}`);
      const html = await renderMathLesson(lesson as never);
      const el = Array.from(doc(html).querySelectorAll('.bl-en')).find((node) => node.textContent?.includes(marker));
      if (!el) throw new Error(`${field.id} did not render`);
      expect(c.num.length).toBeGreaterThan(c.den.length);
      expectOneElement(el, marker, c);
      const css = /<style data-math>([\s\S]*?)<\/style>/.exec(html)?.[1] ?? '';
      expect(css).not.toBe('');
      expectBarSpansFraction(css);
      expectPartsCentered(css);
      expectBarLook(css);
    },
  );
});
