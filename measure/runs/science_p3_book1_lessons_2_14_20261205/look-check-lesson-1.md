# Look check: Science Advantage P3 Book 1, lesson 1 (reprint, new look)

Track: `science_p3_book1_lessons_2_14_20261205`. Task: Phase 2, the look check of the lesson 1 reprint.
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`.
Conventions: `measure/archive/science_p3_look_20261205/look-conventions.md` and `measure/archive/science_p3_look_v2_20261205/look-type.md`.
Reviewer: jr-green role, one vision pass over every page image. Then one re-look of the changed pages and their neighbour after the fix round. Route: claude-agent/haiku.

## Inputs

- PDF/X-1a, first compile (before the fix): sha256 `a6f4bb5963449c04a102e0defa5ce9cb12d11c44e758401909c379af4b7a7eb6`. Kept in the handoff folder.
- PDF/X-1a, final (after the fix): sha256 `d2cd60b6feb283623a814afbaded57e6456890f13ecaf6f46e239ef31be81ce4`, 11 pages.
- Page images: `pdftoppm -r 110 -png`, into `~/.cache/sci-p3-look/lesson-01/`. Outside the repository.
- Text layer: `pdftotext`, for rules 5 and 16. Counts only.
- CSS: `dashboard/lib/science/styles.ts`, for rules 8, 11 and 15.
- Package: unchanged, sha256 `5015fc1add4bd56797436ee7b4b683de01f42645b54069b88d9fc22cdb9675b1`.

## Labels

- pages: 11
- pages_listed: 11
- blocking_found: 1 (rule 7, page 11, before the fix round)
- blocking_open: 0
- changed_pages: 2 (pages 10 and 11). Neighbour page 9 was viewed and is unchanged.
- fix_commits: 9e8ecdf6
- notes_open: 9
- rule_9: not applicable (labeled placeholder is the specified output; the Science shape holds no file key)
- rule_10: not applicable (the placeholder holds no image file key)

## Table by page (final state)

F-09 and F-10 are global. They sit on every row, and F-10 names the steps in its finding.

| Page | Steps seen | Findings | Blocking |
|---|---|---|---|
| 1 | 1, 2 | F-01, F-09, F-10 | no |
| 2 | 2, 3 | F-02, F-09, F-10 | no |
| 3 | 3, 4 | F-09, F-10 | no |
| 4 | 5 | F-09 | no |
| 5 | 5 | F-06, F-09 | no |
| 6 | 6, 7 | F-09, F-10 | no |
| 7 | 7 | F-04, F-09 | no |
| 8 | 7, 8, 9 | F-04, F-05, F-09, F-10 | no |
| 9 | 9, 10 | F-03, F-05, F-09, F-10 | no |
| 10 | 11, 12 | F-08, F-09, F-10 | no |
| 11 | 12 | F-07 (fixed), F-08, F-09 | no |

Pages listed: 11. Every page holds at least one step. No page is blank.

## Block rules, pass or not applicable

| Rule | Result | Basis |
|---|---|---|
| 1 Missing or misplaced step | pass | 12 step badges on pages 1 to 11, in order: 1 and 2 on page 1, 3 on page 2, 4 on page 3, 5 on page 4, 6 and 7 on page 6, 8 and 9 on page 8, 10 on page 9, 11 and 12 on page 10 |
| 2 Wrong step number | pass | Each badge matches its step heading |
| 3 Clipped or overlapping text | pass | No cut text and no overlap on any page image |
| 4 Placeholder box without label | pass | 3 placeholder boxes (pages 1, 3, 5). Each box holds its label and its caption |
| 5 Thai slot marker missing or after English | pass | Text layer and images: each marker sits before the English of its field. F-08 splits the field across pages, and the marker still sits first |
| 6 Answer key in student book | pass | No key heading and no key section on any page |
| 7 Blank page | pass after fix | Before the fix, page 11 held a write-in area and no text. After commit 9e8ecdf6, page 11 holds the prompt text and its write-in area |
| 8 Write-in area with no height | pass | `[data-write-row] .write-space` has `min-height: 18mm`. Every write space shows a height |
| 9 Placeholder picture in render | not applicable | A labeled placeholder is the specified output. Not a pass |
| 10 Picture src missing on disk | not applicable | The placeholder holds no image file key. Not a pass |
| 11 Body text under 14 pt | pass | `.science-lesson` 14pt; `.bl-en` 14pt; step title `.science-step h2` 18pt |

## Findings by page and step

Blocking findings first. The fix round closed the only blocking finding.

- **F-07, page 11, step 12 (rule 7, BLOCKING before the fix; fixed).** Before the fix, page 11 held only the write-in area of prompt 3 of step 12. The prompt text sat on page 10. Commit 9e8ecdf6 adds `break-after: avoid` to `.reflect-line` in `dashboard/lib/science/styles.ts`. After the fix, page 11 holds the prompt text and its write-in area. The gate after the fix: 3 test files, 55 tests passed, exit 0. `npx tsc --noEmit` exit 0. The Red files of the phase are byte-unchanged in commit 9e8ecdf6.

Note findings. None of them blocks the card.

- **F-01, page 1, step 2 (rule 14, note).** The last vocabulary term of step 2 sits at the foot of page 1. Its definition starts on page 2.
- **F-02, page 2, steps 2 and 3 (rule 16, note).** The page holds 146 English body words. The bound is 80. The count excludes the page header and the page number.
- **F-03, page 9, steps 9 and 10 (rule 16, note).** The page holds 83 English body words. The bound is 80.
- **F-04, pages 7 and 8, step 7 (rule 14, note).** The marker of option C of question 4 sits at the foot of page 7. Its English text starts on page 8.
- **F-05, pages 8 and 9, step 9 (rule 14, note).** The marker of match item B sits at the foot of page 8. Its English text starts on page 9.
- **F-06, page 5, step 5 (rule 12, note).** The picture and caption of step 5 sit alone on page 5. The rest of the page is empty.
- **F-08, pages 10 and 11, step 12 (rule 14, note).** The Thai marker line of prompt 3 sits at the foot of page 10. Its English text and its write-in area start on page 11. Rule 5 holds, because the marker sits before the English. A `break-inside: avoid` on `.reflect-line` would keep the prompt on one page. The one fix round of this card is used, so the finding stays open.
- **F-09, all pages (rule 13 convention, note).** The step subtitle at 15 pt has no markup. The rule `.step-subtitle` exists in `styles.ts`, and no printed step shows a subtitle. The Green log of commit 236ab8ef records the same gap.
- **F-10, pages 1, 2, 3, 6, 8, 9 and 10 (rule 13 taste, note).** The band tones of steps 2 and 8 are near-identical. The same holds for steps 4 and 9, and for steps 6 and 11.

## Notes by rule

| Rule | Result |
|---|---|
| 12 Spacing | F-06 |
| 13 Taste | F-09, F-10 |
| 14 Orphan | F-01, F-04, F-05, F-08 |
| 15 Tight write-in area (above 0 and below 18 mm) | none. Every write space is at least 18 mm |
| 16 More than 80 body words | F-02 (146 words), F-03 (83 words) |
