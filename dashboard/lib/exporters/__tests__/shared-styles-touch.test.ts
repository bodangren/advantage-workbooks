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
});
