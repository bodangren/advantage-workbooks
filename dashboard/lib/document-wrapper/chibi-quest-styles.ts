/**
 * The print CSS of the Chibi Quest look (track primary_v2_look_20261020). The document wrapper adds
 * it after the classic print CSS only for `look: 'chibi-quest'`, so the classic output does not change.
 * Flat fills only: no gradient, rgba, opacity, or shadow (PDF/X-1a has no transparency).
 */
import type { ThemeColors } from './types';

/**
 * The print colors: the `--cq-*` tokens of the app (monorepo `apps/primary-advantage/styles/rpg.css`,
 * without the dark world color), and the answer and label colors of its lesson classes.
 */
export const CHIBI_QUEST_TOKENS: Readonly<Record<string, string>> = {
  ink: '#3b2a1a',
  'ink-soft': '#6b5438',
  parchment: '#f3e4c3',
  'parchment-2': '#e9d4a8',
  'parchment-edge': '#b58a4e',
  wood: '#8a5a2b',
  'wood-dark': '#5c391a',
  'wood-light': '#b37a3f',
  iron: '#4a4f57',
  'iron-light': '#8b929c',
  gold: '#e8b534',
  'gold-dark': '#a8781a',
  'gold-text': '#7a5410',
  red: '#d64545',
  green: '#4fb45a',
  blue: '#3f7fd6',
  'on-wood': '#fff4dc',
  'right-fill': '#dfeccd',
  'right-edge': '#2f6b35',
  'right-text': '#1f4a23',
  'wrong-fill': '#f3d6cc',
  'wrong-edge': '#8f2424',
  'wrong-text': '#6b1717',
  // Print only: a light parchment for label areas on the white page (not an app token).
  'parchment-light': '#faf3e3',
};

/**
 * The book colors of the Chibi Quest look for the back matter (title page, flashcards, spelling,
 * tracker, certificate): wood and gold, flat. The gradient value is a flat color too.
 */
export const CHIBI_QUEST_THEME: Readonly<ThemeColors> = { primary: '#5c391a', secondary: '#a8781a', gradient: '#5c391a' };

/**
 * The kit CSS (story S3): the parts of the app lesson look on a white page. Each rule starts with
 * `.look-chibi-quest`, so it wins over the classic rule of the same element; the rules that the
 * classic print CSS sets with `!important` get `!important` too. Write-in areas stay white.
 */
