# Look check of the reprint: Science Advantage P3 Book 1, lessons 6 to 10

Track: `science_p3_book1_lessons_2_14_20261205`. Phase 5 remediation, review pass (one pass, no second round).
Role: Measure Jr Green. Route: claude-agent/haiku, run 8793. Role base: `88b2a51f`.
Reprint after the step title fix `5edcb967`. The step titles print at 18 pt. The body lines print at 14 pt.
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`.
Rules 9 and 10 read `not applicable`. The Science shape holds no `file` key, and a labelled placeholder is the specified output.
Page images: 110 dpi, scratch folder `~/.cache/sci-p3-look-reprint/lesson-NN/`. Every page of every lesson was read.
Step numbers only appear here. This file holds no lesson text and no node id.

## 1. Summary by lesson

| Lesson | pages | pages_listed | changed_pages | blocking_found | blocking_open | notes_open | title_to_body_height_ratio |
|---|---|---|---|---|---|---|---|
| 6 | 11 | 11 | 11 | 0 | 0 | 9 | 1.3 |
| 7 | 11 | 11 | 9 | 0 | 0 | 7 | 1.3 |
| 8 | 11 | 11 | 11 | 0 | 0 | 9 | 1.3 |
| 9 | 10 | 10 | 9 | 0 | 0 | 8 | 1.3 |
| 10 | 10 | 10 | 9 | 0 | 0 | 5 | 1.3 |

`changed_pages` counts the pages whose text hash differs from the old PDF. The text hashes come from `pdftotext -layout` per page.
`title_to_body_height_ratio` compares the bounding-box height of the first word of step 1 with the median word height of page 1. The expected value is 18 / 14 = 1.29.

## 2. Blocking rules, all lessons

| Rule | Result |
|---|---|
| 1 Missing or misplaced step | pass. Every lesson shows 12 steps in order. |
| 2 Wrong step number | pass. Every badge matches its step. |
| 3 Clipped or overlapping text | pass. No text is cut at a margin. No text overlaps other text. |
| 4 Placeholder box without label | pass. Every placeholder box holds its label. |
| 5 Thai slot marker missing or after English | pass. Each marker sits before the English of its field. |
| 6 Answer key in the wrong place | pass. The student book holds no key. |
| 7 Blank page | pass. Every page holds text or a picture. |
| 8 Write-in area with no height | pass. The write spaces show their height. |
| 9 Placeholder picture in the render | not applicable. |
| 10 Missing picture file | not applicable. |
| 11 Body text under 14 pt | pass. The CSS `dashboard/lib/science/styles.ts` sets `.science-lesson` and `.bl-en` to 14 pt. |

The step titles print at 18 pt. No title wraps badly in any lesson.
The seven procedure items of step 5 in lesson 6 sit in order, numbered 1 to 7.

## 3. Page rows, lesson 6

| Page | Steps seen | Finding ids | Blocking | Changed |
|---|---|---|---|---|
| 1 | 1, 2 | ok | no | yes |
| 2 | 2, 3 | L06-01 | no | yes |
| 3 | 3, 4 | L06-01, L06-02 | no | yes |
| 4 | 4, 5 | L06-02, L06-03 | no | yes |
| 5 | 5 | L06-03, L06-04 | no | yes |
| 6 | 6, 7 | L06-05 | no | yes |
| 7 | 7 | L06-05, L06-06 | no | yes |
| 8 | 7, 8, 9 | L06-06, L06-07 | no | yes |
| 9 | 9, 10 | L06-07, L06-08 | no | yes |
| 10 | 10, 11, 12 | L06-08 | no | yes |
| 11 | 12 | L06-09 | no | yes |

`pages_listed: 11`, `pages: 11`, `blocking_open: 0`, `notes_open: 9`.

## 4. Page rows, lesson 7

| Page | Steps seen | Finding ids | Blocking | Changed |
|---|---|---|---|---|
| 1 | 1, 2 | ok | no | yes |
| 2 | 2, 3 | ok | no | yes |
| 3 | 3, 4 | L07-01 | no | yes |
| 4 | 4, 5 | L07-01 | no | yes |
| 5 | 5 | L07-02 | no | no |
| 6 | 6, 7 | L07-03 | no | yes |
| 7 | 7 | L07-03, L07-04 | no | yes |
| 8 | 7, 8, 9 | L07-04, L07-05 | no | yes |
| 9 | 9, 10 | L07-05 | no | yes |
| 10 | 10, 11, 12 | L07-06 | no | yes |
| 11 | 12 | L07-06, L07-07 | no | no |

`pages_listed: 11`, `pages: 11`, `blocking_open: 0`, `notes_open: 7`.

## 5. Page rows, lesson 8

| Page | Steps seen | Finding ids | Blocking | Changed |
|---|---|---|---|---|
| 1 | 1, 2 | ok | no | yes |
| 2 | 2, 3 | ok | no | yes |
| 3 | 3, 4 | L08-01 | no | yes |
| 4 | 4, 5 | L08-01, L08-02 | no | yes |
| 5 | 5 | L08-02, L08-03 | no | yes |
| 6 | 6, 7 | L08-04 | no | yes |
| 7 | 7 | L08-04, L08-05 | no | yes |
| 8 | 7, 8, 9 | L08-05, L08-06 | no | yes |
| 9 | 9, 10 | L08-06, L08-07, L08-08 | no | yes |
| 10 | 10, 11, 12 | L08-08 | no | yes |
| 11 | 12 | L08-09 | no | yes |

`pages_listed: 11`, `pages: 11`, `blocking_open: 0`, `notes_open: 9`.

## 6. Page rows, lesson 9

| Page | Steps seen | Finding ids | Blocking | Changed |
|---|---|---|---|---|
| 1 | 1, 2 | ok | no | yes |
| 2 | 2, 3 | ok | no | yes |
| 3 | 3, 4 | L09-01 | no | yes |
| 4 | 4, 5 | L09-01, L09-02 | no | yes |
| 5 | 5, 6, 7 | L09-02, L09-03 | no | yes |
| 6 | 7 | L09-03, L09-04 | no | yes |
| 7 | 7, 8, 9 | L09-04, L09-05 | no | yes |
| 8 | 9 | L09-05, L09-06 | no | no |
| 9 | 9, 10, 11, 12 | L09-06, L09-07 | no | yes |
| 10 | 12 | L09-07, L09-08 | no | yes |

`pages_listed: 10`, `pages: 10`, `blocking_open: 0`, `notes_open: 8`.

## 7. Page rows, lesson 10

| Page | Steps seen | Finding ids | Blocking | Changed |
|---|---|---|---|---|
| 1 | 1, 2 | ok | no | yes |
| 2 | 2, 3 | ok | no | yes |
| 3 | 3, 4 | L10-01 | no | yes |
| 4 | 4, 5 | L10-01 | no | yes |
| 5 | 5, 6 | ok | no | yes |
| 6 | 7 | ok | no | yes |
| 7 | 7, 8, 9 | L10-02 | no | yes |
| 8 | 9 | L10-02, L10-03 | no | yes |
| 9 | 9, 10, 11, 12 | L10-03, L10-04 | no | yes |
| 10 | 12 | L10-04, L10-05 | no | no |

`pages_listed: 10`, `pages: 10`, `blocking_open: 0`, `notes_open: 5`.

## 8. Findings by lesson, page and step

All findings are note rules. They go to the closeout merge. No finding is blocking.
A split line means: the Thai line of a field ends one page, and its English sits on the next page. The Thai marker sits before the English, so rule 5 holds.

### Lesson 6

| Id | Page | Step | Rule | Finding |
|---|---|---|---|---|
| L06-01 | 2-3 | 3 | 12 | The support line of paragraph 3 splits: the Thai line ends page 2, the English sits on page 3. |
| L06-02 | 3-4 | 4 | 12 | The write rows of step 4 continue at the top of page 4 as an empty box. |
| L06-03 | 4-5 | 5 | 12 | Procedure items 6 and 7 move to page 5. |
| L06-04 | 5 | 5 | 12 | Page 5 is about 60 percent empty after the step 5 items. |
| L06-05 | 6-7 | 7 | 12 | Option A of question 1 splits: the Thai line ends page 6, the English sits on page 7. Options B and C sit on page 7. |
| L06-06 | 7-8 | 7 | 12 | Option C of question 4 sits on page 8, apart from options A and B. |
| L06-07 | 8-9 | 9 | 12 | Match item A sits on page 8. Match items B to H sit on page 9. |
| L06-08 | 9-10 | 10 | 12 | The Thai line of the apply question ends page 9. The English question sits on page 10. |
| L06-09 | 11 | 12 | 12 | Page 11 holds reflection prompt 3 only. About 80 percent of the page is empty. |

### Lesson 7

| Id | Page | Step | Rule | Finding |
|---|---|---|---|---|
| L07-01 | 3-4 | 4 | 12 | The write rows of step 4 continue at the top of page 4 as an empty box. |
| L07-02 | 5 | 5 | 12 | Page 5 holds the last picture of step 5. About 70 percent of the page is empty. |
| L07-03 | 6-7 | 7 | 12 | Option A of question 1 splits: the Thai line ends page 6, the English sits on page 7. Options B and C sit on page 7. |
| L07-04 | 7-8 | 7 | 12 | Option C of question 4 sits on page 8. |
| L07-05 | 8-9 | 9 | 12 | Match item A sits on page 8. Match items B to H sit on page 9. |
| L07-06 | 10-11 | 12 | 12 | The Thai line of reflection prompt 3 ends page 10. The English prompt and its write space sit on page 11. |
| L07-07 | 11 | 12 | 12 | Page 11 holds one prompt only. About 80 percent of the page is empty. |

### Lesson 8

| Id | Page | Step | Rule | Finding |
|---|---|---|---|---|
| L08-01 | 3-4 | 4 | 12 | The write rows of step 4 continue at the top of page 4 as an empty box. |
| L08-02 | 4-5 | 5 | 12 | Procedure item 5 sits on page 5, with the last picture of step 5. |
| L08-03 | 5 | 5 | 12 | Page 5 is about 60 percent empty after the step 5 items. |
| L08-04 | 6-7 | 7 | 12 | Option A of question 1 splits: the Thai line ends page 6, the English sits on page 7. Options B and C sit on page 7. |
| L08-05 | 7-8 | 7 | 12 | Option C of question 4 sits on page 8. |
| L08-06 | 8-9 | 9 | 12 | Match item A sits on page 8. Match items B to H sit on page 9. |
| L08-07 | 9 | 9 | 12 | The word bank wraps. Its last word sits on a second line. |
| L08-08 | 9-10 | 10 | 12 | The Thai line of the apply question ends page 9. The English question sits on page 10. |
| L08-09 | 11 | 12 | 12 | Page 11 holds reflection prompt 3 only. About 80 percent of the page is empty. |

### Lesson 9

| Id | Page | Step | Rule | Finding |
|---|---|---|---|---|
| L09-01 | 3-4 | 4 | 12 | The write rows of step 4 continue at the top of page 4 as an empty box. |
| L09-02 | 4-5 | 5 | 12 | Procedure item 5 sits on page 5, with the picture of step 5. |
| L09-03 | 5-6 | 7 | 14 | The Thai title line of step 7 sits alone at the foot of page 5. The English title sits on page 6. |
| L09-04 | 6-7 | 7 | 12 | The Thai line of question 4 ends page 6. The English question and its options sit on page 7. |
| L09-05 | 7-8 | 9 | 12 | Match items 1 to 5 sit on page 7. Match items 6 to 8 and letters A to H sit on page 8. |
| L09-06 | 8-9 | 9 | 12 | The word bank sits on page 9, apart from fill sentences 1 to 4 on page 8. |
| L09-07 | 9-10 | 12 | 12 | The Thai line of reflection prompt 1 ends page 9. The English prompt sits on page 10. |
| L09-08 | 10 | 12 | 12 | Page 10 is about 60 percent empty after the reflection prompts. |

### Lesson 10

| Id | Page | Step | Rule | Finding |
|---|---|---|---|---|
| L10-01 | 3-4 | 4 | 12 | The write rows of step 4 continue at the top of page 4 as an empty box. |
| L10-02 | 7-8 | 9 | 12 | Match items 1 to 3 sit on page 7. Match items 4 to 8 and letters A to H sit on page 8. |
| L10-03 | 8-9 | 9 | 12 | Fill sentences 1 to 3 sit on page 8. Fill sentence 4 and the word bank sit on page 9. |
| L10-04 | 9-10 | 12 | 12 | The Thai line of reflection prompt 1 ends page 9. The English prompt sits on page 10. |
| L10-05 | 10 | 12 | 12 | Page 10 is about 60 percent empty after the reflection prompts. |

## 9. Result

- Blocking findings: 0. Blocking open: 0 in every lesson.
- Note findings: 38 (lesson 6: 9, lesson 7: 7, lesson 8: 9, lesson 9: 8, lesson 10: 5). They go to the closeout merge.
- Rules 9 and 10: `not applicable`.
- Rule 14 note: one (lesson 9, step 7 title). Rule 12 notes: the rest.
- No package change. No CSS change. No fix round ran.
