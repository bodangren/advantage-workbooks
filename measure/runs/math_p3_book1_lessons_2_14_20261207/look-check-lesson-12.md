# Look check: Math Advantage P3 Book 1, lesson 12

Track: `math_p3_book1_lessons_2_14_20261207`. Task: Phase 4, content and look review r3c, after the 18 pt step title reprint (third look, replaces the earlier file).
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`, read for the Math render as in `measure/runs/math_p3_b1_lesson1_20261205/look-check.md`.
Reviewer: review-b role, route claude-agent/sonnet#xhigh (route run_id 9137). Audited HEAD fac39a77c91a37517c88d22f2b2ed541c613e982. Phase base 9d163f59.

## Inputs

- PDF/X-1a sha256: `f4c24aa4e855767b930c12f74ced9c8e0c7f1eafe1330461b2ccf99b4f9179a4` (equals the reprint log, 427755 bytes, 11 pages). Old PDF before the title fix: `fb2c16b8fba0ee6d88996f71492cdc52592ca113856f06cf173080d3445dad22`, kept in `pdf/before-title-fix/`.
- Package sha256 prefix `f28c615f32be` (equals the reprint log). Old package copy `m12-p4t.json` has the prefix `706aa45a840e`.
- Page images: `pdftoppm -r 110 -png` into `~/.cache/math-p3-look-r3c/lesson-12/` (outside the repository). Every one of the 11 page images was viewed with the read tool.
- Text layer: `pdftotext -layout` and `-bbox`, for rules 5, 6 and 11, the title size ratio, the foot gaps and the word counts of rule 16.
- CSS: `dashboard/lib/math/styles.ts` (title rule at lines 76 to 83, body 14pt at lines 19 and 55, write space min-height 12mm at line 209). The only diff against the phase base is the 7 line title rule of commit 204bfa5b.

## Labels

- pages: 11
- pages_listed: 11
- blocking_open: 0
- notes_open: 11 (rules 12, 13, 15 and 16)
- changed_pages: 1 to 11 (all 11 pages). Every page changed by layout, because each page holds at least one step title and the title grew from 14 pt to 18 pt.
- changed_pages_words: 1, 6, 7, 8. Page 1 holds the edited sentence of step 1 item 1. Page 6 holds the reworded problem of step 6. Pages 7 and 8 hold the moved value of option C of step 8 item 3.
- title_to_body_ratio: 1.30 for all 12 step titles (the old PDF: 1.01)
- rule_9: not applicable (spec F20)

## Table by page

| Page | Steps seen | Findings | Blocking |
|---|---|---|---|
| 1 | 1 | F-15a, F-16 | no |
| 2 | 2 | F-16 | no |
| 3 | 3 | F-16 | no |
| 4 | 3 (picture), 4 | F-12a, F-15a | no |
| 5 | 5 | F-15a, F-16 | no |
| 6 | 6, 7 | F-13a, F-15a | no |
| 7 | 8 | F-12c | no |
| 8 | 8 | F-12c, F-16 | no |
| 9 | 9, 10 | F-16 | no |
| 10 | 10 (write space), 11 | F-12b, F-15a | no |
| 11 | 12 | F-15a | no |

Pages listed: 11. Every page holds text or a box. No page is blank.

## Block rules, pass or not applicable

| Rule | Result | Basis |
|---|---|---|
| 1 Missing or misplaced step | pass | 12 step badges on the pages, in order; the 12 English step titles stand in order in the text layer |
| 2 Wrong step number | pass | Each badge matches its step heading and its `Step n of 12` line; the badges 10, 11 and 12 hold their digits inside the circle |
| 3 Clipped or overlapping text | pass | No cut text and no overlap on any page image; 0 dark pixels in the 20 px bands on four sides of every page; the text stays inside x 56.7 to 538.1 pt of 594.96 pt; the least gap between the last body line and the page number is 24.2 pt (page 7) |
| 4 Placeholder box without label | pass | 3 placeholder boxes (pages 1, 4, 6); each box holds its slot id label |
| 5 Thai slot marker missing or after English | pass | Text layer and images: every marker sits before the English of its field; 92 markers equal 92 printable slots |
| 6 Answer key in student book | pass | 0 answer key headings; 0 of 7 answer strings of 4 or more words in the page text |
| 7 Blank page | pass | Every page holds text; the least page holds 24 body words (page 10). The blank page 7 of the first compile is gone. |
| 8 Write-in area with no height | pass | Rule `[data-write-row] .write-space` has min-height 12 mm; every write row shows a height |
| 9 Placeholder picture in render | not applicable | A labeled placeholder is the specified output (spec F20). Not a pass. |
| 10 Picture src missing on disk | pass | The render holds no image element and no src; `pdfimages -list` gives 0 images |
| 11 Body text under 14 pt | pass | `.math-lesson` 14pt; `.bl-en` 14pt; step title 18pt (a ratio of 1.30 to the body, measured with `pdftotext -bbox`); step subtitle 15pt |

Title check: the step title is visibly larger than the body on every page image. The check by bounding box gives 20.18 pt against 15.5 pt for the body word (ratio 1.30) on all 12 steps.

Symbol print: each blank box in a number pattern prints as a bracket pair with one space inside. Each sign has a space on each side. No line starts or ends with a bare sign. No non-ASCII character.

## Findings by page and step

All findings below are notes. None blocks the card.

- **F-12a, page 4, step 4 (rule 12, note).** About a quarter of the page holds no content below step 4. The learn picture opens the page.
- **F-12b, page 10, steps 10 and 11 (rule 12, note).** The write space of step 10 sits at the head of page 10, apart from its items on page 9. It shows as a double rule above the step 11 heading. About half of the page is empty.
- **F-12c, pages 7 and 8, step 8 item 3 (rule 12 family, note; JSON F1).** The label and marker of option C are the last lines of page 7. The value of option C is the first line of page 8, under the page rule. The old PDF kept the whole item on page 7, so the 18 pt title caused this. The text is whole and readable. No rule 3 overlap, no clip. A scratch fix exists (reprint log, variant J), not applied.
- **F-15a, pages 1, 4, 5, 6, 10 and 11 (rule 15, note).** Each write space has a height of 12 mm. That height is below 18 mm and above 0.
- **F-16, pages 1, 2, 3, 5, 8 and 9 (rule 16, note).** Body words by this role's count (page headers, step titles, step lines, picture labels and Thai markers left out): 81, 133, 228, 162, 89 and 134. The bound is 80. A count of 80 to 82 is inside the error of the method (page 1).
- **F-13a, page 6, step 6 (rule 13 taste, note; JSON F4).** The problem now has short fragments, and the last one has two words. Content judgment, not a render fault.

Rule 14 (orphan heading): 0 found. Every step heading stands whole with its content on the same page. Rule 9 placeholder labels: not applicable (spec F20).

The Thai fill will change line lengths and so every page break. This check must run again at the Thai card.
