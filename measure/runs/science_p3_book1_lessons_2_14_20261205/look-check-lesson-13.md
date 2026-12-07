# Look check: Science Advantage P3 Book 1, lesson 13

Track: `science_p3_book1_lessons_2_14_20261205`. Task: Phase 5, Lesson 13, step 5 (`LOOK_CHECK`).
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`.
Reviewer: jr-green role, one vision pass over every page image. Route: claude-agent/haiku.

## Inputs

- Final PDF/X-1a: sha256 `4a2dd2a9ea8f821cbd669a8f8987848914f2f41ccaee3d6bc33387880eae09db`, 10 pages, 425298 bytes. Kept in the handoff folder.
- Final package: sha256 `9862b96204bddd10d553eb2fe4fa3157f1050d1feca87359b3cc71de320b7d94`. Kept outside the repository.
- First compile (superseded): PDF sha256 `9cfc531159896bd87190a4756ed5b24727477029f57185e2bd5fe6e560cec693`, package sha256 `d6e46298dd778d6e8a92252c7ec0c9640e3a432ec7759a071aaddaa2b66575a3`.
- Page images: `pdftoppm -r 110 -png`. First compile: `~/.cache/sci-p3-look/lesson-13/`. Changed pages: `~/.cache/sci-p3-look/lesson-13/r2/`. Outside the repository.
- CSS and partials: `git diff --stat 940d9a80 HEAD -- dashboard` and `git diff --stat c2eedb43 HEAD -- dashboard` print nothing. The look is the look of the Phase 2 base. Rules 8 and 11 read this CSS.

## Labels

- pages: 10
- pages_listed: 10
- blocking_found: 0 (the 11 look rules)
- wrong_output_found: 1 (finding F-L13-1, from the answer check of step 8; fixed in the fix round)
- blocking_open: 0
- changed_pages: 1 (page 4, by the per-page text hash against the first compile)
- notes_open: 14
- rule_9: not applicable (a labeled placeholder is the specified output; the Science shape holds no `file` key)
- rule_10: not applicable (the placeholder holds no image file key)

## Fix round

- F-L13-1 (wrong output, blocking for the card, found on the first compile). The step 8 model answer says the card sort shows four items that can be switched off. The student book named no card set, so the teacher could not check the answer. Fix: the materials line of step 5 names the five cards: lamp, fan, fridge, kettle, radio. The package was rewritten and checked again.
- After the fix: `PACKAGE_CHECK` exit 0 with `fails: 0`, `warns: 0`. `PRINT_COMPILE` exit 0. Per-page text hashes: only page 4 differs.
- Pages 3, 4 and 5 were looked at again. Page 4 shows the new materials line with no clipped text. Pages 3 and 5 are unchanged.
- Pages 1, 2 and 6 to 10 hold the same text as the first compile. Their images are unchanged.

## Table by page

| Page | Steps seen | Findings | Blocking | Body words |
|---|---|---|---|---|
| 1 | 1, 2 | N-01 | no | 55 |
| 2 | 2, 3 | N-01, N-02, N-09, N-13 | no | 133 |
| 3 | 3, 4 | N-02, N-03, N-09 | no | 95 |
| 4 | 4, 5 | N-03, N-04, N-10, N-11 | no | 73 |
| 5 | 5, 6, 7 | N-04, N-05 | no | 34 |
| 6 | 7 | N-05, N-06 | no | 69 |
| 7 | 7, 8, 9 | N-06, N-11 | no | 72 |
| 8 | 9, 10 | N-07, N-09, N-10, N-12 | no | 113 |
| 9 | 10, 11, 12 | N-07, N-08, N-10 | no | 65 |
| 10 | 12 | N-08, N-14 | no | 9 |

Pages listed: 10. Every page holds at least one step or a continuation. No page is blank.
The body word count leaves out the Thai hint markers, the page header, the page number and the picture labels.

## Blocking rules

| Rule | Result | Basis |
|---|---|---|
| 1 Missing or misplaced step | pass | 12 step badges in order: 1 and 2 on page 1, 3 on page 2, 4 on page 3, 5 on page 4, 6 and 7 on page 5, 8 and 9 on page 7, 10 on page 8, 11 and 12 on page 9 |
| 2 Wrong step number | pass | Each badge matches its step heading |
| 3 Clipped or overlapping text | pass | No cut text and no overlap on any page image |
| 4 Placeholder box without label | pass | 3 placeholder boxes (pages 1, 3 and 5). Each box holds its label and its caption |
| 5 Thai slot marker missing or after English | pass | Each marker sits before the English of its field on every page image. A field that splits across pages keeps the order |
| 6 Answer key in student book | pass | No key heading and no key section. Steps 8 and 10 show no model answer |
| 7 Blank page | pass | Every page holds text or a picture |
| 8 Write-in area with no height | pass | The write rows of step 4, the cells of the step 6 table and the write lines of steps 11 and 12 show a height. Steps 5 and 10 hold no write area (N-10) |
| 9 Placeholder picture in render | not applicable | A labeled placeholder is the specified output. Not a pass |
| 10 Picture src missing on disk | not applicable | The placeholder holds no image file key. Not a pass |
| 11 Body text under 14 pt | pass | The CSS is unchanged since the Phase 2 base. The body rules hold 14 pt or more |

## Notes

- **N-01, pages 1 and 2, step 2 (rule 14, note).** The key word `socket` sits at the foot of page 1. Its definition starts on page 2. The word `appliance` and its definition sit on page 1 as well.
- **N-02, pages 2 and 3, step 3 (rule 14, note).** The marker of paragraph 3 sits at the foot of page 2. Its English text starts on page 3.
- **N-03, pages 3 and 4, step 4 (rule 14, note).** The write rows of step 4 continue on page 4 as an empty band at the top. No text is lost.
- **N-04, pages 4 and 5, step 5 (rule 14, note).** The marker of procedure instruction 7 sits at the foot of page 4. Its English text starts on page 5.
- **N-05, pages 5 and 6, step 7 (rule 14, note).** The stem of question 1 and its option A sit on page 5. Options B and C sit on page 6.
- **N-06, pages 6 and 7, step 7 (rule 14, note).** The marker of option c of question 4 sits at the foot of page 6. Its English text starts on page 7.
- **N-07, pages 8 and 9, step 10 (rule 14, note).** The marker of the apply question sits at the foot of page 8. Its English text starts on page 9.
- **N-08, pages 9 and 10, step 12 (rule 14, note).** The marker of prompt 3 sits at the foot of page 9. Its English text starts on page 10. The same split occurs in lessons 10 and 12 (their N-07 and N-08 notes).
- **N-09, pages 2, 3 and 8 (rule 16, note).** The body word count is 133 on page 2, 95 on page 3 and 113 on page 8. The bound is 80 words. The count is a note only.
- **N-10, pages 4, 8 and 9, steps 5, 9 and 10 (rule 13, note; shape question).** Steps 5 and 10 hold no write-in area, as in lessons 11 and 12. Step 9 holds a match list and fill lines and has no separate write area. The spec does not require one.
- **N-11, pages 4 and 7 (content note for the review pass; not a look rule).** The investigation uses five picture cards and a teacher reads the named set. The step 8 model answer counts four cards that can be switched off, which holds for the named set only. The review pass checks this count.
- **N-12, page 8 (rule 13, note).** The word bank line wraps its last word onto a second line.
- **N-13, pages 2 and 3 (rule 13, note).** Some lines run to the right edge of the step card. No text is cut.
- **N-14, page 10 (rule 12, note).** Page 10 holds 9 body words. The rest of the page is empty.

Note count: 14 open. Rule 15 (tight write-in area) reads no finding. The step 4 rows measure about 19 mm in the page image at 110 dpi, which is above 18 mm.

## Result

- Blocking findings from the 11 look rules: 0.
- Wrong-output findings: 1 (F-L13-1). Fixed in the package. The changed page was looked at again.
- Blocking findings open: 0.
- The check passes. The package and the CSS stay as they compile.
