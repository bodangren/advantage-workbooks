# The brief of the look judge run of the S9 fix round 2 (gate S9-V10, task S9.F2.4)

Track: primary_v2_look_20261020. Phase: Phase S9, fix round 2. Book: Quest 6.2 A1+.
Route: claude-agent/sonnet#xhigh. Mode: report-only. No commit, no product file, no spend, no deploy, no database write, no dated line.

## What the previous judge found (run 10770, file look-judge-s9-quest-6.2-14b295a6.json)

- B1 [Blocker] Page 2, the table of contents: 13 entries print, the entry of lesson 14, "A Stamp for Aunt Sue" (start page 203), is missing.
- B2 [Minor, ruled blocking] Page 20, the lesson 2 start page: the chips print as two-line pills. Fixed by the fix round 1 (kit commit 160dc453).
- Nonblocking: N1 (77 pages over 35 percent blank), N2 (13 pages with the last question and the score box alone), N3 (title page band), N4 (certificate border), N5 (the table of contents lists lessons only), N6 (text layer ligatures), N7 (the table of contents layout).

## What changed since that run

Two kit commits on dashboard/lib/document-wrapper/chibi-quest-styles.ts (the chibi-quest print kit):

1. Round 1, commit 160dc453: `white-space: nowrap` on `.look-chibi-quest .badge` and `flex-shrink: 0` on `.look-chibi-quest .level-badges`. The chips print on one line.
2. Round 2, the commit of the Green role of this round: one block after the rule `.look-chibi-quest h2.section-header`:

```css
/* The table of contents is paged before the lesson style sheet joins the document: pin the values that sheet sets later, and keep a guard for page numbers that grow. */
.look-chibi-quest .section-toc { line-height: 1.65; }
.look-chibi-quest .section-toc h2.section-header { margin-top: 0; margin-bottom: 16px; }
.look-chibi-quest .section-toc ul.toc-list { margin: 0; padding-bottom: 17mm; }
```

The cause of B1 (proved in measure/tracks/primary_v2_look_20261020/test-strategy.md, the part "Phase S9: fix round 2"): Paged.js lays out the table of contents page before the lesson style sheet joins the document, so the line height and the margins of the front matter change after the page is laid out, and the last entry falls out of the page. The pins copy the final values of the lesson sheet. The 17 mm guard moves the split point up, so a long list divides at layout time, before the page numbers grow.

Expected result: the table of contents of Quest 6.2 prints on two pages. The build of this round measured 12 entries on page 2 and 2 entries on page 3, the tracker is on page 4, lesson 1 starts on page 5, and the book has 240 pages. Decision D-S9-11: 9 of the 10 S9 books print the table of contents on two pages; the second page holds 1 to 3 entries. The PM accepts that as the default. The second page and its blank space are a note with numbers, not a defect, unless you find a defect of its own.

## The files you judge

- The delivered file: `~/Desktop/print-ready/Primary-Advantage-Quest-6.2_PDFX-1a.pdf`. It is the fixed book. Read its SHA-256 and compare it with the line `delivered book` of `measure/runs/primary_v2_look_20261020/s9-quest-6.2-manifest.txt`. If the two differ, stop and report.
- The Chrome book PDF (its text layer keeps the Thai tone marks): `~/Desktop/print-ready/primary-v2-look/s9-quest-6.2/quest-6.2-a1.pdf`.
- The look folder of this build: `~/.cache/s9-quest-6.2-look` (240 page images at 80 dpi, 8 contact sheets in `sheets/`, the page index `page-index.tsv`, the page maps and `page-blank.tsv`). The folder `~/.cache/s9-fix2-quest-6.2-look` holds the same 240 page images (the same digests) and no blank table. Use either for the page look.
- The helper scripts of the judge: `measure/runs/primary_v2_look_20261020/look-judge-s9-*.py`, `look-judge-s9-render.sh`, `look-judge-s9-groups.py`, and the S6 helpers `look-judge-s6-*.py`. Run them with the new look folder and the new delivered file. The previous run (round 1, 239 pages) used the folder that is now `~/.cache/s9-quest-6.2-look`; that folder was renamed to `~/.cache/s9-quest-6.2-look-fix1` and it still holds the 239 pages of round 1. The round 2 build is in `~/.cache/s9-quest-6.2-look`.
- The rules: `measure/tracks/primary_v2_look_20261020/test-strategy.md`, the parts "Phase S9: Interiors of the other 10 Primary books" (gate S9-V10 and the white space decision of 2026-12-13) and "Phase S9: fix round 2 (the table of contents drops a lesson)" (the decisions D-S9-8 to D-S9-12 and gate F2-G8).
- The previous judge files, as the method and the baseline: `look-judge-s9-quest-6.2-14b295a6.json` and `.log`.

## What to do

1. Look at every page of the book. The book has 240 pages. Use the contact sheets, fresh rasters at 120 dpi, zoom views, triple views, and group views of the same page type of the 14 lessons, as the previous run did. The page-seen table must cover 240 of 240 pages with no page left unseen.
2. Check B1: the table of contents prints one line for each of the 14 lessons, the entry numbers run 1 to 14 once each in order, and every printed page number equals the start page of that lesson. Give the count of the entries per table of contents page and the page of the tracker.
3. Check B2: the chips of every lesson start page print on one line. Give the count of the lesson start pages with a two-line chip.
4. Report the shift: the tracker page, the first lesson start page, the last page, the page count, and the lesson ranges.
5. Check that the fix did not open a new defect: the step 3 group of every lesson still sits on one page, no page holds an orphan at the foot, the steps are in order, the footers match the page numbers, the QR codes decode (28 of 28), the blank space table (the pages over 35 percent blank and their classes), the ink margins, the clipped and overlapping words, the characters, and the page flow.
6. Compare with the previous run: which findings closed, which stay, and which are new. The previous nonblocking notes N1 to N7 stand as a baseline; report the new counts with numbers.
7. Give the verdict: pass or fail, the blocking findings with their page numbers, the nonblocking findings, the confidence, and the retry recommendation.

## The output

Two files, named with the audited head sha:

- `measure/runs/primary_v2_look_20261020/look-judge-s9-quest-6.2-<audited_head_sha>.json`, with the same schema as the previous run (the keys: schema_version, role, track, phase, audited_head_sha, role_base_sha, phase_base_sha, head_note, route, run_id, mode, contract_applicability, criteria_source, inputs, gate_result, overall_verdict, summary, blocking_findings, nonblocking_findings, special_question, toc_cross_book_note, checks, commands, evidence, page_seen_table, changed_files, test_strategy_violations, live_contract_violations, prod_wiring_violations, route_parity_violations, questions_for_orchestrator, optional_decision_for_pm, confidence, retry_recommendation, status, facts_changed, route_to_green, ratings).
- `measure/runs/primary_v2_look_20261020/look-judge-s9-quest-6.2-<audited_head_sha>.log`, the readable record: the header, the provenance, the method, the page-seen table, the criteria with the numbers, the findings, and the verdict.

Do not delete or overwrite the files of run 10770. Do not commit. Do not edit a product file.

## The Thai rule

This role reads the printed book, which holds Thai text. Quote no Thai text in the JSON or the log, and write no Thai in any file. The log of the previous run holds 0 Thai characters. Keep that.

## The delivery rule

No print order, no spend, no deploy, no database write, no dated line. The interior file stays held, with no date.
