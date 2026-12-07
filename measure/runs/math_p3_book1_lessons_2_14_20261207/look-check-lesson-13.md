# Look check: Math Advantage P3 Book 1, lesson 13

Track: `math_p3_book1_lessons_2_14_20261207`. Task: Phase 4, the content re-review after the fix round (second look, replaces the first-pass file).
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`, read for the Math render as in `measure/runs/math_p3_b1_lesson1_20261205/look-check.md`.
Reviewer: review-b role, route claude-agent/sonnet#xhigh (route run_id 9025). Audited HEAD 8128d689. The first pass (HEAD a2600c74, route run_id 9022) read the old PDF.

## Inputs

- PDF/X-1a sha256: `9d4a8b9a205bc56dcc643bcd6b4e86187f182f5806204b36dcd2bf4559ca0c21` (equals the fix log; the first-pass PDF was `def5989a96a4cdbc119d32a88d4ed042d924aa643c21b7d4d9a0548bdb1fc876`, kept in `pdf/before-review/`).
- Page images: `pdftoppm -r 110 -png` into `~/.cache/math-p3-look-r2/lesson-13/` (outside the repository). Every one of the 11 page images was viewed again, the changed page and the unchanged pages.
- Text layer: `pdftotext -layout`, for rules 5 and 6, the sign-break scan, the word counts of rule 16 and the page-by-page comparison with the old PDF.
- CSS and partials: `dashboard/lib/math/styles.ts` and `dashboard/templates/partials/math/`, for rules 8, 10 and 11. No diff against the phase base (0 diff lines).

## Labels

- pages: 11
- pages_listed: 11
- blocking_open: 0
- notes_open: 10 (rules 12, 15 and 16)
- changed_pages: 5
- fix_commits: e4563c6c, 8128d689
- rule_9: not applicable (spec F20)

The changed page comes from the fix log and equals my own page-by-page text comparison of the new and the old PDF text layers: page 5 (step 5 item 3, one question rewritten). Pages 1 to 4 and 6 to 11 hold the same text as before. Every page holds the same page extent as before.

## Table by page

| Page | Steps seen | Findings | Blocking |
|---|---|---|---|
| 1 | 1 | F-15a, F-16a | no |
| 2 | 2 | F-16b | no |
| 3 | 3 | F-16c | no |
| 4 | 4 | F-12a, F-15a | no |
| 5 | 5 | F-15a, F-16d | no |
| 6 | 6, 7 | F-15a | no |
| 7 | 8 | F-16e | no |
| 8 | 8 | F-16f | no |
| 9 | 9, 10 | F-16g | no |
| 10 | 10, 11 | F-12b | no |
| 11 | 12 | F-15a | no |

Pages listed: 11. Every page holds at least one step. No page is blank.

## Block rules, pass or not applicable

| Rule | Result | Basis |
|---|---|---|
| 1 Missing or misplaced step | pass | 12 step badges on the pages, in order |
| 2 Wrong step number | pass | Each badge matches its step heading and its `Step n of 12` line |
| 3 Clipped or overlapping text | pass | No cut text and no overlap on any page image; 0 dark pixels in the 20 px side bands of every page; the rewritten question of page 5 fits on one line |
| 4 Placeholder box without label | pass | 3 placeholder boxes (pages 1, 4, 6); each box holds its slot id label |
| 5 Thai slot marker missing or after English | pass | Text layer and images: every marker sits before the English of its field; 92 markers |
| 6 Answer key in student book | pass | 0 answer key headings; 0 of 8 answer strings of 4 or more words in the page text |
| 7 Blank page | pass | Every page holds text |
| 8 Write-in area with no height | pass | Rule `[data-write-row] .write-space` has min-height 12 mm; every write row on the pages shows a height |
| 9 Placeholder picture in render | not applicable | A labeled placeholder is the specified output (spec F20). Not a pass. |
| 10 Picture src missing on disk | pass | The render surface holds no image element and no src; `pdfimages -list` gives 0 images |
| 11 Body text under 14 pt | pass | `.math-lesson` 14pt; `.bl-en` 14pt; step title 18pt; step subtitle 15pt |

Symbol print: each sign has a space on each side, so a sentence such as a sum or a difference reads in order. Every amount prints with its unit word baht on the same line as its number. The text layer holds 0 lines that start or end with a sign and 0 lines that split a number from its unit. No non-ASCII character.

## Findings by page and step

All findings below are notes. None blocks the card.

- **F-12a, page 4, step 4 (rule 12, note).** About a fifth of the page holds no content. The learn picture opens page 4.
- **F-12b, page 10, steps 10 and 11 (rule 12, note).** The write space of step 10 sits at the head of page 10, apart from items 1 and 2 on page 9. Item 3 is the only item on page 10. A double rule shows above the step 11 heading. About 50 percent of the page is empty.
- **F-15a, pages 1, 4, 5, 6 and 11, steps 1, 4, 5, 6, 7 and 12 (rule 15, note).** Each write space has a height of 12 mm. That height is below 18 mm and above 0. The write space of step 10 is on page 10.
- **F-16a, page 1, step 1 (rule 16, note).** The page holds 93 English body words. The bound is 80.
- **F-16b, page 2, step 2 (rule 16, note).** The page holds 151 English body words. The bound is 80.
- **F-16c, page 3, step 3 (rule 16, note).** The page holds 227 English body words. The bound is 80.
- **F-16d, page 5, step 5 (rule 16, note).** The page holds 162 English body words (160 before the fix). The bound is 80.
- **F-16e, page 7, step 8 (rule 16, note).** The page holds 86 English body words. The bound is 80.
- **F-16f, page 8, step 8 (rule 16, note).** The page holds 82 English body words. The bound is 80.
- **F-16g, page 9, steps 9 and 10 (rule 16, note).** The page holds 138 English body words. The bound is 80.

The fix round opened no new layout note. Step 2 starts on page 2 with its first term. Challenge item 3 sits on page 10 with its write space, and items 1 and 2 sit on page 9. Item 4 of step 8 starts page 8 with its text. Rule 13 (taste): no finding. Rule 9 placeholder labels: not applicable (spec F20).
