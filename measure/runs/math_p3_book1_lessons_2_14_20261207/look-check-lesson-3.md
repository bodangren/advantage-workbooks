# Look check: Math Advantage P3 Book 1, lesson 3

Track: `math_p3_book1_lessons_2_14_20261207`. Task: Phase 2, the content review of lessons 2 to 6.
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`, read for the Math render as in `measure/runs/math_p3_b1_lesson1_20261205/look-check.md`.
Reviewer: review-b role, route claude-agent/sonnet#xhigh (route run_id 8961). Audited HEAD a4696744.

## Inputs

- PDF/X-1a sha256: `a74c035542ecad47bd7da7c4fa4057190afdb9e63662793a62716e5e77f01a9d` (equals the lesson task record).
- Page images: `pdftoppm -r 110 -png` into `~/.cache/math-p3-look/lesson-03/` (outside the repository). Every page image was viewed.
- Text layer: `pdftotext -layout`, for rules 5 and 6 and the word counts of rule 16.
- CSS and partials: `dashboard/lib/math/styles.ts` and `dashboard/templates/partials/math/`, for rules 8, 10 and 11. No diff against the phase base.

## Labels

- pages: 11
- pages_listed: 11
- blocking_open: 0
- notes_open: 11 (rules 12, 14, 15 and 16)
- changed_pages: none
- fix_commits: none
- rule_9: not applicable (spec F20)

## Table by page

| Page | Steps seen | Findings | Blocking |
|---|---|---|---|
| 1 | 1, 2 | F-14a, F-15a | no |
| 2 | 2 | F-14a, F-12a, F-16a | no |
| 3 | 3 | F-16b | no |
| 4 | 4 | F-12b, F-15a | no |
| 5 | 5 | F-15a, F-16c | no |
| 6 | 6, 7 | F-15a | no |
| 7 | 8 | F-14b | no |
| 8 | 8, 9 | F-14c | no |
| 9 | 9, 10 | F-15a, F-16d | no |
| 10 | 11 | F-12c | no |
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
| 6 Answer key in student book | pass | 0 answer key headings. One short model-answer sentence of step 11 repeats a key-word definition sentence that the student book prints as teaching text; it is not a key. |
| 7 Blank page | pass | Every page holds text |
| 8 Write-in area with no height | pass | Rule `[data-write-row] .write-space` has min-height 12 mm; every write row on the pages shows a height |
| 9 Placeholder picture in render | not applicable | A labeled placeholder is the specified output (spec F20). Not a pass. |
| 10 Picture src missing on disk | pass | The render surface holds no image element and no src |
| 11 Body text under 14 pt | pass | `.math-lesson` 14pt; `.bl-en` 14pt; step title 18pt; step subtitle 15pt |

Symbol print: the fractions print on one line with a slash. The pages hold no stacked fraction. This is a content note in `review-content-p2.json`, not a look rule.

## Findings by page and step

All findings below are notes. None blocks the card.

- **F-12a, page 2, step 2 (rule 12, note).** The lower third of the page holds no content. Step 3 starts on page 3.
- **F-12b, page 4, step 4 (rule 12, note).** The lower half of the page holds no content. Step 5 starts on page 5.
- **F-12c, page 10, step 11 (rule 12, note).** The page holds three items and no other content. About 70 percent of the page is empty.
- **F-14a, pages 1 and 2, step 2 (rule 14, note).** The step heading and the first term label sit at the foot of page 1. The Thai marker and the definition of that term start on page 2.
- **F-14b, pages 7 and 8, step 8 (rule 14, note).** The number of item 4 sits alone at the foot of page 7. Its question starts on page 8.
- **F-14c, pages 8 and 9, step 9 (rule 14, note).** The step heading and the Thai marker of the game name sit at the foot of page 8. The English game name and the rules start on page 9.
- **F-15a, pages 1, 4, 5, 6, 9 and 11, steps 1, 4, 5, 6, 7, 10 and 12 (rule 15, note).** Each write space has a height of 12 mm. That height is below 18 mm and above 0.
- **F-16a, page 2, step 2 (rule 16, note).** The page holds 93 English body words. The bound is 80.
- **F-16b, page 3, step 3 (rule 16, note).** The page holds 241 English body words. The bound is 80.
- **F-16c, page 5, step 5 (rule 16, note).** The page holds 103 English body words. The bound is 80.
- **F-16d, page 9, steps 9 and 10 (rule 16, note).** The page holds 160 English body words. The bound is 80.

Challenge item 3 sits with items 1 and 2 on page 9. Rule 13 (taste): no finding. Rule 9 placeholder labels: not applicable (spec F20).
