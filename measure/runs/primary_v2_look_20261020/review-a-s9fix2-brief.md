# The brief of Review A (correctness) of the S9 fix rounds 1 and 2

Track: primary_v2_look_20261020. Phase: Phase S9. Task: the review gate of the fix rounds, one pass.
Role: Review A (correctness). Mode: report-only. Route: outside the Red family and the Green family.

## What you audit

The fix rounds 1 and 2 of the chibi-quest print kit. One pass covers both rounds.

- The diff of `dashboard/lib/document-wrapper/chibi-quest-styles.ts` since `5604c9b7` (round 1: the badge fit, commit `160dc453`; round 2: the table of contents pins and the 17 mm guard, commit `d9a83b24`).
- The helper change of the shared per-book test helper `dashboard/__tests__/helpers/book-project-rows.ts` (commits `d631170d` for round 1 and `879b71a6` for round 2).
- The proof driver change: the check P21 in `measure/runs/primary_v2_look_20261020/proof-s5/checks-s6.py`, the loop of `s6-checks-run.sh`, and the record header (commits `7e2b1f31` and `361666fe`).
- The table of R22 in `measure/tracks/primary_v2_look_20261020/test-strategy.md`, the part "Phase S9: fix round 2 (the table of contents drops a lesson)".

Read that part of the strategy first. It holds the proved cause, the measurements, the fix, the rows, the mutants, the gates, and the decisions D-S9-8 to D-S9-12.

The files of the round:

| File | What it holds |
|---|---|
| `dashboard/lib/document-wrapper/chibi-quest-styles.ts` | the print kit of the chibi-quest look; round 1 at line 82 and 85, round 2 at lines 225 to 228 |
| `dashboard/__tests__/chibi-quest-toc-fit.test.ts` | the Red test file of round 2, rows R19 to R26 |
| `dashboard/__tests__/chibi-quest-badge-fit.test.ts` | the Red test file of round 1, rows R17 and R18 |
| `dashboard/__tests__/helpers/book-project-rows.ts` | the shared rows S9-R01 to S9-R16 |
| `measure/runs/primary_v2_look_20261020/proof-s5/checks-s6.py` | the proof driver with the check P21 |
| `measure/runs/primary_v2_look_20261020/proof-s5/s6-checks-run.sh` | the check loop |

## What you look for

1. **Correctness of the fix.** The pins copy values of the lesson style sheet, which the primary template joins late. Are the pinned values the values that sheet sets? Does the guard sit where the strategy says it sits? Is the classic print byte-identical?
2. **The table of R22.** The row predicts the table of contents of 11 books. Look for a case that the 11 books do not hold: a book whose list height is near the one-page limit, a digit scenario that the row does not read, a book of the 11 that the row reads with the wrong values.
3. **The helper change.** Row S9-R11 now allows a changed kit line when it matches `/badge|\.section-toc|table of contents/i`. Does that pattern let a wrong change through? Does row S9-R15 still hold the helper?
4. **The proof driver.** Does the check P21 fail when it must, and pass when it must? Does it compare the printed numbers with the lesson start pages? Is the loop of `s6-checks-run.sh` and the record header in step with the driver?
5. **The test meaning.** Do rows R19 to R26 read the artifact they claim to read, and do the live rows R22 and R23 hold the real wrapper and the real Chrome? Do the mutants M52 to M64 kill the rows they name?

## The rules

- Report-only. You change no file, and you commit nothing.
- Every heavy command runs in ONE heavy-run wrapper, never nested: `HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash /home/daniebo/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c '<command>'`, with `TMPDIR=/home/daniebo/.cache/tmp`. A layout of many pages is slow: use the heavy wrapper and wait.
- The Thai rule: your model family is not Claude. The packages hold Thai text. Run the Thai filter `measure/runs/primary_v2_look_20261020/proof-s5/thai-filter.py` first, before any read of a package, and read the packages only through the filtered copies. Your two files hold 0 Thai characters.
- No print order, no spend, no deploy, no database write, no dated line.
- The delivery files stay held, with no date.

## The output

Two files, named with the audited head sha:

- `measure/runs/primary_v2_look_20261020/review-a-s9fix2-<audited_head_sha>.json`, with the schema of the last Review A of this track (`review-a-s8-bbe3d68f.json`): schema_version, role, track, phase, baseline_sha, phase_base_sha, role_base_sha, audited_head_sha, status, summary, blocking_findings, nonblocking_findings, evidence, commands, changed_files, test_strategy_violations, live_contract_violations, prod_wiring_violations, route_parity_violations, retry_recommendation, confidence, route, ratings.
- `measure/runs/primary_v2_look_20261020/review-a-s9fix2-<audited_head_sha>.log`, the readable record.

The audited head sha is the HEAD you read. If the HEAD moves while you work, say so in the summary and in the log, and name both shas.

The Green role of round 2 runs its mutant sweep while you work and writes its log `measure/runs/primary_v2_look_20261020/jr-green-s9fix2-<kit commit sha>.log`. If that file exists when you finish, read it and put its mutant table in your evidence. If it does not exist yet, say that the mutant evidence was pending at the time of your audit, and name the file you looked for.

Reply with the verdict, the blocking findings, the nonblocking findings, the confidence, and the retry recommendation.
