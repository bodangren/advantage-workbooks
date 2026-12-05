# The look check rules: the blocking set and the note set

Track: `science_p3_look_20261205`. Written 2026-12-05, task 6.
Base set: the archived `LOOK_CHECK` of `measure/archive/science_p3_book1_lesson1_20261204/test-strategy.md`, section 7.8.2.
New rules: the PM card of 2026-12-05 06:20.
This file records the rules. It changes no code. It holds no Thai text.

## 1. The pipeline that feeds the check

The look check has no script of its own today. It is one vision pass over the page images.
The script that feeds it is `dashboard/scripts/print/science-look-inputs.ts`.
That script reads the PDF of the lesson, counts its pages with `pdfinfo`, and writes one page image per page with `pdftoppm` at 110 dpi.
It prints one image line per page. It never reads the text of the PDF.
The check reads two sources: the rendered pages and the page images.
The rendered pages come from the PDF that the script reads. The page images come from the same PDF.

| Part of the pipeline | What it gives | Rules that need it |
|---|---|---|
| The PDF of the lesson | The rendered pages and their text layer | 5, 9 |
| The page images of `science-look-inputs.ts` | The picture of every page | 1, 2, 3, 4, 5, 6, 7 |
| The rendered HTML of the lesson | The `src` of every picture and the step order | 2, 10 |
| The file system | The picture file of every `src` | 10 |
| The Science CSS, `dashboard/lib/science/styles.ts` | The `font-size` of the body rules and the `min-height` of the write spaces | 8, 11 |

The check writes one result file, `measure/runs/<track>/look-check.md`.
The file holds a table with one row for each page: the page number, the step numbers seen, the finding ids or `ok`, and blocking yes or no.
The label `pages_listed` equals the page count of the PDF.
The file holds findings by page and step number. It holds no lesson text and no node id.

## 2. The blocking set

The set holds 11 rules. Every rule below blocks.

| # | The rule in one line | The measurable form | The check reads | Blocks |
|---|---|---|---|---|
| 1 | A missing or misplaced step. | The page images show the 12 steps of the lesson in order, and the count of step badges on the rendered pages equals 12. | The page images and the rendered HTML | Blocks |
| 2 | A wrong step number. | The badge of every step matches the step it heads, in the order of the lesson. | The page images and the rendered HTML | Blocks |
| 3 | Clipped or overlapping text. | The page image shows no text cut at a margin and no text over other text. | The page images | Blocks |
| 4 | A placeholder box without its label. | Every placeholder box on the page image holds its label text. | The page images | Blocks |
| 5 | A Thai slot marker that is missing or after the English. | The text of the page holds each Thai slot marker, and the marker sits before the English of the same field. | The page images and the text of the PDF | Blocks |
| 6 | The answer key in the wrong place. | The student book holds no key at all. The teacher book holds one heading `Answer Key`, the key sits last, and the key starts on its own page. | The page images and the text of the PDF | Blocks |
| 7 | A blank page. | Every page image holds text or a picture. | The page images | Blocks |
| 8 | A write-in area with no height. | The rule `[data-write-row] .write-space` holds a `min-height` above 0, and every write space of the rendered page has a height. | The Science CSS and the rendered HTML | Blocks |
| 9 | A placeholder picture in the render. | The text of the page holds the placeholder string `Picture ` followed by the slot id, for example `Picture pic-`. The string comes from the partial `dashboard/templates/partials/science/picture.html`. | The text of the PDF | Blocks |
| 10 | A picture that the page references but that does not exist on disk. | The `src` of every image of the rendered page points to a file that exists. | The rendered HTML and the file system | Blocks |
| 11 | Body text under 14 pt. | The `font-size` of the body rules `.science-lesson` and `.bl-en` is at least `14pt`. The check reads the CSS that the compile used, so a scratch CSS counts too. | The Science CSS | Blocks |

Rule 9 and rule 4 are two rules. Rule 4 asks for the label of a placeholder box. Rule 9 asks that the page holds no placeholder at all.
Rule 6 reads as it did in the archived set. The key moves to the teacher book, so the student book must hold none.

## 3. The note set

Every rule below notes. The notes go to `measure/tech-debt.md`.

| # | The rule in one line | The measurable form | The check reads | Result |
|---|---|---|---|---|
| 12 | Spacing that does not please the reader. | The judge of the page image marks the spacing of the page. | The page images | Note |
| 13 | The taste of a page. | The judge of the page image marks the look of the page. | The page images | Note |
| 14 | An orphan heading. | A heading sits alone at the foot of a page. | The page images | Note |
| 15 | A tight write-in area. | A write space is smaller than 18 mm but above 0. | The Science CSS and the rendered HTML | Note |
| 16 | A page with more than 80 body words. | The count of the body words of the page, with the page header and the page number left out. | The text of the PDF | Note |

## 4. The fix round

One fix round runs for the blocking findings.
For a blocking finding, the role fixes the package, or the partials and the CSS.
The compile runs again. The role looks only at the changed pages and their neighbours.
The changed pages are the pages whose text hash differs from the first compile, under the label `changed_pages`.
A blocking finding that stays open becomes a `[b]` line with its reason and a debt row. The card goes on.

## 5. Two findings from the render

1. Paged.js 0.4.3 ignores a `break-before: page` rule when the CSS sits in a `style` element inside the body. The Science CSS enters the body at the marker `<!--science:style-->`. A page break needs the attribute `data-break-before="page"` on the element instead.
2. Paged.js 0.4.3 copies a running element into the margin box of the first page only. A page header for every page must sit in the flow of every page.

Both findings come from the two mock spreads of this track. The record of the render is `look-spreads.md` in this folder.

## 6. What this task did not do

- It changed no script, no partial, no CSS rule and no render code.
- It wrote no check file and ran no check.
- It holds no Thai text.
