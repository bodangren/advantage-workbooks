# The brief of the look judge run of S9 task S9.7 (Adventure 8.3) (gate S9-V10)

Track: primary_v2_look_20261020. Phase: Phase S9, the interiors of the other 10 Primary books.
Book: Adventure 8.3, CEFR A2, project `primary/adventure-8.3-a2`, print key `adventure-8.3`, QR key `a8-3`.
Route: claude-agent/sonnet#xhigh. Mode: report-only. No commit, no product file, no spend, no deploy, no database write, no dated line.

## What this book is

The fifth chibi-quest interior of the phase, and the third Adventure book. The two kit commits of the fix
rounds are in the book: the badge rules of round 1 (`white-space: nowrap` on `.look-chibi-quest .badge` and
`flex-shrink: 0` on `.look-chibi-quest .level-badges`) and the table of contents pins of round 2
(`line-height: 1.65` on `.look-chibi-quest .section-toc`, `margin-top: 0` and `margin-bottom: 16px` on
`.look-chibi-quest .section-toc h2.section-header`, and `margin: 0` and `padding-bottom: 17mm` on
`.look-chibi-quest .section-toc ul.toc-list`). Both are in
`dashboard/lib/document-wrapper/chibi-quest-styles.ts`.

The expectations of this book:

1. The table of contents prints one line for each of the 14 lessons, the entry numbers run 1 to 14 once
   each in order, and every printed page number equals the start page of that lesson. The check P21 of the
   build holds that reading; read the record of the build and confirm it with your own eyes. BUILD NUMBERS:
   249 pages; the table of contents on the pages 2 and 3 with 13 and 1 entries; the tracker on the page 4;
   the lessons on the pages 5 to 228; the back matter on the pages 229 to 249 (the glossary 229 to 231, the
   answer key 232 to 234, the spelling practice 235 to 248, the certificate 249); the lesson ranges
   1:5-20, 2:21-37, 3:38-52, 4:53-68, 5:69-83, 6:84-98, 7:99-114, 8:115-130, 9:131-146, 10:147-162,
   11:163-178, 12:179-195, 13:196-211, 14:212-228; the hero pages 8, 24, 40, 56, 71, 86, 102, 118, 134,
   150, 166, 182, 199 and 215; the delivered digest
   bc8dc64da64f4013066bd931038271cce4aed257c4449855760849853fde73aa. The gate record of the build is
   `measure/runs/primary_v2_look_20261020/s9-adventure-8.3-gates/checks-s6.txt` and the table of contents
   reading is in `run-P21.txt`. The manifest is `s9-adventure-8.3-manifest.txt` and names the head
   4981fe48. The blank space table of the build holds 82 pages over 35 percent blank; read the table and
   check the classes. This book holds the CEFR sign in its level? No: its printed level text reads `A2`,
   with no sign. Check the level text on every lesson start page anyway.
2. The chips of every lesson start page print on one line.
3. Decision D-S9-11: 9 of the 10 S9 books print the table of contents on two pages, and the second page
   holds 1 to 3 entries. The PM accepts that as the default. The second page and its blank space are a
   note with numbers, not a defect, unless you find a defect of its own.

## The files you judge

- The delivered file: `~/Desktop/print-ready/Primary-Advantage-Adventure-8.3_PDFX-1a.pdf`. It stays held,
  with no date. Read its SHA-256 and compare it with the line `delivered book` of
  `measure/runs/primary_v2_look_20261020/s9-adventure-8.3-manifest.txt`. If the two differ, stop and report.
- The Chrome book PDF (its text layer keeps the Thai tone marks):
  `~/Desktop/print-ready/primary-v2-look/s9-adventure-8.3/adventure-8.3-a2.pdf`.
- The look folder of this build: `~/.cache/s9-adventure-8.3-look` (the page images at 80 dpi, the contact
  sheets in `sheets/`, the page index `page-index.tsv`, the page maps and `page-blank.tsv`).
- The gate records of the build: `measure/runs/primary_v2_look_20261020/s9-adventure-8.3-gates/`. The file
  `checks-s6.txt` holds the assembly of the 21 checks, and `run-P21.txt` holds the table of contents
  reading. Read them, and do not take them on faith.
