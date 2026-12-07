# Look check: Math Advantage P3 Book 1, lesson 3

Track: `math_p3_book1_lessons_2_14_20261207`. Task: Phase 4, the content and look review after the title size reprint (part A of 3). This file replaces the Phase 2 file.
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`, read for the Math render as in `measure/runs/math_p3_b1_lesson1_20261205/look-check.md`.
Reviewer: review-b role, route claude-agent/sonnet#xhigh (route run_id 9135). Audited HEAD fac39a77.

## Inputs

- PDF/X-1a sha256: `831d7cacb9e8c61ef935e133b4c46ce6cae96546eb5afaa4d36ca53e48fbac3f` (equals the reprint log). Old PDF: `a74c035542ecad47bd7da7c4fa4057190afdb9e63662793a62716e5e77f01a9d`.
- Package sha256: `10c020676a2d0cadc9aeb42fe6cb45d6a82f4080307dbaa62dc599933eb1c5f3` (equals the reprint log). Old package: `38d58012379352e5af1d968cd051dd12a9146e5f034af71442fb088fd5b41184`. One field changed (step 5 item 3, one sentence added).
- Page images: `pdftoppm -r 110 -png` into `~/.cache/math-p3-look-r3a/lesson-03/` (outside the repository). Every page image was viewed.
- Text layer: `pdftotext -layout` and `-bbox`, for rules 5, 6, 11 and 16. CSS: `dashboard/lib/math/styles.ts`, for rules 8 and 11.

## Labels

- pages: 11
- pages_listed: 11
- blocking_open: 0
- notes_open: 11 (rules 12, 14, 15 and 16)
- changed_pages: all 11 pages changed by layout (the 18 pt title moves the spacing on every page); pages 1, 2, 5, 7, 8, 9 changed in text flow
- fix_commits: none
- rule_9: not applicable (spec F20)
- title_to_body_height_ratio: 1.3 (title box 20.18 pt, median body word box 15.46 pt); the page images show the title clearly larger than the body

## Table by page

| Page | Steps seen | Findings | Blocking |
|---|---|---|---|
| 1 | 1, 2 | F-14a | no |
| 2 | 2 | F-12a, F-16a | no |
| 3 | 3 | F-16b | no |
| 4 | 3, 4 | F-12b | no |
| 5 | 5 | F-16c | no |
| 6 | 6, 7 | ok | no |
| 7 | 8 | ok | no |
| 8 | 8, 9 | F-14b | no |
| 9 | 9, 10 | F-16d | no |
| 10 | 11 (and the write space of step 10) | F-12c | no |
| 11 | 12 | F-12d | no |

Pages listed: 11. Every page holds text. No page is blank. Rule 15 (F-15a) applies to every page with a write row.

## Block rules, pass or not applicable

| Rule | Result | Basis |
|---|---|---|
| 1 Missing or misplaced step | pass | 12 step badges on the pages, in order |
| 2 Wrong step number | pass | Each badge matches its step heading and its `Step n of 12` line |
| 3 Clipped or overlapping text | pass | No cut text and no overlap. 0 dark pixels in the side bands of the 11 images |
| 4 Placeholder box without label | pass | 3 placeholder boxes (pages 1, 4, 6). Each holds its slot id label |
| 5 Thai slot marker missing or after English | pass | Every marker sits before the English of its field. 92 markers in the text layer, equal to 92 printable slots |
| 6 Answer key in student book | pass | 0 answer key headings and 0 key lines |
| 7 Blank page | pass | Every page holds text |
| 8 Write-in area with no height | pass | Rule `[data-write-row] .write-space` holds `min-height: 12mm` |
| 9 Placeholder picture in render | not applicable | A labeled placeholder is the specified output (spec F20). Not a pass |
| 10 Picture src missing on disk | pass | The render surface holds no image element and no src |
| 11 Body text under 14 pt | pass | `.math-lesson` and `.bl-en` hold 14pt. The step title holds 18pt |

Step title check: the title is visibly larger than the body on every page that holds a step heading. The measured ratio is 1.3. No heading is cut from its first line.

The reprint fixed the defect of the first compile: the step 6 heading now sits whole at the top of page 6 and is not cut at the foot of page 5.

Symbol print: the fractions print on one line with a slash. No fraction splits across two lines or two pages.

## Findings by page and step

All findings below are notes. None blocks the card.

- **F-12a, page 2, step 2 (rule 12, note).** The lower 20 percent of the page holds no content.
- **F-12b, page 4, step 4 (rule 12, note).** The lower 26 percent of the page holds no content. Step 5 starts on page 5.
- **F-12c, page 10, step 11 (rule 12, note).** The page starts with the write space of challenge item 3, which stays apart from its item on page 9. A top rule, a blank band and a double rule then stand above the step 11 heading. About 57 percent of the page is empty. The Phase 2 PDF showed one rule here, so this note is new with the reprint.
- **F-12d, page 11, step 12 (rule 12, note).** The page holds three prompts. About 46 percent of the page is empty.
- **F-14a, pages 1 and 2, step 2 (rule 14, note).** The whole step heading sits at the foot of page 1. The key words start on page 2.
- **F-14b, pages 8 and 9, step 9 (rule 14, note).** The whole step heading sits at the foot of page 8. The game starts on page 9.
- **F-15a, rule 15, note.** Each write space has a height of 12 mm. That height is below 18 mm and above 0.
- **F-16a, page 2, step 2 (rule 16, note).** The page holds about 94 English body words. The bound is 80.
- **F-16b, page 3, step 3 (rule 16, note).** The page holds about 241 English body words. The bound is 80.
- **F-16c, page 5, step 5 (rule 16, note).** The page holds about 110 English body words. The bound is 80.
- **F-16d, page 9, steps 9 and 10 (rule 16, note).** The page holds about 160 English body words. The bound is 80.

Step 8 holds no option label that is split from its value. Items 1 to 3 end page 7. Items 4 to 6 fill page 8. Rule 13 (taste): no finding. Rule 9 placeholder labels: not applicable (spec F20).
