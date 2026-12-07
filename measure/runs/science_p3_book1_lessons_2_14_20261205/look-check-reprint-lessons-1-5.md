# Look check of the reprint: Science Advantage P3 Book 1, lessons 1 to 5

Track: `science_p3_book1_lessons_2_14_20261205`. Phase 5 remediation, review pass (one pass, no second round).
Role: Measure Jr Green. Route: claude-agent/haiku, run 8778. Role base: `b96df68f`.
Reprint after the step title fix `5edcb967`. The step titles print at 18 pt. The body lines print at 14 pt.
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`.
Rules 9 and 10 read `not applicable`. The Science shape holds no `file` key, and a labelled placeholder is the specified output.
Page images: 110 dpi, scratch folder `~/.cache/sci-p3-look-reprint/lesson-NN/`. Every page of every lesson was read.
Step numbers only appear here. This file holds no lesson text and no node id.

## 1. Summary by lesson

| Lesson | pages | pages_listed | changed_pages | blocking_found | blocking_open | notes_open | title_to_body_height_ratio |
|---|---|---|---|---|---|---|---|
| 1 | 11 | 11 | 9 | 0 | 0 | 6 | 1.3 |
| 2 | 11 | 11 | 8 | 0 | 0 | 5 | 1.3 |
| 3 | 11 | 11 | 10 | 0 | 0 | 6 | 1.3 |
| 4 | 11 | 11 | 9 | 0 | 0 | 6 | 1.3 |
| 5 | 11 | 11 | 11 | 0 | 0 | 5 | 1.3 |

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
| 11 Body text under 14 pt | pass, read from the CSS `styles.ts`: `.science-lesson` and `.bl-en` are 14 pt. |

The step titles now print at 18 pt. No title wraps badly in any lesson.

## 3. Page rows, lesson 1

| Page | Steps seen | Finding ids | Blocking | Changed |
|---|---|---|---|---|
| 1 | 1, 2 | ok | no | yes |
| 2 | 2, 3 | ok | no | yes |
| 3 | 3, 4 | L01-01 | no | yes |
| 4 | 4, 5 | L01-01 | no | yes |
| 5 | 5 | L01-02 | no | yes |
| 6 | 6, 7 | L01-03 | no | yes |
| 7 | 7 | L01-03, L01-04 | no | no |
| 8 | 7, 8, 9 | L01-04, L01-05 | no | yes |
| 9 | 9, 10 | L01-05 | no | yes |
| 10 | 11, 12 | L01-06 | no | yes |
| 11 | 12 | L01-06 | no | no |

`pages_listed: 11`, `pages: 11`, `blocking_open: 0`, `notes_open: 6`.

## 4. Page rows, lesson 2

| Page | Steps seen | Finding ids | Blocking | Changed |
|---|---|---|---|---|
| 1 | 1, 2 | ok | no | yes |
| 2 | 2, 3 | ok | no | yes |
| 3 | 3, 4 | ok | no | yes |
| 4 | 4, 5 | L02-01 | no | yes |
| 5 | 5 | L02-02 | no | no |
| 6 | 6, 7 | L02-03 | no | yes |
| 7 | 7 | L02-03, L02-04 | no | no |
| 8 | 7, 8, 9 | L02-04 | no | yes |
| 9 | 9, 10 | ok | no | yes |
| 10 | 11, 12 | L02-05 | no | yes |
| 11 | 12 | L02-05 | no | no |

`pages_listed: 11`, `pages: 11`, `blocking_open: 0`, `notes_open: 5`.

## 5. Page rows, lesson 3

| Page | Steps seen | Finding ids | Blocking | Changed |
|---|---|---|---|---|
| 1 | 1, 2 | ok | no | yes |
| 2 | 2, 3 | ok | no | yes |
| 3 | 3, 4 | ok | no | yes |
| 4 | 4, 5 | L03-01 | no | yes |
| 5 | 5 | L03-02 | no | no |
| 6 | 6, 7 | L03-03 | no | yes |
| 7 | 7 | L03-04 | no | yes |
| 8 | 7, 8, 9 | L03-04 | no | yes |
| 9 | 9, 10 | L03-05 | no | yes |
| 10 | 10, 11, 12 | L03-05, L03-06 | no | yes |
| 11 | 12 | L03-06 | no | yes |

`pages_listed: 11`, `pages: 11`, `blocking_open: 0`, `notes_open: 6`.

## 6. Page rows, lesson 4

| Page | Steps seen | Finding ids | Blocking | Changed |
|---|---|---|---|---|
| 1 | 1, 2 | ok | no | yes |
| 2 | 2, 3 | ok | no | yes |
| 3 | 3, 4 | L04-01 | no | yes |
| 4 | 4, 5 | L04-01 | no | yes |
| 5 | 5 | L04-02 | no | yes |
| 6 | 6, 7 | L04-03 | no | yes |
| 7 | 7 | L04-03, L04-04 | no | no |
| 8 | 7, 8, 9 | L04-04, L04-05 | no | yes |
| 9 | 9, 10 | L04-05 | no | yes |
| 10 | 11, 12 | L04-06 | no | yes |
| 11 | 12 | L04-06 | no | no |

`pages_listed: 11`, `pages: 11`, `blocking_open: 0`, `notes_open: 6`.

## 7. Page rows, lesson 5

| Page | Steps seen | Finding ids | Blocking | Changed |
|---|---|---|---|---|
| 1 | 1, 2 | ok | no | yes |
| 2 | 2, 3 | ok | no | yes |
| 3 | 3, 4 | ok | no | yes |
| 4 | 4, 5 | L05-01 | no | yes |
| 5 | 5 | L05-02 | no | yes |
| 6 | 6, 7 | L05-03 | no | yes |
| 7 | 7 | L05-03, L05-04 | no | yes |
| 8 | 7, 8, 9 | L05-04 | no | yes |
| 9 | 9, 10 | L05-05 | no | yes |
| 10 | 10, 11, 12 | L05-05 | no | yes |
| 11 | 12 | ok | no | yes |

`pages_listed: 11`, `pages: 11`, `blocking_open: 0`, `notes_open: 5`.

## 8. Findings by lesson, page and step

All findings are note rules. They go to the closeout. No finding is blocking.

### Lesson 1

| Id | Page | Step | Rule | Finding |
|---|---|---|---|---|
| L01-01 | 3-4 | 4 | 12 | The write rows of step 4 continue at the top of page 4 as an empty box. |
| L01-02 | 5 | 5 | 12 | Page 5 is about 60 percent empty after the step 5 items. |
| L01-03 | 6-7 | 7 | 12 | The options of question 1 continue on page 7. |
| L01-04 | 7-8 | 7 | 12 | Option C of question 4 splits: the letter and the Thai line end page 7, the English sits on page 8. |
| L01-05 | 8-9 | 9 | 12 | Match item B splits: the Thai line ends page 8, the English sits on page 9. |
| L01-06 | 10-11 | 12 | 12 | Reflection prompt 3 splits: the Thai line ends page 10, the English sits on page 11. |

### Lesson 2

| Id | Page | Step | Rule | Finding |
|---|---|---|---|---|
| L02-01 | 3-4 | 4 | 12 | The write rows of step 4 continue at the top of page 4 as an empty box. |
| L02-02 | 5 | 5 | 12 | Page 5 is about 60 percent empty after the step 5 items. |
| L02-03 | 6-7 | 7 | 12 | The options of question 1 continue on page 7. |
| L02-04 | 7-8 | 7 | 12 | Option C of question 4 splits: the letter and the Thai line end page 7, the English sits on page 8. |
| L02-05 | 10-11 | 12 | 12 | Reflection prompt 3 splits: the Thai line ends page 10, the English sits on page 11. |

### Lesson 3

| Id | Page | Step | Rule | Finding |
|---|---|---|---|---|
| L03-01 | 3-4 | 4 | 12 | The write rows of step 4 continue at the top of page 4 as an empty box. |
| L03-02 | 5 | 5 | 12 | Page 5 is about 60 percent empty after the step 5 items. |
| L03-03 | 6-7 | 7 | 12 | The stem of question 1 ends page 6, and its options start page 7. |
| L03-04 | 7-8 | 7 | 12 | Option B of question 4 splits: the letter and the Thai line end page 7, the English sits on page 8. |
| L03-05 | 9-10 | 10 | 14 | The heading of step 10 splits: the Thai title line ends page 9, the English title and the question sit on page 10. |
| L03-06 | 10-11 | 12 | 12 | Reflection prompt 2 splits: the Thai line ends page 10, the English sits on page 11. |

### Lesson 4

| Id | Page | Step | Rule | Finding |
|---|---|---|---|---|
| L04-01 | 3-4 | 4 | 12 | The write rows of step 4 continue at the top of page 4 as an empty box. |
| L04-02 | 5 | 5 | 12 | Page 5 is about 60 percent empty after the step 5 items. |
| L04-03 | 6-7 | 7 | 12 | The options of question 1 continue on page 7. |
| L04-04 | 7-8 | 7 | 12 | Option C of question 4 splits: the letter and the Thai line end page 7, the English sits on page 8. |
| L04-05 | 8-9 | 9 | 12 | Match item B splits: the Thai line ends page 8, the English sits on page 9. |
| L04-06 | 10-11 | 12 | 12 | Reflection prompt 3 splits: the Thai line ends page 10, the English sits on page 11. |

### Lesson 5

| Id | Page | Step | Rule | Finding |
|---|---|---|---|---|
| L05-01 | 3-4 | 4 | 12 | The write rows of step 4 continue at the top of page 4 as an empty box. |
| L05-02 | 5 | 5 | 12 | Page 5 is about 60 percent empty after the step 5 items. |
| L05-03 | 6-7 | 7 | 12 | Option A of question 1 splits: the letter and the Thai line end page 6, the English sits on page 7. |
| L05-04 | 7-8 | 7 | 12 | The options of question 4 continue on page 8. |
| L05-05 | 9-10 | 10 | 12 | The question of step 10 splits: the Thai line ends page 9, the English sits on page 10. |

## 9. Result

- Blocking findings: 0. Blocking open: 0 in every lesson.
- Note findings: 28. They go to the closeout merge.
- Rules 9 and 10: `not applicable`.
- No package change. No CSS change. No fix round ran.
