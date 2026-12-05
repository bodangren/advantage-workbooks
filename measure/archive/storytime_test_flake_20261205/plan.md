# Implementation Plan: Storytime test flake, the transient capture retry

## Light gates (PM card of 2026-12-05 02:35: "Lightest gates")

- One Red test reproduces the fault in the full suite. One Green round lands the cause fix that the coder validated.
- The full suite passes twice in a row.
- One review pass covers Reviews A, B, and C, as the phase needs, in one pass. No further review round follows.
- Only a wrong-output finding blocks the phase. All other findings go to `measure/tech-debt.md`.
- The phase keeps its manual verification task.
- Inner loops run `npx vitest run --changed <role_base_sha>` in `dashboard/`. Gates run the full suite.
- A test that reads a file with `fs` is not tracked by `--changed`. Name that test file in the command.
- A role of this track never pushes. The push waits for the publication gate of the PM.

## Gate commands (orchestrator environment)

Source: `spec.md` (Functional Requirements and Acceptance Criteria). Each row names its own folder: `repo root`, or `cd dashboard`.

- Run each command in ONE heavy-run wrapper: `HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=3000 bash ~/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c "<cmd>"`. Never nest wrappers.
- Set `TMPDIR=/home/daniebo/.cache/tmp`. Ghostscript runs with `TMPDIR=/tmp`.
- No count is pinned in this plan. A count in a log is evidence, not a gate value.
- `phase_base_sha` is the parent of the first commit of this track. The orchestrator runs `git rev-parse HEAD` before the base task and before any file outside `measure/` changes. It writes the value into the phase heading as `[phase_base_sha: <sha>]`.

| Name | Value |
|---|---|
| `RED_TEST_COMMAND` | `cd dashboard && CI=true npx vitest run __tests__/storytime-package-render-retry.test.ts --maxWorkers=1`. At the Red base, the file fails on the missing seam exports of `spec.md`. |
| `GREEN_TEST_COMMAND` | The same command as the `RED_TEST_COMMAND`. |
| `PROJECT_TESTS` | `cd dashboard && CI=true npx vitest run`. The full suite in ONE run. No filter, no `--changed`, no `--exclude`. The gate of this track runs it twice in a row, and both runs exit 0. `TMPDIR` is `/tmp` or `~/.cache/tmp`. Never split the run. |
| `PROJECT_TSC` | `cd dashboard && npx tsc --noEmit`. Exit 0. |
| `PROJECT_LINT` | `cd dashboard && npm run lint`. The gate: the problem list equals the base list of `spec.md` F13 (6 problems, 2 errors and 4 warnings, in 4 files), and `cd dashboard && npx eslint scripts/storytime/set-family-pictures.ts __tests__/storytime-package-render-retry.test.ts --max-warnings 0` exits 0. The scoped command names `.ts` paths only. |
| `THAI_GREP` | Repo root, after the phase commit (before it, add `--cached` and drop `HEAD`). `LC_ALL=C.UTF-8 git grep -n -I -P '[\x{0E00}-\x{0E7F}]' HEAD -- dashboard/scripts/storytime/set-family-pictures.ts dashboard/__tests__/storytime-package-render-retry.test.ts measure/tracks/storytime_test_flake_20261205 measure/tech-debt.md measure/lessons-learned.md`. Pass: exit 1 and no output. A path that does not exist yet is not an error. **Control:** the same command with `-c` on `dashboard/templates/primary_template.html` prints a count of 1 or more. |

UX and rules:

- Stage by explicit path. Never stage `dashboard/AGENTS.md`, `dashboard/raw.json`, `--help`, `-.png`, `measure/runs/primary_v2_look_20261020/`, `measure/runs/storytime_*`, `measure/runs/green-s5g7-manifest.txt`, `video/`, or a file of another track.
- The Red test file does not change between the Red commit and the Green commit.
- The two Storytime test files change by no byte in this track.
- The track adds no npm dependency.
- The review pass reads the changed file and the Red test. Review A covers the correctness of the retry, Review B stays narrow (this track has no auth, no user input, and no network write), and Review C covers the API contract of the renderer.
- A log holds labels, counts, hashes, and exit codes. It holds no lesson text.

## Phase 1: The transient capture retry [phase_base_sha: 9166eab4f2cd275c3cd52b66e7d913c394e63282]

