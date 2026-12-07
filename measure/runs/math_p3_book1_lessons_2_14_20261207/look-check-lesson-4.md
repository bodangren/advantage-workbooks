# Look check: Math Advantage P3 Book 1, lesson 4

Track: `math_p3_book1_lessons_2_14_20261207`. Task: Phase 4, the content and look review after the title size reprint (part A of 3). This file replaces the Phase 2 file.
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`, read for the Math render as in `measure/runs/math_p3_b1_lesson1_20261205/look-check.md`.
Reviewer: review-b role, route claude-agent/sonnet#xhigh (route run_id 9135). Audited HEAD fac39a77.

## Inputs

- PDF/X-1a sha256: `704912906b661836b9edce91a07d5eca027ea0a93ac92d3ca97dd50ee5d24069` (equals the reprint log). Old PDF: `669ec134d6c76cc1df856d2e461a2e6d326f858f55f9189b1a545cdd8a13b9c7`.
- Package sha256: `e8b87ccc89d0a00bad333bb10a2faacab6c6a10e4664177d554d971de063fd9d` (equals the reprint log). Old package: `6c46f91ba24fef01b0991b2bcd0eb90ca6ee723c901e9bbf3de20395d532f21a`. One field changed (step 6 problem text, shortened).
- Page images: `pdftoppm -r 110 -png` into `~/.cache/math-p3-look-r3a/lesson-04/` (outside the repository). Every page image was viewed.
- Text layer: `pdftotext -layout` and `-bbox`, for rules 5, 6, 11 and 16. CSS: `dashboard/lib/math/styles.ts`, for rules 8 and 11.

## Labels

- pages: 11
- pages_listed: 11
- blocking_open: 0
- notes_open: 11 (rules 12, 15 and 16)
- changed_pages: all 11 pages changed by layout (the 18 pt title moves the spacing on every page); pages 6, 7, 8, 9, 10 changed in text flow
- fix_commits: none
- rule_9: not applicable (spec F20)
- title_to_body_height_ratio: 1.3 (title box 20.18 pt, median body word box 15.46 pt); the page images show the title clearly larger than the body

## Table by page

| Page | Steps seen | Findings | Blocking |
|---|---|---|---|
| 1 | 1 | F-16a | no |
| 2 | 2 | F-16b | no |
| 3 | 3 | F-16c | no |
| 4 | 3, 4 | F-12a | no |
| 5 | 5 | F-16d | no |
| 6 | 6, 7 | ok | no |
| 7 | 8 | F-12b | no |
| 8 | 8 | F-12b, F-16e | no |
| 9 | 8, 9, 10 | F-12b, F-16f | no |
| 10 | 10, 11 | F-12c | no |
| 11 | 12 | F-12d | no |

Pages listed: 11. Every page holds text. No page is blank. Rule 15 (F-15a) applies to every page with a write row.

## Block rules, pass or not applicable

| Rule | Result | Basis |
|---|---|---|
| 1 Missing or misplaced step | pass | 12 step badges on the pages, in order |
| 2 Wrong step number | pass | Each badge matches its step heading and its `Step n of 12` line |
| 3 Clipped or overlapping text | pass | No cut text and no overlap. 0 dark pixels in the side bands of the 11 images |
| 4 Placeholder box without label | pass | 3 placeholder boxes (pages 1, 4, 6). Each holds its slot id label |
| 5 Thai slot marker missing or after English | pass | Every marker sits before the English of its field. 92 markers in the text layer, equal to 92 printable slots. In the split options of F-12b the marker stands on the earlier page and the value on the next page, so the marker still comes first |
| 6 Answer key in student book | pass | 0 answer key headings and 0 key lines |
| 7 Blank page | pass | Every page holds text. The blank page 7 of the first compile is gone |
| 8 Write-in area with no height | pass | Rule `[data-write-row] .write-space` holds `min-height: 12mm` |
| 9 Placeholder picture in render | not applicable | A labeled placeholder is the specified output (spec F20). Not a pass |
| 10 Picture src missing on disk | pass | The render surface holds no image element and no src |
| 11 Body text under 14 pt | pass | `.math-lesson` and `.bl-en` hold 14pt. The step title holds 18pt |

Step title check: the title is visibly larger than the body on every page that holds a step heading. The measured ratio is 1.3. No heading is cut from its first line. No whole heading stands at a page foot.

Symbol print: the fractions print on one line with a slash. A fraction stands at the start of a line on page 3, and it stays whole.

## Findings by page and step

All findings below are notes. None blocks the card.

- **F-12a, page 4, step 4 (rule 12, note).** The lower 23 percent of the page holds no content. Step 5 starts on page 5.
- **F-12b, pages 7 to 9, step 8 (rule 12 family, note).** Two options split from their values. In item 3 the option C marker sits at the foot of page 7, and its value stands alone at the top of page 8. In item 6 the option C marker sits at the foot of page 8, and its value stands alone at the top of page 9. The right option is the split option in both items. The reader finds the value on the next page. A pupil can miss it.
- **F-12c, page 10, step 11 (rule 12, note).** Challenge item 3 stands alone at the top of the page. A double rule stands above the step 11 heading. About 48 percent of the page is empty. The old PDF showed the same double rule.
- **F-12d, page 11, step 12 (rule 12, note).** The page holds three prompts. About 46 percent of the page is empty.
- **F-15a, rule 15, note.** Each write space has a height of 12 mm. That height is below 18 mm and above 0.
- **F-16a, page 1, step 1 (rule 16, note).** The page holds about 105 English body words. The bound is 80.
- **F-16b, page 2, step 2 (rule 16, note).** The page holds about 84 English body words. The bound is 80.
- **F-16c, page 3, step 3 (rule 16, note).** The page holds about 245 English body words. The bound is 80.
- **F-16d, page 5, step 5 (rule 16, note).** The page holds about 147 English body words. The bound is 80.
- **F-16e, page 8, step 8 (rule 16, note).** The page holds about 109 English body words. The bound is 80.
- **F-16f, page 9, steps 8, 9 and 10 (rule 16, note).** The page holds about 120 English body words. The bound is 80.

Rule 13 (taste): no finding. Rule 9 placeholder labels: not applicable (spec F20). The package edit of step 6 gives a short problem text on page 6. The content review judges that text in `review-content-p4-r3a.json` (F2).
