# Look check: Math Advantage P3 Book 1, lesson 11

Track: `math_p3_book1_lessons_2_14_20261207`. Task: Phase 4, the content re-review after the fix round (second look, replaces the first-pass file).
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`, read for the Math render as in `measure/runs/math_p3_b1_lesson1_20261205/look-check.md`.
Reviewer: review-b role, route claude-agent/sonnet#xhigh (route run_id 9025). Audited HEAD 8128d689. The first pass (HEAD a2600c74, route run_id 9022) read the old PDF.

## Inputs

- PDF/X-1a sha256: `7cdc4f9498c3a24358d8fbd855327f497b4dfdee531e2e0f33cda92b6f5e761b` (equals the fix log; the first-pass PDF was `abdb97b5b16a66c0ce64f42e22fc0fdc867c0bed748279c4e952b6001b67ab1f`, kept in `pdf/before-review/`).
- Page images: `pdftoppm -r 110 -png` into `~/.cache/math-p3-look-r2/lesson-11/` (outside the repository). Every one of the 11 page images was viewed again, the changed pages and the unchanged pages.
- Text layer: `pdftotext -layout`, for rules 5 and 6, the sign-break scan, the word counts of rule 16 and the page-by-page comparison with the old PDF.
- CSS and partials: `dashboard/lib/math/styles.ts` and `dashboard/templates/partials/math/`, for rules 8, 10 and 11. No diff against the phase base (0 diff lines).

## Labels

- pages: 11
- pages_listed: 11
- blocking_open: 0
- notes_open: 9 (rules 12, 15 and 16)
- changed_pages: 1, 5, 7, 8, 9
- fix_commits: e4563c6c, 8128d689
- rule_9: not applicable (spec F20)

The changed pages come from the fix log and equal my own page-by-page text comparison of the new and the old PDF text layers: page 1 (step 1 item 3), page 5 (hints of step 5 items 6, 8 and 9), page 7 (hint of step 8 item 3), page 8 (hint and moved options of step 8 items 4 and 5) and page 9 (step 10 item 3). Pages 2, 3, 4, 6, 10 and 11 hold the same text as before. Every page holds the same page extent as before.

## Table by page

| Page | Steps seen | Findings | Blocking |
|---|---|---|---|
| 1 | 1 | F-15a, F-16a | no |
| 2 | 2 | F-16b | no |
| 3 | 3 | F-16c | no |
| 4 | 4 | F-12a, F-15a, F-16d | no |
| 5 | 5 | F-15a, F-16e | no |
| 6 | 6, 7 | F-15a | no |
| 7 | 8 | ok | no |
| 8 | 8 | ok | no |
| 9 | 9, 10 | F-16f | no |
| 10 | 10, 11 | F-12b | no |
| 11 | 12 | F-15a | no |

Pages listed: 11. Every page holds at least one step. No page is blank.

## Block rules, pass or not applicable

| Rule | Result | Basis |
|---|---|---|
| 1 Missing or misplaced step | pass | 12 step badges on the pages, in order |
| 2 Wrong step number | pass | Each badge matches its step heading and its `Step n of 12` line |
| 3 Clipped or overlapping text | pass | No cut text and no overlap on any page image; 0 dark pixels in the 20 px side bands of every page; the longest changed lines fit inside the margins |
| 4 Placeholder box without label | pass | 3 placeholder boxes (pages 1, 4, 6); each box holds its slot id label |
| 5 Thai slot marker missing or after English | pass | Text layer and images: every marker sits before the English of its field; 92 markers; the 5 rewritten hints keep their marker before the English |
| 6 Answer key in student book | pass | 0 answer key headings; 0 of 7 answer strings of 4 or more words in the page text |
| 7 Blank page | pass | Every page holds text |
| 8 Write-in area with no height | pass | Rule `[data-write-row] .write-space` has min-height 12 mm; every write row on the pages shows a height |
| 9 Placeholder picture in render | not applicable | A labeled placeholder is the specified output (spec F20). Not a pass. |
| 10 Picture src missing on disk | pass | The render surface holds no image element and no src; `pdfimages -list` gives 0 images |
| 11 Body text under 14 pt | pass | `.math-lesson` 14pt; `.bl-en` 14pt; step title 18pt; step subtitle 15pt |

Symbol print: every fraction prints on one line with a slash and no space inside it, and each sign has a space on each side, so a sentence such as a sum reads in order. The text layer holds 0 lines that start or end with a sign and 0 lines that split a fraction at its slash. The reordered options of step 8 items 4 and 5 print on one line each. The text of this lesson never uses the words top or bottom for a fraction, so the print matches the words. No non-ASCII character.

## Findings by page and step

All findings below are notes. None blocks the card.

- **F-12a, page 4, step 4 (rule 12, note).** About a fifth of the page holds no content. The learn picture opens page 4.
- **F-12b, page 10, steps 10 and 11 (rule 12, note).** The write space of step 10 sits at the head of page 10, apart from its items on page 9. It shows as a double rule above the step 11 heading. The page holds three items and no other content, so about 60 percent of the page is empty.
- **F-15a, pages 1, 4, 5, 6 and 11, steps 1, 4, 5, 6, 7 and 12 (rule 15, note).** Each write space has a height of 12 mm. That height is below 18 mm and above 0. The write space of step 10 is on page 10.
- **F-16a, page 1, step 1 (rule 16, note).** The page holds 96 English body words (98 before the fix). The bound is 80.
- **F-16b, page 2, step 2 (rule 16, note).** The page holds 147 English body words. The bound is 80.
- **F-16c, page 3, step 3 (rule 16, note).** The page holds 229 English body words. The bound is 80.
- **F-16d, page 4, step 4 (rule 16, note).** The page holds 88 English body words. The bound is 80.
- **F-16e, page 5, step 5 (rule 16, note).** The page holds 212 English body words. The bound is 80.
- **F-16f, page 9, steps 9 and 10 (rule 16, note).** The page holds 161 English body words (158 before the fix). The bound is 80.

The fix round opened no new layout note. Challenge items 1, 2 and 3 sit together on page 9, and item 3 still ends above the page foot. Item 4 of step 8 starts page 8 with its text. Rule 13 (taste): no finding. Rule 9 placeholder labels: not applicable (spec F20).
