# The brief of the look judge run of the S9 fix round 3, the three books of the v2 look session (gate S9-V10, task S9.F3.4)

Track: primary_v2_look_20261020. Phase: Phase S9, fix round 3. Books: Quest 6.1 A1+, Quest 6.2 A1+ and Adventure 7.1 A2-.
Route: claude-agent/sonnet#xhigh. Mode: report-only. No commit, no product file, no spend, no deploy, no database write, no dated line.

One judge runs per book. The judge reads the section of this brief that names its book.

## What changed since the previous run

The Green commit of the round is 508a40e1, "measure(green): phase S9 fix round 3 the step 3 hero row breaks inside its paragraph and the score box total follows the questions". It holds four files:

1. `dashboard/lib/document-wrapper/chibi-quest-styles.ts`, the print kit of the chibi-quest look. Rule B-4: the hero row and its paragraph release the break (`break-inside: auto`, `page-break-inside: auto`). The keep container `.chibi-step3-keep` stays whole.
2. `dashboard/templates/partials/primary/comprehension-check.html`: the score box total and its three labels follow the number of scored items. The change applies to the chibi look only.
3. `dashboard/lib/template-renderer.ts`: the context fields `score_total`, `score_good` and `score_review`. The fields exist for the chibi look only.
4. `dashboard/__tests__/fixtures/section-order-hashes.json`: the pin of the 5 chibi-quest keys.

The PM decision D-S9-22 of 2026-12-13 13:40: rule B-4 runs in this track and rule A-1 does not. Rule A-1 would move every page of the 11 books, so it goes to the monorepo print kit card instead.

The change that reaches the printed page of these books is the score box. The old score box printed "/ 5" and the labels "Excellent (5/5)", "Good (4/5)" and "Review needed (3 or less)", and the lessons hold 4 questions. The new score box prints the number of questions of the lesson and the three labels follow it.

## The machine evidence of the rebuild

- The page count of every book is equal to the count of the previous run.
- 14 pages changed in each book. No page was added and no page was removed.
- The 14 changed pages are the page of the score box of each of the 14 lessons.
- The 21 checks run on the new book: 21 checks, 0 failures, RESULT PASS. The check P8 holds 0 tracked files edited in the render scope, and the check P13 holds the digest of the delivered file equal to the manifest.
- The page comparison record prints "FAIL 14 pages have a different digest". That FAIL is the expected result of the comparison script: the script fails when the pages differ, and the task expects 14 changed pages, the score box pages. Read the record as evidence, not as a failure of the build.

The gate records of the rebuild are in `measure/runs/primary_v2_look_20261020/s9f3-<book>-gates/`. The page comparison is in `s9f3-<book>-gates/compare-look.txt` and `s9f3-<book>-gates/page-digests.tsv`. The score box record is in `s9f3-<book>-gates/scorebox-check.txt`. The manifest is `s9f3-<book>-manifest.txt`.

## What to do

1. Look at every page of the book, with the method of the previous run of the same book: the contact sheets, fresh rasters at 120 dpi, zoom views, triple views and group views of the same page type of the 14 lessons. The page-seen table must cover every page of the book, with no page left unseen.
2. Check the score box on the 14 changed pages: the total equals the number of questions of that lesson, and the three labels follow the total: "Excellent (n/n)", "Good (n-1/n)" and "Review needed (n-2 or less)". Report the number of pages where the total and the labels are right, the number of questions per lesson, and the number of pages where the score box sits alone at the foot of a page.
3. Check that the fix opened no new defect: the step 3 group of every lesson still stands on one page, no page holds an orphan at the foot, the steps are in order, the footers match the page numbers, the QR codes decode (28 of 28), the blank space table (the pages over 35 percent blank and their classes), the ink margins, the clipped and overlapping words, the characters, and the page flow.
4. Compare with the previous run of the same book: which findings closed, which stay, and which are new. The notes of the previous run are the baseline. Report the new counts with numbers.
5. Give the verdict: pass or fail, the blocking findings with their page numbers, the nonblocking findings, the confidence, and the retry recommendation.

## The output

Two files per book, named with the audited head sha:

- `measure/runs/primary_v2_look_20261020/look-judge-s9-<book>-<audited_head_sha>.json`, with the same schema as the previous run of that book (the keys: schema_version, role, track, phase, audited_head_sha, role_base_sha, phase_base_sha, head_note, route, run_id, mode, contract_applicability, criteria_source, inputs, gate_result, overall_verdict, summary, blocking_findings, nonblocking_findings, special_question, toc_cross_book_note, checks, commands, evidence, page_seen_table, changed_files, test_strategy_violations, live_contract_violations, prod_wiring_violations, route_parity_violations, questions_for_orchestrator, optional_decision_for_pm, confidence, retry_recommendation, status, facts_changed, route_to_green, ratings).
- `measure/runs/primary_v2_look_20261020/look-judge-s9-<book>-<audited_head_sha>.log`, the readable record: the header, the provenance, the method, the page-seen table, the criteria with the numbers, the findings, and the verdict.

