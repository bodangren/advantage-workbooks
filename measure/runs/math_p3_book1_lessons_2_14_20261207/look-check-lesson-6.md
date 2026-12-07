# Look check: Math Advantage P3 Book 1, lesson 6

Track: `math_p3_book1_lessons_2_14_20261207`. Task: Phase 4 reprint re-read after the title size fix, content review part B (lessons 6 to 10), round r3b.
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`, read for the Math render as in `measure/runs/math_p3_b1_lesson1_20261205/look-check.md`.
Reviewer: review-b role, route claude-agent/sonnet#xhigh (route run_id 9136). Audited HEAD fac39a77.
This file replaces the Phase 2 look check of lesson 6. The step title now prints at 18 pt and the package has 3 edited English fields.

## Inputs

- PDF/X-1a sha256: `a61fda348f907f747e4b4470866e0fc5a9db0c4eeba43c3c8484ddc3c52b499a` (equals the reprint log). Old PDF sha256: `566a001479a83c83474b7b95dc978a51fdd66744af0fc124b0db1e3bae6aa30f`, 11 pages in the first compile too (the unfixed compile of the reprint role printed 12).
- Package sha256 prefix 60da9a7d3151 (equals the brief).
- Page images: `pdftoppm -r 110 -png` into `~/.cache/math-p3-look-r3b/lesson-06/` (outside the repository). Every page image was viewed.
- Text layer: `pdftotext -layout`, for rules 5 and 6 and the word counts of rule 16.
- CSS: `dashboard/lib/math/styles.ts`: body 14 pt, step title 18 pt, write space `min-height: 12mm`. The only Math renderer change since the phase base is the title rule of commit 204bfa5b.

## Labels

- pages: 11
- pages_listed: 11
- blocking_open: 0
- notes_open: 11 (rules 12, 13, 15 and 16)
- changed_pages: 11 of 11 by the per-page `pdftotext` sha256 (the larger title moves every line). By whitespace-collapsed text: pages 1, 3, 4, 6, 7, 8, 9 and 10 (pages 2, 5 and 11 hold the same text).
- title_to_body_ratio: 1.3 (title word box 20.18 pt, median body word box 15.46 pt; CSS 18 pt against 14 pt). The step title is visibly larger than the body on every page image.
- fix_commits: none by this role
- rule_9: not applicable (spec F20)

## Table by page

| Page | Steps seen | Findings | Blocking |
|---|---|---|---|
| 1 | 1 | F-15a, F-16a | no |
| 2 | 2 | F-16b | no |
| 3 | 3 | F-13a, F-16c | no |
| 4 | 3, 4 | F-12c, F-13b, F-15a | no |
| 5 | 5 | F-15a, F-16d | no |
| 6 | 6, 7 | F-15a | no |
| 7 | 8 | F-12a | no |
| 8 | 8 | F-12a, F-12b, F-13a, F-16e | no |
| 9 | 8, 9, 10 | F-12a, F-16f | no |
| 10 | 10, 11 | F-12c, F-15a | no |
| 11 | 12 | F-15a | no |

Pages listed: 11. Every page holds text or a picture box. No page is blank.

## Block rules, pass or not applicable

| Rule | Result | Basis |
|---|---|---|
| 1 Missing or misplaced step | pass | 12 step badges and 12 `Step n of 12` lines, in order |
| 2 Wrong step number | pass | Each badge matches its step heading |
| 3 Clipped or overlapping text | pass | No cut text and no overlap on any page image. Step 8 option splits are not clipping (F-12a). |
| 4 Placeholder box without label | pass | 3 boxes (pages 1, 4, 6); each holds its slot id label and a caption |
| 5 Thai slot marker missing or after English | pass | Text layer and images: 92 markers, each before the English of its field |
| 6 Answer key in student book | pass | 0 answer key headings in the text layer |
| 7 Blank page | pass | Every page holds text or a box. The blank page of the unfixed compile is gone. |
| 8 Write-in area with no height | pass | Rule `[data-write-row] .write-space` has min-height 12 mm |
| 9 Placeholder picture in render | not applicable | A labeled placeholder is the specified output (spec F20). Not a pass. |
| 10 Picture src missing on disk | pass | The render holds no image element and no src |
| 11 Body text under 14 pt | pass | `.math-lesson` and `.bl-en` 14 pt; step title 18 pt |

Heading checks of the reprint: every step heading starts with its badge, its Thai marker line and its English title on one page. The step 2 heading no longer splits at the foot of page 1. Rule 14: 0 headings alone at a page foot.

## Findings by page and step

All findings below are notes. None blocks the card.

- **F-12a, pages 7 to 9, step 8 (rule 12 family, note).** Two option splits. Item 3: option letter C and its hint stand at the foot of page 7, its value starts page 8. Item 6: option letter C and its hint stand at the foot of page 8, its value starts page 9. The value is whole and readable. The old PDF had no such split.
- **F-12b, page 8, step 8 (rule 12, note).** Item 4 ends a line with one word on its own.
- **F-12c, pages 4 and 10, steps 4, 10 and 11 (rule 12, note).** About a third of page 4 is empty. About half of page 10 is empty, and a double rule sits above the step 11 heading because the write space of step 10 sits at the head of that page.
- **F-13a, pages 3 and 8, steps 3 and 8 (rule 13, note).** Two equations break across a line at a sign (page 3 worked example, page 8 item 6). The old PDF had the same two.
- **F-13b, pages 3 and 4, step 3 (rule 13, note).** The picture of step 3 sits at the head of page 4, apart from the step 3 text on page 3.
- **F-15a, pages 1, 4, 5, 6, 10 and 11, steps 1, 4, 5, 7, 10 and 12 (rule 15, note).** Each write space has a height of 12 mm. That height is below 18 mm and above 0. Debt row D-5.
- **F-16a to F-16f, pages 1, 2, 3, 5, 8 and 9 (rule 16, note).** English body words per page: 105, 125, 247, 163, 96 and 131. The bound is 80. Picture box labels, Thai markers and the page number are left out.

Challenge item 3 now stands at the head of page 10, apart from items 1 and 2 on page 9. Rule 9 placeholder labels: not applicable (spec F20).
