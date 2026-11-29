# Plan: Test suite health, one TMPDIR for the whole dashboard suite (light card)

Scope: make the full dashboard suite pass in one run with one TMPDIR setting, and clear the 3 known failures. Light card: no spec, no review, no role gates.

## Why

Orchestrator decision 2026-11-29, Daniel's rule of 2026-11-27: tooling first.

The full dashboard suite (Vitest 5.1.2, 3690 tests) passes only with a split. The PDF/X print tests need TMPDIR=/tmp, because Ghostscript fails to write its temp file under /home/daniebo/.cache/tmp. The F9 git-worktree tests (storytime-unit2-phase4, -r7, -scope) fail under /tmp (tmpfs with a user quota: "spawnSync git ENOBUFS" or EDQUOT) and pass with the cache TMPDIR. Seven cover tests (quest-cover-build, storytime-print-covers-16books, storytime-print-covers-16books-adversarial, storytime-print-covers-adversarial) failed with a Chrome launch error under the cache TMPDIR. Three tests fail on both Vitest 4.1 and 5.1: constants.test.ts (the Adventures 1.0 option) and origins-thai-support.test.ts (2 schema failures, logged in measure/tech-debt-archive.md line 11 since 2026-09-30). Every gate needed two runs and a manual reading.

## Phase 1

- [x] Task 1: one TMPDIR for the whole suite.
  - Result: commit c8bffd14. One full-suite run passes under TMPDIR=/home/daniebo/.cache/tmp and under the default /tmp. Each run: 201 files, 3702 tests, 0 fail, exit 0 (`full-run-1-tail.txt`, `full-run-2-tail.txt`).
  - Cause 1, Ghostscript: the AppArmor profile `/etc/apparmor.d/gs` lets gs create files only under /tmp and /var/tmp. strace showed `openat(".../.cache/tmp/gs_xxAGov") = EACCES`. `--permit-file-write` and `-dNOSAFER` did not help. Fix: new `ghostscriptEnv()` in `lib/print/pdfx.ts` sets TMPDIR=/tmp. `scripts/print/make-pdfx.ts` (2 gs calls) and the 3 direct gs calls in `storytime-print-student-book.test.ts` use it. Production change: only the env of the gs child process in make-pdfx.ts.
  - Cause 2, F9 worktree tests: `git worktree add` checks out 13,561 files. /tmp is a tmpfs with `usrquota` and 7 GB used. The checkout failed with "unable to write file", and the error output caused ENOBUFS. Fix: new `__tests__/fixtures/disk-temp-dir.ts` (`makeDiskTempDir`, folder `~/.cache/workbooks-test-disk`, override `WORKBOOKS_TEST_DISK_TMP`). Used by `storytime-unit2-phase4` and `storytime-unit2-r7`.
  - Cause 3, Chrome in the cover tests: Chrome made `<TMPDIR>/<private tmp>/com.google.Chrome.XXXXXX/SingletonSocket` and the path was 112 characters. Unix sockets allow 107. The private TMPDIR of `quest-cover-build.test.ts` had a long label name. Fix: `privateTmp` now uses a 3-character label prefix. Under /tmp the path was short enough, so only the cache TMPDIR failed.
  - Note: the cover tests also check that they run under `heavy-run.sh`. A run outside it fails 25 cover tests with "Run ... only through heavy-run.sh". That is a rule, not a defect.
  - Note: `storytime-print-covers-16books` R6 failed once with a Chrome screenshot protocol error under load. It passed in both full runs.
- [x] Task 2: constants.test.ts Adventures 1.0.
  - Result: commit 9e0fe6f2. The test was stale. Commit ec1e81f8 (2026-04-21) replaced the old catalogue (Adventures, Phonics, Starters, Movers, Flyers) with Origins, Quest, Adventure, Hero, Legend. The constant is current. The test now checks Origins level 1 (A0) and the no-duplicate case with the same level. 4 of 4 pass.
- [x] Task 3: origins-thai-support, 2 failures.
  - Result: commit 49a81c47. No Thai text changed. The failure was `article_image_url`: 26 lessons in `primary/origins-2-a0` and `primary/origins-3.1-a0` hold a list of bucket URLs, and `WorkbookLessonSchema` allowed only a string (`origins-thai-support-diag.txt`). The renderer reads the list as legacy images (commit 99ab6110). The schema was stale. Fix: `z.union([z.string(), z.array(z.string())]).optional()` and one type guard in `app/projects/[projectId]/lessons/[lessonId]/page.tsx`. Both tests pass. No data file changed.
- [x] Task 4: the full suite passes in ONE run, tsc and lint exit 0.
  - Evidence: before, 3690 tests: 3685 pass, 5 fail, and a split of two TMPDIR runs. After, 3702 tests, 201 files, 0 fail, in one run: TMPDIR=cache (1041 s) and TMPDIR=/tmp (1221 s). `npx tsc --noEmit` exit 0. eslint on the changed files exit 0, 0 warnings. AGENTS.md "## Tests" has a new Temp dir line (commit b4d47354).
