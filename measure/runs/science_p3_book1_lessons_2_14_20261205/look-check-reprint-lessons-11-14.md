# Look check of the reprint: Science Advantage P3 Book 1, lessons 11 to 14

Track: `science_p3_book1_lessons_2_14_20261205`. Phase 5 remediation, review pass (one pass, no second round).
Role: Measure Jr Green. Route: claude-agent/haiku, run 8794. Role base: `88b2a51f`.
Reprint after the step title fix `5edcb967`. The step titles print at 18 pt. The body lines print at 14 pt.
Rules: the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`.
Rules 9 and 10 read `not applicable`. The Science shape holds no `file` key, and a labelled placeholder is the specified output.
Rules 15 and 16 are not counted in this pass.
Page images: 110 dpi, scratch folder `~/.cache/sci-p3-look-reprint/lesson-NN/`. Every page of every lesson was read.
Step numbers only appear here. This file holds no lesson text and no node id.

## 1. Summary by lesson

| Lesson | pages | pages_listed | changed_pages | blocking_found | blocking_open | notes_open | title_to_body_height_ratio |
|---|---|---|---|---|---|---|---|
| 11 | 10 | 10 | 10 | 0 | 0 | 5 | 1.3 |
| 12 | 11 | 11 | 11 | 0 | 0 | 5 | 1.3 |
| 13 | 10 | 10 | 10 | 0 | 0 | 6 | 1.3 |
| 14 | 10 | 10 | 10 | 0 | 0 | 6 | 1.3 |

`changed_pages` counts the pages whose text hash differs from the old PDF. The text hashes come from `pdftotext -layout` per page.
Lesson 12 has 11 pages now and 10 pages before. Its page 11 is new.
`title_to_body_height_ratio` compares the bounding-box height of the first word of step 1 with the median word height of page 1. The expected value is 18 / 14 = 1.29.

## 2. Blocking rules, all lessons

| Rule | Result |
|---|---|
| 1 Missing or misplaced step | pass. Every lesson shows 12 steps in order. |
| 2 Wrong step number | pass. Every badge matches its step. |
| 3 Clipped or overlapping text | pass. No text is cut at a margin. No text overlaps other text. The record table of lesson 12 fits the step box. The text maximum x of every page is 538.6 pt, inside the page. |
| 4 Placeholder box without label | pass. Every placeholder box holds its label. |
| 5 Thai slot marker missing or after English | pass. Each marker sits before the English of its field. |
| 6 Answer key in the wrong place | pass. The student book holds no key. |
| 7 Blank page | pass. Every page holds text or a picture. |
| 8 Write-in area with no height | pass. The write spaces show their height. |
| 9 Placeholder picture in the render | not applicable. |
| 10 Missing picture file | not applicable. |
| 11 Body text under 14 pt | pass. `.science-lesson` and `.bl-en` read `font-size: 14pt` in `dashboard/lib/science/styles.ts`. The CSS did not change in this job. |

The step titles now print at 18 pt. No title wraps badly in any lesson.

## 3. Page rows, lesson 11

| Page | Steps seen | Finding ids | Blocking | Changed |
|---|---|---|---|---|
| 1 | 1, 2 | ok | no | yes |
| 2 | 2, 3 | ok | no | yes |
| 3 | 3, 4 | L11-01 | no | yes |
| 4 | 4, 5 | L11-01 | no | yes |
| 5 | 5, 6, 7 | L11-02 | no | yes |
| 6 | 7 | L11-02, L11-03 | no | yes |
| 7 | 7, 8, 9 | L11-03 | no | yes |
| 8 | 9 | L11-04 | no | yes |
| 9 | 9, 10, 11, 12 | L11-04, L11-05 | no | yes |
| 10 | 12 | L11-05 | no | yes |

`pages_listed: 10`, `pages: 10`, `blocking_open: 0`, `notes_open: 5`.

## 4. Page rows, lesson 12

| Page | Steps seen | Finding ids | Blocking | Changed |
|---|---|---|---|---|
| 1 | 1, 2 | ok | no | yes |
| 2 | 2, 3 | L12-05 | no | yes |
| 3 | 3, 4 | L12-05 | no | yes |
| 4 | 4, 5 | L12-01 | no | yes |
| 5 | 5 | L12-02 | no | yes |
| 6 | 6, 7 | ok | no | yes |
| 7 | 7, 8 | L12-03 | no | yes |
| 8 | 8, 9 | ok | no | yes |
| 9 | 9, 10 | ok | no | yes |
| 10 | 11, 12 | L12-04 | no | yes |
| 11 | 12 | L12-04 | no | yes |

`pages_listed: 11`, `pages: 11`, `blocking_open: 0`, `notes_open: 5`.
The record table of step 6 has four columns, and it fits the step box. Rule 3 reads pass.

## 5. Page rows, lesson 13

| Page | Steps seen | Finding ids | Blocking | Changed |
|---|---|---|---|---|
| 1 | 1, 2 | ok | no | yes |
| 2 | 2, 3 | L13-06 | no | yes |
| 3 | 3, 4 | ok | no | yes |
| 4 | 4, 5 | L13-01 | no | yes |
| 5 | 5, 6, 7 | L13-02 | no | yes |
| 6 | 7 | L13-03 | no | yes |
| 7 | 7, 8, 9 | L13-03 | no | yes |
| 8 | 9 | L13-04 | no | yes |
| 9 | 9, 10, 11, 12 | L13-05 | no | yes |
| 10 | 12 | L13-05 | no | yes |

`pages_listed: 10`, `pages: 10`, `blocking_open: 0`, `notes_open: 6`.

## 6. Page rows, lesson 14

| Page | Steps seen | Finding ids | Blocking | Changed |
|---|---|---|---|---|
| 1 | 1, 2 | ok | no | yes |
| 2 | 2, 3 | L14-06 | no | yes |
| 3 | 3, 4 | ok | no | yes |
| 4 | 4, 5 | L14-01 | no | yes |
| 5 | 5, 6, 7 | L14-02 | no | yes |
| 6 | 7 | L14-02, L14-03 | no | yes |
| 7 | 7, 8, 9 | L14-03, L14-04 | no | yes |
| 8 | 9 | L14-04 | no | yes |
| 9 | 9, 10, 11, 12 | L14-05 | no | yes |
| 10 | 12 | L14-05 | no | yes |

`pages_listed: 10`, `pages: 10`, `blocking_open: 0`, `notes_open: 6`.

## 7. Findings by lesson, page and step

All findings are note rules. No finding is blocking. No package change and no CSS change was needed.

### Lesson 11

| Id | Page | Step | Rule | Finding |
|---|---|---|---|---|
| L11-01 | 3-4 | 4 | 12 | The third write row of step 4 continues at the top of page 4 as an empty box. |
| L11-02 | 5-6 | 7 | 14 | The step 7 heading splits: the Thai title line ends page 5, the English title starts page 6. |
| L11-03 | 6-7 | 7 | 12 | The fourth question stem ends page 6, and its options start page 7. |
| L11-04 | 8-9 | 9 | 12 | Fill item 4 splits: the Thai hint ends page 8, the English sentence starts page 9. |
| L11-05 | 9-10 | 12 | 14 | The Thai line of reflection prompt 1 ends page 9, and its English line starts page 10. |

### Lesson 12

| Id | Page | Step | Rule | Finding |
|---|---|---|---|---|
| L12-01 | 3-4 | 4 | 12 | The third write row of step 4 continues at the top of page 4 as an empty box. |
| L12-02 | 5 | 5 | 12 | Page 5 is about 60 percent empty after the step 5 items. Step 6 starts on page 6. |
| L12-03 | 7-8 | 8 | 14 | The evidence label and its Thai frame end page 7, and the English frame starts page 8. |
| L12-04 | 10-11 | 12 | 14 | The Thai line of reflection prompt 3 ends page 10, and its English line starts page 11. |
| L12-05 | 2-3 | 3 | 12 | Body lines of paragraphs 1 and 3 run to the right edge of the step box. The text stays inside the page. |

### Lesson 13

| Id | Page | Step | Rule | Finding |
|---|---|---|---|---|
| L13-01 | 3-4 | 4 | 12 | The third write row of step 4 continues at the top of page 4 as an empty box. |
| L13-02 | 5-6 | 7 | 12 | Question 1 stem ends page 5, and its options start page 6. |
| L13-03 | 6-7 | 7 | 12 | Option B of question 4 splits: the Thai line ends page 6, the English starts page 7. |
| L13-04 | 7-8 | 9 | 12 | Match item 8 starts page 8, after items 1 to 7 on page 7. |
| L13-05 | 9-10 | 12 | 14 | The Thai line of reflection prompt 2 ends page 9, and its English line starts page 10. |
| L13-06 | 2 | 3 | 12 | Body lines of paragraph 2 run to the right edge of the step box. The text stays inside the page. |

### Lesson 14

| Id | Page | Step | Rule | Finding |
|---|---|---|---|---|
| L14-01 | 3-4 | 4 | 12 | The third write row of step 4 continues at the top of page 4 as an empty box. |
| L14-02 | 5-6 | 7 | 14 | The Thai line of question 1 ends page 5, and its English stem starts page 6. |
| L14-03 | 6-7 | 7 | 12 | Options B and C of question 4 continue on page 7. |
| L14-04 | 7-8 | 9 | 12 | Match items 7 and 8 continue on page 8. |
| L14-05 | 9-10 | 12 | 14 | The Thai line of reflection prompt 2 ends page 9, and its English line starts page 10. |
| L14-06 | 2 | 3 | 12 | Body lines of paragraph 1 run to the right edge of the step box. The text stays inside the page. |

## 8. Result

- Blocking findings: 0. Blocking open: 0 in every lesson.
- Note findings: 22 in all (lesson 11: 5, lesson 12: 5, lesson 13: 6, lesson 14: 6). They go to the closeout merge.
- Rules 9 and 10: `not applicable`.
- No package change. No CSS change. No fix round ran.
