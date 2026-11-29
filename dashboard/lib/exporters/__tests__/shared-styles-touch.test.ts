import { describe, expect, it } from 'vitest';
import { getDigitalExportCss } from '../shared-styles';

/**
 * Touch-size contract for the shared digital stylesheet (Review C F6 and F4).
 * The test parses declarations, not a bare digit, so it cannot pass on any
 * unrelated numeric value in the CSS (anti-pattern A3).
 */

function declarationsFor(css: string, className: string): string[] {
  const bodies: string[] = [];
  const rules = /([^{}]+)\{([^{}]*)\}/g;
  const classPattern = new RegExp(`\\.${className}(?![\\w-])`);
  let rule: RegExpExecArray | null = rules.exec(css);
  while (rule) {
    const selectors = rule[1].split(',').map(selector => selector.trim());
    if (selectors.some(selector => classPattern.test(selector))) {
      bodies.push(rule[2]);
    }
    rule = rules.exec(css);
  }
  return bodies;
}

function declaredPixels(css: string, className: string, properties: string[]): number | null {
  const bodies = declarationsFor(css, className);
  if (bodies.length === 0) { return null; }
  let result: number | null = null;
  for (const property of properties) {
    const pattern = new RegExp(`(?:^|[;\\n])\\s*${property}\\s*:\\s*([^;}\\n]+)`, 'i');
    for (const body of bodies) {
      const match = pattern.exec(body);
      if (!match) { continue; }
      const value = /([0-9]*\.?[0-9]+)\s*(px|rem|em|pt)\b/i.exec(match[1]);
      if (!value) { continue; }
      const number = Number(value[1]);
      switch (value[2].toLowerCase()) {
        case 'px': result = number; break;
        case 'rem':
        case 'em': result = number * 16; break;
        case 'pt': result = number * (96 / 72); break;
      }
    }
  }
  return result;
}

describe('getDigitalExportCss() touch sizes', () => {
  it('T11 gives match cards, fill inputs and the submit button a min-height of at least 44px', () => {
    const css = getDigitalExportCss();
    for (const className of ['match-word', 'match-definition', 'fill-input', 'submit-button']) {
      const height = declaredPixels(css, className, ['min-height', 'min-block-size']);
      expect(height, `${className} min-height is declared`).not.toBeNull();
      expect(height!, `${className} min-height`).toBeGreaterThanOrEqual(44);
    }
  });

  it('T11 keeps the fill input font size at 16px or above for tablet focus', () => {
    const fontSize = declaredPixels(getDigitalExportCss(), 'fill-input', ['font-size']);
    expect(fontSize, 'fill-input font-size is declared').not.toBeNull();
    expect(fontSize!).toBeGreaterThanOrEqual(16);
  });

  it('R3-6 (C-F6): every multiple-choice option label has a min-height of at least 44px', () => {
    const height = declaredPixels(getDigitalExportCss(), 'mc-option', ['min-height', 'min-block-size']);
    expect(height, 'mc-option min-height is declared').not.toBeNull();
    expect(height!, 'mc-option min-height').toBeGreaterThanOrEqual(44);
  });

  it('R3-5 (C-F4): a submitted fill input keeps a declared font size of at least 16px', () => {
    const css = getDigitalExportCss();
    for (const classes of [['fill-input', 'feedback-correct'], ['fill-input', 'feedback-incorrect']]) {
      const size = winningFontSizePx(css, classes);
      expect(size, `${classes.join('.')} declares a font-size`).not.toBeNull();
      expect(size!, `${classes.join('.')} font-size`).toBeGreaterThanOrEqual(16);
    }
  });
});

/**
 * Resolve the winning font-size for an element that carries the given classes.
 * A plain "any digit" scan would accept the 0.875rem feedback rule that loses
 * to the 1rem input rule, so the helper applies class specificity and source
 * order (anti-pattern A3).
 */
function classTokens(selector: string): string[] {
  const cleaned = selector.replace(/\[[^\]]*\]/g, '').replace(/::?[a-zA-Z-]+(\([^)]*\))?/g, '');
  return (cleaned.match(/\.[A-Za-z0-9_-]+/g) ?? []).map(token => token.slice(1));
}

function fontsizeInPixels(value: string): number | null {
  const parsed = /([0-9]*\.?[0-9]+)\s*(px|rem|em|pt)\b/i.exec(value);
  if (!parsed) { return null; }
  const number = Number(parsed[1]);
  switch (parsed[2].toLowerCase()) {
    case 'px': return number;
    case 'rem':
    case 'em': return number * 16;
    case 'pt': return number * (96 / 72);
    default: return null;
  }
}

function winningFontSizePx(css: string, classes: string[]): number | null {
  const rules = /([^{}]+)\{([^{}]*)\}/g;
  let best: { px: number; specificity: number; order: number } | null = null;
  let order = 0;
  let rule: RegExpExecArray | null = rules.exec(css);
  while (rule) {
    for (const selector of rule[1].split(',')) {
      const tokens = classTokens(selector);
      if (tokens.length === 0 || !tokens.every(token => classes.includes(token))) { continue; }
      const ids = (selector.match(/#[\w-]+/g) ?? []).length;
      const specificity = ids * 100 + tokens.length * 10;
      const match = /(?:^|[;\n])\s*font-size\s*:\s*([^;}\n]+)/i.exec(rule[2]);
      if (!match) { continue; }
      const px = fontsizeInPixels(match[1]);
      if (px === null) { continue; }
      if (!best || specificity > best.specificity || (specificity === best.specificity && order > best.order)) {
        best = { px, specificity, order };
      }
    }
    order += 1;
    rule = rules.exec(css);
  }
  return best ? best.px : null;
}
