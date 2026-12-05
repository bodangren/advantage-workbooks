# Look conventions: Science Advantage P3 Book 1, lesson 1

Track: `science_p3_look_20261205`. Written 2026-12-05, before the two mock spreads are built.
Source of the rules: the PM card of 2026-12-05 06:20. This file records the base state and the
conventions. It changes no code.

## 1. The base state

### 1.1 The base commit

`git rev-parse HEAD` at the start of this task:

```
6cfe637583c98d0155c06b63fecff617be0592b0
```

The branch is `master`. The track folder came in with commit `7bdfd983`.

### 1.2 The Science partial group

The folder `dashboard/templates/partials/science/` holds 16 files. The file `shell.html` holds the
12 steps in order and the marker `<!--science:key-->`. The file `bilingual.html` prints one
bilingual field. The file `picture.html` prints the placeholder picture box. The file
`answer-key.html` prints the key.

| File | What the partial prints |
|---|---|
| `shell.html` | The lesson wrapper `div.science-lesson`, the brand header, the style marker `<!--science:style-->`, the 12 step partials in order, and the key marker `<!--science:key-->`. |
| `bilingual.html` | One bilingual field: `span.bl` with `span.bl-th` first and `span.bl-en` second. |
| `picture.html` | `figure.picture-box` with `div.picture-placeholder` and the text `Picture {{slot_id}}`, then the caption. Today it prints no image file. |
| `before-you-explore.html` | Step 1: the heading with the step badge, the question, the prediction prompt, then the pictures. |
| `key-vocabulary.html` | Step 2: the heading, a plain list of words with definitions, then the pictures. |
| `read-the-article.html` | Step 3: the heading, then one numbered paragraph per item, then the pictures. |
| `collect-vocabulary.html` | Step 4: the heading, the prompt, then one write row per write row. |
| `investigate.html` | Step 5: the heading, the materials list, the safety line, then one numbered procedure item per step, then the pictures. |
| `record-data.html` | Step 6: the heading, then a record table with one write row per row, or one `div.drawing-space`. |
| `comprehension-check.html` | Step 7: the heading, then one numbered question with its options, then the pictures. |
| `explain.html` | Step 8: the heading, then the claim, evidence and reasoning frames, then the pictures. |
| `vocabulary-practice.html` | Step 9: the heading, the match items with a blank, the definition list, the fill items, the word bank, then the pictures. |
| `apply.html` | Step 10: the heading, the question, then the pictures. |
| `language-questions.html` | Step 11: the heading, then one numbered question and one write row per question, then the pictures. |
| `lesson-reflection.html` | Step 12: the heading, then one prompt and one write row per prompt, then the pictures. |
| `answer-key.html` | The key section `section.science-key` with the `data-answer-key` hook, one entry per graded step. |

### 1.3 The Science CSS

The file `dashboard/lib/science/styles.ts` holds the function `getScienceStyles`. It returns one CSS
block with 56 rule blocks. The print wrapper adds the page rules. The block holds no transparency,
no shadow, no gradient, and no filter.

