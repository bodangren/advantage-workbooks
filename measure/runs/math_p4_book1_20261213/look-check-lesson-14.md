# Look check: Math Advantage P4 Book 1, lesson 14

Track: `math_p4_book1_20261213`. Task: Phase 4, the content review of lessons 11 to 14 (`LOOK_CHECK`).
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`, read for the Math render as in the P3 Math look checks. The fraction rule of `spec.md` section (b) applies to this lesson. It is a fraction lesson (`fraction_lessons` 3, 4, 13, 14).
Reviewer: the independent content review role, one vision pass over every page image. The writer of the lesson gave no verdict. The file holds labels and verdicts only.

## Labels

pdf_sha256: e7e4f33e95d2e5abdbf00bdb0e5c732089addcf26f8554be4819f72c65516d28
pages: 11
pages_listed: 11
blocking_found: 0
blocking_open: 0
changed_pages: none (first review)
rule_9: not applicable
rule_10: not applicable
fraction_print: ok (pages 1 to 10; 10 pages ok, 0 pages defect)
mixed_number_print: ok (pages 3, 4, 5, 6, 7, 8 and 10; 7 pages ok, 0 pages defect)
sign_print: ok (pages 1, 3, 6, 8 and 10; 5 pages ok, 0 pages defect)
reviewer_run_id: 11224
reviewer_route: claude-agent/sonnet#xhigh
notes_open: 6

## Inputs

- PDF/X-1a: `~/Desktop/handoff/math-p4-b1/pdf/Math-Advantage-P4-Book-1-Lesson-14_PDFX-1a.pdf`, 11 pages, kept outside the repository. The sha256 equals the `pdf_sha256` of `lesson-14.log`.
- Package sha256: `336355e1d5377c96162aa7ee71787fb5f62f3392b9b347028e3410a913e3f459`. It equals the `package_sha256` of `lesson-14.log`.
- Page images: `pdftoppm -r 110 -png`, into `~/.cache/math-g4-look/lesson-14/`. Outside the repository. Every page image was viewed. Two regions were also cropped at 300 dpi: the difference key word on page 2, and learn paragraphs 3 and 4 on page 3.
- Text layer: `pdftotext` and `-bbox`. 93 Thai markers, equal to the 93 printable slots. 0 Thai characters. 0 answer key headings. 0 node ids. 0 slash characters, so no typed fraction stays. 0 U+FFFD. Signs in the PDF text: 10 minus and 5 plus. The counts equal the visible package fields. No line starts or ends with a sign.
- CSS: `dashboard/lib/math/styles.ts`. No product file changed since the phase base. Body rules hold 14pt and the write space holds a `min-height` of 12 mm.
- Fraction elements: 105 fraction tokens and 28 mixed numbers in the visible package fields. The count equals the compile log.
- Fix round: none. No blocking finding was found.

## Table by page

| Page | Steps seen | Findings | Blocking |
|---|---|---|---|
| 01 | 1, 2 | fraction_print: ok; sign_print: ok; N-01 | no |
| 02 | 2 | fraction_print: ok; N-03, N-06 | no |
| 03 | 3 | fraction_print: ok; mixed_number_print: ok; sign_print: ok; N-03, N-06 | no |
| 04 | 3, 4 | fraction_print: ok; mixed_number_print: ok; N-04, N-06 | no |
| 05 | step 5 | fraction_print: ok; mixed_number_print: ok; N-06 | no |
| 06 | 5, 6, 7 | fraction_print: ok; mixed_number_print: ok; sign_print: ok; N-06 | no |
| 07 | step 8 | fraction_print: ok; mixed_number_print: ok; N-02, N-06 | no |
| 08 | step 8 | fraction_print: ok; mixed_number_print: ok; sign_print: ok; N-02, N-06 | no |
| 09 | 8, 9 | fraction_print: ok; N-02, N-06 | no |
| 10 | 10, 11 | fraction_print: ok; mixed_number_print: ok; sign_print: ok; N-06 | no |
| 11 | 12 | N-04 | no |

Pages listed: 11. Every page holds text. No page is blank. The three placeholder boxes stand on pages 1, 4 and 11. Page 11 holds no fraction. Page 1 holds the step 2 heading only. Page 6 holds practice items 9 and 10 above steps 6 and 7.

## Fraction print, page by page

For each page that holds a fraction the check reads these points: the bar spans the wider part, the parts stand centered, a mixed number stands on one baseline with its whole number, the fraction does not touch the line above or below, and no typed slash form stays.

- page 1, fraction_print: ok (a sum of two fractions in a number talk item)
- page 2, fraction_print: ok (fractions in 2 key word definitions; a fraction ends the first line of one definition and its denominator hangs into the line gap, cropped at 300 dpi, no touching)
- page 3, fraction_print: ok (worked example and 4 dense paragraphs, mixed numbers, 2 digit denominators; cropped at 300 dpi)
- page 4, fraction_print: ok (3 items with fractions and mixed numbers)
- page 5, fraction_print: ok (8 items with fractions and mixed numbers, 2 digit denominators)
- page 6, fraction_print: ok (2 items, a story problem and 3 frames with fractions)
- page 7, fraction_print: ok (prompts and options with fractions and mixed numbers)
- page 8, fraction_print: ok (mixed number options, number sentence options with a minus sign, a prompt with one fraction)
- page 9, fraction_print: ok (the card list of game rule 1 holds 6 fractions with commas)
- page 10, fraction_print: ok (puzzles with fractions and mixed numbers, a language question)

## Block rules, pass or not applicable

| Rule number | Verdict | Basis |
|---|---|---|
| 1 Missing or misplaced step | pass | 12 step badges in order: 1 and 2 on page 1, 3 on page 3, 4 on page 4, 5 on page 5, 6 and 7 on page 6, 8 on page 7, 9 on page 9, 10 and 11 on page 10, 12 on page 11 |
| 2 Wrong step number | pass | Each badge matches its heading and its Step n of 12 line |
| 3 Clipped or overlapping text | pass | No cut text and no overlap. Lines with a stacked fraction stay clear of the line above and below, also in the 300 dpi crops |
| 4 Placeholder box without label | pass | 3 boxes. Each box holds its slot id label, and each caption sits under its box |
| 5 Thai slot marker missing or after English | pass | Each marker sits before the English of its field, also for the option fields that split across pages (N-02) |
| 6 Answer key in student book | pass | No key heading. No model answer prints. The worked example is teaching text and is not an item answer |
| 7 Blank page | pass | Every page holds text or a picture box |
| 8 Write-in area with no height | pass | The rule `[data-write-row] .write-space` holds `min-height: 12mm`, and each write row shows its line |
| 9 Placeholder picture in render | not applicable | A labelled placeholder is the specified output. Not a pass |
| 10 Picture src missing on disk | not applicable | The render holds no image element and no src. Not a pass |
| 11 Body text under 14 pt | pass | The CSS is the Phase 1 head. `.math-lesson` and `.bl-en` hold 14pt. The numerator and the denominator are as large as the body text on the page images |

Blocking look findings: none, so no cause (`content`, `product` or `unknown`) is recorded.

## Notes by rule

| Rule number | Verdict |
|---|---|
| 12 Spacing | N-03, N-04 |
| 13 Taste | none |
| 14 Orphan | N-01, N-02 |
| 15 Tight write-in area | N-05 |
| 16 More than 80 body words | N-06 |

## Findings by page and step

No blocking finding. The fix round did not run.

Note findings. None of them blocks the card.

- **N-01, pages 1 and 2, step 2 (rule 14, note).** The step 2 heading and its Step 2 of 12 line stand alone at the foot of page 1. The key words start page 2. The renderer flow causes it, as in lessons 1 to 10 and in the P3 books.
- **N-02, pages 7, 8 and 9, step 8 (rule 14, note).** Option A of check item 3 stands at the foot of page 7 with its marker and its mixed number. Options B and C start page 8. Option A of item 6 stands at the foot of page 8, and options B and C start page 9. Rule 5 holds.
- **N-03, pages 2 and 3 (rule 12, note).** A line that holds a stacked fraction is taller than a plain line. The line gaps in one paragraph differ. On page 2 one definition wraps with a fraction as the last item of its first line, and the denominator hangs into the line gap above the next line. The 300 dpi crops show clear space and no touching.
- **N-04, pages 4 and 11 (rule 12, note).** The empty part of the page is about 23 percent on page 4 and 25 percent on page 11.
- **N-05, rule 15, note.** Each step holds one write row of 12 mm. That height is below 18 mm and above 0. The practice step holds 10 items and one write row.
- **N-06, pages 2 to 10 (rule 16, note).** The pages hold about 133, 226, 95, 189, 126, 90, 92, 130 and 105 body words. The bound is 80. The count leaves out the markers and the page number. It counts the numerator and the denominator of each fraction as two words.

Rule 13 (taste): no finding.

## Notes by page count

- Notes open: 6 (N-01 to N-06).
- Blocking open: 0.
- Look verdict: pass. The content review result `review-content-p4.json` holds the content findings of this lesson.
