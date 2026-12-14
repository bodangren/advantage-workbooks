# Look check: Math Advantage P4 Book 1, lesson 10

Track: `math_p4_book1_20261213`. Task: Phase 3, the content review of lessons 6 to 10 (`LOOK_CHECK`).
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`, read for the Math render as in the P3 Math look checks. This lesson holds all four operation signs and the equal sign, which print as typed.
Reviewer: the independent content review role, one vision pass over every page image. The writer of the lesson gave no verdict. The file holds labels and verdicts only.

## Labels

pdf_sha256: 23bf4580d223334d7540e6f285118233a168448644f2e175a43ff2da6054822a
pages: 11
pages_listed: 11
blocking_found: 0
blocking_open: 0
changed_pages: none (first review)
rule_9: not applicable
rule_10: not applicable
sign_print: ok (pages 1 to 10; 10 pages ok, 0 pages defect)
number_print: ok (comma numbers on pages 5 and 9; 2 pages ok, 0 pages defect)
reviewer_run_id: 11206
reviewer_route: claude-agent/sonnet#xhigh
notes_open: 5

## Inputs

- PDF/X-1a: `~/Desktop/handoff/math-p4-b1/pdf/Math-Advantage-P4-Book-1-Lesson-10_PDFX-1a.pdf`, 11 pages, kept outside the repository. The sha256 equals the `pdf_sha256` of `lesson-10.log`.
- Package sha256: `6fcc80d5bd8d63d8068b66f6b2753e90c48373952f70afcb865a92dbd0aea2a2`. It equals the `package_sha256` of `lesson-10.log`.
- Page images: `pdftoppm -r 110 -png`, into `~/.cache/math-g4-look/lesson-10/`. Outside the repository. Every page image was viewed.
- Text layer: `pdftotext` and `-bbox`. 93 Thai markers, equal to the 93 printable slots. 0 Thai characters. 0 answer key headings. 0 node ids. 0 slash characters. 0 U+FFFD. No word ends beyond 538.6 pt, and the page rules end at 538.7 pt.
- Signs: the PDF text holds 10 division signs, 31 times signs, 17 minus signs and 32 plus signs. The visible package fields hold the same counts. No sign starts or ends a line. No hyphen stands for a minus. An expression with three numbers and two signs stands whole on one line on every page image.
- Numbers: 3 distinct numbers with a comma. Each prints as typed. No number splits across two lines.
- CSS: `dashboard/lib/math/styles.ts`. No product file changed since the phase base, so this is the Phase 1 head. Body rules hold 14pt and the write space holds a `min-height` of 12 mm.
- Fix round: none. No blocking finding was found.

## Table by page

| Page | Steps seen | Findings | Blocking |
|---|---|---|---|
| 01 | 1, 2 | sign_print: ok; N-01, N-05 | no |
| 02 | 2 | sign_print: ok; N-05 | no |
| 03 | step 3 | sign_print: ok; N-05 | no |
| 04 | step 4 | sign_print: ok; N-03 | no |
| 05 | step 5 | sign_print: ok; number_print: ok; N-05 | no |
| 06 | 6, 7 | sign_print: ok | no |
| 07 | step 8 | sign_print: ok | no |
| 08 | step 8 | sign_print: ok | no |
| 09 | 9, 10 | sign_print: ok; number_print: ok; N-02, N-05 | no |
| 10 | 10, 11 | sign_print: ok; N-02, N-03 | no |
| 11 | 12 | N-03 | no |

Pages listed: 11. Every page holds text. No page is blank. The three placeholder boxes stand on pages 1, 3 and 6. Page 11 holds no sign and no number.

## Block rules, pass or not applicable

| Rule number | Verdict | Basis |
|---|---|---|
| 1 Missing or misplaced step | pass | 12 step badges in order: 1 and 2 on page 1, 3 on page 3, 4 on page 4, 5 on page 5, 6 and 7 on page 6, 8 on page 7, 9 and 10 on page 9, 11 on page 10, 12 on page 11 |
| 2 Wrong step number | pass | Each badge matches its heading and its Step n of 12 line |
| 3 Clipped or overlapping text | pass | No cut text and no overlap on any page image. The text layer edge check agrees |
| 4 Placeholder box without label | pass | 3 boxes. Each box holds its slot id label, and each caption sits under its box |
| 5 Thai slot marker missing or after English | pass | Each marker sits before the English of its field. No field splits across a page |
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
| 12 Spacing | N-02, N-03 |
| 13 Taste | none |
| 14 Orphan | N-01 |
| 15 Tight write-in area | N-04 |
| 16 More than 80 body words | N-05 |

## Findings by page and step

No blocking finding. The fix round did not run.

Note findings. None of them blocks the card.

- **N-01, pages 1 and 2, step 2 (rule 14, note).** The step 2 heading and its Step 2 of 12 line stand alone at the foot of page 1. The key words start page 2. The renderer flow causes it, as in the P3 books and in lessons 1 to 5.
- **N-02, pages 9 and 10, step 10 (rule 12, note).** Challenge items 1 and 2 end page 9, close above the page number. Item 3 and the write row of step 10 start page 10, apart from the first two items.
- **N-03, pages 4, 10 and 11 (rule 12, note).** The learn picture box ends page 3, so step 4 stands alone on page 4. The empty part of the page is about 52 percent on page 4, 52 percent on page 10 and 50 percent on page 11.
- **N-04, rule 15, note.** Each step holds one write row of 12 mm. That height is below 18 mm and above 0. The practice step holds 10 items and one write row.
- **N-05, pages 1, 2, 3, 5 and 9 (rule 16, note).** The pages hold about 84, 136, 193, 128 and 131 English body words. The bound is 80. The count leaves out the markers and the page number.

Step 8 holds no option label that splits from its value. Items 1 to 3 fill page 7 and items 4 to 6 fill page 8. Rule 13 (taste): no finding.

## Notes by page count

- Notes open: 5 (N-01 to N-05).
- Blocking open: 0.
- Look verdict: pass. The content review result `review-content-p3.json` holds the content findings of this lesson.
