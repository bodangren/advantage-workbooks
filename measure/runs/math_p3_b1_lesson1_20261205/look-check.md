# Look check: Math Advantage P3 Book 1, lesson 1

Track: `math_p3_b1_lesson1_20261205`. Task: Phase 2, the Look check (task 6).
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`.
Reviewer: Jr Green role, one vision pass over every page image. Route: claude-agent/haiku.

## Inputs

- PDF/X-1a sha256: `7c104e4c2958b77eef0067596a21fe01321a4db4954497a8923889c8005b92c7` (the Phase 2 print record; equal).
- Page images: `pdftoppm -r 110 -png` into `~/.cache/math-p3-look/` (outside the repository).
- Text layer: `pdftotext -layout`, for rules 5 and 6.
- CSS and partials: `dashboard/lib/math/styles.ts` and `dashboard/templates/partials/math/`, for rules 8, 10 and 11.

## Labels

- pages: 11
- pages_listed: 11
- blocking_open: 0
- changed_pages: none (no fix round; no code change; no recompile)
- fix_commits: none
- notes_open: 4 (rules 12, 14, 15 and 16)
- rule_9: not applicable (P2-D13)

## Table by page

| Page | Steps seen | Findings | Blocking |
|---|---|---|---|
| 1 | 1, 2 | F-14a, F-15a | no |
| 2 | 2 | F-14a | no |
| 3 | 3 | F-16a | no |
| 4 | 4 | F-12a, F-15a | no |
| 5 | 5, 6 | F-14b, F-15a | no |
| 6 | 6, 7 | F-15a | no |
| 7 | 8 | F-14c | no |
| 8 | 8, 9 | F-14d | no |
| 9 | 9, 10, 11 | F-14e, F-15a, F-16b | no |
| 10 | 11 | F-12b | no |
| 11 | 12 | F-15a | no |

Pages listed: 11. Every page holds at least one step. No page is blank.

## Block rules, pass or not applicable

| Rule | Result | Basis |
|---|---|---|
| 1 Missing or misplaced step | pass | 12 step badges on the pages, in order |
| 2 Wrong step number | pass | Each badge matches its step heading and its `Step n of 12` line |
| 3 Clipped or overlapping text | pass | No cut text and no overlap on any page image |
| 4 Placeholder box without label | pass | 3 placeholder boxes (pages 1, 3, 6); each box holds its label |
| 5 Thai slot marker missing or after English | pass | Text layer: every marker sits before the English of its field |
| 6 Answer key in student book | pass | No answer key heading and no key section in the student book |
| 7 Blank page | pass | Every page holds text |
| 8 Write-in area with no height | pass | Rule `[data-write-row] .write-space` has min-height 12 mm; every write row on the pages shows a height |
| 9 Placeholder picture in render | not applicable | P2-D13: each Math picture is a labeled placeholder by spec (c); paid generation is a non-goal. Not a pass. |
| 10 Picture src missing on disk | pass | The render surface holds no image element and no src; placeholders are plain boxes |
| 11 Body text under 14 pt | pass | `.math-lesson` 14pt; `.bl-en` 14pt; step title 18pt; step subtitle 15pt |

## Findings by page and step

All findings below are notes. None blocks the card.

- **F-12a, page 4, step 4 (rule 12, note).** The lower half of the page holds no content. The step ends early and step 5 starts on the next page.
- **F-12b, page 10, step 11 (rule 12, note).** The page holds three items and no other content. Most of the page is empty.
- **F-14a, pages 1 and 2, step 2 (rule 14, note).** The step heading and its first term sit at the foot of page 1. The definition of that term starts on page 2.
- **F-14b, page 5, step 6 (rule 14, note).** The step heading sits alone at the foot of page 5. Its content starts on page 6.
- **F-14c, page 7, step 8 (rule 14, note).** The number of item 4 sits alone at the foot of page 7. Its question starts on page 8.
- **F-14d, page 8, step 9 (rule 14, note).** The step heading and its instruction sit at the foot of page 8. Its rules start on page 9.
- **F-14e, page 9, step 11 (rule 14, note).** The step heading sits alone at the foot of page 9. Its content starts on page 10.
- **F-15a, pages 1, 4, 5, 6, 9 and 11, steps 1, 4, 5, 6, 7, 10 and 12 (rule 15, note).** Each write space has a height of 12 mm. That height is below 18 mm and above 0.
- **F-16a, page 3, step 3 (rule 16, note).** The page holds 185 English body words. The bound is 80.
- **F-16b, page 9, steps 9 to 11 (rule 16, note).** The page holds 104 English body words. The bound is 80.

Rule 13 (taste): no finding. Rule 9 placeholder labels: not applicable (P2-D13).
