# Look check: Science Advantage P4 Book 1, lesson 9

Track: `science_p4_book1_20261213`. Task: Phase 3, the content review of lessons 8 to 14 (`LOOK_CHECK`, first review).
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`.
Reviewer: the independent content review role of the phase (run 11066), one vision pass over every page image. The file holds labels and verdicts only.

## Labels

pdf_sha256: 0e632b2d99a69d70e29835aca3a1f9eda373c1f454166638164d90ffef8263d6
pages: 11
pages_listed: 11
blocking_found: 0
blocking_open: 0
changed_pages: none (first review)
rule_9: not applicable
rule_10: not applicable
reviewer_run_id: 11066
reviewer_route: claude-agent/sonnet#xhigh
notes_open: 9

## Inputs

- PDF/X-1a: `~/Desktop/handoff/science-p4-b1/pdf/Science-Advantage-P4-Book-1-Lesson-9_PDFX-1a.pdf`, 11 pages, kept outside the repository. The sha256 equals `pdf_sha256` of `lesson-09.log` (run 11055).
- Page images: `pdftoppm -r 110 -png`, into `~/.cache/sci-g4-look/lesson-09/`. Outside the repository.
- CSS: `dashboard/lib/science/styles.ts`. `git diff --name-only 9590363655038773b2216aa87a08941abab65f82 HEAD` over the Science product paths prints 0 files, so the CSS is the base CSS. The body rules hold 14pt.
- Text layer: the largest right edge of any word is 538.3 pt (page 10), and the content box ends at 538.6 pt. The step 10 line of page 10 reaches the right edge of its band without a cut. The largest bottom edge is the page number at 768.0 pt.
- Thai characters in the text layer: 0. Thai slot markers in the text layer: 84, equal to `printable_slots` of the lesson log. Answer key headings: 0. Node ids: 0.

## Table by page

| Page | Steps seen | Findings | Blocking |
|---|---|---|---|
| 1 | 1, 2 | ok | no |
| 2 | 2, 3 | N-08 | no |
| 3 | 3, 4 | N-01, N-08 | no |
| 4 | 4, 5 | N-01, N-08 | no |
| 5 | 5 | N-02 | no |
| 6 | 6, 7 | N-03 | no |
| 7 | 7 | N-03, N-04 | no |
| 8 | 7, 8, 9 | N-04, N-05 | no |
| 9 | 9 | N-05, N-08 | no |
| 10 | 10, 11, 12 | N-06, N-07 | no |
| 11 | 12 | N-07, N-09 | no |

Pages listed: 11. Every page holds at least one step or one picture box. No page is blank.

## Block rules, pass or not applicable

| Rule number | Verdict | Basis |
|---|---|---|
| 1 Missing or misplaced step | pass | 12 step badges in order: 1 and 2 on page 1, 3 on page 2, 4 on page 3, 5 on page 4, 6 and 7 on page 6, 8 and 9 on page 8, 10, 11 and 12 on page 10 |
| 2 Wrong step number | pass | Each badge matches the step it heads |
| 3 Clipped or overlapping text | pass | No cut text and no overlap on any page image. The text-layer edge check agrees (0.3 pt inside the content box on page 10) |
| 4 Placeholder box without label | pass | 3 boxes (pages 1, 3, 5). Each box holds its slot label, and each caption sits under its box |
| 5 Thai slot marker missing or after English | pass | Each marker sits before the English of its field, also for the fields that split across pages (N-04, N-05, N-07). 84 markers equal 84 printable slots |
| 6 Answer key in student book | pass | No key heading. The blanks of step 9 and the tables of steps 6 and 11 print empty |
| 7 Blank page | pass | Every page holds text or a picture box |
| 8 Write-in area with no height | pass | The write rows of steps 4, 6, 11 and 12 show a height. Steps 5, 8 and 10 hold no write area by shape (N-06) |
| 9 Placeholder picture in render | not applicable | A labelled placeholder is the specified output. Not a pass |
| 10 Picture src missing on disk | not applicable | The Science shape holds no file key. Not a pass |
| 11 Body text under 14 pt | pass | The CSS is the base CSS. `.science-lesson` and `.bl-en` hold 14pt |

Blocking look findings: none, so no cause (`content`, `product` or `unknown`) is recorded.

## Notes by rule

| Rule number | Verdict |
|---|---|
| 12 Spacing | N-01, N-02, N-09 |
| 13 Taste | N-06 |
| 14 Orphan | N-03, N-04, N-05, N-07 |
| 15 Tight write-in area | none. Every write space is 18 mm or more |
| 16 More than 80 body words | N-08: pages 2 (151 words), 3 (123 words), 4 (83 words), 9 (113 words) |

Body words come from the text layer of each page. The count leaves out the page number and the Thai markers.

## Findings by page and step

No blocking finding.

- **N-01, pages 3 and 4, step 4 (rule 12, note).** The 4 write rows of step 4 split over a page break, 2 rows on each page.
- **N-02, page 5, step 5 (rule 12, note).** Page 5 holds the last 4 procedure items and the picture box of step 5 (56 body words). The lower half of the page is empty. The table of step 6 starts page 6.
- **N-03, pages 6 and 7, step 7 (rule 14, note).** Question 1 splits: option A sits at the foot of page 6, options B and C start page 7.
- **N-04, pages 7 and 8, step 7 (rule 14, note).** The marker of option C of question 4 sits at the foot of page 7. Its English starts page 8. Rule 5 holds.
- **N-05, pages 8 and 9, step 9 (rule 14, note).** The marker of definition A sits at the foot of page 8. Its English starts page 9. Rule 5 holds.
- **N-06, page 10, step 10 (rule 13, note, shape question).** Step 10 prints its question and no write-in area. The renderer partial for step 10 prints no write row. The earlier look checks hold the same note.
- **N-07, pages 10 and 11, step 12 (rule 14, note).** The marker of prompt 2 sits at the foot of page 10. Its English starts page 11. Rule 5 holds.
- **N-08, pages 2, 3, 4 and 9 (rule 16, note).** The pages hold more than 80 body words. Page 2 is the densest page.
- **N-09, page 11 (rule 12, note).** The last page holds 17 body words and most of it is empty.

Global note. The step subtitle has no markup (P3 finding F-09). It applies to every page.

## Notes by page count

- Notes open: 9 (N-01 to N-09).
- Blocking look findings open: 0.
- Look verdict: pass. `review-content-p3.json` holds the verdict of the review.
