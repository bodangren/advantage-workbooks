# Look check: Math Advantage P4 Book 1, lesson 11

Track: `math_p4_book1_20261213`. Task: Phase 4, the content review of lessons 11 to 14 (`LOOK_CHECK`).
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`, read for the Math render as in the P3 Math look checks. This lesson holds numbers with commas and the four operation signs. It holds no fraction and no decimal.
Reviewer: the independent content review role, one vision pass over every page image. The writer of the lesson gave no verdict. The file holds labels and verdicts only.

## Labels

pdf_sha256: e2a96bf345d038ef0f4dfe41cbc08529c6eef8280cc7d6ebbd810ec1afc14339
pages: 11
pages_listed: 11
blocking_found: 0
blocking_open: 0
changed_pages: none (first review)
rule_9: not applicable
rule_10: not applicable
sign_print: ok (pages 2, 3, 7 and 8; 4 pages ok, 0 pages defect)
number_print: ok (pages 1 to 10; 10 pages ok, 0 pages defect)
reviewer_run_id: 11224
reviewer_route: claude-agent/sonnet#xhigh
notes_open: 6

## Inputs

- PDF/X-1a: `~/Desktop/handoff/math-p4-b1/pdf/Math-Advantage-P4-Book-1-Lesson-11_PDFX-1a.pdf`, 11 pages, kept outside the repository. The sha256 equals the `pdf_sha256` of `lesson-11.log`.
- Package sha256: `9a6007468d4340d368ced9266ae041b846f0451bc48aa9588d98fefe2f28e479`. It equals the `package_sha256` of `lesson-11.log`.
- Page images: `pdftoppm -r 110 -png`, into `~/.cache/math-g4-look/lesson-11/`. Outside the repository. Every page image was viewed.
- Text layer: `pdftotext` and `-bbox`. 93 Thai markers, equal to the 93 printable slots. 0 Thai characters. 0 answer key headings. 0 node ids. 0 slash characters. 0 U+FFFD. Signs in the PDF text: 1 division, 2 times, 8 minus and 6 plus. The counts equal the visible package fields. No line starts or ends with a sign.
- CSS: `dashboard/lib/math/styles.ts`. No product file changed since the phase base. Body rules hold 14pt and the write space holds a `min-height` of 12 mm.
- Numbers: 60 distinct numbers with a comma stand in the visible fields. Every one appears in the PDF text as typed. No number splits across two lines. The lesson holds no fraction and no decimal.
- Fix round: none. No blocking finding was found.

## Table by page

| Page | Steps seen | Findings | Blocking |
|---|---|---|---|
| 01 | 1 | number_print: ok | no |
| 02 | 2 | sign_print: ok; number_print: ok; N-06 | no |
| 03 | 3 | sign_print: ok; number_print: ok; N-02, N-06 | no |
| 04 | 3, 4 | number_print: ok; N-03, N-06 | no |
| 05 | step 5 | number_print: ok; N-06 | no |
| 06 | 6, 7 | number_print: ok; N-01, N-03 | no |
| 07 | step 8 | sign_print: ok; number_print: ok; N-06 | no |
| 08 | step 8 | sign_print: ok; number_print: ok; N-06 | no |
| 09 | 9, 10 | number_print: ok; N-04, N-06 | no |
| 10 | 10, 11 | number_print: ok; N-03, N-04, N-06 | no |
| 11 | 12 | N-03 | no |

Pages listed: 11. Every page holds text. No page is blank. The three placeholder boxes stand on pages 1, 4 and 11. Page 6 holds the end of step 5 (the write row) above steps 6 and 7.

## Block rules, pass or not applicable

| Rule number | Verdict | Basis |
|---|---|---|
| 1 Missing or misplaced step | pass | 12 step badges in order: 1 on page 1, 2 on page 2, 3 on page 3, 4 on page 4, 5 on page 5, 6 and 7 on page 6, 8 on page 7, 9 and 10 on page 9, 11 on page 10, 12 on page 11 |
| 2 Wrong step number | pass | Each badge matches its heading and its Step n of 12 line |
| 3 Clipped or overlapping text | pass | No cut text and no overlap on any page image. The text layer edge check agrees |
| 4 Placeholder box without label | pass | 3 boxes. Each box holds its slot id label, and each caption sits under its box |
| 5 Thai slot marker missing or after English | pass | Each marker sits before the English of its field. Check items 1 to 3 stand together on page 7 and items 4 to 6 on page 8, so no option splits from its marker |
| 6 Answer key in student book | pass | No key heading. No model answer prints. The worked example is teaching text and is not an item answer |
| 7 Blank page | pass | Every page holds text or a picture box |
| 8 Write-in area with no height | pass | The rule `[data-write-row] .write-space` holds `min-height: 12mm`, and each write row shows its line |
| 9 Placeholder picture in render | not applicable | A labelled placeholder is the specified output. Not a pass |
| 10 Picture src missing on disk | not applicable | The render holds no image element and no src. Not a pass |
| 11 Body text under 14 pt | pass | The CSS is the Phase 1 head. `.math-lesson` and `.bl-en` hold 14pt |

Blocking look findings: none, so no cause (`content`, `product` or `unknown`) is recorded.

## Notes by rule

| Rule number | Verdict |
|---|---|
| 12 Spacing | N-01, N-02, N-03, N-04 |
| 13 Taste | none |
| 14 Orphan | none (the step 2 heading starts page 2, so no heading stands alone at the foot of page 1) |
| 15 Tight write-in area | N-05 |
| 16 More than 80 body words | N-06 |

## Findings by page and step

No blocking finding. The fix round did not run.

Note findings. None of them blocks the card.

- **N-01, page 6, steps 5 and 6 (rule 12, note).** Page 6 starts with the end rule of the step 5 write row. The write row is about 12 mm high and stands alone at the top of the page, then a second rule follows, then the step 6 rule. The renderer flow causes it: page 5 is full, so the write row moves to the next page. The lesson log lists the same flow.
- **N-02, page 3, step 3 (rule 12, note).** In learn paragraph 3 the word of a step label ends one line and its number starts the next line. In paragraph 2 a step label ends a line and its number sentence starts the next line. No number sentence splits and no sign starts or ends a line.
- **N-03, pages 4, 6, 10 and 11 (rule 12, note).** The empty part of the page is about 22 percent on page 4, 26 percent on page 6, 39 percent on page 10 and 25 percent on page 11.
- **N-04, pages 9 and 10, step 10 (rule 12, note).** Challenge item 1 ends page 9 close above the page number. Items 2 and 3 start page 10, apart from item 1.
- **N-05, rule 15, note.** Each step holds one write row of 12 mm. That height is below 18 mm and above 0. The practice step holds 10 items and one write row.
- **N-06, pages 2, 3, 4, 5, 7, 8, 9 and 10 (rule 16, note).** The pages hold about 130, 199, 109, 212, 95, 99, 152 and 83 body words. The bound is 80. The count leaves out the markers and the page number. It counts the headings and the item numbers.

Rule 13 (taste): no finding.

## Notes by page count

- Notes open: 6 (N-01 to N-06).
- Blocking open: 0.
- Look verdict: pass. The content review result `review-content-p4.json` holds the content findings of this lesson.
