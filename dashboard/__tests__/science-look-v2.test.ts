/**
 * Phase 2 Red test for the Science new look.
 *
 * Track: science_p3_book1_lessons_2_14 (lessons 2 to 14).
 * Design: test-strategy.md section 5 (decisions N2-D1 to N2-D14, rows LV1 to
 * LV13, mutants MV1 to MV13, proof protocol 5.6). The order rows B8 and B9 sit
 * in science-lesson-batch.test.ts with the mutants MB12 to MB16.
 * Proof protocol: Red commit holds this file plus the amended frozen file and
 * no other product change; the gate command fails here; a scratch reference
 * outside the repo passes every row; each mutant MV1 to MV13 fails its row.
 *
 * Mutant map: MV1 -> LV1; MV2 -> LV2; MV3 -> LV3; MV4 -> LV4; MV5 -> LV5;
 * MV6,MV7 -> LV6; MV8 -> LV7; MV9 -> LV8,LV9; MV10 -> LV11; MV11 -> LV10;
 * MV12 -> LV12; MV13 -> LV13.
 *
 * All fixtures are synthetic with made-up ids. No real node id, no lesson
 * text, no Thai. Render only, no Chrome, no PDF, no release.
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { scienceAnswerKey } from '../lib/science/answer-key';
import { renderScienceDocument, renderScienceLesson } from '../lib/science/render';
import { getScienceStyles } from '../lib/science/styles';
import { buildScienceLesson, buildSciencePackage } from './fixtures/science-fixtures';

const dashboardRoot = path.resolve(__dirname, '..');

const STEP_IDS = [
  'before-you-explore',
  'key-vocabulary',
  'read-the-article',
  'collect-vocabulary',
  'investigate',
  'record-data',
  'comprehension-check',
  'explain',
  'vocabulary-practice',
  'apply',
  'language-questions',
  'lesson-reflection',
];

const KEY_STEPS = [
  'investigate',
  'record-data',
  'comprehension-check',
  'explain',
  'vocabulary-practice',
  'apply',
  'language-questions',
];

const INVESTIGATE_EN = 'The shadow grows when the light moves closer.';
const EXPLAIN_EN = 'Light moves in a line, so a near light makes a big shadow.';
const LANG1_EN = 'I see a long shadow on the wall.';
const LANG2_EN = 'Where did you put the lamp?';

const ALLOWED_FONTS = [
  'Merriweather',
  'Open Sans',
  'Sarabun',
  'Fredoka',
  'Mitr',
  'Quicksand',
  'serif',
  'sans-serif',
  'monospace',
];

const FORBIDDEN_TOKENS = [
  'rgba(',
  'hsla(',
  'opacity',
  'box-shadow',
  'text-shadow',
  'gradient',
  'filter',
  'backdrop-filter',
  'mix-blend-mode',
  '@import',
  'url(',
];

function parse(html: string): Document {
  return new DOMParser().parseFromString(html, 'text/html');
}

function textOf(el: Element | null | undefined): string {
  return (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
}

function cssNoComments(): string {
  return getScienceStyles().replace(/\/\*[\s\S]*?\*\//g, '');
}

function firstPt(css: string, pattern: RegExp): number | null {
  const m = pattern.exec(css);
  return m ? Number(m[1]) : null;
}

function firstMm(css: string, pattern: RegExp): number | null {
  const m = pattern.exec(css);
  return m ? Number(m[1]) : null;
}

function hexToChannels(hex: string): [number, number, number] {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function isGrey(hex: string): boolean {
  const [r, g, b] = hexToChannels(hex);
  return Math.max(r, g, b) - Math.min(r, g, b) < 16;
}

function bandEntries(css: string): Array<{ id: string; color: string }> {
  const found = new Map<string, string>();
  for (const chunk of css.split('}')) {
    const open = chunk.indexOf('{');
    if (open < 0) continue;
    const selector = chunk.slice(0, open);
    const body = chunk.slice(open + 1);
    if (!selector.includes('data-step-id')) continue;
    const idMatch = /data-step-id\s*=\s*["']?([a-z-]+)/.exec(selector);
    const colorMatch = /(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})/.exec(body);
    if (idMatch && colorMatch && !found.has(idMatch[1])) {
      found.set(idMatch[1], colorMatch[1].toLowerCase());
    }
  }
  return STEP_IDS.filter((id) => found.has(id)).map((id) => ({ id, color: found.get(id) as string }));
}

function allBilingualCount(lesson: Record<string, unknown>): number {
  let n = 0;
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) {
      for (const entry of value) visit(entry);
      return;
    }
    if (value !== null && typeof value === 'object') {
      const record = value as Record<string, unknown>;
      const keys = Object.keys(record);
      if (keys.length === 2 && typeof record['th'] === 'string' && typeof record['en'] === 'string') {
        n += 1;
        return;
      }
      for (const key of keys) visit(record[key]);
    }
  };
  visit(lesson);
  return n;
}

function answerRefCount(lesson: Record<string, unknown>): number {
  let n = 0;
  const steps = lesson['steps'] as Array<Record<string, unknown>>;
  for (const step of steps) {
    if ('answer' in step) {
      const answer = step['answer'] as { kind?: string } | null;
      if (answer !== null && typeof answer === 'object' && answer.kind === 'model') n += 1;
    }
    if (step['id'] === 'language-questions') {
      n += (step['questions'] as Array<unknown>).length;
    }
  }
  return n;
}

describe('LV1 body type', () => {
  it('holds 14pt or more for .science-lesson and .bl-en', () => {
    const css = cssNoComments();
    const bodyPt = firstPt(css, /\.science-lesson\s*\{[^}]*?font-size:\s*([\d.]+)pt/);
    const enPt = firstPt(css, /\.bl-en\s*\{[^}]*?font-size:\s*([\d.]+)pt/);
    expect(bodyPt).not.toBeNull();
    expect(enPt).not.toBeNull();
    const bodyPtMin = Math.min(bodyPt as number, enPt as number);
    expect(bodyPtMin).toBeGreaterThanOrEqual(14);
    expect(bodyPt as number).toBeGreaterThanOrEqual(14);
    expect(enPt as number).toBeGreaterThanOrEqual(14);
  });
});

describe('LV2 step title and subtitle', () => {
  it('holds 18pt for .science-step h2 and 15pt for .step-subtitle', () => {
    const css = cssNoComments();
    const titlePt = firstPt(css, /\.science-step\s+h2\s*\{[^}]*?font-size:\s*([\d.]+)pt/);
    const subPt = firstPt(css, /\.step-subtitle\s*\{[^}]*?font-size:\s*([\d.]+)pt/);
    expect(titlePt).not.toBeNull();
    expect(subPt).not.toBeNull();
    expect(titlePt as number).toBe(18);
    expect(subPt as number).toBe(15);
  });
});

describe('LV3 small type guard', () => {
  it('lets only key rules and the page-number rule sit under 14pt, with a 14pt badge', () => {
    const css = cssNoComments();
    let smallTypeRules = 0;
    let smallTypeFaults = 0;
    for (const chunk of css.split('}')) {
      const open = chunk.indexOf('{');
      if (open < 0) continue;
      const selector = chunk.slice(0, open);
      const body = chunk.slice(open + 1);
      const m = /font-size:\s*([\d.]+)pt/.exec(body);
      if (!m) continue;
      if (Number(m[1]) >= 14) continue;
      smallTypeRules += 1;
      const isKey = /data-answer-key|\.science-key|\.key-|data-key/.test(selector);
      const isPageNumber = /page-number/.test(selector);
      if (!isKey && !isPageNumber) smallTypeFaults += 1;
    }
    expect(smallTypeRules).toBeGreaterThan(0);
    expect(smallTypeFaults).toBe(0);
    const badgePt = firstPt(css, /\[data-step-badge\][^{]*\{[^}]*?font-size:\s*([\d.]+)pt/);
    expect(badgePt).not.toBeNull();
    expect(badgePt as number).toBe(14);
  });
});

describe('LV4 band colours', () => {
  it('holds 12 different band colours, one per step id', () => {
    const css = cssNoComments();
    const entries = bandEntries(css);
    expect(entries.map((e) => e.id).sort()).toEqual([...STEP_IDS].sort());
    const bandColors = entries.length;
    const bandColorsDistinct = new Set(entries.map((e) => e.color)).size;
    expect(bandColors).toBe(12);
    expect(bandColorsDistinct).toBe(12);
  });
});

describe('LV5 band greys', () => {
  it('holds no grey band colour', () => {
    const css = cssNoComments();
    const entries = bandEntries(css);
    expect(entries.length).toBe(12);
    const bandGreys = entries.filter((e) => isGrey(e.color)).length;
    expect(bandGreys).toBe(0);
  });
});

describe('LV6 write and drawing space', () => {
  it('holds 18mm or more of write space and 70mm or more of drawing space', () => {
    const css = cssNoComments();
    const writeMm = firstMm(css, /write-space[^{]*\{[^}]*?min-height:\s*([\d.]+)mm/);
    const drawingMm = firstMm(css, /\.drawing-space\s*\{[^}]*?min-height:\s*([\d.]+)mm/);
    expect(writeMm).not.toBeNull();
    expect(drawingMm).not.toBeNull();
    expect(writeMm as number).toBeGreaterThanOrEqual(18);
    expect(drawingMm as number).toBeGreaterThanOrEqual(70);
  });
});

describe('LV7 forbidden tokens and fonts', () => {
  it('holds no forbidden token and only allowed font families', () => {
    const css = cssNoComments();
    for (const token of FORBIDDEN_TOKENS) {
      expect(css.includes(token), `forbidden ${token}`).toBe(false);
    }
    const families = Array.from(css.matchAll(/font-family:\s*([^;]+);/g)).map((m) => m[1]);
    expect(families.length).toBeGreaterThan(0);
    for (const list of families) {
      for (const name of list.split(',')) {
        expect(ALLOWED_FONTS).toContain(name.replace(/["']/g, '').trim());
      }
    }
  });
});

describe('LV8 no key in the student document', () => {
  it('holds no data-answer-key element, no Answer Key heading and no key text', async () => {
    const html = await renderScienceDocument(buildSciencePackage() as never);
    const doc = parse(html);
    expect(doc.querySelector('section[data-answer-key]')).toBeNull();
    expect(doc.querySelector('[data-answer-key]')).toBeNull();
    expect(html).not.toContain('Answer Key');
  });
});

describe('LV9 no answer reference value', () => {
  it('holds no key item and no model answer text', async () => {
    const html = await renderScienceDocument(buildSciencePackage() as never);
    const doc = parse(html);
    expect(doc.querySelectorAll('[data-key-item]').length).toBe(0);
    expect(doc.querySelectorAll('[data-key-step]').length).toBe(0);
    expect(html).not.toContain(INVESTIGATE_EN);
    expect(html).not.toContain(EXPLAIN_EN);
    expect(html).not.toContain(LANG1_EN);
    expect(html).not.toContain(LANG2_EN);
  });
});

describe('LV10 picture box', () => {
  it('prints one box per picture with the slot id and the caption, and no img', async () => {
    const lesson = buildScienceLesson();
    const html = await renderScienceLesson(lesson as never);
    const doc = parse(html);
    const pictures = lesson['pictures'] as Array<Record<string, unknown>>;
    expect(pictures.length).toBe(3);
    expect(doc.querySelector('img')).toBeNull();
    expect(html).not.toContain('src=');
    for (const picture of pictures) {
      expect(html).not.toContain(String(picture['forge_brief']));
    }
    for (const picture of pictures) {
      const slot = String(picture['slot_id']);
      const boxes = doc.querySelectorAll(`figure[data-picture-slot="${slot}"]`);
      expect(boxes.length).toBe(1);
      expect(textOf(boxes[0].querySelector('[data-picture-label]'))).toContain('Picture');
      expect(textOf(boxes[0].querySelector('[data-picture-label]'))).toContain(slot);
      const caption = picture['caption'] as { th: string; en: string };
      expect(textOf(boxes[0])).toContain(caption.en);
      expect(textOf(boxes[0])).toContain(caption.th);
    }
  });
});

describe('LV11 key marker gone', () => {
  it('holds no science:key marker in the shell partial or the renderer', () => {
    const shell = fs.readFileSync(path.join(dashboardRoot, 'templates', 'partials', 'science', 'shell.html'), 'utf8');
    const render = fs.readFileSync(path.join(dashboardRoot, 'lib', 'science', 'render.ts'), 'utf8');
    const shellHits = shell.split('science:key').length - 1;
    const renderHits = render.split('science:key').length - 1;
    const keyMarkers = shellHits + renderHits;
    expect(shellHits).toBe(0);
    expect(renderHits).toBe(0);
    expect(keyMarkers).toBe(0);
  });
});

describe('LV12 key builder stays', () => {
  it('still returns one data-answer-key section with the 7 graded steps in order', async () => {
    const lesson = buildScienceLesson();
    const key = await scienceAnswerKey(lesson as never);
    expect(key).toContain('data-answer-key');
    const doc = parse(`<div>${key}</div>`);
    const ids = Array.from(doc.querySelectorAll('[data-key-step]')).map((el) => el.getAttribute('data-key-step'));
    expect(ids).toEqual(KEY_STEPS);
  });
});

describe('LV13 printable slot markers', () => {
  it('prints one Thai slot marker per printable slot', async () => {
    const pkg = buildSciencePackage() as unknown as Record<string, unknown>;
    const lesson = pkg['lesson'] as Record<string, unknown>;
    const slots = allBilingualCount(lesson);
    const answerReferenceSlots = answerRefCount(lesson);
    const printableSlots = slots - answerReferenceSlots;
    expect(slots).toBeGreaterThan(0);
    expect(answerReferenceSlots).toBeGreaterThan(0);
    expect(printableSlots).toBeGreaterThan(0);
    const html = await renderScienceDocument(pkg as never);
    const markers = (html.match(/\[TH:/g) ?? []).length;
    expect(markers).toBe(printableSlots);
  });
});