- The helper scripts of the judge: `measure/runs/primary_v2_look_20261020/look-judge-s9-*.py`,
  `look-judge-s9-render.sh`, `look-judge-s9-groups.py`, and the S6 helpers `look-judge-s6-*.py`. Run them
  with this look folder and this delivered file.
- The rules: `measure/tracks/primary_v2_look_20261020/test-strategy.md`, the part "Phase S9: Interiors of
  the other 10 Primary books" (the rows S9-R01 to S9-R16, the gates S9-V01 to S9-V15, gate S9-V10 and the
  white space decision of 2026-12-13) and the part "Phase S9: fix round 2 (the table of contents drops a
  lesson)" (the decisions D-S9-8 to D-S9-16).
- The previous judge files, as the method and the baseline of the note classes:
  `measure/runs/primary_v2_look_20261020/look-judge-s9-quest-6.2-0deae60f.json` and `.log`, and
  `measure/runs/primary_v2_look_20261020/look-judge-s9-adventure-7.1-9b517865.json` and `.log`. The two
  later runs are `look-judge-s9-adventure-8.1-1e24154b.json` and `.log`, and
  `look-judge-s9-adventure-9.2-d370dd88.json` and `.log`. Do not delete them and do not overwrite them.

## What to do

1. Look at every page of the book. Use the contact sheets, fresh rasters at 120 dpi, zoom views, triple
   views, and group views of the same page type of the 14 lessons. The page-seen table must cover every
   page of the book, with no page left unseen.
2. Check the table of contents: one line for each of the 14 lessons, the entry numbers 1 to 14 once each
   in order, and every printed page number equal to the start page of that lesson. Give the count of the
   entries per table of contents page, the page of the tracker, and the first and last lesson start pages.
3. Check the chips: the chips of every lesson start page print on one line. Give the count of the lesson
   start pages with a two-line chip.
4. Report the shift: the tracker page, the first lesson start page, the last page, the page count, and the
   14 lesson ranges.
5. Check that the book holds no defect of its own: the step 3 group of every lesson sits on one page, no
   page holds an orphan at the foot, the steps are in order, the footers match the page numbers, the QR
   codes decode (28 of 28), the blank space table (the pages over 35 percent blank and their classes), the
   ink margins, the clipped and overlapping words, the characters, and the page flow.
6. Report the note counts with numbers. The notes N1 to N12 of the Adventure 7.1 run are the baseline of
   the classes; the two new classes of that run are the keep container pages over 60 percent blank and
   the title page that prints the series name on two lines. The judge of Adventure 8.1 adds the step 4
   Vocabulary Collection box alone on a page and the answer key last page with one lesson alone. The judge
   of Adventure 9.2 adds the step 4 box alone on 9 pages and the step 5 Deep Reading box alone on 7
   pages, and it did not find the cause. Name the classes of this book and say which are new. Every note
   of this book is new for it.
7. Give the verdict: pass or fail, the blocking findings with their page numbers, the nonblocking findings,
   the confidence, and the retry recommendation.

## The output

Two files, named with the audited head sha:

- `measure/runs/primary_v2_look_20261020/look-judge-s9-adventure-8.3-<audited_head_sha>.json`, with the
  schema of the Adventure 7.1 run (the keys: schema_version, role, track, phase, audited_head_sha,
  role_base_sha, phase_base_sha, head_note, route, run_id, mode, contract_applicability, criteria_source,
  inputs, gate_result, overall_verdict, summary, blocking_findings, nonblocking_findings,
  special_question, toc_cross_book_note, checks, commands, evidence, page_seen_table, changed_files,
  test_strategy_violations, live_contract_violations, prod_wiring_violations, route_parity_violations,
  questions_for_orchestrator, optional_decision_for_pm, confidence, retry_recommendation, status,
  facts_changed, route_to_green, ratings).
- `measure/runs/primary_v2_look_20261020/look-judge-s9-adventure-8.3-<audited_head_sha>.log`, the readable
  record: the header, the provenance, the method, the page-seen table, the criteria with the numbers, the
  findings, and the verdict.

Do not commit. Do not edit a product file. Write no other file in the repository.

## The Thai rule

This role reads the printed book, which holds Thai text. Quote no Thai text in the JSON or the log, and
write no Thai in any file. The logs of the earlier runs hold 0 Thai characters. Keep that.

## The delivery rule

No print order, no spend, no deploy, no database write, no dated line. The interior file stays held, with
no date.