const KIT_CSS = `
/* Base: ink text, the app fonts, the classic color variables mapped to the tokens. */
body.look-chibi-quest {
  color: var(--cq-ink) !important;
  --primary-blue: var(--cq-wood-dark);
  --primary-light: var(--cq-wood-light);
  --accent-orange: var(--cq-gold-dark);
  --accent-green: var(--cq-right-edge);
  --accent-purple: var(--cq-wood);
  --text-dark: var(--cq-ink);
  --text-medium: var(--cq-ink-soft);
  --text-light: var(--cq-ink-soft);
  --bg-cream: var(--cq-parchment-light);
  --bg-light: var(--cq-parchment-light);
  --border-light: var(--cq-parchment-2);
  --border-medium: var(--cq-parchment-edge);
  --border-dark: var(--cq-parchment-edge);
}
.look-chibi-quest, .look-chibi-quest * { font-family: 'Quicksand', 'Sarabun', sans-serif !important; }
.look-chibi-quest :is(h1, h2, h3, h4, .section-title, .section-icon, .section-time, .lesson-number, .workbook-title, .badge,
  .para-number, .para-note-number, .question-number, .vocab-word, .vocab-table th, .tip-label, .practice-title, .writing-header,
  .translation-header, .prompt-label, .planning-label, .starter-label, .q-label, .a-label, .score-label, .score-divider, .homework-title,
  .qr-label, .collection-item label, .marking-legend, .match-word, .bank-word, .ak-lesson-title, .toc-item, .perf-option) {
  font-family: 'Fredoka', 'Mitr', sans-serif !important;
}

/* The lesson header: a parchment panel with the lesson label in gold text, as on the app lesson page. */
.look-chibi-quest .lesson-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; background: var(--cq-parchment); border: 3px solid var(--cq-parchment-edge); border-radius: 14px; padding: 10px 16px; margin-bottom: 16px; }
.look-chibi-quest .workbook-title { color: var(--cq-ink-soft); font-size: 11px; font-weight: 500; }
.look-chibi-quest .lesson-number { color: var(--cq-gold-text); font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; }
.look-chibi-quest .lesson-title { color: var(--cq-ink); font-weight: 700; }
.look-chibi-quest .badge { display: inline-block; background: var(--cq-wood); color: var(--cq-on-wood); border: 2px solid var(--cq-wood-dark); border-radius: 999px; padding: 1px 10px; font-size: 11px; font-weight: 600; white-space: nowrap; }
.look-chibi-quest .badge-cefr { background: var(--cq-gold); color: var(--cq-ink); border-color: var(--cq-gold-dark); }
/* The badge row keeps its natural width: a long lesson title must not squeeze a badge into two lines. */
.look-chibi-quest .level-badges { flex-shrink: 0; }

/* The step header: the gold medal with the number, the wood sign with two rivets, and the time chip. */
.look-chibi-quest div.section-header { background: #ffffff !important; border: 0 !important; border-radius: 0; padding: 0; margin-top: 4mm; margin-bottom: 14px; gap: 10px; font-size: 14px; }
.look-chibi-quest div.section-header .section-icon { width: 38px; height: 38px; background: var(--cq-gold) !important; color: var(--cq-ink) !important; border: 3px solid var(--cq-wood-dark); font-size: 16px; font-weight: 700; }
.look-chibi-quest div.section-header .section-title { flex: 0 1 auto; position: relative; background: var(--cq-wood); border: 3px solid var(--cq-wood-dark); border-radius: 8px; color: var(--cq-on-wood); padding: 4px 24px; font-size: 18px; font-weight: 700; line-height: 1.35; }
.look-chibi-quest div.section-header .section-title::before, .look-chibi-quest div.section-header .section-title::after { content: ''; position: absolute; top: 50%; width: 7px; height: 7px; margin-top: -4.5px; border-radius: 50%; background: var(--cq-iron); border: 1px solid var(--cq-iron-light); }
.look-chibi-quest div.section-header .section-title::before { left: 7px; }
.look-chibi-quest div.section-header .section-title::after { right: 7px; }
.look-chibi-quest div.section-header .section-time { margin-left: auto; display: inline-flex; align-items: center; gap: 4px; background: var(--cq-parchment); border: 2px solid var(--cq-parchment-edge); border-radius: 999px; padding: 1px 10px; color: var(--cq-ink); font-size: 12px; font-weight: 600; }

/* Medals: the paragraph numbers and the deep-reading note numbers. */
.look-chibi-quest .para-number, .look-chibi-quest .para-note-number { background: var(--cq-gold) !important; color: var(--cq-ink) !important; border: 2px solid var(--cq-wood-dark); font-weight: 700; }

/* The inline picture keeps its caption on one page (review A F5). The keep rule sits on
   the chibi-hero-row wrapper, not on the hero wrappers: Paged.js dropped a tall hero area
   under break-inside: avoid on those wrappers (P11, round 2). The step 3 keep container
   .chibi-step3-keep keeps the whole group (header, QR box, key, hero row) together. A group
   taller than a page splits inside paragraph 1, so the step 3 header stays on the page of
   the picture (fix round 3, rule B-4). Two lessons prove the row. */
.look-chibi-quest .inline-img-box {
  break-inside: avoid;
  page-break-inside: avoid;
}

/* The hero prints at full inline width like the other pictures (PM decision 1, review A F11). */
.look-chibi-quest .hero-img-box img { width: 84.8mm; max-width: 100%; height: auto; }

/* UX2-3 option B (PM decision 2026-11-20): the hero and paragraph 1 share one two-column row in
   the chibi-quest look only. The hero column takes 84.8 mm on the left, with its caption under it.
   Paragraph 1 fills the right column; paragraphs 2+ follow the row. The step 3 keep container keeps
   the whole group (header, QR box, key, hero row) together. The row and paragraph 1 may split, so
   a group taller than a page splits inside paragraph 1 and the step 3 header stays on the page of
   the picture (fix round 3, rule B-4). A grid, not a float, is required: Paged.js does not flow
   paragraph 1 beside a float. The classic float rule is overridden inside the row. */
.look-chibi-quest .chibi-hero-row {
  display: grid;
  grid-template-columns: 84.8mm 1fr;
  column-gap: 6mm;
  float: none;
  break-inside: auto;
  page-break-inside: auto;
}
.look-chibi-quest .chibi-hero-row .article-image-area {
  float: none;
  width: 100%;
  margin: 0;
}
/* F26 (review A r7): paragraph 1 shares the hero row and sits outside the article-text
   element in the template. Give it the same print type as paragraphs 2+ (template :1387-1390).
   Drop its bottom margin so the taller 24 pt paragraph keeps the row on page 3 (P17). */
.look-chibi-quest .chibi-hero-row .paragraph { font-size: 12pt; line-height: 2; margin-bottom: 0; break-inside: auto; page-break-inside: auto; }
/* F27: the key sits before the row. A chibi-only compact box keeps the row on page 3 (P17). */
.look-chibi-quest .read-article-step .marking-legend { margin-bottom: 4px; padding: 2px 10px; }

/* Step 3 keeps its title, its QR box, the marking key and the hero row on one page (P17,
   spec.md line 72; fix round 1, decision D-S6-3). The top margin of the step header stays the
   UX-1 4 mm rule.
   Two rules carry the fix. (1) The step header and the QR box declare break-after: avoid. The
   classic @media print block states the same two breaks inside a media query, and Paged.js did
   not apply them there. So the header and the QR box stayed alone at the foot of a page when the
   hero row moved whole to the next page (book pages 51, 109, 124, 181, 196). (2) The keep
   container .chibi-step3-keep holds the header, the QR box, the marking key and the hero row.
   The template wraps those four elements in it for this look only. Paged.js moves the whole
   group to the next page when it does not fit, so the header never prints alone. Run 10697
   proved that the break-after pair alone left lesson 13 orphaned. No keep rule goes on the hero
   wrappers: row R21 pins that guard (P11). */
.look-chibi-quest .chibi-step3-keep { break-inside: avoid; page-break-inside: avoid; }
.look-chibi-quest .read-article-step .section-header { margin-bottom: 4px; break-after: avoid; page-break-after: avoid; }
.look-chibi-quest .read-article-step .qr-box { margin: 2px 0 4px; padding: 4px 8px; break-after: avoid; page-break-after: avoid; }

/* Page flow (UX2-1, UX2-2). The step 11 header stays with the start of its writing box, and the
   self-assessment strip stays with its MY SCORE box. No keep rule goes on the hero wrappers.
   The writing box may split, as the classic print rule allows: a box that cannot split moves
   whole to the next page and leaves its header alone (proof round 8, UX2-1). */
.look-chibi-quest .guided-writing-step { break-before: avoid; page-break-before: avoid; }
.look-chibi-quest .guided-writing-step .section-header { margin-bottom: 8px; break-after: avoid; page-break-after: avoid; }
.look-chibi-quest .guided-writing-section { overflow: visible; break-before: avoid; page-break-before: avoid; }
.look-chibi-quest .performance-check { margin-top: 4px; break-before: avoid; page-break-before: avoid; }
.look-chibi-quest .score-box { padding: 8px 16px; break-after: avoid; page-break-after: avoid; }
.look-chibi-quest .question-box { padding: 8px 0; }

/* Step 11 loses 10 mm of padding and section spacing, so the header and its writing box fit the
   245 mm page (UX2-1): 232.5 mm becomes 224.1 mm. The 8 mm writing-line pitch, the number of
   draft lines, and every font size stay as they are (PM decision 2). */
.look-chibi-quest .guided-writing-section .writing-header { padding: 4px 12px; }
.look-chibi-quest .guided-writing-section .prompt-box { padding: 6px 12px; }
.look-chibi-quest .guided-writing-section .planning-area { padding: 6px 12px; }
.look-chibi-quest .guided-writing-section .writing-lines { padding: 8px 12px; }

/* Panels: a 3 px parchment-edge frame with a 14 px radius; label areas in parchment, write-in areas white. */
.look-chibi-quest .short-answer-box, .look-chibi-quest .reflection-box, .look-chibi-quest .language-q-box,
.look-chibi-quest .writing-section, .look-chibi-quest .translation-section, .look-chibi-quest .collection-box,
.look-chibi-quest .qr-box, .look-chibi-quest .digital-qr-box, .look-chibi-quest .sentence-starters {
  background: #ffffff; border: 3px solid var(--cq-parchment-edge) !important; border-radius: 14px;
}
.look-chibi-quest .homework-box, .look-chibi-quest .score-box { background: var(--cq-parchment); border: 3px solid var(--cq-parchment-edge); border-radius: 14px; }
.look-chibi-quest .qr-box::before { background: #ffffff; }
.look-chibi-quest .writing-header, .look-chibi-quest .translation-header { background: var(--cq-parchment-2); color: var(--cq-ink); border-bottom: 2px solid var(--cq-parchment-edge); font-weight: 600; }
.look-chibi-quest .prompt-box { background: var(--cq-parchment-light); border-bottom: 2px solid var(--cq-parchment-2); }
.look-chibi-quest .translation-para strong { color: var(--cq-gold-text); }
/* The Thai gloss prints upright at 8 pt or more (PM decision 2). */
.look-chibi-quest .thai-translation { font-size: 11px !important; font-style: normal !important; }
.look-chibi-quest .tip-box { background: var(--cq-parchment-light); border: 2px solid var(--cq-parchment-2); border-left: 5px solid var(--cq-wood-light); border-radius: 10px; }
.look-chibi-quest .tip-label, .look-chibi-quest .q-label, .look-chibi-quest .practice-title, .look-chibi-quest .homework-title, .look-chibi-quest .score-label, .look-chibi-quest .qr-label { color: var(--cq-wood-dark); }
.look-chibi-quest .a-label, .look-chibi-quest .starter-label, .look-chibi-quest .prompt-label { color: var(--cq-gold-text); }
/* Child readability: the small caps labels print at 8 pt or more (PM decision 2). */
.look-chibi-quest .q-label, .look-chibi-quest .a-label, .look-chibi-quest .para-note-label, .look-chibi-quest .tip-label, .look-chibi-quest .planning-label, .look-chibi-quest .qr-label { font-size: 11px !important; }
/* The remaining small text keeps the same 8 pt floor (S5.G5, P16, PM decision 2). */
.look-chibi-quest .read-article-step .qr-desc,
.look-chibi-quest .guided-writing-section .qr-desc,
.look-chibi-quest .collection-item label,
.look-chibi-quest .guided-writing-section .writing-header p,
.look-chibi-quest .prompt-label,
.look-chibi-quest .guided-writing-section .word-count-box,
.look-chibi-quest .guided-writing-section .ai-score-box,
.look-chibi-quest .guided-writing-section .check-item { font-size: 11px; }
.look-chibi-quest .practice-title { border-bottom: 2px solid var(--cq-parchment-edge); }

/* Write-in parts: white wells with a parchment frame. */
.look-chibi-quest .vocab-table td { background: #ffffff; border: 2px solid var(--cq-parchment-2); border-radius: 10px; }
.look-chibi-quest .vocab-table td:first-child { background: var(--cq-parchment-light); }
.look-chibi-quest .collection-item, .look-chibi-quest .bank-word { background: #ffffff; border: 2px solid var(--cq-parchment-2); border-radius: 10px; }
.look-chibi-quest .option-circle, .look-chibi-quest .checkbox, .look-chibi-quest .answer-bubble { border: 2px solid var(--cq-parchment-edge) !important; background: #ffffff !important; }
.look-chibi-quest .answer-box { border: 2px solid var(--cq-parchment-edge); border-radius: 6px; background: #ffffff; }
.look-chibi-quest .collection-box::before { background: #ffffff; }
.look-chibi-quest .planning-box, .look-chibi-quest .para-note { background: #ffffff; border: 2px solid var(--cq-parchment-2); border-radius: 10px; }
.look-chibi-quest .writing-line, .look-chibi-quest .writing-line-small { border-bottom: 1px solid var(--cq-parchment-edge); }
/* Child readability: the writing lines keep an 8 mm pitch (PM decision 2). */
.look-chibi-quest .writing-line, .look-chibi-quest .writing-line-small { min-height: 8mm !important; margin: 0 !important; }
.look-chibi-quest .score-circle { width: 32px; height: 32px; border: 3px solid var(--cq-wood-dark); background: #ffffff; }
.look-chibi-quest .rating-star, .look-chibi-quest .star { color: var(--cq-gold-dark); }

/* Right and wrong: the app colors, and each option keeps its word (Excellent, Good, Review needed). */
.look-chibi-quest .perf-option { display: inline-flex; align-items: center; gap: 4px; border: 2px solid var(--cq-parchment-edge); border-radius: 999px; padding: 1px 10px; background: #ffffff; }
.look-chibi-quest .perf-option:nth-child(1) { background: var(--cq-right-fill); border-color: var(--cq-right-edge); color: var(--cq-right-text); }
.look-chibi-quest .perf-option:nth-child(3) { background: var(--cq-wrong-fill); border-color: var(--cq-wrong-edge); color: var(--cq-wrong-text); }

/* Back matter: the section headings as wood signs, and lesson titles in wood-dark (answer key, glossary, contents). */
.look-chibi-quest h2.section-header { display: inline-block; position: relative; background: var(--cq-wood) !important; border: 3px solid var(--cq-wood-dark) !important; border-radius: 8px; color: var(--cq-on-wood) !important; padding: 6px 28px; font-size: 20pt; font-weight: 700; }
.look-chibi-quest h2.section-header::before, .look-chibi-quest h2.section-header::after { content: ''; position: absolute; top: 50%; width: 8px; height: 8px; margin-top: -5px; border-radius: 50%; background: var(--cq-iron); border: 1px solid var(--cq-iron-light); }
.look-chibi-quest h2.section-header::before { left: 9px; }
.look-chibi-quest h2.section-header::after { right: 9px; }
/* The table of contents is paged before the lesson style sheet joins the document: pin the values that sheet sets later, and keep a guard for page numbers that grow. */
.look-chibi-quest .section-toc { line-height: 1.65; }
.look-chibi-quest .section-toc h2.section-header { margin-top: 0; margin-bottom: 16px; }
.look-chibi-quest .section-toc ul.toc-list { margin: 0; padding-bottom: 17mm; }
.look-chibi-quest .ak-lesson-title { color: var(--cq-wood-dark) !important; border-bottom: 2px solid var(--cq-parchment-2); }
.look-chibi-quest .sa-table th { background: var(--cq-parchment); color: var(--cq-ink); }
.look-chibi-quest .sa-table th, .look-chibi-quest .sa-table td { border: 1px solid var(--cq-parchment-edge); }
`;

/**
 * The CSS of the Chibi Quest look. Its rules start with `.look-chibi-quest` (the body class that the
 * wrapper sets), so they win over the classic rules of the same element.
 * @returns The CSS text.
 */
export function getChibiQuestStyles(): string {
  const tokens = Object.entries(CHIBI_QUEST_TOKENS).map(([name, value]) => `  --cq-${name}: ${value};`).join('\n');
  // Chrome writes a synthetic bold or italic as a Type 3 font, and Fredoka, Mitr, and Quicksand
  // have no italic face: a missing face prints upright and at the nearest weight instead.
  return `:root {
${tokens}
}
.look-chibi-quest { font-synthesis: none; }
${KIT_CSS}`;
}
