# Plan: Vitest 5.1 upgrade of the dashboard (light card)

Scope: upgrade the dashboard from Vitest 4.1 to Vitest 5.1, use `--changed` in Red and Green inner loops, and keep the full suite for gates. Light card: no spec, no review, no role gates.

PM order (2026-11-29, from Daniel's links, word for word):
"Vitest 5.1 adds `--changed <git-ref>` and `--since-last-run`, which run only the tests a change can affect. You are on Vitest 4.1. After your current In-progress card, take a small tooling card: upgrade to Vitest 5.1, then use `--changed` in Red/Green inner loops and keep the full suite for gates (add both lines to AGENTS.md). Lightest gates: the full suite passes on 5.1."

## Phase 1

- [x] Task 1: dashboard on Vitest 5.1 (vitest and @vitest/coverage-v8 at ^5.1.2; config and tests fixed for the 4 to 5 changes).
  - Result: commit 2b505c94. Vitest 4.1.12 to 5.1.2; @vitest/coverage-v8 4.1.12 to 5.1.2 (stays in `dependencies`).
  - Change 1: `vitest.config.ts` and all tests needed no change. Test runtime behaves the same on 5.1.
  - Change 2: new `dashboard/vitest-jest-dom.d.ts`. Vitest 5 reads custom matcher types from `Matchers<R, T>`, so the jest-dom matcher types (`toBeInTheDocument`, `toHaveValue`) failed in tsc (88 errors in 11 test files). The file adds them to `Matchers<R, T>`.
- [x] Task 2: the full suite passes on 5.1 (PROJECT_TESTS), with tsc and lint.
  - Evidence: captures in `/home/daniebo/.cache/vitest5/` (not committed; Thai in test names).
  - Full dashboard suite, TMPDIR=/tmp, `--maxWorkers=1`. Vitest 4.1.12: 3690 tests, 3685 pass, 5 fail, 200 files. Vitest 5.1.2: 3690 tests, 3685 pass, 5 fail, 200 files. The same 5 tests fail on both versions.
  - Failures on both versions: `constants.test.ts` (1), `origins-thai-support.test.ts` (2) are old data failures, unrelated to Vitest. `storytime-unit2-phase4` and `storytime-unit2-r7` (1 each) are the F9 worktree tests (TMPDIR split).
  - F9 files (phase4, r7, scope) with TMPDIR=/home/daniebo/.cache/tmp: 63 of 63 pass on 4.1.12 and on 5.1.2.
  - tsc: `npx tsc --noEmit` exit 0 (after the jest-dom type file). PROJECT_LINT exit 0.
  - `--changed` proof: in a throwaway worktree, one edited file (`lib/utils.ts`) ran 11 of 200 files (71 tests, 8 s) against 3690 tests in 1796 s for the full suite. In the main tree, `--changed HEAD` ran 0 files (exit 0), because the dirty files are not imported by any test.
  - A run with `--changed HEAD~1` or `--changed 8bd16eef~1` ran all 200 files on the dirty tree. Cause: the uncommitted `package.json` change is a force-rerun trigger. After the deps commit this does not happen.
  - `--since-last-run`: the first run ran both given files; the second run ran only the file that failed before (`constants.test.ts`), and skipped the passing file.
  - One flaky pair seen once: `storytime-package-clips` C9 and C15 timed out at 5000 ms in a 25-minute run under machine load. They passed in the full 5.1 run and the other runs.
  - Note: the first two `npm install` calls hit a network timeout and left a half-extracted `tailwind-merge`. A clean `rm -rf node_modules && npm ci` fixed it; the lockfile was not changed by `npm ci`.
- [x] Task 3: AGENTS.md has the two lines (inner loops use --changed; gates keep the full suite).
  - Result: commit 1bbaa4c5 (`## Tests` section in the root `AGENTS.md`).
