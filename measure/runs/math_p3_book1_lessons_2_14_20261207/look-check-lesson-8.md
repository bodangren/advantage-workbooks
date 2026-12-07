# Look check: Math Advantage P3 Book 1, lesson 8

Track: `math_p3_book1_lessons_2_14_20261207`. Task: Phase 3, the content review of lessons 7 to 10.
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`, read for the Math render as in `measure/runs/math_p3_b1_lesson1_20261205/look-check.md`.
Reviewer: review-b role, route claude-agent/sonnet#xhigh (route run_id 8991). Audited HEAD 2352f27f.

## Inputs

- PDF/X-1a sha256: `c924963737cb4ad29de7661822e18e88ba79256cf686d752dfd7478f4682c439` (equals the lesson task record).
- Page images: `pdftoppm -r 110 -png` into `~/.cache/math-p3-look/lesson-08/` (outside the repository). Every one of the 11 page images was viewed.
- Text layer: `pdftotext -layout`, for rules 5 and 6, the sign-break scan and the word counts of rule 16.
- CSS and partials: `dashboard/lib/math/styles.ts` and `dashboard/templates/partials/math/`, for rules 8, 10 and 11. No diff against the phase base.

## Labels

- pages: 11
- pages_listed: 11
- blocking_open: 0
- notes_open: 10 (rules 12, 13, 15 and 16)
- changed_pages: none
- fix_commits: none
- rule_9: not applicable (spec F20)

## Table by page

| Page | Steps seen | Findings | Blocking |
|---|---|---|---|
| 1 | 1 | F-15a, F-16a | no |
| 2 | 2 | F-13a, F-16b | no |
| 3 | 3 | F-12a, F-13a, F-16c | no |
| 4 | 4 | F-12a, F-13a, F-15a | no |
| 5 | 5 | F-13a, F-15a, F-16d | no |
| 6 | 6, 7 | F-15a, F-16e | no |
| 7 | 8 | F-13a | no |
| 8 | 8 | F-13a | no |
| 9 | 9, 10 | F-13a, F-16f | no |
| 10 | 10, 11 | F-12b, F-13a | no |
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

Symbol print: the signs `+`, `-`, `x` and the division slash print as characters with a space on each side. Every mixed sentence fits on one line, and the text layer holds 0 lines that start or end with a sign. On page 9 two challenge items name signs inside running text, so the lone minus sign and the lone letter x read weakly (F-13a).

## Findings by page and step

All findings below are notes. None blocks the card.

- **F-12a, pages 3 and 4, steps 3 and 4 (rule 12, note).** About a quarter of page 3 and about 30 percent of page 4 hold no content. The learn picture opens page 4.
- **F-12b, page 10, steps 10 and 11 (rule 12, note).** The write space of step 10 sits at the head of page 10, apart from its items on page 9. It shows as a double rule above the step 11 heading. The page holds three items and no other content, so about 70 percent of the page is empty.
- **F-13a, pages 2, 3, 4, 5, 7, 8, 9 and 10, steps 2, 3, 4, 5, 8, 10 and 11 (rule 13, note).** The division sign prints as a plain slash, and two challenge items on page 9 name the signs in running text. See the content findings F1 and F2 in `review-content-p3.json`.
- **F-15a, pages 1, 4, 5, 6 and 11, steps 1, 4, 5, 6, 7 and 12 (rule 15, note).** Each write space has a height of 12 mm. That height is below 18 mm and above 0. The write space of step 10 is on page 10.
- **F-16a, page 1, step 1 (rule 16, note).** The page holds 88 English body words. The bound is 80.
- **F-16b, page 2, step 2 (rule 16, note).** The page holds 146 English body words. The bound is 80.
- **F-16c, page 3, step 3 (rule 16, note).** The page holds 222 English body words. The bound is 80.
- **F-16d, page 5, step 5 (rule 16, note).** The page holds 114 English body words. The bound is 80.
- **F-16e, page 6, steps 6 and 7 (rule 16, note).** The page holds 83 English body words. The bound is 80.
- **F-16f, page 9, steps 9 and 10 (rule 16, note).** The page holds 139 English body words. The bound is 80.

Step 2 starts on page 2 with its first term. Challenge item 3 sits with items 1 and 2 on page 9. Item 4 of step 8 starts page 8 with its text. Rule 9 placeholder labels: not applicable (spec F20).