| Selector | What it sets today |
|---|---|
| `.pagedjs_pages` | `padding: 0 !important`, so Paged.js leaves no empty page after page 1. |
| `.science-lesson` | The body font. `font-size: 10.5pt`, `line-height: 1.4`, colour `#1f2937`, family `Open Sans`, `Sarabun`. |
| `.science-lesson-header` | The bottom rule `2pt solid #5c391a`. |
| `.science-lesson-header .brand` | The brand text, `Fredoka`, `11pt`, colour `#5c391a`. |
| `.science-lesson-header .lesson-number` | The lesson number, `9.5pt`, colour `#4b5563`. |
| `.science-lesson-header h1` | The lesson title, `Merriweather`, `18pt`. |
| `.bl` | `display: block`, so the Thai line and the English line sit on their own rows. |
| `.bl-th` | The Thai line, `Sarabun`, `10pt`, colour `#1e3a8a`. |
| `.bl-en` | The English line, `10.5pt`. This is the body type of the book. |
| `.science-step` | The top rule `0.6pt solid #d1d5db` and the space under the heading. |
| `.science-step h2` | The step heading, `Merriweather`, `12pt`, `break-after: avoid`. |
| `.science-step h2 .bl` | The heading takes the free width. |
| `[data-step-badge]` | The round step number, `7mm` wide, background `#5c391a`, white text, `Fredoka`, `10pt`. |
| `.label` | The small brown label text, `Fredoka`, colour `#5c391a`. |
| `.prompt`, `.frame`, `.reflect-line` | The space under a prompt line. |
| `.plain-list`, `.plain-list li` | The list of materials, words and steps. No bullets. |
| `.word` | The bold word of a vocabulary row. |
| `.item`, `.item .bl` | The row of one numbered item and its text. |
| `.question-item` | `display: block`, so the options sit under the question. |
| `[data-item-number]` | The number of an item, `Fredoka`, bold. |
| `.options`, `[data-option]`, `[data-option-letter]` | The list of options and the option letters. |
| `.safety` | The safety line: background `#fef3c7`, left border `1.5pt solid #b45309`. |
| `.match-item`, `.match-word`, `.match-blank` | The match rows, the word column of `30mm`, and the blank of `12mm`. |
| `.definitions`, `[data-definition]`, `[data-definition-letter]` | The definition list and its letters. |
| `.word-bank`, `.word-bank-word` | The word bank line and its words. |
| `[data-write-row] .write-space` | The write line: `min-height: 10mm`, border `0.6pt solid #6b7280`. |
| `[data-write-row]`, `.write-row` | The write row never breaks across a page. |
| `section[data-step-id="record-data"]` | The record step never breaks across a page. |
| `table[data-record-table]` | The record table, full width, collapsed borders. |
| `table[data-record-table] th, td` | The cell padding `1.5mm` and the border `0.6pt solid #374151`. |
| `table[data-record-table] th` | The head row: background `#f3f4f6`, `Fredoka`. |
| `.drawing-space` | The drawing box: `min-height: 45mm`, border `0.6pt solid #374151`. |
| `.picture-box` | The space around a picture and `break-inside: avoid`. |
| `.picture-placeholder` | The placeholder picture box: `height: 40mm`, border `0.8pt solid #374151`, background `#f3f4f6`, centred label. |
| `.picture-box figcaption` | The caption under a picture, `9.5pt`. |
| `section[data-answer-key]` | The key starts its own page: `page-break-before: always` and `break-before: page`. |
| `.science-key` | The key text, `8.5pt`, `line-height: 1.25`. |
| `.science-key .bl-th`, `.science-key .bl-en` | The key Thai line `8pt` and the key English line `8.5pt`. |
| `.science-key h2` | The key heading, `Merriweather`, `13pt`. |
| `.key-entry` | One key entry, `break-inside: avoid`. |
| `.key-step-label` | The step label of a key entry, `Fredoka`, `9pt`, colour `#5c391a`. |
| `[data-key-item]`, `.key-model`, `.key-open` | The key items, the model answers, and the italic note `Answers vary`. |

The colours of the look today are: brown `#5c391a` for the brand, the badge and the labels; blue
`#1e3a8a` for the Thai line; grey `#1f2937` for the body text; grey `#374151` for the borders and
the table lines; grey `#6b7280` for the write line; grey `#f3f4f6` for the table head and the
picture placeholder; amber `#fef3c7` and `#b45309` for the safety line.

### 1.4 The lesson 1 PDF today

The file sits in the internal folder `~/Desktop/handoff/science-p3-b1/pdf/`. It is a PDF/X-1a file.

| Fact | Value |
|---|---|
| Path | `~/Desktop/handoff/science-p3-b1/pdf/Science-Advantage-P3-Book-1-Lesson-1_PDFX-1a.pdf` |
| Pages | 7 |
| Page size | 594.96 x 808.08 pt (210 x 285 mm) |
| Title | `Science Advantage Workbook - Lesson 1: What Do We Need to Live and Grow?` |
| sha256 | `1cc9226bda268b9bc901d449cd2b2b6546e3f929d23d9758c6c07a5669e25bf3` |
| Bytes | 418266 |

The page images and the PDF stay in the internal folder. They never go into this repository.

### 1.5 The answer key today

| Fact | Value |
|---|---|
| The partial | `dashboard/templates/partials/science/answer-key.html`, the file `answer-key.html`. It prints `section.science-key` with the hook `data-answer-key`, the heading `Answer Key`, and one `div.key-entry` per graded step. |
| The CSS rule | `section[data-answer-key] { page-break-before: always; break-before: page; }` in `dashboard/lib/science/styles.ts`. The rule `section[data-answer-key]` and the inline `style` attribute on the section both start a new page. |
| The key type | `.science-key` sets `font-size: 8.5pt`. The key is the smallest type in the book. |
| The builder | `dashboard/lib/science/answer-key.ts`, the function `scienceAnswerKey`. It reads the `answer-key` partial and compiles it in its own Handlebars environment. |
| The insertion point | `dashboard/lib/science/render.ts` replaces the marker `<!--science:key-->` of `shell.html` with the key HTML. The same file replaces the marker `<!--science:style-->` with the style block. |
| The place on the page | The key is the last section of the student book, on its own page. The key starts on page 7 of 7. |

