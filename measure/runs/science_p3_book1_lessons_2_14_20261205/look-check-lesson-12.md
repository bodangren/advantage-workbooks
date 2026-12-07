# Look check: Science Advantage P3 Book 1, lesson 12

Track: `science_p3_book1_lessons_2_14_20261205`. Task: Phase 5, Lesson 12, step 5 (`LOOK_CHECK`).
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`.
Reviewer: jr-green role, one vision pass over every page image. Route: claude-agent/haiku.

## Inputs

- PDF/X-1a, final: sha256 `f38c15096ec142345a01c6eaa03a694d8db99e46df06fb666b853e01e8dced14`, 10 pages, 425012 bytes, kept in the handoff folder.
- Page images: `pdftoppm -r 110 -png`, into `~/.cache/sci-p3-look/lesson-12/`. Outside the repository.
- Package: sha256 `e696cf489934a355986818bf6a580ddfcd5519dadd6a4a8779b1f9381d9bb87e`. Kept outside the repository.
- CSS and partials: `git diff --stat 940d9a80 HEAD -- dashboard` prints nothing. The look is the look of the Phase 2 base. Rules 8 and 11 read this CSS.
- Fix round: none. No blocking finding was found.

## Labels

- pages: 10
- pages_listed: 10
- blocking_found: 0
- blocking_open: 0
- changed_pages: 0 (no fix round)
- notes_open: 13
- rule_9: not applicable (a labeled placeholder is the specified output; the Science shape holds no `file` key)
- rule_10: not applicable (the placeholder holds no image file key)

## Table by page

| Page | Steps seen | Findings | Blocking | Body words |
|---|---|---|---|---|
| 1 | 1, 2 | N-01 | no | 54 |
| 2 | 2, 3 | N-01, N-02, N-09, N-13 | no | 119 |
| 3 | 3, 4 | N-02, N-03, N-09, N-13 | no | 104 |
| 4 | 4, 5 | N-03, N-04, N-13 | no | 61 |
| 5 | 5, 6, 7 | N-04, N-05 | no | 65 |
| 6 | 7 | N-05, N-06 | no | 57 |
| 7 | 7, 8, 9 | N-06 | no | 72 |
| 8 | 9 | N-09, N-10, N-12 | no | 94 |
| 9 | 10, 11, 12 | N-07, N-10 | no | 59 |
| 10 | 12 | N-08 | no | 14 |

Pages listed: 10. Every page holds at least one step or a continuation. No page is blank.
The body word count leaves out the Thai hint markers, the page header, the page number and the picture labels. The count is a word count of the text layer.

## Block rules, pass or not applicable

| Rule | Result | Basis |
|---|---|---|
| 1 Missing or misplaced step | pass | 12 step badges, in order: 1 and 2 on page 1, 3 on page 2, 4 on page 3, 5 on page 4, 6 and 7 on page 5, 8 and 9 on page 7, 10 to 12 on page 9 |
| 2 Wrong step number | pass | Each badge matches its step heading |
| 3 Clipped or overlapping text | pass | No cut text and no overlap on any page image |
| 4 Placeholder box without label | pass | 3 placeholder boxes (pages 1, 3 and 5). Each box holds its label and its caption |
| 5 Thai slot marker missing or after English | pass | Each marker sits before the English of its field, on every page image. Markers that open a field on one page and continue on the next keep their order |
| 6 Answer key in student book | pass | No key heading and no key section on any page |
| 7 Blank page | pass | Every page holds text or a picture |
| 8 Write-in area with no height | pass | The write rows of step 4, the rows of the step 6 table and the write lines of steps 11 and 12 show a height. Steps 5 and 10 hold no write area (N-10) |
| 9 Placeholder picture in render | not applicable | A labeled placeholder is the specified output. Not a pass |
| 10 Picture src missing on disk | not applicable | The placeholder holds no image file key. Not a pass |
| 11 Body text under 14 pt | pass | The CSS is unchanged since the Phase 2 base. The body rules hold 14 pt or more |

## Notes by rule

- **N-01, pages 1 and 2, step 2 (rule 14, note).** The last word of step 2 and its Thai marker sit at the foot of page 1. Its definition starts on page 2.
- **N-02, pages 2 and 3, step 3 (rule 14, note).** The marker of paragraph 3 sits at the foot of page 2. Its English text starts on page 3.
- **N-03, pages 3 and 4, step 4 (rule 14, note).** The write rows of step 4 continue on page 4 as an empty band at the top. No text is lost.
- **N-04, pages 4 and 5, step 5 (rule 14, note).** The marker of procedure instruction 6 sits at the foot of page 4. Its English text starts on page 5.
- **N-05, pages 5 and 6, step 7 (rule 14, note).** The stem of question 1 sits at the foot of page 5. Its three options sit on page 6.
- **N-06, pages 6 and 7, step 7 (rule 14, note).** The marker of option b of question 4 sits at the foot of page 6. Its English text starts on page 7.
- **N-07, pages 9 and 10, step 12 (rule 14, note).** The marker of prompt 2 sits at the foot of page 9. Its English text and prompt 3 sit on page 10.
- **N-08, page 10 (rule 12, note).** Page 10 holds 14 body words. The rest of the page is empty.
- **N-09, pages 2, 3 and 8 (rule 16, note).** The count of body words is 119 on page 2, 104 on page 3 and 94 on page 8. The bound is 80 words. The count is a note only.
- **N-10, pages 4, 7, 8 and 9, steps 5, 9 and 10 (rule 13, note; shape question).** Step 5 and step 10 hold no write-in area, as in lesson 11 (N-10 of that look check). Step 9 holds a match list and fill lines and has no separate write area. The spec does not require one.
- **N-11, page 4, step 5 (content note for the review pass; not a look rule).** The investigation uses a hand-crank generator model with an LED light. The teacher checks that the model lights before the lesson. The look check does not test the experiment.
- **N-12, page 8 (rule 13, note).** The word bank line prints with wide word gaps, because the line is justified.
- **N-13, pages 2, 3 and 4 (rule 13, note).** Some lines run to the right edge of the step card. No text is cut.

Note count: 13 open. Rule 15 (tight write-in area) reads no finding: no write space is below 18 mm.

## Result

- Blocking findings: 0. Wrong-output findings: 0.
- The check passes. No fix round runs. The package and the CSS stay as they compile.
