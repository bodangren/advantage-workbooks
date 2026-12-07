# Look check: Science Advantage P3 Book 1, lesson 14

Track: `science_p3_book1_lessons_2_14_20261205`. Task: Phase 5, Lesson 14, step 5 (`LOOK_CHECK`).
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`.
Reviewer: jr-green role, one vision pass over every page image. Route: claude-agent/haiku.

## Inputs

- Final PDF/X-1a: sha256 `d039964eae9146aab2b2bed0c7689deef95d9a8d98b164ce318559d865445d93`, 10 pages, 423745 bytes. Kept in the handoff folder.
- Final package: sha256 `686c18bfa1dce5dd1263f8b66718cc3d535c656a9a87c2e0c069805a73350ad8`. Kept outside the repository.
- Page images: `pdftoppm -r 110 -png`, in `~/.cache/sci-p3-look/lesson-14/`. Outside the repository.
- CSS and partials: `git diff --stat c2eedb43 HEAD -- dashboard` prints nothing. The look is the look of the Phase 2 base. Rules 8 and 11 read this CSS.

## Labels

- pages: 10
- pages_listed: 10
- blocking_found: 0 (the 11 look rules)
- wrong_output_found: 0
- blocking_open: 0
- changed_pages: 0 (no fix round)
- notes_open: 11
- rule_9: not applicable (a labeled placeholder is the specified output; the Science shape holds no `file` key)
- rule_10: not applicable (the placeholder holds no image file key)

## Table by page

| Page | Steps seen | Findings | Blocking | Body words |
|---|---|---|---|---|
| 1 | 1, 2 | N-01 | no | 52 |
| 2 | 2, 3 | N-01, N-02, N-09 | no | 142 |
| 3 | 3, 4 | N-02, N-03, N-09 | no | 94 |
| 4 | 4, 5 | N-03, N-04 | no | 73 |
| 5 | 5, 6, 7 | N-04, N-05 | no | 46 |
| 6 | 7 | N-05 | no | 73 |
| 7 | 7, 8, 9 | N-06, N-11 | no | 73 |
| 8 | 9, 10 | N-06, N-07, N-09 | no | 101 |
| 9 | 10, 11, 12 | N-07, N-08 | no | 59 |
| 10 | 12 | N-08, N-10 | no | 7 |

Pages listed: 10. Every page holds at least one step or a continuation. No page is blank.
The body word count leaves out the Thai hint markers, the page header, the page number and the picture labels.

## Blocking rules

| Rule | Result | Basis |
|---|---|---|
| 1 Missing or misplaced step | pass | 12 step badges in order: 1 and 2 on page 1, 3 on page 2, 4 on page 3, 5 on page 4, 6 and 7 on page 5, 8 on page 7, 9 on page 7, 10 on page 8, 11 and 12 on page 9 |
| 2 Wrong step number | pass | Each badge matches its step heading |
| 3 Clipped or overlapping text | pass | No cut text and no overlap on any page image |
| 4 Placeholder box without label | pass | 3 placeholder boxes (pages 1, 3 and 5). Each box holds its label and its caption |
| 5 Thai slot marker missing or after English | pass | Each marker sits before the English of its field on every page image. A field that splits across pages keeps the order |
| 6 Answer key in student book | pass | No key heading and no key section. Steps 8 and 10 show no model answer |
| 7 Blank page | pass | Every page holds text or a picture |
| 8 Write-in area with no height | pass | The write rows of step 4, the cells of the step 6 table and the write lines of steps 11 and 12 show a height. Steps 5, 8 and 10 hold no write area (N-11) |
| 9 Placeholder picture in render | not applicable | A labeled placeholder is the specified output. Not a pass |
| 10 Picture src missing on disk | not applicable | The placeholder holds no image file key. Not a pass |
| 11 Body text under 14 pt | pass | The CSS is unchanged since the Phase 2 base. The body rules hold 14 pt or more |

## Notes

- **N-01, pages 1 and 2, step 2 (rule 14, note).** The last key word of step 2 sits at the foot of page 1. Its definition starts on page 2.
- **N-02, pages 2 and 3, step 3 (rule 14, note).** The marker of paragraph 3 sits at the foot of page 2. Its English text starts on page 3.
- **N-03, pages 3 and 4, step 4 (rule 14, note).** The write rows of step 4 continue on page 4 as an empty band at the top. No text is lost.
- **N-04, pages 4 and 5, step 5 (rule 14, note).** The marker of procedure instruction 6 sits at the foot of page 4. Its English text starts on page 5.
- **N-05, pages 5 and 6, step 7 (rule 14, note).** The stem of question 1 and its option A marker sit on page 5. The English of option A starts on page 6.
- **N-06, pages 7 and 8, step 9 (rule 14, note).** The marker of match item A sits at the foot of page 7. Its English text starts on page 8.
- **N-07, pages 8 and 9, step 10 (rule 14, note).** The marker of the apply question sits at the foot of page 8. Its English text starts on page 9.
- **N-08, pages 9 and 10, step 12 (rule 14, note).** The marker of reflection prompt 3 sits at the foot of page 9. Its English text starts on page 10. The same split occurs in lessons 12 and 13 (their N-08 notes).
- **N-09, pages 2, 3 and 8 (rule 16, note).** The body word count is 142 on page 2, 94 on page 3 and 101 on page 8. The bound is 80 words. The count is a note only.
- **N-10, page 10 (rule 12, note).** Page 10 holds 7 body words. The rest of the page is empty.
- **N-11, pages 4, 7 and steps 5, 8, 10 (rule 13, note; shape question).** Steps 5, 8 and 10 hold no write-in area. Steps 5 and 10 match lessons 11 to 13. Step 8 prints sentence frames and no write rows. The spec does not require a write area for these steps.

Note count: 11 open. Rule 15 (tight write-in area) reads no finding. The step 4 rows measure about 19 mm in the page image at 110 dpi, which is above 18 mm.

## Result

- Blocking findings from the 11 look rules: 0.
- Wrong-output findings: 0. No fix round ran.
- Blocking findings open: 0.
- The check passes. The package, the CSS and the partials stay as they compile.
