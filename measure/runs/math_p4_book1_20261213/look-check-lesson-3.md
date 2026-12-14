# Look check: Math Advantage P4 Book 1, lesson 3

Track: `math_p4_book1_20261213`. Task: Phase 2, the content review of lessons 1 to 5 (`LOOK_CHECK`).
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`, read for the Math render as in the P3 Math look checks. The fraction rule of `spec.md` section (b) applies to this lesson.
Reviewer: the independent content review role, one vision pass over every page image. The writer of the lesson gave no verdict. The file holds labels and verdicts only.

## Labels

pdf_sha256: 87719dbefbecb1ecf7b545595c8da5d417c97ea694ba11f00ae8c73496327402
pages: 11
pages_listed: 11
blocking_found: 0
blocking_open: 0
changed_pages: none (first review)
rule_9: not applicable
rule_10: not applicable
fraction_print: ok (pages 1, 2, 3, 4, 5, 7, 8 and 10; 8 pages ok, 0 pages defect)
reviewer_run_id: 11180
reviewer_route: claude-agent/sonnet#xhigh
notes_open: 7

## Inputs

- PDF/X-1a: `~/Desktop/handoff/math-p4-b1/pdf/Math-Advantage-P4-Book-1-Lesson-3_PDFX-1a.pdf`, 11 pages, kept outside the repository. The sha256 equals the `pdf_sha256` of `lesson-03.log`.
- Package sha256: `46f3c5839a08e4d232b3f9464148bb6f38918f78e3233ffa8eab9f838af777e2`. It equals the `package_sha256` of `lesson-03.log`.
- Page images: `pdftoppm -r 110 -png`, into `~/.cache/math-g4-look/lesson-03/`. Outside the repository. Every page image was viewed. Three regions of page 3 were also cropped at 300 dpi: the worked example, the mixed number paragraph and the picture paragraph.
- Text layer: `pdftotext` and `-bbox`. 93 Thai markers, equal to the 93 printable slots. 0 Thai characters. 0 answer key headings. 0 node ids. 0 slash characters, so no typed fraction stays. No word ends beyond 538.6 pt, and the page rules end at 538.7 pt.
- CSS: `dashboard/lib/math/styles.ts`. No product file changed since the phase base, so this is the Phase 1 head. Body rules hold 14pt and the write space holds a `min-height` of 12 mm.
- Fraction elements: 37 fraction tokens and 10 mixed numbers in the visible package fields. The count equals the compile log.
- Fix round: none. No blocking finding was found.

## Table by page

| Page | Steps seen | Findings | Blocking |
|---|---|---|---|
| 01 | 1, 2 | fraction_print: ok; N-01 | no |
| 02 | 2 | fraction_print: ok; N-05, N-07 | no |
| 03 | 3 | fraction_print: ok; N-05, N-07 | no |
| 04 | 3, 4 | fraction_print: ok; N-04 | no |
| 05 | step 5 | fraction_print: ok; N-05, N-07 | no |
| 06 | 6, 7 | N-04 | no |
| 07 | step 8 | fraction_print: ok; N-02, N-07 | no |
| 08 | step 8 | fraction_print: ok; N-02, N-03 | no |
| 09 | 8, 9 | N-03, N-07 | no |
| 10 | 10, 11 | fraction_print: ok; N-07 | no |
| 11 | 12 | N-04 | no |

Pages listed: 11. Every page holds text. No page is blank. The three placeholder boxes stand on pages 1, 4 and 9. Pages 6, 9 and 11 hold no fraction.

## Fraction print, page by page

For each page that holds a fraction the check reads these points: the bar spans the wider part, the parts stand centered, a mixed number stands on one baseline with its whole number, the fraction does not touch the line above or below, and no typed slash form stays.

- page 1, fraction_print: ok (2 fractions in a number talk item)
- page 2, fraction_print: ok (fractions in 3 key word definitions)
- page 3, fraction_print: ok (worked example, 4 paragraphs, a mixed number, a bar end comma and period; cropped at 300 dpi)
- page 4, fraction_print: ok (a fraction and a mixed number in items 2 and 3)
- page 5, fraction_print: ok (fractions and mixed numbers in items 3, 6, 8 and 9; a 2 digit denominator in item 3)
- page 7, fraction_print: ok (prompts and options, a mixed number option)
- page 8, fraction_print: ok (mixed number options, fractions in prompts)
- page 10, fraction_print: ok (a mixed number in a puzzle, a fraction in a language question)

## Block rules, pass or not applicable

| Rule number | Verdict | Basis |
|---|---|---|
| 1 Missing or misplaced step | pass | 12 step badges in order: 1 and 2 on page 1, 3 on page 3, 4 on page 4, 5 on page 5, 6 and 7 on page 6, 8 on page 7, 9 on page 9, 10 and 11 on page 10, 12 on page 11 |
| 2 Wrong step number | pass | Each badge matches its heading and its Step n of 12 line |
| 3 Clipped or overlapping text | pass | No cut text and no overlap. Lines with a stacked fraction stay clear of the line above and below, also in the 300 dpi crops |
| 4 Placeholder box without label | pass | 3 boxes. Each box holds its slot id label, and each caption sits under its box |
| 5 Thai slot marker missing or after English | pass | Each marker sits before the English of its field, also for the option fields that split across pages (N-02, N-03) |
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
| 12 Spacing | N-04, N-05 |
| 13 Taste | none |
| 14 Orphan | N-01, N-02, N-03 |
| 15 Tight write-in area | N-06 |
| 16 More than 80 body words | N-07 |

## Findings by page and step

No blocking finding. The fix round did not run.

Note findings. None of them blocks the card.

- **N-01, pages 1 and 2, step 2 (rule 14, note).** The step 2 heading and its Step 2 of 12 line stand alone at the foot of page 1. The key words start page 2. The renderer flow causes it, as in the P3 books.
- **N-02, pages 7 and 8, step 8 item 3 (rule 14, note).** Option A stands at the foot of page 7 with its marker and its mixed number. Options B and C start page 8. Rule 5 holds.
- **N-03, pages 8 and 9, step 8 item 6 (rule 14, note).** Option A stands at the foot of page 8. Options B and C start page 9. Rule 5 holds.
- **N-04, pages 4, 6 and 11 (rule 12, note).** The empty part of the page is about 22 percent on page 4, 24 percent on page 6 and 51 percent on page 11.
- **N-05, pages 2, 3 and 5 (rule 12, note).** A line that holds a stacked fraction is taller than a plain line. The line gaps in one paragraph differ. A short last line, for example on page 2, stands alone below a tall line.
- **N-06, rule 15, note.** Each step holds one write row of 12 mm. That height is below 18 mm and above 0. The practice step holds 10 items, two of them draw items, and one write row.
- **N-07, pages 2, 3, 5, 7, 9 and 10 (rule 16, note).** The pages hold about 134, 243, 130, 83, 89 and 98 English body words. The bound is 80. The count leaves out the markers and the page number.

Rule 13 (taste): no finding.

## Notes by page count

- Notes open: 7 (N-01 to N-07).
- Blocking open: 0.
- Look verdict: pass. The content review result `review-content-p2.json` holds the content findings of this lesson.
