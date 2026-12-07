# Look check: Science Advantage P3 Book 1, lesson 7

Track: `science_p3_book1_lessons_2_14_20261205`. Task: Phase 4, Lesson 7, step 5 (`LOOK_CHECK`).
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`.
Reviewer: jr-green role, one vision pass over every page image. Route: claude-agent/haiku.

## Inputs

- PDF/X-1a, final: sha256 `a4b03cf58066e7a83ec540c67c02a3d79d1c96b47a0f176f26ec65385e247a7f`, 11 pages, kept in the handoff folder.
- Page images: `pdftoppm -r 110 -png`, into `~/.cache/sci-p3-look/lesson-07/`. Outside the repository.
- Package: sha256 `9e280d7b1a02befac04488f2050f9369790b9b234b5bd00959450af0e9e09808`. Kept outside the repository.
- CSS: `dashboard/lib/science/styles.ts`, unchanged since the phase base (`git diff --name-only 940d9a80 HEAD -- dashboard/lib/science dashboard/templates/partials/science` prints 0 files), for rules 8 and 11.
- Fix round: none. No blocking finding was found.

## Labels

- pages: 11
- pages_listed: 11
- blocking_found: 0
- blocking_open: 0
- changed_pages: 0 (no fix round)
- notes_open: 8
- rule_9: not applicable (a labeled placeholder is the specified output; the Science shape holds no file key)
- rule_10: not applicable (the placeholder holds no image file key)

## Table by page

| Page | Steps seen | Findings | Blocking |
|---|---|---|---|
| 1 | 1, 2 | ok | no |
| 2 | 2, 3 | N-02, N-08 | no |
| 3 | 3, 4 | N-02, N-03, N-08 | no |
| 4 | 4, 5 | N-03 | no |
| 5 | 5 | N-01 | no |
| 6 | 6, 7 | ok | no |
| 7 | 7 | N-04 | no |
| 8 | 7, 8, 9 | N-04, N-05 | no |
| 9 | 9, 10 | N-05, N-06, N-08 | no |
| 10 | 11, 12 | N-07 | no |
| 11 | 12 | N-07 | no |

Pages listed: 11. Every page holds at least one step or a continuation. No page is blank.

## Block rules, pass or not applicable

| Rule | Result | Basis |
|---|---|---|
| 1 Missing or misplaced step | pass | 12 step badges on pages 1 to 10, in order: 1 and 2 on page 1, 3 on page 2, 4 on page 3, 5 on page 4, 6 and 7 on page 6, 8 and 9 on page 8, 10 on page 9, 11 and 12 on page 10 |
| 2 Wrong step number | pass | Each badge matches its step heading |
| 3 Clipped or overlapping text | pass | No cut text and no overlap on any page image |
| 4 Placeholder box without label | pass | 3 placeholder boxes (pages 1, 3 and 5). Each box holds its label and its caption |
| 5 Thai slot marker missing or after English | pass | Each marker sits before the English of its field, on every page image, including the fields that split across pages |
| 6 Answer key in student book | pass | No key heading and no key section on any page |
| 7 Blank page | pass | Every page holds text or a picture |
| 8 Write-in area with no height | pass | The write rows of steps 4, 6, 11 and 12 show a height. The write space rule holds `min-height: 18mm` (unchanged CSS) |
| 9 Placeholder picture in render | not applicable | A labeled placeholder is the specified output. Not a pass |
| 10 Picture src missing on disk | not applicable | The placeholder holds no image file key. Not a pass |
| 11 Body text under 14 pt | pass | The CSS is unchanged since the phase base. The rules `.science-lesson` and `.bl-en` hold `font-size: 14pt` |

## Notes by rule

- **N-01, page 5, step 5 (rule 12, note).** The picture and caption of picture 3 sit alone on page 5. The rest of the page is empty. Same pattern as lesson 6, finding N-01.
- **N-02, pages 2 and 3, step 3 (rule 14, note).** Paragraph 3 of the article starts at the foot of page 2. Its text continues on page 3. Same pattern as lesson 6, finding N-02.
- **N-03, pages 3 and 4, step 4 (rule 14, note).** The write rows of step 4 continue on page 4 as an empty band at the top. No text is lost. The band holds no write line of its own.
- **N-04, pages 7 and 8, step 7 (rule 14, note).** The last option of question 4 splits across pages 7 and 8. Its marker sits on page 7, and its text starts on page 8. Same pattern as lesson 6, finding N-04.
- **N-05, pages 8 and 9, step 9 (rule 14, note).** Match item B splits across pages 8 and 9. Its marker sits on page 8, and its definition starts on page 9. Same pattern as lesson 6, finding N-05.
- **N-06, page 9, step 10 (rule 13, note).** Step 10 prints its question and no write-in area. The shape gives step 10 no write field. Same pattern as lesson 6, finding N-06.
- **N-07, pages 10 and 11, step 12 (rule 14, note).** The marker of prompt 3 sits at the foot of page 10. Its English text starts on page 11. Rule 5 holds, because the marker sits before the English. A reflection prompt split across pages is a note, not a wrong output. Same pattern as lesson 6, finding N-07.
- **N-08, pages 2, 3 and 9 (rule 16, note).** The count of English body words, with the Thai hint markers, the page header and the page number left out: page 2 holds 139 words, page 3 holds 103 and page 9 holds 107. The bound is 80 words. The count is a note only.

Note count: 8 open. Rule 15 (tight write-in area) reads no finding: the write space rule holds `min-height: 18mm`, so no write space is below 18 mm.

## Result

- Blocking findings: 0. Wrong-output findings: 0.
- The check passes. No fix round runs. The package and the CSS stay as they compile.
