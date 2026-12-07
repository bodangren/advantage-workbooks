# Look check: Science Advantage P3 Book 1, lesson 10

Track: `science_p3_book1_lessons_2_14_20261205`. Task: Phase 4, Lesson 10, step 5 (`LOOK_CHECK`).
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`.
Reviewer: jr-green role, one vision pass over every page image. Route: claude-agent/haiku.

## Inputs

- PDF/X-1a, final: sha256 `b4d426b4eeefc4245a4cd6f0889b197424d2480e626a2a51666bf30523e39820`, 10 pages, 424092 bytes, kept in the handoff folder.
- Page images: `pdftoppm -r 110 -png`, into `~/.cache/sci-p3-look/lesson-10/`. Outside the repository.
- Package: sha256 `26e7f4edff21041b024e03aef0124e62d565c74d6fe1f90b3eebe78897f4586a`. Kept outside the repository.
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
| 1 | 1, 2 | none | no | 58 |
| 2 | 2, 3 | N-01, N-09 | no | 145 |
| 3 | 3, 4 | N-02, N-09 | no | 98 |
| 4 | 4, 5 | N-10 | no | 70 |
| 5 | 5, 6 | N-07 | no | 39 |
| 6 | 7 | N-03 | no | 63 |
| 7 | 7, 8, 9 | N-04 | no | 64 |
| 8 | 9 | N-04, N-05, N-09 | no | 95 |
| 9 | 9, 10, 11, 12 | N-06 | no | 60 |
| 10 | 12 | N-06, N-08 | no | 23 |

Pages listed: 10. Every page holds at least one step or a continuation. No page is blank.
The body word count leaves out the Thai hint markers, the page header and the page number.

## Block rules, pass or not applicable

| Rule | Result | Basis |
|---|---|---|
| 1 Missing or misplaced step | pass | 12 step badges, in order: 1 and 2 on page 1, 3 on page 2, 4 on page 3, 5 on page 4, 6 on page 5, 7 on page 6, 8 and 9 on page 7, 10 to 12 on page 9 |
| 2 Wrong step number | pass | Each badge matches its step heading |
| 3 Clipped or overlapping text | pass | No cut text and no overlap on any page image |
| 4 Placeholder box without label | pass | 3 placeholder boxes (pages 1, 3 and 5). Each box holds its label and its caption |
| 5 Thai slot marker missing or after English | pass | Each marker sits before the English of its field, on every page image. The marker of the last reflection prompt sits on page 9 and its English on page 10; the marker still comes first |
| 6 Answer key in student book | pass | No key heading and no key section on any page |
| 7 Blank page | pass | Every page holds text or a picture |
| 8 Write-in area with no height | pass | The write rows of steps 4, 6, 11 and 12 show a height. Step 5 and step 10 hold no write area (N-10) |
| 9 Placeholder picture in render | not applicable | A labeled placeholder is the specified output. Not a pass |
| 10 Picture src missing on disk | not applicable | The placeholder holds no image file key. Not a pass |
| 11 Body text under 14 pt | pass | The CSS is unchanged since the phase base. The body rules hold `font-size: 14pt` |

## Notes by rule

- **N-01, pages 2 and 3, step 3 (rule 14, note).** The marker of paragraph 3 sits at the foot of page 2. Its English text starts on page 3.
- **N-02, pages 3 and 4, step 4 (rule 14, note).** The write rows of step 4 continue on page 4 as an empty band at the top. No text is lost.
- **N-03, pages 6 and 7, step 7 (rule 14, note).** The number and the marker of question 4 sit at the foot of page 6. Its English text starts on page 7.
- **N-04, pages 7 and 8, step 9 (rule 14, note).** The match list splits. Items 1 to 4 sit on page 7, and items 5 to 8 start on page 8.
- **N-05, pages 8 and 9, step 9 (rule 14, note).** The marker of fill item 4 sits at the foot of page 8. Its English text starts on page 9.
- **N-06, pages 9 and 10, step 12 (rule 14, note).** The marker of prompt 1 sits at the foot of page 9. Its English text and prompts 2 and 3 sit on page 10.
- **N-07, pages 4 and 5, step 5 (rule 14, note).** Picture 3 sits on page 5, after the procedure of step 5 on page 4. The picture belongs to step 5.
- **N-08, page 10 (rule 12, note).** Page 10 holds 23 body words. The rest of the page is empty.
- **N-09, pages 2, 3 and 8 (rule 16, note).** The count of body words is 145 on page 2, 98 on page 3 and 95 on page 8. The bound is 80 words. The count is a note only.
- **N-10, pages 4 and 9, steps 5 and 10 (rule 13, note; shape question).** Steps 5 and 10 print their question or their procedure with no write-in area. The package holds no rows field on these steps, and the partials `investigate.html` and `apply.html` print no write row. The spec does not require one. The Step 6 table holds the results of step 5. A write area for step 10 would need a shape change, which this card does not make.

Note count: 10 open. Rule 15 (tight write-in area) reads no finding: no write space is below 18 mm.

## Result

- Blocking findings: 0. Wrong-output findings: 0.
- The check passes. No fix round runs. The package and the CSS stay as they compile.
