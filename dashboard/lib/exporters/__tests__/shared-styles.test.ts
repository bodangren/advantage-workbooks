import { describe, expect, it } from 'vitest';
import { getDigitalExportCss } from '../shared-styles';

/**
 * Class-name contract for the interactive digital export template.
 * Kept here so the template task can consume the same names the CSS must style.
 * Each name is a single class token with its own declared rule and body.
 */
export const DIGITAL_EXPORT_CSS_CLASSES = [
  'digital-export', // page container; carries the bounded max-width
  'digital-sidebar', // sidebar navigation list
  'digital-lesson', // one lesson section
  'activity-card', // shared card around every activity
  'article-text', // article paragraph text
  'vocab-list', // vocabulary list
  'mc-question', // multiple-choice question block
  'mc-option', // multiple-choice option label
  'match-word', // vocab-match word card
  'match-definition', // vocab-match definition card
  'selected', // selected state of a match card
  'matched', // matched state of a match card
  'wrong', // wrong state of a match card
  'fill-input', // fill-in-the-blank text input
  'writing-prompt', // writing prompt box
  'feedback-correct', // correct answer feedback
  'feedback-incorrect', // incorrect answer feedback
  'score-box', // total score box
  'submit-button', // Submit and Check button
] as const;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function ruleBody(css: string, name: string): string | null {
  const rule = new RegExp(`\\.${escapeRegExp(name)}\\s*\\{([^{}]*)\\}`, 'g');
  const match = rule.exec(css);
  return match ? match[1] : null;
}

function toPixels(value: number, unit: string): number | null {
  switch (unit.toLowerCase()) {
    case 'px':
      return value;
    case 'rem':
    case 'em':
      return value * 16;
    case 'pt':
      return value * (96 / 72);
    default:
      return null;
  }
}

/**
 * Returns the list of broken CSS rules. The real CSS must return an empty list.
 * Rule tags are stable so a mutant can be tied to the rule it breaks.
 */
function cssViolations(css: string): string[] {
  const violations: string[] = [];

  if (typeof css !== 'string' || css.trim().length === 0) {
    violations.push('css-text');
    return violations;
  }

  for (const name of DIGITAL_EXPORT_CSS_CLASSES) {
    const body = ruleBody(css, name);
    if (body === null) {
      violations.push(`class:${name}:missing`);
    } else if (body.trim().length === 0) {
      violations.push(`class:${name}:empty`);
    }
  }

  // Rule 7: container max-width from 40rem to 80rem (640px to 1280px).
  const container = ruleBody(css, 'digital-export');
  if (container === null) {
    violations.push('container:max-width:missing');
  } else {
    const match = container.match(/max-width\s*:\s*([0-9]*\.?[0-9]+)\s*(rem|px)\b/i);
    if (!match) {
      violations.push('container:max-width:missing');
    } else {
      const pixels = toPixels(Number(match[1]), match[2]);
      if (pixels === null || pixels < 640 || pixels > 1280) {
        violations.push('container:max-width:out-of-range');
      }
    }
  }

  // Rule 7: every font-size is 0.875rem (14px) or more. Parse number and unit.
  const fontDeclarations = css.match(/font-size\s*:[^;}]*/gi) ?? [];
  for (const declaration of fontDeclarations) {
    const match = declaration.match(/:\s*([0-9]*\.?[0-9]+)\s*(rem|em|px|pt)\b/i);
    if (!match) {
      violations.push('font-size:unparseable');
      continue;
    }
    const pixels = toPixels(Number(match[1]), match[2]);
    if (pixels === null || pixels < 14) {
      violations.push('font-size:too-small');
    }
  }

  // Rule 4: no print rules survive the screen stylesheet.
  const printRules: Array<[RegExp, string]> = [
    [/@page\b/i, 'print:@page'],
    [/page-break-/i, 'print:page-break'],
    [/break-before/i, 'print:break-before'],
    [/break-after/i, 'print:break-after'],
    [/string-set/i, 'print:string-set'],
    [/target-counter/i, 'print:target-counter'],
  ];
  for (const [pattern, tag] of printRules) {
    if (pattern.test(css)) {
      violations.push(tag);
    }
  }

  // Rule 5: no import and no remote URL.
  if (/@import\b/i.test(css)) {
    violations.push('offline:@import');
  }
  const urls = /url\(([^)]*)\)/gi;
  let url: RegExpExecArray | null;
  while ((url = urls.exec(css)) !== null) {
    if (/https?:|\/\//i.test(url[1])) {
      violations.push('offline:url');
    }
  }

  // Rule 6: the CSS must not close its own style block.
  if (/<\/style/i.test(css)) {
    violations.push('style-close');
  }

  // Rule 8: balanced braces.
  const open = (css.match(/\{/g) ?? []).length;
  const close = (css.match(/\}/g) ?? []).length;
  if (open !== close) {
    violations.push('braces');
  }

  return violations;
}

