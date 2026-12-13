# Look check: Science Advantage P4 Book 1, lesson 12

Track: `science_p4_book1_20261213`. Task: Phase 3, the content review of lessons 8 to 14 (`LOOK_CHECK`, first review).
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`.
Reviewer: the independent content review role of the phase (run 11066), one vision pass over every page image. The file holds labels and verdicts only.

## Labels

pdf_sha256: 412e12f48cc0d033df42f74f927040ffebff5b3cc5723323f8660da61d2afc3b
pages: 10
pages_listed: 10
blocking_found: 0
blocking_open: 0
changed_pages: none (first review)
rule_9: not applicable
rule_10: not applicable
reviewer_run_id: 11066
reviewer_route: claude-agent/sonnet#xhigh
notes_open: 7

## Inputs

- PDF/X-1a: `~/Desktop/handoff/science-p4-b1/pdf/Science-Advantage-P4-Book-1-Lesson-12_PDFX-1a.pdf`, 10 pages, kept outside the repository. The sha256 equals `pdf_sha256` of `lesson-12.log` (run 11061).
- Page images: `pdftoppm -r 110 -png`, into `~/.cache/sci-g4-look/lesson-12/`. Outside the repository.
- CSS: `dashboard/lib/science/styles.ts`. `git diff --name-only 9590363655038773b2216aa87a08941abab65f82 HEAD` over the Science product paths prints 0 files, so the CSS is the base CSS. The body rules hold 14pt.
- Text layer: the largest right edge of any word is 535.0 pt (page 2), and the content box ends at 538.6 pt. The largest bottom edge is the page number at 768.0 pt.
- Thai characters in the text layer: 0. Thai slot markers in the text layer: 82, equal to `printable_slots` of the lesson log. Answer key headings: 0. Node ids: 0.

## Table by page

| Page | Steps seen | Findings | Blocking |
|---|---|---|---|
| 1 | 1, 2 | ok | no |
| 2 | 2, 3 | N-07 | no |
| 3 | 3, 4 | N-01, N-07 | no |
| 4 | 4, 5 | N-01, N-07 | no |
| 5 | 5, 6 | ok | no |
| 6 | 7 | ok | no |
| 7 | 7, 8, 9 | N-02 | no |
| 8 | 9 | N-02, N-03, N-07 | no |
| 9 | 9, 10, 11, 12 | N-03, N-04, N-05 | no |
| 10 | 12 | N-05, N-06 | no |

Pages listed: 10. Every page holds at least one step or one picture box. No page is blank.

## Block rules, pass or not applicable

| Rule number | Verdict | Basis |
|---|---|---|
| 1 Missing or misplaced step | pass | 12 step badges in order: 1 and 2 on page 1, 3 on page 2, 4 on page 3, 5 on page 4, 6 on page 5, 7 on page 6, 8 and 9 on page 7, 10, 11 and 12 on page 9 |
| 2 Wrong step number | pass | Each badge matches the step it heads |
| 3 Clipped or overlapping text | pass | No cut text and no overlap on any page image. The text-layer edge check agrees |
| 4 Placeholder box without label | pass | 3 boxes (pages 1, 3, 5). Each box holds its slot label, and each caption sits under its box |
| 5 Thai slot marker missing or after English | pass | Each marker sits before the English of its field, also for the fields that split across pages (N-03, N-05). 82 markers equal 82 printable slots |
| 6 Answer key in student book | pass | No key heading. The blanks of step 9 and the tables of steps 6 and 11 print empty |
| 7 Blank page | pass | Every page holds text or a picture box |
| 8 Write-in area with no height | pass | The write rows of steps 4, 6, 11 and 12 show a height. Steps 5, 8 and 10 hold no write area by shape (N-04) |
| 9 Placeholder picture in render | not applicable | A labelled placeholder is the specified output. Not a pass |
| 10 Picture src missing on disk | not applicable | The Science shape holds no file key. Not a pass |
| 11 Body text under 14 pt | pass | The CSS is the base CSS. `.science-lesson` and `.bl-en` hold 14pt |

Blocking look findings: none, so no cause (`content`, `product` or `unknown`) is recorded.

## Notes by rule

| Rule number | Verdict |
|---|---|
| 12 Spacing | N-01, N-02, N-06 |
| 13 Taste | N-04 |
| 14 Orphan | N-03, N-05 |
| 15 Tight write-in area | none. Every write space is 18 mm or more |
| 16 More than 80 body words | N-07: pages 2 (150 words), 3 (111 words), 4 (81 words), 8 (99 words) |

Body words come from the text layer of each page. The count leaves out the page number and the Thai markers.

## Findings by page and step

No blocking finding.

- **N-01, pages 3 and 4, step 4 (rule 12, note).** The 4 write rows of step 4 split over a page break, 3 rows on page 3 and 1 row on page 4.
- **N-02, pages 7 and 8, step 9 (rule 12, note).** The match list splits over a page break: the heading and items 1 to 4 sit at the foot of page 7, items 5 to 8 start page 8.
- **N-03, pages 8 and 9, step 9 (rule 14, note).** The marker of fill sentence 4 sits at the foot of page 8. Its English starts page 9. Rule 5 holds.
- **N-04, page 9, step 10 (rule 13, note, shape question).** Step 10 prints its question and no write-in area. The renderer partial for step 10 prints no write row. The earlier look checks hold the same note.
- **N-05, pages 9 and 10, step 12 (rule 14, note).** The heading of step 12 and the marker of prompt 1 sit at the foot of page 9. The English of prompt 1 starts page 10. Rule 5 holds.
- **N-06, page 10 (rule 12, note).** The last page holds 26 body words and more than half of it is empty.
- **N-07, pages 2, 3, 4 and 8 (rule 16, note).** The pages hold more than 80 body words. Page 2 is the densest page.

Global note. The step subtitle has no markup (P3 finding F-09). It applies to every page.

## Notes by page count

- Notes open: 7 (N-01 to N-07).
- Blocking look findings open: 0.
- Look verdict: pass. `review-content-p3.json` holds the verdict of the review.