Do not delete or overwrite the files of the previous run of the same book. Do not commit. Do not edit a product file.

## The Thai rule

This role reads the printed book, which holds Thai text. Quote no Thai text in the JSON or the log, and write no Thai in any file. The log of the previous run holds 0 Thai characters. Keep that. The judge may read the Thai pages of the book with the eyes, but no Thai character goes into a file or onto the terminal.

## The delivery rule

No print order, no spend, no deploy, no database write, no dated line. The interior file stays held, with no date.

## The rules of the judge

- `measure/tracks/primary_v2_look_20261020/test-strategy.md`, the parts "Phase S9: Interiors of the other 10 Primary books" (gate S9-V10 and the white space decision of 2026-12-13), "Phase S9: fix round 2" (the decisions D-S9-8 to D-S9-18) and "Phase S9: fix round 3" (the decisions D-S9-19 to D-S9-26).
- The helper scripts of the judge: `measure/runs/primary_v2_look_20261020/look-judge-s9-*.py`, `look-judge-s9-render.sh`, `look-judge-s9-groups.py`, and the S6 helpers `look-judge-s6-*.py`. Run them with the new look folder and the new delivered file.
- Every heavy command runs in one wrapper: `HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash /home/daniebo/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c '<command>'`. Chrome uses `TMPDIR=/home/daniebo/.cache/tmp`.

## The books

### Quest 6.1 (A1+)

- The delivered file: `~/Desktop/print-ready/Primary-Advantage-Quest-6.1_PDFX-1a.pdf`. Read its SHA-256 and compare it with the line `delivered book` of `measure/runs/primary_v2_look_20261020/s9f3-quest-6.1-manifest.txt`. If the two differ, stop and report. The digest at the start of this run is 025ce9e831b42d7ede90714f07c91157cc3a8c61c4ae82614ebfc09c17979936 and the file holds 238 pages.
- The Chrome book PDF (its text layer keeps the Thai tone marks): `~/Desktop/print-ready/primary-v2-look/s9f3-quest-6.1/quest-6.1-a1.pdf`.
- The look folder of this build: `~/.cache/s9f3-quest-6.1-look` (238 page images at 80 dpi, the contact sheets in `sheets/`, the page index `page-index.tsv`, the page maps and `page-blank.tsv`). The folder `~/.cache/s9-quest-6.1-look` holds the page images of the previous build.
- The 14 changed pages: 12, 27, 42, 57, 72, 87, 103, 119, 134, 149, 164, 179, 194, 210.
- The previous run of this book: `look-judge-s9-quest-6.1-930468ac.json` and `.log`. Its verdict is PASS, with 0 blocking findings and 83 pages of nonblocking findings. Its notes N1 to N8 are the baseline. Its N2 names the 13 lessons of the class F pages, the pages that hold the last question and the score box alone.
- The gate records: `measure/runs/primary_v2_look_20261020/s9f3-quest-6.1-gates/`.
- The table of contents of this book prints on one page (page 2, 14 entries). The other two books of this brief print it on two pages.

### Quest 6.2 (A1+)

- The delivered file: `~/Desktop/print-ready/Primary-Advantage-Quest-6.2_PDFX-1a.pdf`. Read its SHA-256 and compare it with the line `delivered book` of `measure/runs/primary_v2_look_20261020/s9f3-quest-6.2-manifest.txt`. If the two differ, stop and report. The digest at the start of this run is 80e756a20faa3090710e5700380bd4d77fd747e84497dba2cd3be16241b580f4 and the file holds 240 pages.
- The Chrome book PDF (its text layer keeps the Thai tone marks): `~/Desktop/print-ready/primary-v2-look/s9f3-quest-6.2/quest-6.2-a1.pdf`.
- The look folder of this build: `~/.cache/s9f3-quest-6.2-look` (240 page images at 80 dpi, the contact sheets in `sheets/`, the page index `page-index.tsv`, the page maps and `page-blank.tsv`). The folder `~/.cache/s9-quest-6.2-look` holds the page images of the previous build.
- The 14 changed pages: 13, 28, 44, 59, 74, 90, 105, 120, 135, 150, 165, 181, 196, 212.
- The previous run of this book: `look-judge-s9-quest-6.2-0deae60f.json` and `.log`. Its verdict is PASS, with 0 blocking findings and 240 pages looked at. Its notes N1 to N10 are the baseline. Its N1 names the 78 pages over 35 percent blank, its N2 names the 13 lessons whose last question and score box stand alone on a page, its N8 names the second table of contents page that holds 2 entries.
- The gate records: `measure/runs/primary_v2_look_20261020/s9f3-quest-6.2-gates/`.
- The table of contents of this book prints on two pages (pages 2 and 3, 12 entries and 2 entries).

### Adventure 7.1 (A2-)

This section is filled after the rebuild of this book. Do not run this book until the section names the digest and the changed pages.