- [x] Task: Record the base. Route: any. Evidence: base 9166eab4f2cd275c3cd52b66e7d913c394e63282; `npm run lint` exit 1 with 6 problems (2 errors, 4 warnings) in 4 files (`__tests__/plan-level-bank-5-9.test.ts` 7:58 unused-vars LEVEL_BOOKS; `__tests__/quest-cover-template.test.ts` 1710:15 unused-vars quest; `app/review/sheet/[book]/page.tsx` 55:19 unused eslint-disable; `vitest-jest-dom.d.ts` 7:13 no-empty-object-type, 7:25 unused-vars T, 7:59 no-explicit-any); full-suite exit and counts in the Phase 1 log; `git diff --stat <phase_base_sha> -- dashboard/__tests__/storytime-package-family.test.ts dashboard/__tests__/storytime-package-raster.test.ts` prints nothing.
- [x] Task: Write the Red test in the NEW file `dashboard/__tests__/storytime-package-render-retry.test.ts`. Route: any. The two existing Storytime test files stay byte-equal. The test needs three names from the Green side, and they are the seam of `spec.md`, section "The Red test seam": the type `FamilyCardCapture`, the function `renderFamilyCardJpegOnce`, and the function `renderFamilyCardJpegWithCapture`. Keep the seam small. The test injects a capture step, so it needs no clock control and no timing luck. Rows: (1) a capture that raises `page.screenshot: Protocol error (Page.captureScreenshot): Unable to capture screenshot` on its first call and takes the real screenshot after that; the call resolves, and the JPEG is a progressive sRGB JPEG of 800 x 800 pixels. (2) The bytes of `renderFamilyCardJpegWithCapture(source, flaky)` equal the bytes of `renderFamilyCardJpegOnce(source)`. (3) A capture that raises a non-transient error, for example an error that names a missing source file; the call rejects with that message, and the capture was called once. (4) A capture that always raises the protocol error; the call rejects, and the capture was called at most 4 times. At the Red base the file fails on the missing seam exports. Red SHA: 48c3b0b68b6eec9fd8a3599afdab79d0c1dc7596.
- [x] Task: Green. Route: any. Land the validated fix in `dashboard/scripts/storytime/set-family-pictures.ts`. Its first hunk adds `RENDER_ATTEMPTS = 4` and `RENDER_RETRY_DELAY_MS = 500` after `PAGE_TIMEOUT_MS`. Its second hunk replaces the body of `renderFamilyCardJpeg` with the three parts of `spec.md` F9: the helper `isTransientRenderError(error)`, the renamed `renderFamilyCardJpegOnce(source)` with the settle line of requirement (d), and the new exported `renderFamilyCardJpeg(source)` wrapper. Add the seam of `spec.md`: the type `FamilyCardCapture`, the export `renderFamilyCardJpegOnce`, and the export `renderFamilyCardJpegWithCapture`. Keep the exported API of `renderFamilyCardJpeg` unchanged: the name, the one argument, and the return type stay as they are. The retry runs up to 4 times with a fresh browser each time. The wait between two tries is 500 ms times the attempt number. A non-transient error is rethrown at once. Run the `RED_TEST_COMMAND`, which is the `GREEN_TEST_COMMAND`, and run `PROJECT_TSC`. Code SHA: 3e8a9d9216eca61d716754458f219f8c07e85f7f. `GREEN_TEST_COMMAND` exit 0; `PROJECT_TSC` exit 0; scoped eslint exit 0.
- [x] Task: The gate. Route: any. Run `GREEN_TEST_COMMAND` (exit 0). Run `PROJECT_TESTS` twice in a row in heavy-runs (exit 0 both). Run `PROJECT_TSC` (exit 0). Run `PROJECT_LINT` (the problem list equals the base list, and the scoped eslint exits 0 with `--max-warnings 0`). Run `THAI_GREP` (clean, with its control). Confirm that the two Storytime test files show no diff from the base. Write the labels into the Phase 1 log. Evidence: code SHA 3e8a9d9216eca61d716754458f219f8c07e85f7f; `GREEN_TEST_COMMAND` exit 0; `PROJECT_TESTS` run 1 and run 2 both exit 0; `PROJECT_TSC` exit 0; `PROJECT_LINT` equals the base list and the scoped eslint exits 0 with `--max-warnings 0`; `THAI_GREP` clean with its control; the two Storytime test files show no diff from the base; the capture fault did not appear. Counts are in the Phase 1 log.
- [x] Task: Measure — User Manual Verification 'Phase 1: The transient capture retry' (protocol in `measure/workflow.md`). Record the `GREEN_TEST_COMMAND` exit, the two `PROJECT_TESTS` exits, the `PROJECT_TSC` exit, the `PROJECT_LINT` result, the `THAI_GREP` result, and the review pass result by log path. Evidence (commit 863ecd73): `measure/runs/storytime_test_flake_20261205/jr-green-p1-443cbd76.log` labels: `GREEN_TEST_COMMAND` exit 0, 4 tests passed, 0 skipped; `PROJECT_TESTS` run 1 exit 0 and run 2 exit 0, 246 files and 4452 tests each, the capture fault appeared in neither; `PROJECT_TSC` exit 0; `PROJECT_LINT` equals the base list of 6 problems in 4 files and the scoped eslint exit 0; `THAI_GREP` clean with its control; the Red test file byte-equal to 48c3b0b6 and the two older Storytime test files byte-equal to the base; the product file equal to 3e8a9d92. Review: `measure/runs/storytime_test_flake_20261205/review-a-p1-863ecd73.json` PASS. Human-visible check: the capture fault no longer breaks the full suite, and the render still produces the same JPEG bytes. Commit 863ecd7
