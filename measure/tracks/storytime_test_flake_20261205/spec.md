# Track: Storytime test flake, the transient capture retry

Author: minimax-cn-coding-plan/MiniMax-M3.1-Flash, track setup, 2026-12-05. Source: PM card of 2026-12-05 02:35 (resent 04:05).

## Overview

The full dashboard suite fails at random. One test fails with a Playwright protocol error: `page.screenshot: Protocol error (Page.captureScreenshot): Unable to capture screenshot`. The failing row moves between runs. It is R2-15 in one test file and R1-7 in another. Each file passes when it runs alone.

The cause sits in one function. `renderFamilyCardJpeg` starts one Google Chrome per render. It takes one clipped screenshot and has no retry. Under load the capture fails, and the fault reaches the test. This track adds a bounded retry for that fault. The rendered JPEG bytes stay the same. No Storytime content changes.

## Facts and sources

Each fact has a source. The coder who found the cause changed no file. The findings sit in the PM card.

| Id | Fact | Source |
|---|---|---|
| F1 | The full-suite run `cd dashboard && CI=true npx vitest run` (no filter) fails on one test with `page.screenshot: Protocol error (Page.captureScreenshot): Unable to capture screenshot`. The failing row moves between runs: R2-15 in `dashboard/__tests__/storytime-package-family.test.ts` and R1-7 in `dashboard/__tests__/storytime-package-raster.test.ts`. Each file passes alone. The fault appeared on 2026-12-04 and on 2026-12-05. One run passed with exit 0 (244 files, 4439 tests). | PM card of 2026-12-05 02:35, coder findings |
| F2 | `renderFamilyCardJpeg` starts one Google Chrome per render. It takes one clipped screenshot. It has no retry. | `dashboard/scripts/storytime/set-family-pictures.ts:385` (the function), `:391` (the launch), `:400` (the screenshot) |
| F3 | The page waits for `document.fonts.ready` and takes the screenshot right after it. The capture has no settle step. | `dashboard/scripts/storytime/set-family-pictures.ts:399-403` |
| F4 | R2-15 is the row "the live run of the color patches of week 3 writes seven pictures". | `dashboard/__tests__/storytime-package-family.test.ts:1479` |
| F5 | R1-7 has four rows: the patch of red, the patch of purple, the card of one, the card of ten. | `dashboard/__tests__/storytime-package-raster.test.ts:490`, `:495`, `:500`, `:505` |
| F6 | Only the two named test files call the live renderer. The other callers pass a fake renderer (`render: fakeRender`) or they use a PNG source and the `encodePngSource` path. | `dashboard/__tests__/storytime-package-family.test.ts:768`; `dashboard/scripts/storytime/set-family-pictures.ts:551-556`; coder grep of 2026-12-05 |
| F7 | Measured evidence: the two files together gave 1 failed and 48 passed, with the exact protocol error on R2-15. The raster file alone failed 3 of 15 once, then passed 15 of 15. 10 sequential direct renders passed 10 of 10. 4-way concurrent renders failed 1 of 12 with the same error. With an inline retry wrapper (4 attempts, no repository change) 20 of 20 concurrent renders passed. Every render gave byte-identical output of 12495 bytes. | PM card of 2026-12-05 02:35, coder findings |
| F8 | The validated fix touches one file only: `dashboard/scripts/storytime/set-family-pictures.ts`. Its first hunk adds `RENDER_ATTEMPTS = 4` and `RENDER_RETRY_DELAY_MS = 500` after `PAGE_TIMEOUT_MS`. Its second hunk splits the function into three parts. | PM card of 2026-12-05 02:35, coder findings; the constant at `dashboard/scripts/storytime/set-family-pictures.ts:61` |
| F9 | The three parts of the second hunk are: a helper `isTransientRenderError(error)`; a renamed `renderFamilyCardJpegOnce(source)`, which keeps the browser run and gains one settle line; and a new exported `renderFamilyCardJpeg(source)` wrapper. | PM card of 2026-12-05 02:35, coder findings |
| F10 | The transient rule covers the protocol error, "target closed", "target crashed", "unable to capture screenshot" and "browser closed". | PM card of 2026-12-05 02:35, coder findings |
| F11 | The retry waits 500 ms times the attempt number between tries. It rethrows a non-transient error at once. It throws the last error after the final attempt. | PM card of 2026-12-05 02:35, coder findings |
| F12 | The repository holds the same fault as an open debt row of the Storytime print track. The row calls it an environment fault of that track and names the screenshot handling as the fix. | `measure/tech-debt.md:50` |
| F13 | The base lint list holds 6 problems (2 errors, 4 warnings) in 4 files. The list is the base of the lint gate of this track. | `measure/archive/science_p3_book1_lesson1_20261204/test-strategy.md` section 2.1 (measured 2026-12-04 at `5ef03827`) |
| F14 | One full-suite run passed with 244 files and 4439 tests. The counts are evidence, not gate values. | `measure/archive/science_p3_book1_lesson1_20261204/automation-supervisor-closeout-manifest.json:15` |

