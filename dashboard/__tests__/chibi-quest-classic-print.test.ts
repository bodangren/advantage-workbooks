import { createHash } from 'crypto';
import { describe, it, expect } from 'vitest';
import { getPrintStyles } from '../lib/document-wrapper/styles';
import { bookTheme } from '../lib/document-wrapper/utils';

// Track primary_v2_look_20261020, phase S9 fix round 3, row R30: the classic print is unchanged.
//
// Rule B-4 (the hero row release) and finding N11 (the score box total) change the chibi-quest
// look only. The classic print CSS is the digest guard of the whole round. The row reads the print
// styles of the Quest 4 book (a classic book) and compares their sha256 with a constant that the
// Red role computed at the Red base (2026-12-13, base 5b34a772). This file holds no Thai character.
// The row comes from test-strategy.md, part "Phase S9 fix round 3".

/** The sha256 of `getPrintStyles` for the Quest 4 book (the classic print CSS) at the Red base. */
const CLASSIC_PRINT_SHA256 = 'e1bf62dfb92e2e92faea24c192028a964a578389cd4fc2eb63aed27709054f10';

/** @param text Any text. @returns The SHA-256 digest as lower-case hex. */
function sha256(text: string): string {
  return createHash('sha256').update(text).digest('hex');
}

describe('classic print (S9 fix round 3, row R30)', () => {
  it('R30: the classic print styles of the Quest 4 book keep their digest and name no chibi-quest rule', () => {
    const classic = getPrintStyles(bookTheme({ seriesName: 'Quest 4', type: 'primary' }), { cover: true });
    console.log(`classic_print_sha256 ${sha256(classic)} length ${classic.length}`);
    expect(classic.length, 'length of the classic print CSS').toBeGreaterThan(10000);
    expect(classic, 'the classic print').not.toContain('look-chibi-quest');
    expect(sha256(classic), 'sha256 of the classic print CSS').toBe(CLASSIC_PRINT_SHA256);
  });
});
