# The brief of the look judge run of the S9 fix round 3 (gate S9-V10, task S9.F3.4)

Track: primary_v2_look_20261020. Phase: Phase S9, fix round 3. Books: Adventure 8.1 A2, Adventure 8.3 A2 and Adventure 9.2 A2+.
Route: claude-agent/sonnet#xhigh. Mode: report-only. No commit, no product file, no spend, no deploy, no database write, no dated line.

One judge runs per book. The judge reads the section of this brief that names its book.

## What changed since the previous run

The Green commit of the round is 508a40e1, "measure(green): phase S9 fix round 3 the step 3 hero row breaks inside its paragraph and the score box total follows the questions". It holds four files:

1. `dashboard/lib/document-wrapper/chibi-quest-styles.ts`, the print kit of the chibi-quest look. Rule B-4: the hero row and its paragraph release the break (`break-inside: auto`, `page-break-inside: auto`). The keep container `.chibi-step3-keep` stays whole.
2. `dashboard/templates/partials/primary/comprehension-check.html`: the score box total and its three labels follow the number of scored items. The change applies to the chibi look only.
3. `dashboard/lib/template-renderer.ts`: the context fields `score_total`, `score_good` and `score_review`. The fields exist for the chibi look only.
4. `dashboard/__tests__/fixtures/section-order-hashes.json`: the pin of the 5 chibi-quest keys.

The PM decision D-S9-22 of 2026-12-13 13:40: rule B-4 runs in this track and rule A-1 does not. Rule A-1 would move every page of the 11 books, so it goes to the monorepo print kit card instead.

The change that reaches the printed page of these three books is the score box. The old score box printed "/ 5" and the labels "Excellent (5/5)", "Good (4/5)" and "Review needed (3 or less)", and the lessons hold 4 questions. The new score box prints the number of questions of the lesson and the three labels follow it.

## The machine evidence of the rebuild

- The page count of every book is equal to the count of the previous run: Adventure 8.1 holds 247 pages, Adventure 8.3 holds 249 pages, Adventure 9.2 holds 252 pages.
- 14 pages changed in each book. No page was added and no page was removed.
- The 14 changed pages are the page of the score box of each of the 14 lessons.
- A pixel difference of the old and the new page image of every changed page shows one band only: x 132 to 582 and 53 pixels of height, on a page image of 662 by 898 pixels. That band is the score box row. No other part of any page moved.
- The 21 checks run on the new book: 21 checks, 0 failures. The check P8 holds 0 tracked files edited in the render scope, and the check P13 holds the digest of the delivered file equal to the manifest.

The gate records of the rebuild are in `measure/runs/primary_v2_look_20261020/s9f3-<book>-gates/`. The page comparison is in `s9f3-<book>-gates/compare-look.txt` and `s9f3-<book>-gates/page-digests.tsv`.

## What to do

1. Look at every page of the book, with the method of the previous run of the same book: the contact sheets, fresh rasters at 120 dpi, zoom views, triple views and group views of the same page type of the 14 lessons. The page-seen table must cover every page of the book, with no page left unseen.
2. Check the score box on the 14 changed pages: the total equals the number of questions of that lesson, and the three labels follow the total: "Excellent (n/n)", "Good (n-1/n)" and "Review needed (n-2 or less)". Report the number of pages where the total and the labels are right, the number of questions per lesson, and the number of pages where the score box sits alone at the foot of a page.
3. Check that the fix opened no new defect: the step 3 group of every lesson still stands on one page, no page holds an orphan at the foot, the steps are in order, the footers match the page numbers, the QR codes decode (28 of 28), the blank space table (the pages over 35 percent blank and their classes), the ink margins, the clipped and overlapping words, the characters, and the page flow.
4. Compare with the previous run of the same book: which findings closed, which stay, and which are new. The notes of the previous run are the baseline. Report the new counts with numbers.
5. Give the verdict: pass or fail, the blocking findings with their page numbers, the nonblocking findings, the confidence, and the retry recommendation.

## The output

Two files per book, named with the audited head sha:

- `measure/runs/primary_v2_look_20261020/look-judge-s9-adventure-<book>-<audited_head_sha>.json`, with the same schema as the previous run of that book (the keys: schema_version, role, track, phase, audited_head_sha, role_base_sha, phase_base_sha, head_note, route, run_id, mode, contract_applicability, criteria_source, inputs, gate_result, overall_verdict, summary, blocking_findings, nonblocking_findings, special_question, toc_cross_book_note, checks, commands, evidence, page_seen_table, changed_files, test_strategy_violations, live_contract_violations, prod_wiring_violations, route_parity_violations, questions_for_orchestrator, optional_decision_for_pm, confidence, retry_recommendation, status, facts_changed, route_to_green, ratings).
- `measure/runs/primary_v2_look_20261020/look-judge-s9-adventure-<book>-<audited_head_sha>.log`, the readable record: the header, the provenance, the method, the page-seen table, the criteria with the numbers, the findings, and the verdict.

Do not delete or overwrite the files of the previous run of the same book. Do not commit. Do not edit a product file.