## The Red test seam

The Green side adds three names to `dashboard/scripts/storytime/set-family-pictures.ts`. No other file changes.

1. `export type FamilyCardCapture = (page: Page) => Promise<Buffer>`. It is the screenshot step. It receives the Playwright page and returns the PNG bytes.
2. `export async function renderFamilyCardJpegOnce(source, capture?: FamilyCardCapture): Promise<RenderedFamilyCard>`. It is the current browser run. It gains the settle line of requirement (d). It is the reference implementation for the byte check.
3. `export async function renderFamilyCardJpegWithCapture(source, capture: FamilyCardCapture): Promise<RenderedFamilyCard>`. It is the retry wrapper of requirements (a) and (b). It takes the capture step as an argument.

`renderFamilyCardJpeg(source)` calls `renderFamilyCardJpegWithCapture(source, defaultCapture)`. Its exported API stays as it is today.

The Red test uses only these three names. It needs no clock control and no timing luck. The injected capture raises the error on the first call and takes the real screenshot after that.

## Functional Requirements

### (a) A transient capture failure is retried with a fresh browser

- `renderFamilyCardJpeg` runs the browser step up to 4 times.
- Each try starts a new browser and a new page.
- The wait between two tries is 500 ms times the attempt number.
- The last attempt throws its own error.

### (b) A non-transient error is rethrown at once

- The transient rule covers the five messages of F10.
- Any other error rejects on the first try, with the same error type and the same message.
- No second browser starts after such an error.

### (c) The rendered JPEG bytes stay the same

- A successful render gives the same bytes as the current implementation.
- The JPEG stays a progressive sRGB JPEG of 800 x 800 pixels, at most 150 KB.
- Two renders of the same source give the same bytes.

### (d) The compositor settles before the capture

- After `document.fonts.ready`, the page waits for two animation frames.
- The capture starts after that wait.

### (e) Every caller keeps its current contract

- `renderFamilyCardJpeg(source)` keeps its name, its one argument and its return type.
- The two Storytime test files change by no byte.
- `setFamilyPictures` keeps its `options.render` default and its `RenderedFamilyCard` shape.
- The PNG path of `encodePngSource` does not change.

## Non-Goals

- Any change to the Storytime content, the week files or the card rows.
- Any change to the app.
- The publication question of any other track.
- A new npm dependency.
- A change to the renderer of any other script.
- A change to the two Storytime test files, even to make them faster.

## Non-Functional Requirements

- One file changes under `dashboard/`: `dashboard/scripts/storytime/set-family-pictures.ts`.
- One file is added under `dashboard/`: `dashboard/__tests__/storytime-package-render-retry.test.ts`.
- TypeScript strict: `npx tsc --noEmit` shows no error.
- No Thai character in any committed file.
- The track never pushes. The push waits for the publication gate of the PM.

## Acceptance Criteria

Each item has a command or a test in `plan.md`.

- [ ] The Red test file `dashboard/__tests__/storytime-package-render-retry.test.ts` exists. It fails at the Red base, because the seam of this spec does not exist there.
- [ ] The Red test passes at the Green head.
- [ ] The Red test proves that a first attempt with the Playwright protocol error is retried, and that the second attempt returns a valid JPEG.
- [ ] The Red test proves that the returned bytes equal the bytes of the current implementation.
- [ ] The Red test proves that a non-transient error rejects after one attempt, with the same error.
- [ ] The Red test proves that the number of attempts is at most 4.
- [ ] The full suite passes twice in a row: two runs, exit 0 both, no filter, no `--changed`.
- [ ] `npx tsc --noEmit` exits 0.
- [ ] `npm run lint` gives the base list of 6 problems in 4 files. The scoped eslint of the changed files exits 0 with `--max-warnings 0`.
- [ ] The Thai grep of the changed files gives 0 hits.
- [ ] The two Storytime test files show no diff from the base.
- [ ] The review pass gives no wrong-output finding.

## Open questions for the PM (each has a default)

1. **The delay between tries.** Default: 500 ms times the attempt number, as the coder validated (F11).
2. **The attempt bound.** Default: 4, as the coder validated (F8).
3. **The transient message list.** Default: the five messages of F10. A role may add a message, and it must name a fault of the same class.
4. **The Red test seam.** Default: the three names of the section above. The PM may name another seam, and it must stay small.
5. **The base lint list.** Default: the list of F13, measured on 2026-12-04 at `5ef03827`. The base task of Phase 1 measures the list again.