## 2. The convention list

Each line states the rule, the place where the rule lives, and the measurable test that proves it.
The places name a file in `dashboard/templates/partials/science/` or a rule in
`dashboard/lib/science/styles.ts`.

1. **A big opening picture with one question.**
   Lives in: a new partial `opening.html`, called first from `shell.html`, and the CSS rules
   `.science-opening` and `.science-opening-img`.
   Test: page 1 of the PDF holds one picture at least 60% of the page width, and the page holds
   exactly one question line.
2. **A guide character from the Advantage cast.**
   Lives in: a new partial `guide.html`, called from `shell.html`, and the CSS rule `.science-guide`.
   Test: the rendered page holds a picture with the hook `data-guide-character`, and the file of
   that picture exists. The character is Pip, the brown puppy with the red collar.
3. **Few words per page and body type of at least 14 pt.**
   Lives in: the rules `.science-lesson` and `.bl-en` in `dashboard/lib/science/styles.ts`, and the
   English text of the lesson package.
   Test: the `font-size` of `.science-lesson` and of `.bl-en` is at least `14pt`, and a rendered
   page holds at most 80 words of body text.
4. **Real pictures, never a placeholder.**
   Lives in: the partial `picture.html`, which today prints the text `Picture {{slot_id}}`, and the
   picture list of the lesson package.
   Test: the rendered page holds no string `Picture `, and every picture on the page points to a
   file that exists on disk.
5. **Colour-coded step bands with icons for observe, predict, test and record.**
   Lives in: a new partial `step-band.html`, and the CSS rules `.step-band`, `.step-band--observe`,
   `.step-band--predict`, `.step-band--test` and `.step-band--record`.
   Test: every step band holds one icon and one `data-band` value of `observe`, `predict`, `test`
   or `record`, and the four bands use four different background colours.
6. **Big write-in boxes.**
   Lives in: the rules `[data-write-row] .write-space` and `.write-row`, which today give
   `min-height: 10mm`, and the partials `collect-vocabulary.html`, `language-questions.html` and
   `lesson-reflection.html`.
   Test: every write space on the rendered page is at least 18 mm high.
7. **Drawing boxes.**
   Lives in: the rule `.drawing-space`, which today gives `min-height: 45mm`, and the partial
   `record-data.html`.
   Test: the rendered page holds one drawing box at least 60 mm wide and 70 mm high.
8. **Label-the-picture and tick tables.**
   Lives in: a new partial `label-picture.html`, and the CSS rules `.label-line` and
   `table[data-tick-table]`.
   Test: the rendered page holds one `table[data-tick-table]` with a tick column, and the label
   picture holds at least four `data-label-line` marks.
9. **Numbered picture steps for the investigation.**
   Lives in: the partial `investigate.html`, where each procedure item gains a number and a
   picture, and the CSS rule `.procedure-figure`.
   Test: the procedure items of the investigation carry the numbers 1 to n in order, and each
   number sits next to one picture.
10. **A small vocabulary box with pictures.**
    Lives in: a new partial `vocabulary-box.html`, and the CSS rule `.vocab-box`.
    Test: the box holds between three and eight pictures, and each picture sits above one word.
11. **A smiley self-check at the end.**
    Lives in: a new partial `self-check.html`, called last from `shell.html`, and the CSS rule
    `.self-check`.
    Test: the last page holds three faces with the values `happy`, `ok` and `help`, and one tick
    box under each face.
12. **The answer key goes to the teacher book.**
    Lives in: the partial `answer-key.html` and the CSS rule `section[data-answer-key]`, which today
    keeps the key in the student book. The student book drops the marker `<!--science:key-->` from
    `shell.html`, and the teacher book renders the key.
    Test: the student book PDF holds no `data-answer-key` element and no `Answer Key` heading.

## 3. What this file does not do

- It does not change the partials, the CSS, the schema or the package.
- It does not build the spreads.
- It does not name the picture files. The picture inventory is `look-pictures.md` in this folder.
- It holds no Thai text.
