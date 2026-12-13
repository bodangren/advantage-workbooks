# The brief of the second Review A pass of the S9 fix rounds (the remediation)

Track: primary_v2_look_20261020. Phase: Phase S9, fix round 2. Task: S9.F2.3 (the proof tools).
Role: Review A (correctness). Mode: report-only. Route: outside the Red family and the Green family.
This pass audits the remediation of the first pass.

## What the first pass found

The first Review A pass of the fix rounds 1 and 2 returned FAIL. Its report is
`measure/runs/primary_v2_look_20261020/review-a-s9fix2-f80e8c3e.json` and `.log` (route
`openai/gpt-6.3-astra#high`). Read it first. It holds 3 blocking findings and 4 notes:

- F1 (blocker): `proof-s5/s9-fix2-toc-text.py` returned 0 for two missing PDFs, a missing tracker, and a
  lost or extra final page.
- F2 (blocker): `proof-s5/s6-checks-run.sh` and `proof-s5/s9-fix2-rebuild.sh` discarded failed stages.
- F3 (blocker): `proof-s5/s6-v06-v13-recheck.py` accepted zero lesson files with a matching delivery
  digest, and the V07 loop of `proof-s5/s6-pipeline.sh` accepted zero conversions.
- F4 (note): row S9-R11 of the test helper permits an unrelated CSS change.
- F5 (note): row S9-R17 accepts `.badge-other` and `flex-shrink: 0.5`.
- F6 (note): `proof-s5/s9-compare-look.py` returned 0 for empty or differing inputs.
- F7 (note): `test-strategy.md` line 1373 named 20 checks for gate S9-V08.

## What changed since the first pass

1. The Green B lane fixed F1, F2, F3 and F6 in the six proof files. Its log is
   `measure/runs/primary_v2_look_20261020/jr-green-s9fix2-remediation-<head_sha>.log`, and its commit
   is named in the plan of the track. The brief of the remediation is
   `measure/runs/primary_v2_look_20261020/green-b-review-a-remediation-brief.md`. It holds the required
   behaviour of each file and the negative fixture of every finding.
2. The orchestrator fixed F7 in `measure/tracks/primary_v2_look_20261020/test-strategy.md`: gate S9-V08
   now reads P1 to P21 and `checks run 21, failures 0`.
3. The orchestrator decided D-S9-13: the notes F4 and F5 stay open. The audited diff holds no unrelated
   rule, so the two rows of the test helper stay as they are. The remediation changed the proof files
   only.
4. The proof tools ran on the real build of Quest 6.2 and on the three books. The records are in
   `measure/runs/primary_v2_look_20261020/s9-fix2-quest-6.2-gates/` and in the plan of the track.
5. The plan holds the decision D-S9-14: the gate F2-G7 passes on the text order only, because two
   of the 237 compared pages hold the same words in a different order of the text layer. The tool was
   not edited and still exits 1. The plan holds the decision D-S9-13: the notes F4 and F5 stay open.
6. The look judge of the round 2 book runs and its report names the state of B1 and B2. Its files are
   `measure/runs/primary_v2_look_20261020/look-judge-s9-quest-6.2-<head_sha>.json` and `.log`.

## What you audit

- The diff of the six proof files since the first pass: `s9-fix2-toc-text.py`, `s6-checks-run.sh`,
  `s9-fix2-rebuild.sh`, `s6-v06-v13-recheck.py`, `s6-pipeline.sh`, `s9-compare-look.py`.
- The remediation log and its fixture table. Run the fixtures yourself where the test is cheap.
- The state of the four findings. For each one, state whether it is closed, partly closed or open, with
  the file and the line that proves it.
- Whether the fixes break the real gate. The gate F2-G7 must still read the real pair as it reads
  now: 237 pages compared, 2 differing (pages 61 and 92), exit 1. The decision D-S9-14 of the plan
  rules the gate as passed on the text order only, because both pages hold the same words in a
  different order of the text layer (133 and 178 tokens in both, the same sorted digest, 15 and 19
  tokens with Thai characters in both, and 393 and 379 differing pixels at 100 dpi, which is the 100
  to 400 range that the strategy gives for a one-page shift). The tool must not be weakened to return
  0, and the exit code must not change. The gate F2-G6 must still pass on the two books of the round
  1 baselines (227 of 227 and 238 of 238 equal pages). The check loop must still run P1 to P21 and
  write the record, and every check must exit 0.
- The manifests of the three books: they are rewritten at the new head (gate F2-G9), and every
  delivery file stays held, with no date, and no print order.
- The strategy: gate S9-V08 (the check count), the decisions D-S9-8 to D-S9-13, and the plan lines of
  the track.
- The three delivery files: they stay held, with no date, and no print order.

## The rules

- Report-only. You change no file, and you commit nothing.
- Every heavy command runs in ONE heavy-run wrapper, never nested:
  `HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash /home/daniebo/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c '<command>'`,
  with `TMPDIR=/home/daniebo/.cache/tmp`. A layout of many pages is slow: use the heavy wrapper and wait.
- The Thai rule: your model family is not Claude. The packages hold Thai text. Run the Thai filter
  `measure/runs/primary_v2_look_20261020/proof-s5/thai-filter.py` first, before any read of a package,
  and read the packages only through the filtered copies. Your two files hold 0 Thai characters.
- No print order, no spend, no deploy, no database write, no dated line.
- The delivery files stay held, with no date.

## The output

Two files, named with the audited head sha:

- `measure/runs/primary_v2_look_20261020/review-a-s9fix2-pass2-<audited_head_sha>.json`, with the schema
  of the first pass: schema_version, role, track, phase, baseline_sha, phase_base_sha, role_base_sha,
  audited_head_sha, status, summary, blocking_findings, nonblocking_findings, evidence, commands,
  changed_files, test_strategy_violations, live_contract_violations, prod_wiring_violations,
  route_parity_violations, retry_recommendation, confidence, route, ratings.
- `measure/runs/primary_v2_look_20261020/review-a-s9fix2-pass2-<audited_head_sha>.log`, the readable
  record: the header, the provenance, the state of each of the seven findings, the new findings, and the
  verdict.

Do not delete the files of the first pass. If the HEAD moves while you work, say so in the summary and in
the log, and name both shas.

Reply with the verdict, the state of the seven findings, the new findings, the confidence, and the retry
recommendation.
