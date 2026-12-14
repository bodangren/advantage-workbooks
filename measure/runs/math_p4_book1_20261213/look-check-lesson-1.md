# Look check: Math Advantage P4 Book 1, lesson 1

Track: `math_p4_book1_20261213`. Task: Phase 2, the content review of lessons 1 to 5 (`LOOK_CHECK`).
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`, read for the Math render as in the P3 Math look checks.
Reviewer: the independent content review role, one vision pass over every page image. The writer of the lesson gave no verdict. The file holds labels and verdicts only.

## Labels

pdf_sha256: e87e0aea32be8fc411f3dd540cac19fc1a0eee3c1b5eabeeb016f8309fede756
pages: 11
pages_listed: 11
blocking_found: 0
blocking_open: 0
changed_pages: none (first review)
rule_9: not applicable
rule_10: not applicable
reviewer_run_id: 11180
reviewer_route: claude-agent/sonnet#xhigh
notes_open: 6

## Inputs

- PDF/X-1a: `~/Desktop/handoff/math-p4-b1/pdf/Math-Advantage-P4-Book-1-Lesson-1_PDFX-1a.pdf`, 11 pages, kept outside the repository. The sha256 equals the `pdf_sha256` of `lesson-01.log`.
- Package sha256: `86b212199f0150cf5f8a45d6ae67a7ddba1f8031ed6dd44e4b813b47413fea6e`. It equals the `package_sha256` of `lesson-01.log`.
- Page images: `pdftoppm -r 110 -png`, into `~/.cache/math-g4-look/lesson-01/`. Outside the repository. Every page image was viewed.
- Text layer: `pdftotext` and `-bbox`. 92 Thai markers, equal to the 92 printable slots. 0 Thai characters. 0 answer key headings. 0 node ids. No word ends beyond 538.6 pt, and the page rules end at 538.7 pt.
- CSS: `dashboard/lib/math/styles.ts`. No product file changed since the phase base, so this is the Phase 1 head. Body rules hold 14pt and the write space holds a `min-height` of 12 mm.
- No page of this lesson holds a fraction or a sign. The label `fraction_print` does not apply.
- Fix round: none. No blocking finding was found.

## Table by page

| Page | Steps seen | Findings | Blocking |
|---|---|---|---|
| 01 | 1, 2 | N-01 | no |
| 02 | 2 | N-04, N-06 | no |
| 03 | 3 | N-06 | no |
| 04 | 3, 4 | N-04 | no |
| 05 | 5, 6 | N-02, N-06 | no |
| 06 | 6, 7 | N-02 | no |
| 07 | step 8 | ok | no |
| 08 | 8, 9 | N-03 | no |
| 09 | 9, 10 | N-06 | no |
| 10 | 11 | N-04 | no |
| 11 | 12 | N-04 | no |

Pages listed: 11. Every page holds text. No page is blank. The three placeholder boxes stand on pages 1, 4 and 6.

## Block rules, pass or not applicable

| Rule number | Verdict | Basis |
|---|---|---|
| 1 Missing or misplaced step | pass | 12 step badges in order: 1 and 2 on page 1, 3 on page 3, 4 on page 4, 5 and 6 on page 5, 7 on page 6, 8 on page 7, 9 on page 8, 10 on page 9, 11 on page 10, 12 on page 11 |
| 2 Wrong step number | pass | Each badge matches its heading and its Step n of 12 line |
| 3 Clipped or overlapping text | pass | No cut text and no overlap on any page image. The text layer edge check agrees |
| 4 Placeholder box without label | pass | 3 boxes. Each box holds its slot id label, and each caption sits under its box |
| 5 Thai slot marker missing or after English | pass | Each marker sits before the English of its field, also for the field that splits across pages 5 and 6 (N-02) |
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
| 12 Spacing | N-04 |
| 13 Taste | none |
| 14 Orphan | N-01, N-02, N-03 |
| 15 Tight write-in area | N-05 |
| 16 More than 80 body words | N-06 |

## Findings by page and step

No blocking finding. The fix round did not run.

Note findings. None of them blocks the card.

- **N-01, pages 1 and 2, step 2 (rule 14, note).** The step 2 heading and its Step 2 of 12 line stand alone at the foot of page 1. The key words start page 2. The renderer flow causes it, as in the P3 books.
- **N-02, pages 5 and 6, step 6 (rule 14, note).** The step 6 heading, its subtitle line and the Thai marker of the story problem stand at the foot of page 5. The English of the problem starts page 6. Rule 5 holds.
- **N-03, pages 8 and 9, step 9 (rule 14, note).** The step 9 heading and its subtitle line stand at the foot of page 8. The game starts page 9.
- **N-04, pages 2, 4, 10 and 11 (rule 12, note).** The empty part of the page is about 19 percent on page 2, 28 percent on page 4, 68 percent on page 10 and 51 percent on page 11.
- **N-05, rule 15, note.** Each step holds one write row of 12 mm. That height is below 18 mm and above 0. The practice step holds 10 items and one write row.
- **N-06, pages 2, 3, 5 and 9 (rule 16, note).** The pages hold about 106, 196, 82 and 111 English body words. The bound is 80. The count leaves out the markers and the page number.

Step 8 holds no option label that splits from its value. Items 1 to 3 fill page 7 and items 4 to 6 start page 8. Rule 13 (taste): no finding.

## Notes by page count

- Notes open: 6 (N-01 to N-06).
- Blocking open: 0.
- Look verdict: pass. The content review result `review-content-p2.json` holds the content findings of this lesson.
