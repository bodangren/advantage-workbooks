# Look check: Math Advantage P3 Book 1, lesson 5 (written again after the fix round)

Track: `math_p3_book1_lessons_2_14_20261207`. Task: Phase 2, the content re-review of lessons 2 to 6.
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`, read for the Math render as in `measure/runs/math_p3_b1_lesson1_20261205/look-check.md`.
Reviewer: review-b role, route claude-agent/sonnet#xhigh (route run_id 8968). Audited HEAD 857b97e9. This file replaces the first-pass file of HEAD a4696744.

## Inputs

- PDF/X-1a sha256: `7fc7993f9e0dbc0d56f30b2f4095b4f9c09508ef397eb207a50d567878be4e6c` (equals the fix log; the first-pass file was `4efa7a8a...`).
- Page images: `pdftoppm -r 110 -png` into `~/.cache/math-p3-look-r2/lesson-05/` (outside the repository). Every one of the 11 page images was viewed again.
- Text layer: `pdftotext -layout`, for rules 5 and 6, the sign-break scan and the word counts of rule 16.
- CSS and partials: `dashboard/lib/math/styles.ts` and `dashboard/templates/partials/math/`, for rules 8, 10 and 11. No diff against the phase base.

## Labels

- pages: 11
- pages_listed: 11
- blocking_open: 0
- notes_open: 9 (rules 12, 14, 15 and 16; the rule 13 note F-13a of the first pass is closed)
- changed_pages: 2, 3, 8, 9, 10 (the per-page text hash of the old PDF in `pdf/before-review/` against the new PDF; my own `pdftotext` hashes give the same 5 pages; it equals the fix log)
- fix_commits: 6c289b2b, 857b97e9
- rule_9: not applicable (spec F20)

Pages 1, 4, 5, 6, 7 and 11 hold the same text as in the first pass. All 11 pages were looked at again.

## Table by page

| Page | Steps seen | Findings | Blocking |
|---|---|---|---|
| 1 | 1 | F-15a, F-16a | no |
| 2 | 2 | F-16b | no |
| 3 | 3 | F-16c | no |
| 4 | 4 | F-12a, F-15a | no |
| 5 | 5 | F-15a, F-16d | no |
| 6 | 6, 7 | F-15a | no |
| 7 | 8 | ok | no |
| 8 | 8 | ok | no |
| 9 | 9, 10 | F-16e, F-14a | no |
| 10 | 10, 11 | F-14a, F-12b, F-15a | no |
| 11 | 12 | F-15a | no |

Pages listed: 11. Every page holds at least one step. No page is blank.

## Block rules, pass or not applicable

| Rule | Result | Basis |
|---|---|---|
| 1 Missing or misplaced step | pass | 12 step badges on the pages, in order |
| 2 Wrong step number | pass | Each badge matches its step heading and its `Step n of 12` line |
| 3 Clipped or overlapping text | pass | No cut text and no overlap on any page image |
| 4 Placeholder box without label | pass | 3 placeholder boxes (pages 1, 4, 6); each box holds its slot id label |
| 5 Thai slot marker missing or after English | pass | Text layer and images: every marker sits before the English of its field; 92 markers |
| 6 Answer key in student book | pass | 0 answer key headings; 0 answer strings of 4 or more words in the page text |
| 7 Blank page | pass | Every page holds text |
| 8 Write-in area with no height | pass | Rule `[data-write-row] .write-space` has min-height 12 mm; every write row on the pages shows a height |
| 9 Placeholder picture in render | not applicable | A labeled placeholder is the specified output (spec F20). Not a pass. |
| 10 Picture src missing on disk | pass | The render surface holds no image element and no src |
| 11 Body text under 14 pt | pass | `.math-lesson` 14pt; `.bl-en` 14pt; step title 18pt; step subtitle 15pt |

Symbol print: the signs `+`, `-` and `=` print as characters. The ASCII box prints as two square brackets with a thin gap, and now stays whole on every page: on page 3 the box in all 4 paragraphs and in the worked example is on one line. The text layer holds 0 lines that end or start with a sign or a bracket. The example of key word 2 on page 2 fits one line. No new symbol: 0 non-ASCII characters in the text layer.

## Findings by page and step

All findings below are notes. None blocks the card.

- **F-12a, page 4, step 4 (rule 12, note).** The lower half of the page holds no content. Step 5 starts on page 5.
- **F-12b, page 10, steps 10 and 11 (rule 12, note).** The write space of step 10 sits below item 3 and then a second rule, so a double rule shows above the step 11 heading. The page holds step 10 item 3 and step 11, and about 55 percent of the page is empty.
- **F-14a, pages 9 and 10, step 10 (rule 14, note).** Challenge item 3 sits alone at the head of page 10. Items 1 and 2 are on page 9. The item is apart from its heading.
- **F-15a, pages 1, 4, 5, 6, 10 and 11, steps 1, 4, 5, 6, 7, 10 and 12 (rule 15, note).** Each write space has a height of 12 mm. That height is below 18 mm and above 0.
- **F-16a, page 1, step 1 (rule 16, note).** The page holds 94 English body words. The bound is 80.
- **F-16b, page 2, step 2 (rule 16, note).** The page holds 111 English body words. The bound is 80.
- **F-16c, page 3, step 3 (rule 16, note).** The page holds 213 English body words. The bound is 80.
- **F-16d, page 5, step 5 (rule 16, note).** The page holds 97 English body words. The bound is 80.
- **F-16e, page 9, steps 9 and 10 (rule 16, note).** The page holds 136 English body words. The bound is 80.

Closed since the first pass: F-13a (the box sign and the equations of pages 2 and 3 no longer break across lines). Step 2 starts on page 2 with its first term. Rule 13 (taste): no finding. Rule 9 placeholder labels: not applicable (spec F20).
