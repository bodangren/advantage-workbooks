import { describe, it, expect } from 'vitest';
import {
  S9_ALLOWED_KIT_SELECTORS,
  S9_HERO_ROW_PROPERTIES,
  S9_HERO_ROW_SELECTORS,
  changedKitCss,
  isAllowedKitSelector,
  kitRuleCount,
} from './helpers/book-project-rows';

// Track primary_v2_look_20261020, phase S9 fix round 4, the Review A findings R-A4 and R-B4 of the
// kit guard of row S9-R11 (helper `dashboard/__tests__/helpers/book-project-rows.ts`).
//
// R-A4: `isAllowedKitSelector` accepted any selector that held the word `badge` or the text
// `.section-toc`, so `.look-chibi-quest .read-article-step:not(.badge)` (which can hide the
// article with `display: none`) and `.look-chibi-quest .section-toc-other` reached the allowed
// list. The list is exact now, and every part of a selector list must match one entry.
//
// R-B4: the rule parser dropped the at-rule scope of a rule before the comparison, so wrapping a
// protected rule in `@media screen` left the rule count and the selector list equal and reported
// no change. The identity of a rule now holds its at-rule scope.
//
// This file reads short synthetic CSS texts and the exported helper functions. It holds no Thai
// character, and it prints English values and counts only.

describe('S9 kit guard (fix round 4, findings R-A4 and R-B4)', () => {
  describe('S9-R17: a changed kit selector must equal an allowed selector exactly', () => {
    it('S9-R17: an unrelated selector that holds an allowed word is not allowed', () => {
      const rejected = [
        // The two selectors that the Review A of the fix round 3 accepted.
        '.look-chibi-quest .read-article-step:not(.badge)',
        '.look-chibi-quest .section-toc-other',
        // A longer class name, a longer selector, and a rule under another selector.
        '.look-chibi-quest .badge-box',
        '.look-chibi-quest .chibi-hero-row .badge',
        '.look-chibi-quest .chibi-hero-row:not(.first)',
        '.look-chibi-quest .section-toc li',
        'body.look-chibi-quest .article-text',
        // A rule inside an at-rule keeps its scope in the identity, so it is not an allowed selector.
        '@media screen .look-chibi-quest .chibi-hero-row',
      ];
      for (const selector of rejected) {
        expect(isAllowedKitSelector(selector), `allowed? ${selector}`).toBe(false);
      }
      // One bad part is enough to fail a selector list.
      expect(isAllowedKitSelector('.look-chibi-quest .badge, .look-chibi-quest .section-toc-other')).toBe(false);
      expect(isAllowedKitSelector('.look-chibi-quest .badge, .look-chibi-quest .section-toc')).toBe(true);
      // An empty selector matches nothing.
      expect(isAllowedKitSelector('')).toBe(false);
      console.log(`rejected_selectors ${rejected.length + 2}`);
    });

    it('S9-R17: the two hero row rules and every allowed selector pass, and the list is exact', () => {
      for (const selector of S9_ALLOWED_KIT_SELECTORS) {
        expect(isAllowedKitSelector(selector), `allowed? ${selector}`).toBe(true);
      }
      // The property check runs on the two exact hero selectors only.
      expect(S9_HERO_ROW_SELECTORS).toEqual(['.look-chibi-quest .chibi-hero-row', '.look-chibi-quest .chibi-hero-row .paragraph']);
      expect(S9_HERO_ROW_SELECTORS.every((selector) => S9_ALLOWED_KIT_SELECTORS.includes(selector))).toBe(true);
      expect(S9_HERO_ROW_PROPERTIES).toEqual(['break-inside', 'page-break-inside']);
      // A badge rule and a table of contents rule stay allowed: the fix rounds 1 to 3 changed them.
      expect(S9_ALLOWED_KIT_SELECTORS).toContain('.look-chibi-quest .badge');
      expect(S9_ALLOWED_KIT_SELECTORS).toContain('.look-chibi-quest .section-toc ul.toc-list');
      console.log(`allowed_selectors ${S9_ALLOWED_KIT_SELECTORS.length} hero_selectors ${S9_HERO_ROW_SELECTORS.length}`);
    });
  });

  describe('S9-R18: a kit rule keeps the at-rule scope of its identity', () => {
    /** The protected keep rule of the inline picture box, as the kit CSS declares it. */
    const RULE = '.look-chibi-quest .inline-img-box { break-inside: avoid; page-break-inside: avoid; }';

    it('S9-R18: a rule moved into @media screen is reported as a changed rule', () => {
      const moved = `@media screen { ${RULE} }`;
      expect(kitRuleCount(RULE), 'rules of the rule at the root').toBe(1);
      expect(kitRuleCount(moved), 'rules of the rule inside the at-rule').toBe(1);
      const changed = changedKitCss(RULE, moved);
      const identities = [...changed.keys()];
      console.log(`changed_identities ${identities.length} :: ${identities.join(' | ')}`);
      // The at-rule move names a scoped identity, and that identity is not an allowed selector.
      expect(identities, 'the at-rule scope in the identity').toContain('@media screen .look-chibi-quest .inline-img-box');
      expect(isAllowedKitSelector('@media screen .look-chibi-quest .inline-img-box'), 'allowed? the scoped rule').toBe(false);
      // A rule that appears on one side only lists every property it holds.
      expect(changed.get('@media screen .look-chibi-quest .inline-img-box'), 'properties of the new rule').toContain('(rule)');
    });

    it('S9-R18: the same rule outside an at-rule is not a change, and a changed declaration is', () => {
      expect(changedKitCss(RULE, RULE).size, 'changed rules of an equal text').toBe(0);
      const broken = '.look-chibi-quest .inline-img-box { break-inside: auto; page-break-inside: auto; }';
      const changed = changedKitCss(RULE, broken);
      expect([...changed.keys()], 'the selector of the changed declaration').toEqual(['.look-chibi-quest .inline-img-box']);
      expect(changed.get('.look-chibi-quest .inline-img-box'), 'the changed properties').toEqual(['break-inside', 'page-break-inside']);
    });
  });
});
