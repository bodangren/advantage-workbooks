import fs from 'fs';
import path from 'path';
import { describe, it, expect } from 'vitest';
import { getChibiQuestStyles } from '../lib/document-wrapper/chibi-quest-styles';
import { readTemplateSource } from './fixtures/template-source';

// Track primary_v2_look_20261020, phase S9 fix round 1: the Level and the CEFR badge of the
// lesson header print on two lines when the lesson title is long (Quest 6.2, lesson 2,
// "The Three Goats and the Bridge"). The badge row shrinks with the title, so the badge box
// becomes narrower than its text and the value drops to the next line.
//
// The rows R17 and R18 come from test-strategy.md, part "Phase S9: fix round 1".
// This file reads no package, no lesson text, and no Thai. Every assertion prints
// English words, counts, or digests.

// The badge row of the lesson header: the "Level 6" badge and the "CEFR A1+" badge.
const BADGE_ROW = '.look-chibi-quest .level-badges';
const BADGE = '.look-chibi-quest .badge';

/** Every declaration block of the selector in the CSS text. */
function scopedBlocks(css: string, selector: string): string[] {
  const bodies: string[] = [];
  let from = 0;
  for (;;) {
    const at = css.indexOf(selector, from);
    if (at < 0) return bodies;
    const open = css.indexOf('{', at + selector.length);
    if (open < 0) return bodies;
    const close = css.indexOf('}', open + 1);
    if (close < 0) return bodies;
    bodies.push(css.slice(open + 1, close));
    from = close + 1;
  }
}

/** True when the CSS holds the selector in one rule block that declares every listed property. */
function scopedRule(css: string, selector: string, declarations: RegExp[]): boolean {
  return scopedBlocks(css, selector).some((body) => declarations.every((declaration) => declaration.test(body)));
}

/** The CSS of the classic print, read from the files that hold it. */
function classicCss(): string {
  const parts: string[] = [];
  parts.push(readTemplateSource('primary'));
  const styles = path.resolve(process.cwd(), 'lib', 'document-wrapper', 'styles.ts');
  parts.push(fs.readFileSync(styles, 'utf8'));
  return parts.join('\n');
}

describe('chibi-quest lesson header badge fit (S9 fix round 1)', () => {
  it('R17: keeps the badge row at its natural width and the badge text on one line', () => {
    const css = getChibiQuestStyles();
    expect(
      scopedRule(css, BADGE_ROW, [/flex-shrink\s*:\s*0/]) || scopedRule(css, BADGE_ROW, [/flex\s*:\s*none/]),
      `${BADGE_ROW} must declare flex-shrink: 0 or flex: none`,
    ).toBe(true);
    expect(
      scopedRule(css, BADGE, [/white-space\s*:\s*nowrap/]),
      `${BADGE} must declare white-space: nowrap`,
    ).toBe(true);
  });

  it('R18: leaves the classic print unchanged', () => {
    const css = classicCss();
    const rows = css.match(/\.level-badges[^{]*\{[^}]*\}/g) ?? [];
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      expect(row).not.toMatch(/flex-shrink\s*:/);
      expect(row).not.toMatch(/white-space\s*:\s*nowrap/);
    }
    const badges = css.match(/\.badge[^{]*\{[^}]*\}/g) ?? [];
    for (const badge of badges) {
      expect(badge).not.toMatch(/white-space\s*:\s*nowrap/);
    }
  });
});
