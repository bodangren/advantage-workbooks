# Look check: Science Advantage P4 Book 1, lesson 7

Track: `science_p4_book1_20261213`. Task: Phase 2, the fresh look verdict of lesson 7 after the content fix round (`LOOK_CHECK`, round 2).
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`.
Reviewer: the independent content review role of the phase (run 11046), one vision pass over every page image. The file holds labels and verdicts only.

## Labels

pdf_sha256: e8590885f0db06e0a649741f5ddb544eba431b8569b2cfdeb2bc6ad717825d0a
pages: 10
pages_listed: 10
blocking_found: 0
blocking_open: 0
changed_pages: none
rule_9: not applicable
rule_10: not applicable
reviewer_run_id: 11046
reviewer_route: claude-agent/sonnet#xhigh
notes_open: 8

## Inputs

- PDF/X-1a: `~/Desktop/handoff/science-p4-b1/pdf/Science-Advantage-P4-Book-1-Lesson-7_PDFX-1a.pdf`, 10 pages, kept outside the repository. The sha256 equals `pdf_sha256` of `fix-round-p2.log` (run 11043).
- Previous PDF: `~/Desktop/handoff/science-p4-b1/pdf/prev/`, sha256 92ace9b53abda3536aaedba10f67cc203bc83f3d91e293d682e0c5ecdb0f914a. It equals `pdf_sha256` of the round 1 look check file.
- Page images: `pdftoppm -r 110 -png`, into `~/.cache/sci-g4-look/lesson-07-r2/` (the previous PDF into the `prev` folder there). Outside the repository.
- `changed_pages`: the per-page `pdftotext -layout` sha256 of the 10 pages equals the previous PDF on 10 of 10 pages. The rendered page image sha256 equals the previous PDF on 10 of 10 pages. So `changed_pages` is `none`.
- CSS: `dashboard/lib/science/styles.ts`. `git diff --name-only 9590363655038773b2216aa87a08941abab65f82 HEAD` over the Science product paths and the schema file prints 0 files, so the CSS is the base CSS. The body rules hold 14pt.
- Text layer: the largest right edge of any word is 537.85 pt, and the content box ends at 538.6 pt. The largest bottom edge is the page number at 767.99 pt. No body word touches the page foot.
- Thai characters in the text layer: 0. Thai slot markers in the text layer: 82, equal to `printable_slots` of the fix log.
- The fix of the round 1 finding F1 changed tags only. A tag does not print, so no page changed. Every page was read again in full, not only the changed pages.

## Table by page

| Page | Steps seen | Findings | Blocking |
|---|---|---|---|
| 1 | 1, 2 | ok | no |
| 2 | 2, 3 | N-08 | no |
| 3 | 3, 4 | N-01, N-08 | no |
| 4 | 4, 5 | N-01 | no |
| 5 | 5 | N-02 | no |
| 6 | 6, 7 | N-03 | no |
| 7 | 7, 8 | N-03, N-04 | no |
| 8 | 8, 9 | N-04, N-05, N-08 | no |
| 9 | 9, 10, 11 | N-05, N-06, N-07, N-08 | no |
| 10 | 11, 12 | N-07 | no |

Pages listed: 10. Every page holds at least one step or one picture box. No page is blank.

## Block rules, pass or not applicable

| Rule number | Verdict | Basis |
|---|---|---|
| 1 Missing or misplaced step | pass | 12 step badges in order: 1 and 2 on page 1, 3 on page 2, 4 on page 3, 5 on page 4, 6 and 7 on page 6, 8 on page 7, 9 on page 8, 10 and 11 on page 9, 12 on page 10 |
| 2 Wrong step number | pass | Each badge matches the step it heads |
| 3 Clipped or overlapping text | pass | No cut text and no overlap on any page image. The text-layer edge check agrees |
| 4 Placeholder box without label | pass | 3 boxes (pages 1, 3, 5). Each box holds its slot label, and each caption sits under its box |
| 5 Thai slot marker missing or after English | pass | Each marker sits before the English of its field, also for the fields that split across pages (N-03, N-04, N-05, N-07). 82 markers equal 82 printable slots |
| 6 Answer key in student book | pass | No key heading. The blanks of step 9 and the tables of steps 6 and 11 print empty |
| 7 Blank page | pass | Every page holds text or a picture box |
| 8 Write-in area with no height | pass | The write rows of steps 4, 6, 11 and 12 show a height. Step 5 and step 10 hold no write area (N-06) |
| 9 Placeholder picture in render | not applicable | A labelled placeholder is the specified output. Not a pass |
| 10 Picture src missing on disk | not applicable | The Science shape holds no file key. Not a pass |
| 11 Body text under 14 pt | pass | The CSS is the base CSS. `.science-lesson` and `.bl-en` hold 14pt |

Blocking look findings: none, so no cause (`content`, `product` or `unknown`) is recorded.

## Notes by rule

| Rule number | Verdict |
|---|---|
| 12 Spacing | N-01, N-02 |
| 13 Taste | N-06 |
| 14 Orphan | N-03, N-04, N-05, N-07 |
| 15 Tight write-in area | none. Every write space is 18 mm or more (the 4 rows of step 4 are 18.7 mm or more) |
| 16 More than 80 body words | N-08: pages 2 (167 words), 3 (119 words), 8 (92 words), 9 (126 words) |

Body words come from the text layer of each page. The count leaves out the page number and the Thai markers. The two counters of rounds 1 and 2 differ by 5 words or fewer on pages 8 and 9, and they name the same four pages.

## Findings by page and step

No blocking finding. The set of note findings equals round 1, because the 10 page images equal the 10 page images of round 1.

- **N-01, pages 3 and 4, step 4 (rule 12, note).** The 4 write rows of step 4 split over a page break, 2 rows on each page.
- **N-02, page 5, step 5 (rule 12, note).** Page 5 holds the last two procedure items and the picture box of step 5 (24 body words). The rest of the page is empty. The table of step 6 starts page 6.
- **N-03, pages 6 and 7, step 7 (rule 14, note).** The number of question 2 sits at the foot of page 6. Its marker and its English text start page 7. Rule 5 holds.
- **N-04, pages 7 and 8, step 8 (rule 14, note).** The heading of step 8 and the first label sit at the foot of page 7. The three frames start page 8.
- **N-05, pages 8 and 9, step 9 (rule 14, note).** The marker of definition D sits at the foot of page 8. Its English text starts page 9. Rule 5 holds.
- **N-06, page 9, step 10 (rule 13, note, shape question).** Step 10 prints its question and no write-in area. The renderer partial for step 10 prints no write row. The P3 look checks hold the same note.
- **N-07, pages 9 and 10, step 11 (rule 14, note).** The heading of step 11 and the marker of question 1 sit at the foot of page 9. The English text of question 1 starts page 10. Rule 5 holds.
- **N-08, pages 2, 3, 8 and 9 (rule 16, note).** The pages hold more than 80 body words. Page 2 is the densest page.

Global note. The step subtitle has no markup (P3 finding F-09). It applies to every page.

## Notes by page count

- Notes open: 8 (N-01 to N-08).
- Blocking look findings open: 0.
- Look verdict: pass. Round 1 finding F1 (the tags) is fixed. `review-content-p2-r2.json` holds the verdict of round 2.
