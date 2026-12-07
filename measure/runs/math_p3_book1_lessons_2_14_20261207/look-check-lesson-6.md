# Look check: Math Advantage P3 Book 1, lesson 6

Track: `math_p3_book1_lessons_2_14_20261207`. Task: Phase 2, the content review of lessons 2 to 6.
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`, read for the Math render as in `measure/runs/math_p3_b1_lesson1_20261205/look-check.md`.
Reviewer: review-b role, route claude-agent/sonnet#xhigh (route run_id 8961). Audited HEAD a4696744.

## Inputs

- PDF/X-1a sha256: `566a001479a83c83474b7b95dc978a51fdd66744af0fc124b0db1e3bae6aa30f` (equals the lesson task record).
- Page images: `pdftoppm -r 110 -png` into `~/.cache/math-p3-look/lesson-06/` (outside the repository). Every page image was viewed.
- Text layer: `pdftotext -layout`, for rules 5 and 6 and the word counts of rule 16.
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
| 2 | 2 | F-16b | no |
| 3 | 3 | F-13a, F-16c | no |
| 4 | 4 | F-12a, F-15a | no |
| 5 | 5 | F-15a, F-16d | no |
| 6 | 6, 7 | F-15a | no |
| 7 | 8 | ok | no |
| 8 | 8 | F-13a, F-16e | no |
| 9 | 9, 10 | F-16f | no |
| 10 | 10, 11 | F-12b | no |
| 11 | 12 | F-15a | no |

Pages listed: 11. Every page holds at least one step. No page is blank.

## Block rules, pass or not applicable

| Rule | Result | Basis |
|---|---|---|
| 1 Missing or misplaced step | pass | 12 step badges on the pages, in order |
| 2 Wrong step number | pass | Each badge matches its step heading and its `Step n of 12` line |
| 3 Clipped or overlapping text | pass | No cut text and no overlap on any page image. The picture caption on page 3 sits close to the page number and does not touch it. |
| 4 Placeholder box without label | pass | 3 placeholder boxes (pages 1, 3, 6); each box holds its slot id label |
| 5 Thai slot marker missing or after English | pass | Text layer and images: every marker sits before the English of its field; 92 markers |
| 6 Answer key in student book | pass | 0 answer key headings; 0 long answer strings in the page text |
| 7 Blank page | pass | Every page holds text |
| 8 Write-in area with no height | pass | Rule `[data-write-row] .write-space` has min-height 12 mm; every write row on the pages shows a height |
| 9 Placeholder picture in render | not applicable | A labeled placeholder is the specified output (spec F20). Not a pass. |
| 10 Picture src missing on disk | pass | The render surface holds no image element and no src |
| 11 Body text under 14 pt | pass | `.math-lesson` 14pt; `.bl-en` 14pt; step title 18pt; step subtitle 15pt |

Symbol print: the multiplication sign is the ASCII letter x. It prints as a lowercase letter with a space on each side, and every use sits between two numbers or a number and a box, so the sentence reads as multiplication. The box prints as two square brackets with a thin gap. No box sign splits across a line in this lesson. Some equations break across lines (F-13a). This is a content note in `review-content-p2.json`.

## Findings by page and step

All findings below are notes. None blocks the card.

- **F-12a, page 4, step 4 (rule 12, note).** About 60 percent of the page holds no content. Step 5 starts on page 5.
- **F-12b, page 10, steps 10 and 11 (rule 12, note).** The write space of step 10 sits at the head of page 10, apart from its items on page 9. It shows as a double rule above the step 11 heading. The page holds three items and no other content, so about 65 percent of the page is empty.
- **F-13a, pages 3 and 8, steps 3 and 8 (rule 13, note).** Equations break across lines at a sign. On page 3 the worked example breaks one equation before its result. On page 8 item 6 of step 8 ends a line with the equal sign and starts the next line with the box sign.
- **F-15a, pages 1, 4, 5, 6 and 11, steps 1, 4, 5, 6, 7 and 12 (rule 15, note).** Each write space has a height of 12 mm. That height is below 18 mm and above 0. The write space of step 10 is on page 10.
- **F-16a, page 1, step 1 (rule 16, note).** The page holds 87 English body words. The bound is 80.
- **F-16b, page 2, step 2 (rule 16, note).** The page holds 117 English body words. The bound is 80.
- **F-16c, page 3, step 3 (rule 16, note).** The page holds 222 English body words. The bound is 80.
- **F-16d, page 5, step 5 (rule 16, note).** The page holds 135 English body words. The bound is 80.
- **F-16e, page 8, step 8 (rule 16, note).** The page holds 88 English body words. The bound is 80.
- **F-16f, page 9, steps 9 and 10 (rule 16, note).** The page holds 131 English body words. The bound is 80.

Step 2 starts on page 2 with its first term. Challenge item 3 sits with items 1 and 2 on page 9. Rule 9 placeholder labels: not applicable (spec F20).
