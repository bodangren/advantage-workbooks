# The look check rules: the blocking set and the note set

Track: `zhongwen_book1_20261214`.
Date: 2026-12-14.
run_id: 11265
route: deepseek/deepseek-flash#high
Audited sources: `measure/archive/science_p3_look_20261205/look-check-rules.md`; `measure/tracks/zhongwen_book1_20261214/spec.md` sections (c), (f), (g), (h), ZI-1, ZI-5 and ZI-6; `measure/tracks/zhongwen_book1_20261214/test-strategy.md` sections 3.6 and 4.3.
blocking_rules: 17
note_rules: 5
Base set: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`.
Changes: 13 steps in place of 12, the Zhongwen selectors in place of the Science selectors, and the six script rules ZL1 to ZL6 of `spec.md` section (h) in the blocking set.
This file records the rules. It changes no code. It holds no Thai text and no real data.

## 1. The pipeline that feeds the check

The look check is one vision pass over the page images of the lesson. The compile job produces them:
`pdftoppm -r 110 -png <pdf-N> ~/.cache/zhongwen-b1-look/<run_id>/lesson-NN/page`, with a `manifest.txt` that holds `pdf_sha256` and `pages`.
The reviewer checks the manifest hash and page count against the current PDF. The reviewer writes no image.
The check reads two sources: the rendered pages and the page images. The rendered pages come from the PDF that the compile job read. The page images come from the same PDF.

| Part of the pipeline | What it gives | Rules that need it |
|---|---|---|
| The PDF of the lesson | The rendered pages and their text layer | 5, 6, 9 |
| The page images and `manifest.txt` of the compile job | The picture of every page | 1, 2, 3, 4, 5, 6, 7, ZL1, ZL2, ZL3, ZL4, ZL5, ZL6 |
| The retained HTML of the lesson (from `PRINT_COMPILE` with `--html-out`, deleted after the job) | The `[data-zh-word]` and `[data-zh-cell]` markup, the `[data-zh-kind]` values, the `[data-zh-pinyin]` and `[data-zh-hanzi]` cells, `lang="zh-Hans"` on every hanzi container, the step order | 2, 11, ZL3, ZL4, ZL6 |
| The file system | The picture file of every `src` | 10 |
| The Zhongwen CSS, `dashboard/lib/zhongwen/styles.ts` (`getZhongwenStyles`) | The body and `.bl-en` `font-size`, the write space `min-height`, the script sizes of `[data-zh-hanzi]` and `[data-zh-pinyin]`, the line rules of `[data-zh-word]` | 8, 11, 15, ZL4, ZL5 |
| The Zhongwen partials, `dashboard/templates/partials/zhongwen/` | The placeholder box of `picture.html`, the marker order of `bilingual.html`, the cells of `token.html` and `script-line.html` | 4, 5, ZL3, ZL4, ZL6 |

The check writes one result file for each lesson, `measure/runs/zhongwen_book1_20261214/look-check-lesson-N.md`.
The file holds a table with one row for each page: the page number, the step numbers seen, `script_rules: ok` or the ids ZL1 to ZL6 that fail, the finding ids or `ok`, and blocking yes or no.
The file holds the anchored lines `pdf_sha256`, `pages`, `pages_listed`, `blocking_found`, `blocking_open`, `changed_pages`, `rule_9: not applicable`, `reviewer_run_id` and `reviewer_route`.
The value of `pdf_sha256` equals the sha256 of the current PDF.
The label `pages_listed` equals the page count of the PDF, and the set of page numbers of the rows is the integers 1 to `pages`, each once.
Each blocking finding records `cause: content` or `cause: product`. A mixed cause is two rows.
The file holds findings by page, step and item number. It holds no lesson text, no hanzi, no pinyin word and no node id.
Rule 9 reads `not applicable`, never `pass`. Rule 10 reads `not applicable`, never `pass`, because the Zhongwen shape holds no `file` key and no image file.

## 2. The blocking set

The set holds 17 rules. Every rule below blocks.
Rule ids 1 to 11 are the base set of the Science P3 rules, with the 13 steps and the Zhongwen selectors.
Rule ids ZL1 to ZL6 are the script rules of `spec.md` section (h), with their wording and ids.
The cause class is the default route of a blocking finding under the rule: a `content` cause goes to the content fix round of the phase, and a `product` cause goes to Phase E (`spec.md` section (h); `test-strategy.md` section 4.3).
A trial render in `~/.cache/zhongwen-b1-trial/<run_id>/` settles an unclear cause.
The lesson writer never gives the look verdict, and the reviewer is never the writer and never a fixer.

| Id | The rule in one line | The measurable form | The check reads | Cause class | Blocks |
|---|---|---|---|---|---|
| 1 | A missing or misplaced step. | The page images show the 13 steps of the lesson in order, and the count of step badges on the rendered pages equals 13. | The page images and the rendered HTML | product | Blocks |
| 2 | A wrong step number. | The badge of every step matches the step it heads, in the order of the lesson, with the numbers 1 to 13. | The page images and the rendered HTML | product | Blocks |
| 3 | Clipped or overlapping text. | The page image shows no text cut at a margin and no text over other text. | The page images | product | Blocks |
| 4 | A placeholder box without its label. | Every placeholder box on the page image holds its label text `Picture <slot_id>` and its caption. The box comes from the partial `dashboard/templates/partials/zhongwen/picture.html`. | The page images | product | Blocks |
| 5 | A Thai slot marker that is missing or after the English. | The text of the page holds each printable Thai slot marker `[TH:` (rule ZI-5), and the marker sits before the English of the same field. | The page images, the text of the PDF and the retained HTML | product | Blocks |
| 6 | The answer key in the wrong place. | The student book holds no key at all: no key heading, no answer key section, no answer text and no answer reference value (rule ZI-6). | The page images and the text of the PDF | product | Blocks |
| 7 | A blank page. | Every page image holds text or a placeholder box. | The page images | product | Blocks |
| 8 | A write-in area with no height. | The write space rule of the Zhongwen CSS holds a `min-height` above 0 (the v2 write space is 12 mm), and every write space of the rendered page has a height. | The Zhongwen CSS and the rendered HTML | product | Blocks |
| 9 | A placeholder picture in the render. | The label `Picture <slot_id>` of a labelled placeholder box is the specified output of the Zhongwen picture partial `dashboard/templates/partials/zhongwen/picture.html` (sections (c) and (f)). Rule 9 reads `not applicable` for every lesson of this card, never `pass`. | The text of the PDF | product | Blocks (not applicable) |
| 10 | A picture that the page references but that does not exist on disk. | The `src` of every image of the rendered page points to a file that exists. The Zhongwen shape holds no `file` key and prints no image element (sections (c) and (f)), so this rule reads `not applicable`, never `pass`. | The rendered HTML and the file system | product | Blocks (not applicable) |
| 11 | Body text under 14 pt. | The body rule of the Zhongwen CSS and `.bl-en` hold a `font-size` of at least `14pt`; the step title holds `18pt` and the step subtitle `15pt` (`spec.md` section (f); `test-strategy.md` ZC-S3). The check reads the CSS that the compile used, so a scratch CSS counts too. | The Zhongwen CSS | product | Blocks |
| ZL1 | a missing glyph | Every hanzi and every pinyin syllable on the page image prints as a complete glyph. No glyph is missing: no empty box, no replacement box and no blank cell where a hanzi or a syllable belongs. The page and the applicable PDF text hold no U+FFFD. | The page images and the text of the applicable PDF | product | Blocks |
| ZL2 | a missing, wrong or detached tone mark | Every tone-marked syllable on the page shows its tone mark. The mark sits on the right letter of its syllable, has the right tone and stays attached to its syllable. No tone mark is missing, wrong or detached from its syllable. A neutral syllable prints with no mark. | The page images and the layout record | product | Blocks |
| ZL3 | hanzi and pinyin out of line or overlapping | In every cell the `[data-zh-pinyin]` syllable stands above its `[data-zh-hanzi]` glyph, centered on it within 1.5 pt. The hanzi and the pinyin stay in their cell and do not overlap another cell or another line of text. A `hanzi-only` cell shows no syllable above its hanzi. | The page images, the retained HTML and the layout record | product | Blocks |
| ZL4 | a word or a syllable split across lines | No word breaks across two lines, and no syllable breaks across two lines. All `[data-zh-cell]` elements of one `[data-zh-word]` stand on one line. The CSS holds `white-space: nowrap`, `break-inside: avoid` and `hyphens: none` on `[data-zh-word]`. | The page images, the retained HTML and the Zhongwen CSS | product | Blocks |
| ZL5 | script under the size minimum | A hanzi in a script line (`[data-zh-hanzi]` in a `full` cell) is at least 20 pt high. A hanzi in a copy box is at least 28 pt high. A pinyin syllable (`[data-zh-pinyin]`) is at least 14 pt high. The layout record agrees: a hanzi word box is at least 20 pt high and a pinyin word box is at least 14 pt high (`spec.md` section (f)). | The page images, the Zhongwen CSS and the layout record | product | Blocks |
| ZL6 | a wrong glyph form (the page lacks the `zh-Hans` language) | Every hanzi container (`[data-zh-hanzi]`) prints in the Simplified Chinese glyph form for its code point; a wrong glyph form fails. Every hanzi container of the retained HTML holds `lang="zh-Hans"` and the document root holds a language attribute; a page whose hanzi container lacks `lang="zh-Hans"` fails (`spec.md` section (f)). | The page images and the retained HTML | product | Blocks |

The cause class `product` of a base rule holds a finding whose cause is the renderer, a template, the Zhongwen CSS or the print script (`spec.md` section "The controlled exception").
The package schema and the package checker fix the content facts before the compile. A trial render that shows a package cause records `cause: content`, as `spec.md` section (h) orders.
Rule 9 and rule 4 are two rules. Rule 4 asks for the label of a placeholder box. Rule 9 asks that the page holds no placeholder at all, which is not applicable here because a labelled placeholder is the specified output.
Rule 6 reads as it did in the archived set. The student book holds no key at all.

## 3. The note set

Every rule below notes. The notes go to `measure/tech-debt.md`.

| Id | The rule in one line | The measurable form | The check reads | Result |
|---|---|---|---|---|
| 12 | Spacing that does not please the reader. | The judge of the page image marks the spacing of the page. | The page images | Note |
| 13 | The taste of a page. | The judge of the page image marks the look of the page. | The page images | Note |
| 14 | An orphan heading. | A heading sits alone at the foot of a page. | The page images | Note |
| 15 | A tight write-in area. | A write space is smaller than 18 mm but above 0. The v2 write space of this card is 12 mm (`spec.md` section (f)), so this rule notes. | The Zhongwen CSS and the rendered HTML | Note |
| 16 | A page with more than 80 body words. | The count of the body words of the page, with the page header, the page number, the Thai slot markers and the script cells (hanzi and pinyin) left out. | The text of the PDF | Note |

## 4. The fix round

One fix round runs for the blocking findings.
For a blocking finding, the role fixes the package for a `content` cause, or the renderer, the partials and the Zhongwen CSS for a `product` cause.
A blocking finding whose cause is `product` opens Phase E as `spec.md` section (h) orders.
The compile runs again. The role looks only at the changed pages and their neighbours.
The changed pages are the pages whose text hash differs from the first compile, under the label `changed_pages`.
After a fix, the review role looks again at every page of each changed lesson.
A blocking finding that stays open becomes a `[b]` line with its reason and a debt row. The card goes on.

## 5. Two findings from the render

1. Paged.js 0.4.3 ignores a `break-before: page` rule when the CSS sits in a `style` element inside the body. A page break needs the attribute `data-break-before="page"` on the element instead.
2. Paged.js 0.4.3 copies a running element into the margin box of the first page only. A page header for every page must sit in the flow of every page.

Both findings come from the archived record of the Science P3 look card, `measure/archive/science_p3_look_20261205/look-spreads.md`. They constrain the shared Paged.js print path of this card.

## 6. What this task did not do

- It changed no script, no partial, no CSS rule and no render code.
- It wrote no check file and ran no look check.
- It holds no Thai text and no real data.
