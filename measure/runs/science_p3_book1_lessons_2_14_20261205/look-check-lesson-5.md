# Look check: Science Advantage P3 Book 1, lesson 5

Track: `science_p3_book1_lessons_2_14_20261205`. Task: Phase 3, Lesson 5, step 5 (`LOOK_CHECK`).
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`.
Reviewer: jr-green role, one vision pass over every page image. Route: claude-agent/haiku.

## Inputs

- PDF/X-1a, final: sha256 `4b07dd7c1de474d81c58a32ef1f2ded9be0062d7bc0b23546b117bff168d7b96`, 11 pages, kept in the handoff folder.
- Page images: `pdftoppm -r 110 -png`, into `~/.cache/sci-p3-look/lesson-05/`. Outside the repository.
- Package: sha256 `275b295cfa1b314911173bf4d6dfb41704616398bf09348f9688c0a10ba50a7a`. Kept outside the repository.
- CSS: `dashboard/lib/science/styles.ts`, unchanged in this task, for rules 8 and 11.
- Fix round: none. No blocking finding was found.

## Labels

- pages: 11
- pages_listed: 11
- blocking_found: 0
- blocking_open: 0
- changed_pages: 0 (no fix round)
- notes_open: 9
- rule_9: not applicable (a labeled placeholder is the specified output; the Science shape holds no file key)
- rule_10: not applicable (the placeholder holds no image file key)

## Table by page

| Page | Steps seen | Findings | Blocking |
|---|---|---|---|
| 1 | 1, 2 | N-02 | no |
| 2 | 2, 3 | N-02, N-03, N-09 | no |
| 3 | 3, 4 | N-04, N-09 | no |
| 4 | 4, 5 | N-04 | no |
| 5 | 5 | N-01 | no |
| 6 | 6, 7 | ok | no |
| 7 | 7 | N-05 | no |
| 8 | 7, 8, 9 | N-05, N-06 | no |
| 9 | 9, 10 | N-06, N-07, N-09 | no |
| 10 | 11, 12 | N-08 | no |
| 11 | 12 | N-08 | no |

Pages listed: 11. Every page holds at least one step. No page is blank.

## Block rules, pass or not applicable

| Rule | Result | Basis |
|---|---|---|
| 1 Missing or misplaced step | pass | 12 step badges on pages 1 to 11, in order: 1 and 2 on page 1, 3 on page 2, 4 on page 3, 5 on page 4, 6 and 7 on page 6, 8 and 9 on page 8, 10 on page 9, 11 and 12 on page 10 |
| 2 Wrong step number | pass | Each badge matches its step heading |
| 3 Clipped or overlapping text | pass | No cut text and no overlap on any page image |
| 4 Placeholder box without label | pass | 3 placeholder boxes (pages 1, 3, 5). Each box holds its label and its caption |
| 5 Thai slot marker missing or after English | pass | Each marker sits before the English of its field, on every page image |
| 6 Answer key in student book | pass | No key heading and no key section on any page |
| 7 Blank page | pass | Every page holds text or a picture |
| 8 Write-in area with no height | pass | `[data-write-row] .write-space` has `min-height: 18mm`. Every write space shows a height |
| 9 Placeholder picture in render | not applicable | A labeled placeholder is the specified output. Not a pass |
| 10 Picture src missing on disk | not applicable | The placeholder holds no image file key. Not a pass |
| 11 Body text under 14 pt | pass | The CSS is unchanged from lesson 4 (`.science-lesson` 14pt; `.bl-en` 14pt; step title 18pt) |

## Notes by rule

| Rule | Result |
|---|---|
| 12 Spacing | N-01, N-04 |
| 13 Taste | N-07 |
| 14 Orphan | N-02, N-03, N-05, N-06, N-08 |
| 15 Tight write-in area | none. Every write space is 18 mm or more |
| 16 More than 80 body words | N-09: page 2 (150 words), page 3 (112 words), page 9 (130 words) |

Body words are counted from the text layer of each page. The count excludes the page header, the page number and the Thai markers.

## Findings by page and step

No blocking finding. The fix round did not run.

Note findings. None of them blocks the card.

- **N-01, page 5, step 5 (rule 12, note).** The picture and caption of step 5 sit alone on page 5. The rest of the page is empty. Same pattern as lessons 3 and 4.
- **N-02, pages 1 and 2, step 2 (rule 14, note).** The last vocabulary term of the list sits at the foot of page 1. Its definition starts on page 2.
- **N-03, pages 2 and 3, step 3 (rule 14, note).** Paragraph 3 of the article starts at the foot of page 2. Its text continues on page 3.
- **N-04, pages 3 and 4, step 4 (rule 12, note).** The last write row of step 4 continues on page 4 as an empty strip above step 5.
- **N-05, pages 7 and 8, step 7 (rule 14, note).** The last option of question 4 splits across pages 7 and 8. Its marker sits on page 7, and its text starts on page 8.
- **N-06, pages 8 and 9, step 9 (rule 14, note).** Match item B splits across pages 8 and 9. Its marker sits on page 8, and its definition starts on page 9.
- **N-07, page 9, step 10 (rule 13, note).** Step 10 prints its question and no write-in area. The shape gives step 10 no write field. Same pattern as lesson 4, finding N-07.
- **N-08, pages 10 and 11, step 12 (rule 14, note).** The marker of prompt 3 sits at the foot of page 10. Its English text starts on page 11. Rule 5 holds, because the marker sits before the English. A reflection prompt split across pages is a note, not a wrong output.
- **N-09, pages 2, 3 and 9 (rule 16, note).** The pages hold 150, 112 and 130 body words. The bound is 80. Same pattern as lessons 3 and 4.

Global note. The step subtitle has no markup (lesson 1, finding F-09). It applies to every page and is not repeated here.

## Notes by page count

- Notes open: 9 (N-01 to N-09).
- Blocking open: 0.