## The Thai rule

This role reads the printed book, which holds Thai text. Quote no Thai text in the JSON or the log, and write no Thai in any file. The log of the previous run holds 0 Thai characters. Keep that.

## The delivery rule

No print order, no spend, no deploy, no database write, no dated line. The interior file stays held, with no date.

## The books

### Adventure 8.1 (A2)

- The delivered file: `~/Desktop/print-ready/Primary-Advantage-Adventure-8.1_PDFX-1a.pdf`. Read its SHA-256 and compare it with the line `delivered book` of `measure/runs/primary_v2_look_20261020/s9f3-adventure-8.1-manifest.txt`. If the two differ, stop and report.
- The Chrome book PDF (its text layer keeps the Thai tone marks): `~/Desktop/print-ready/primary-v2-look/s9f3-adventure-8.1/adventure-8.1-a2.pdf`.
- The look folder of this build: `~/.cache/s9f3-adventure-8.1-look` (247 page images at 80 dpi, the contact sheets in `sheets/`, the page index `page-index.tsv`, the page maps and `page-blank.tsv`). The folder `~/.cache/s9-adventure-8.1-look` holds the page images of the previous build.
- The 14 changed pages: 14, 31, 47, 62, 78, 93, 109, 124, 139, 154, 170, 186, 202, 218.
- The previous run of this book: `look-judge-s9-adventure-8.1-1e24154b.json` and `.log`. Its verdict is PASS, with 0 blocking findings and 86 pages of nonblocking findings. Its notes N1 to N12 are the baseline. Its N2 names the class F pages, the pages that hold the last question and the score box alone.
- The gate records: `measure/runs/primary_v2_look_20261020/s9f3-adventure-8.1-gates/`.

### Adventure 8.3 (A2)

- The delivered file: `~/Desktop/print-ready/Primary-Advantage-Adventure-8.3_PDFX-1a.pdf`. Read its SHA-256 and compare it with the line `delivered book` of `measure/runs/primary_v2_look_20261020/s9f3-adventure-8.3-manifest.txt`. If the two differ, stop and report.
- The Chrome book PDF: `~/Desktop/print-ready/primary-v2-look/s9f3-adventure-8.3/adventure-8.3-a2.pdf`.
- The look folder of this build: `~/.cache/s9f3-adventure-8.3-look` (249 page images). The folder `~/.cache/s9-adventure-8.3-look` holds the page images of the previous build.
- The 14 changed pages: 13, 30, 45, 61, 76, 91, 107, 123, 139, 155, 171, 188, 204, 221.
- The previous run of this book: `look-judge-s9-adventure-8.3-a7cb0487.json` and `.log`. Its verdict is PASS, with 0 blocking findings and 90 pages of nonblocking findings. Its notes N1 to N12 are the baseline. Its N12 names the 3 pages where the step 4 box stands alone.
- The gate records: `measure/runs/primary_v2_look_20261020/s9f3-adventure-8.3-gates/`.

### Adventure 9.2 (A2+)

- The delivered file: `~/Desktop/print-ready/Primary-Advantage-Adventure-9.2_PDFX-1a.pdf`. Read its SHA-256 and compare it with the line `delivered book` of `measure/runs/primary_v2_look_20261020/s9f3-adventure-9.2-manifest.txt`. If the two differ, stop and report.
- The Chrome book PDF: `~/Desktop/print-ready/primary-v2-look/s9f3-adventure-9.2/adventure-9.2-a2.pdf`.
- The look folder of this build: `~/.cache/s9f3-adventure-9.2-look` (252 page images). The folder `~/.cache/s9-adventure-9.2-look` holds the page images of the previous build.
- The 14 changed pages: 14, 30, 46, 62, 78, 95, 111, 127, 143, 160, 177, 193, 209, 224.
- The previous run of this book: `look-judge-s9-adventure-9.2-d370dd88.json` and `.log`. Its verdict is PASS, with 0 blocking findings and 99 pages of nonblocking findings. Its notes N1 to N12 are the baseline. Its N2 names the 7 class F pages, the pages that hold the last question and the score box alone, and its N12 names the 16 pages that hold a lone step box.
- The gate records: `measure/runs/primary_v2_look_20261020/s9f3-adventure-9.2-gates/`.

## The rules of the judge

- `measure/tracks/primary_v2_look_20261020/test-strategy.md`, the parts "Phase S9: Interiors of the other 10 Primary books" (gate S9-V10 and the white space decision of 2026-12-13), "Phase S9: fix round 2" (the decisions D-S9-8 to D-S9-18) and "Phase S9: fix round 3" (the decisions D-S9-19 to D-S9-26).
- The helper scripts of the judge: `measure/runs/primary_v2_look_20261020/look-judge-s9-*.py`, `look-judge-s9-render.sh`, `look-judge-s9-groups.py`, and the S6 helpers `look-judge-s6-*.py`. Run them with the new look folder and the new delivered file.
- Every heavy command runs in one wrapper: `HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash /home/daniebo/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c '<command>'`. Chrome uses `TMPDIR=/home/daniebo/.cache/tmp`.
