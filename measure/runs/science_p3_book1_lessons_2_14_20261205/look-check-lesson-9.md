# Look check: Science Advantage P3 Book 1, lesson 9

Track: `science_p3_book1_lessons_2_14_20261205`. Task: Phase 4, Lesson 9, step 5 (`LOOK_CHECK`).
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`.
Reviewer: jr-green role, one vision pass over every page image. Route: claude-agent/haiku.

## Inputs

- PDF/X-1a, final: sha256 `0a4fabccacde83a9dcde655367129e715b563008b60b6f31ed31ffa84c8264ff`, 10 pages, 424622 bytes, kept in the handoff folder.
- Page images: `pdftoppm -r 110 -png`, into `~/.cache/sci-p3-look/lesson-09/`. Outside the repository.
- Package: sha256 `1b9628c95a97f4750608fc6d9e234ecd580b0d90edd50264588f16a01f69042f`. Kept outside the repository.
- CSS and partials: `git diff --name-only d438643b HEAD -- dashboard/lib/science dashboard/templates/partials/science` prints 0 files. Rules 8 and 11 read this CSS.
- Fix round: none. No blocking finding was found.

## Labels

- pages: 10
- pages_listed: 10
- blocking_found: 0
- blocking_open: 0
- changed_pages: 0 (no fix round)
- notes_open: 10
- rule_9: not applicable (a labeled placeholder is the specified output; the Science shape holds no `file` key)
- rule_10: not applicable (the placeholder holds no image file key)

## Table by page

| Page | Steps seen | Findings | Blocking | Body words |
|---|---|---|---|---|
| 1 | 1, 2 | N-02 | no | 52 |
| 2 | 2, 3 | N-01, N-09 | no | 141 |
| 3 | 3, 4 | N-03, N-09 | no | 102 |
| 4 | 4, 5 | N-03, N-04, N-10 | no | 60 |
| 5 | 5, 6 | N-10 | no | 28 |
| 6 | 7 | N-05 | no | 68 |
| 7 | 7, 8, 9 | N-06 | no | 67 |
| 8 | 9 | N-07, N-09 | no | 109 |
| 9 | 9, 10, 11, 12 | N-10 | no | 66 |
| 10 | 12 | N-08 | no | 17 |

Pages listed: 10. Every page holds at least one step or a continuation. No page is blank.
The body word count leaves out the Thai hint markers, the page header and the page number.

## Block rules, pass or not applicable

| Rule | Result | Basis |
|---|---|---|
| 1 Missing or misplaced step | pass | 12 step badges, in order: 1 and 2 on page 1, 3 on page 2, 4 on page 3, 5 on page 4, 6 on page 5, 7 on page 6, 8 and 9 on page 7, 10 and 11 and 12 on page 9 |
| 2 Wrong step number | pass | Each badge matches its step heading |
| 3 Clipped or overlapping text | pass | No cut text and no overlap on any page image |
| 4 Placeholder box without label | pass | 3 placeholder boxes (pages 1, 3 and 5). Each box holds its label and its caption |
| 5 Thai slot marker missing or after English | pass | Each marker sits before the English of its field, on every page image, including the fields that split across pages |
| 6 Answer key in student book | pass | No key heading and no key section on any page |
| 7 Blank page | pass | Every page holds text or a picture |
| 8 Write-in area with no height | pass | The write rows of steps 4, 6, 11 and 12 show a height. The write space rule holds `min-height: 18mm` (unchanged CSS) |
| 9 Placeholder picture in render | not applicable | A labeled placeholder is the specified output. Not a pass |
| 10 Picture src missing on disk | not applicable | The placeholder holds no image file key. Not a pass |
| 11 Body text under 14 pt | pass | The CSS is unchanged since the phase base. The body rules hold `font-size: 14pt` |

## Notes by rule

- **N-01, pages 2 and 3, step 3 (rule 14, note).** The marker of paragraph 3 sits at the foot of page 2. Its English text starts on page 3. Same pattern as lesson 8, finding N-02.
- **N-02, pages 1 and 2, step 2 (rule 14, note).** The last key word of step 2 sits at the foot of page 1. Its definition starts on page 2.
- **N-03, pages 3 and 4, step 4 (rule 14, note).** The write rows of step 4 continue on page 4 as an empty band at the top. No text is lost. Same pattern as lesson 8, finding N-03.
- **N-04, pages 4 and 5, step 5 (rule 14, note).** The marker of procedure instruction 5 sits at the foot of page 4. Its English text starts on page 5.
- **N-05, pages 6 and 7, step 7 (rule 14, note).** The number and the marker of question 4 sit at the foot of page 6. Its English text starts on page 7.
- **N-06, pages 7 and 8, step 9 (rule 14, note).** The match list splits. Items 1 to 5 sit on page 7, and items 6 to 8 start on page 8.
- **N-07, pages 8 and 9, step 9 (rule 14, note).** The word bank line starts on page 9. The fill items sit on page 8.
- **N-08, pages 9 and 10, step 12 (rule 12, note).** Prompts 2 and 3 move to page 10. Page 10 holds 17 body words, and the rest of the page is empty.
- **N-09, pages 2, 3 and 8 (rule 16, note).** The count of body words is 141 on page 2, 102 on page 3 and 109 on page 8. The bound is 80 words. The count is a note only.
- **N-10, pages 4, 5 and 9, steps 5 and 10 (rule 13, note).** Steps 5 and 10 print their question and no write-in area. The Step 6 table holds the results of step 5. Same pattern as lesson 8, finding N-06.

Note count: 10 open. Rule 15 (tight write-in area) reads no finding: no write space is below 18 mm.

## Result

- Blocking findings: 0. Wrong-output findings: 0.
- The check passes. No fix round runs. The package and the CSS stay as they compile.