describe('getDigitalExportCss()', () => {
  it('returns a non-empty CSS string', () => {
    const css = getDigitalExportCss();
    expect(typeof css).toBe('string');
    expect(css.trim().length).toBeGreaterThan(0);
  });

  it('defines every required class with a non-empty declaration body', () => {
    const classViolations = cssViolations(getDigitalExportCss()).filter(tag =>
      tag.startsWith('class:'),
    );
    expect(classViolations).toEqual([]);
  });

  it('uses a bounded container width and a readable base font size', () => {
    const violations = cssViolations(getDigitalExportCss()).filter(tag =>
      tag.startsWith('container:') || tag.startsWith('font-size:'),
    );
    expect(violations).toEqual([]);
  });

  it('strips every print rule', () => {
    const violations = cssViolations(getDigitalExportCss()).filter(tag =>
      tag.startsWith('print:'),
    );
    expect(violations).toEqual([]);
  });

  it('stays offline with no import and no remote URL', () => {
    const violations = cssViolations(getDigitalExportCss()).filter(tag =>
      tag.startsWith('offline:'),
    );
    expect(violations).toEqual([]);
  });

  it('does not close its own style block', () => {
    expect(cssViolations(getDigitalExportCss())).not.toContain('style-close');
  });

  it('has balanced braces', () => {
    expect(cssViolations(getDigitalExportCss())).not.toContain('braces');
  });

  it('accepts the real CSS with no violations', () => {
    expect(cssViolations(getDigitalExportCss())).toEqual([]);
  });

  it('is pure across calls', () => {
    expect(getDigitalExportCss()).toBe(getDigitalExportCss());
  });

  it('flags each mutant with its own violation', () => {
    const realCss = getDigitalExportCss();
    const removedClass = DIGITAL_EXPORT_CSS_CLASSES[0];
    const removedRule = realCss.replace(
      new RegExp(`\\.${removedClass}\\s*\\{[^{}]*\\}`, 'g'),
      '',
    );
    expect(cssViolations(removedRule)).toContain(`class:${removedClass}:missing`);
    expect(cssViolations(`${realCss}\n@page { margin: 1cm; }`)).toContain('print:@page');
    expect(
      cssViolations(`${realCss}\n.remote { background: url(https://example.test/a.png); }`),
    ).toContain('offline:url');
    expect(cssViolations(`${realCss}\n</style>`)).toContain('style-close');

    const firstBrace = realCss.indexOf('}');
    expect(firstBrace).toBeGreaterThanOrEqual(0);
    const unbalanced = realCss.slice(0, firstBrace) + realCss.slice(firstBrace + 1);
    expect(cssViolations(unbalanced)).toContain('braces');

    expect(cssViolations(`${realCss}\n.font-mutant { font-size: 8px; }`)).toContain(
      'font-size:too-small',
    );
  });
});
