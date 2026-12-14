# Look check: Math Advantage P4 Book 1, lesson 12

Track: `math_p4_book1_20261213`. Task: Phase 4, the content review of lessons 11 to 14 (`LOOK_CHECK`).
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`, read for the Math render as in the P3 Math look checks. This lesson holds small whole numbers and the four operation signs. It holds no fraction, no decimal and no number with a comma.
Reviewer: the independent content review role, one vision pass over every page image. The writer of the lesson gave no verdict. The file holds labels and verdicts only.

## Labels

pdf_sha256: c76f06b9e611316769f7c88f077977486d7f046b9f12569ad33e0f3c65b19f3d
pages: 11
pages_listed: 11
blocking_found: 0
blocking_open: 0
changed_pages: none (first review)
rule_9: not applicable
rule_10: not applicable
sign_print: ok (pages 3 and 10; 2 pages ok, 0 pages defect)
reviewer_run_id: 11224
reviewer_route: claude-agent/sonnet#xhigh
notes_open: 6

## Inputs

- PDF/X-1a: `~/Desktop/handoff/math-p4-b1/pdf/Math-Advantage-P4-Book-1-Lesson-12_PDFX-1a.pdf`, 11 pages, kept outside the repository. The sha256 equals the `pdf_sha256` of `lesson-12.log`.
- Package sha256: `9719b51f8c12acf255065425e3404f2986182031c75e1b7ca82a62f553c4e9c7`. It equals the `package_sha256` of `lesson-12.log`.
- Page images: `pdftoppm -r 110 -png`, into `~/.cache/math-g4-look/lesson-12/`. Outside the repository. Every page image was viewed.
- Text layer: `pdftotext` and `-bbox`. 93 Thai markers, equal to the 93 printable slots. 0 Thai characters. 0 answer key headings. 0 node ids. 0 slash characters. 0 U+FFFD. Signs in the PDF text: 1 division, 3 times, 2 minus and 3 plus. The counts equal the visible package fields. No line starts or ends with a sign.
- CSS: `dashboard/lib/math/styles.ts`. No product file changed since the phase base. Body rules hold 14pt and the write space holds a `min-height` of 12 mm.
- Fix round: none. No blocking finding was found.

## Table by page

| Page | Steps seen | Findings | Blocking |
|---|---|---|---|
| 01 | 1, 2 | N-01 | no |
| 02 | 2 | N-02, N-06 | no |
| 03 | 3 | sign_print: ok; N-06 | no |
| 04 | 3, 4 | N-02, N-06 | no |
| 05 | step 5 | N-06 | no |
| 06 | 5, 6, 7 | N-02, N-03, N-06 | no |
| 07 | step 8 | N-06 | no |
| 08 | step 8 | N-06 | no |
| 09 | 9, 10 | N-04, N-06 | no |
| 10 | 10, 11 | sign_print: ok; N-02, N-04 | no |
| 11 | 12 | N-02 | no |

Pages listed: 11. Every page holds text. No page is blank. The three placeholder boxes stand on pages 1, 4 and 11. Page 1 holds the step 2 heading only. Page 6 holds practice item 10 above steps 6 and 7.

## Block rules, pass or not applicable

| Rule number | Verdict | Basis |
|---|---|---|
| 1 Missing or misplaced step | pass | 12 step badges in order: 1 and 2 on page 1, 3 on page 3, 4 on page 4, 5 on page 5, 6 and 7 on page 6, 8 on page 7, 9 and 10 on page 9, 11 on page 10, 12 on page 11 |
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
| 12 Spacing | N-02, N-03, N-04 |
| 13 Taste | none |
| 14 Orphan | N-01 |
| 15 Tight write-in area | N-05 |
| 16 More than 80 body words | N-06 |

## Findings by page and step

No blocking finding. The fix round did not run.

Note findings. None of them blocks the card.

- **N-01, pages 1 and 2, step 2 (rule 14, note).** The step 2 heading and its Step 2 of 12 line stand alone at the foot of page 1. The key words start page 2. The renderer flow causes it, as in lessons 1 to 10 and in the P3 books. Lesson 11 does not show it.
- **N-02, pages 2, 4, 6, 10 and 11 (rule 12, note).** The empty part of the page is about 22 percent on page 2, 25 percent on page 4, 52 percent on page 10 and 25 percent on page 11. A write-row end rule stands as a second rule above the step 6 rule on page 6 and above the step 11 rule on page 10.
- **N-03, pages 5 and 6, step 5 (rule 12, note).** Practice items 1 to 9 fill page 5. Item 10 stands alone at the top of page 6, apart from the other items.
- **N-04, pages 9 and 10, step 10 (rule 12, note).** Challenge items 1 and 2 end page 9 close above the page number. Item 3 starts page 10.
- **N-05, rule 15, note.** Each step holds one write row of 12 mm. That height is below 18 mm and above 0. The practice step holds 10 items and one write row.
- **N-06, pages 2 to 9 (rule 16, note).** The pages hold about 108, 215, 92, 224, 93, 103, 98 and 150 body words. The bound is 80. The count leaves out the markers and the page number. It counts the headings and the item numbers.

Rule 13 (taste): no finding.

## Notes by page count

- Notes open: 6 (N-01 to N-06).
- Blocking open: 0.
- Look verdict: pass. The content review result `review-content-p4.json` holds the content findings of this lesson.
