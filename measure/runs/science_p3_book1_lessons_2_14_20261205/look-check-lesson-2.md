# Look check: Science Advantage P3 Book 1, lesson 2

Track: `science_p3_book1_lessons_2_14_20261205`. Task: Phase 3, Lesson 2, step 5 (`LOOK_CHECK`).
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`.
Conventions: `measure/archive/science_p3_look_20261205/look-conventions.md`, and `measure/archive/science_p3_look_v2_20261205/look-type.md`.
Reviewer: jr-green role, one vision pass over every page image. Route: claude-agent/haiku.

## Inputs

- PDF/X-1a, first compile (before the fix round): sha256 `33ad335fd1bfe0c59a6d38fe67e6b8248ed1d08e66595f31e93203f70988d324`, 11 pages. Kept outside the repository.
- PDF/X-1a, final (after the fix round): sha256 `ae8b5744a059d8d66e732061e6009fc9cf5318227d5089f261f6476dd216a5a6`, 11 pages. Kept in the handoff folder.
- Page images: `pdftoppm -r 110 -png`, into `~/.cache/sci-p3-look/lesson-02/` (first compile) and `~/.cache/sci-p3-look/lesson-02/fix/` (changed pages). Outside the repository.
- Text layer: `pdftotext`, for rules 5 and 16. Counts only.
- CSS: `dashboard/lib/science/styles.ts`, for rules 8, 11 and 15. No CSS change in this task.
- Package, first compile: sha256 `128b4581fb7d940b1fc422369a8a231a96d15e3da524ea90427b9c386a2c61ab`.
- Package, final: sha256 `3798c12136fe51981700e01bae03f10f92ca7ed93034616a4325b0c52e1160b6`.
- Fix round: one. The package changed one choice: the choice of question 2, option A, held 7 words, and spec (c) allows 6. The new choice holds 5 words. This is not a blocking finding. It was found by the advisory count before the look pass of the new PDF. `PACKAGE_CHECK` ran again: exit 0, 0 FAIL, 0 warns.

## Labels

- pages: 11
- pages_listed: 11
- blocking_found: 0
- blocking_open: 0
- changed_pages: 1 (page 7). Neighbours 6 and 8 were viewed and are unchanged.
- notes_open: 8
- rule_9: not applicable (a labeled placeholder is the specified output; the Science shape holds no file key)
- rule_10: not applicable (the placeholder holds no image file key)

## Table by page

| Page | Steps seen | Findings | Blocking |
|---|---|---|---|
| 1 | 1, 2 | N-02 | no |
| 2 | 2, 3 | N-02, N-03, N-07 | no |
| 3 | 3, 4 | N-03, N-04, N-07 | no |
| 4 | 4, 5 | N-04 | no |
| 5 | 5 | N-01 | no |
| 6 | 6, 7 | ok | no |
| 7 | 7 | N-05 | no |
| 8 | 7, 8, 9 | N-05 | no |
| 9 | 9, 10 | N-07, N-08 | no |
| 10 | 11, 12 | N-06 | no |
| 11 | 12 | N-06 | no |

Pages listed: 11. Every page holds at least one step. No page is blank.

## Block rules, pass or not applicable

| Rule | Result | Basis |
|---|---|---|
| 1 Missing or misplaced step | pass | 12 step badges on pages 1 to 11, in order: 1 and 2 on page 1, 3 on page 2, 4 on page 3, 5 on page 4, 6 and 7 on page 6, 8 and 9 on page 8, 10 on page 9, 11 and 12 on page 10 |
| 2 Wrong step number | pass | Each badge matches its step heading |
| 3 Clipped or overlapping text | pass | No cut text and no overlap on any page image |
| 4 Placeholder box without label | pass | 3 placeholder boxes (pages 1, 3, 5). Each box holds its label and its caption |
| 5 Thai slot marker missing or after English | pass | Each marker sits before the English of its field, on every page image and in the text layer |
| 6 Answer key in student book | pass | No key heading and no key section on any page |
| 7 Blank page | pass | Every page holds text or a picture |
| 8 Write-in area with no height | pass | `[data-write-row] .write-space` has `min-height: 18mm`. Every write space shows a height |
| 9 Placeholder picture in render | not applicable | A labeled placeholder is the specified output. Not a pass |
| 10 Picture src missing on disk | not applicable | The placeholder holds no image file key. Not a pass |
| 11 Body text under 14 pt | pass | `.science-lesson` 14pt; `.bl-en` 14pt; step title `.science-step h2` 18pt |

## Notes by rule

| Rule | Result |
|---|---|
| 12 Spacing | N-01, N-04 |
| 13 Taste | N-08 |
| 14 Orphan | N-02, N-03, N-05, N-06 |
| 15 Tight write-in area (above 0 and below 18 mm) | none. Every write space is 18 mm or more |
| 16 More than 80 body words | N-07: page 2 (127 words), page 3 (100 words), page 9 (87 words) |

## Findings by page and step

No blocking finding. The fix round did not run.

Note findings. None of them blocks the card.

- **N-01, page 5, step 5 (rule 12, note).** The picture and caption of step 5 sit alone on page 5. The rest of the page is empty. Same pattern as lesson 1, finding F-06.
- **N-02, pages 1 and 2, step 2 (rule 14, note).** The last vocabulary term of step 2 sits at the foot of page 1. Its definition starts on page 2.
- **N-03, pages 2 and 3, step 3 (rule 14, note).** Paragraph 3 of the article starts at the foot of page 2. Its text continues on page 3.
- **N-04, pages 3 and 4, step 4 (rule 12, note).** The box of step 4 continues on page 4 as an empty strip above step 5.
- **N-05, pages 7 and 8, step 7 (rule 14, note).** The marker of option C of question 4 sits at the foot of page 7. Its English text starts on page 8.
- **N-06, pages 10 and 11, step 12 (rule 14, note).** The Thai marker of prompt 3 sits at the foot of page 10. Its English text and its write-in area start on page 11. Rule 5 holds, because the marker sits before the English. Same pattern as lesson 1, finding F-08.
- **N-07, pages 2, 3 and 9 (rule 16, note).** The pages hold 127, 100 and 87 English body words. The bound is 80. The count excludes the page header, the page number and the Thai markers.
- **N-08, page 9, step 10 (rule 13, note).** Step 10 prints its question and no write-in area. The shape gives step 10 no write field. Route to the content review of the card.

Global note. The step subtitle has no markup (lesson 1, finding F-09). It applies to every page and is not repeated here.

## Notes by page count

- Notes open: 8 (N-01 to N-08).
- Blocking open: 0.
