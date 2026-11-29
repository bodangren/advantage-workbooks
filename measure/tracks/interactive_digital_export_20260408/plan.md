# Implementation Plan: Interactive Digital Export (Blended Learning Expansion)

Tests: [test-strategy.md](./test-strategy.md).

## Gate commands (orchestrator environment)

```bash
# Phase 1: the shared-styles test file. RED must fail after Red and before Green. GREEN must pass after Green.
RED_TEST_COMMAND='cd dashboard && CI=true npx vitest run lib/exporters/__tests__/shared-styles.test.ts --maxWorkers=1'
GREEN_TEST_COMMAND='cd dashboard && CI=true npx vitest run lib/exporters/__tests__/shared-styles.test.ts --maxWorkers=1'
PROJECT_TESTS='cd dashboard && CI=true npx vitest run --maxWorkers=1'   # the full dashboard suite in ONE run, any TMPDIR, never --changed
PROJECT_LINT='set -o pipefail; cd dashboard && npx eslint lib/exporters --max-warnings 0'   # no --no-error-on-unmatched-pattern: an empty path must fail (A4)
PROJECT_CHECKS='set -o pipefail; cd dashboard && npx tsc --noEmit && node --input-type=module -e "const m = await import(\"archiver\"); if (typeof m.ZipArchive !== \"function\") process.exit(1)" && f=templates/digital/lesson-interactive.html && test -s "$f" && node -e "require(\"handlebars\").precompile(require(\"fs\").readFileSync(process.argv[1], \"utf8\"))" "$f" && grep -Eq "[{][{]#each (lesson[.])?comprehension_questions[}][}]" "$f" && grep -Eq "[{][{]#each (lesson[.])?vocab_match[}][}]" "$f" && grep -Eq "[{][{]#each (lesson[.])?vocab_fill[}][}]" "$f" && grep -Eq "[{][{]#if [^}]*scorm[}][}]" "$f" && ! grep -Eq "(src|href)=\"https?:" "$f" && test -d lib/exporters && ! grep -rn "measure/tracks" lib/exporters'   # tsc, the archiver ESM import (ZipArchive), the template parse and its named blocks, no remote URL, no track path in the exporters (A9)
PROJECT_AUDIT='cd dashboard && npm audit'   # needs the network; when the registry cannot be reached, report "not run", never "pass"
PROJECT_BUILD='set -o pipefail; cd dashboard && npm run build'
UX_REQUIRED=never   # Phase 1 only; Phases 2 to 4 need the browser review of test-strategy.md
```

Run each command inside ONE wrapper and never nest it: `HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash ~/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c "$RED_TEST_COMMAND"`. Use the same form for `GREEN_TEST_COMMAND`, `PROJECT_TESTS`, `PROJECT_LINT`, and `PROJECT_CHECKS`. Run the build as `bash ~/Desktop/advantage-pr/scripts/jobs/heavy-run.sh --next-build -c "$PROJECT_BUILD"`. Run `PROJECT_AUDIT` without a wrapper. Exit 75 means the pre-flight hold lasted longer than its wait. Report a "heavy-run: lock wait over 600 s" line to the PM session.

- While the Phase 1 Red window is open, add `--exclude lib/exporters/__tests__/shared-styles.test.ts` to `PROJECT_TESTS`. Remove it at the Green gate.
- An inner loop may run `npx vitest run --changed <role_base_sha>` in `dashboard/`. Name the shared-styles test file too, because it reads the template with `fs`. A gate never uses `--changed`.
- Base `7385051e`: `npx tsc --noEmit` exits 0. `npm run lint` of the whole dashboard exits 1 (2 errors and 4 warnings in 4 files, none in this track). `npm audit` finds 0 vulnerabilities.
- The tag in the Phase 1 heading holds the role base, as the orchestrator ordered. The orchestrator replaces it with `git rev-parse HEAD` taken right after the strategy commit (test-strategy.md section 1).
- Commit with explicit paths. Never stage `dashboard/raw.json` or `dashboard/AGENTS.md`.
- The commands for Phases 2 to 4 are set when the strategy refresh of each phase runs.

## Phase 1: Foundation — Templates & Shared Utilities [phase_base_sha: a1e5f483]

- [x] Task: Record `archiver` and its purpose (in-memory zip of the SCORM package) in `measure/tech-stack.md` before any install (workflow Guiding Principle 2). (commit 45606745)
  - Green 2026-11-29 — route: opencode-go/muse-spark-1.3-contributor#high (ra-quota pick green, run_id 6412). Entry names `archiver@8`/`@types/archiver@8`, the ESM-only `ZipArchive` import, and the in-memory SCORM zip purpose. Thai count stays 0.
- [x] Task: Add `archiver` and `@types/archiver` to `dashboard/package.json` dependencies. Run `npm install`. Run `npm run build` to confirm zero regressions. (commit 51046be1)
  - Strategy note 2026-11-29: No unit test. Install both packages at major 8. The package `archiver@8.0.0` is ESM-only and has no default export, so use `import { ZipArchive } from 'archiver'`. No code imports it before Phase 3, so the build cannot prove the load. The `PROJECT_CHECKS` import smoke and `PROJECT_AUDIT` are the proof. Stage only `dashboard/package.json` and `dashboard/package-lock.json`.
  - Green 2026-11-29 — route: opencode-go/muse-spark-1.3-contributor#high (ra-quota pick green, run_id 6412). `npm install` clean; `package.json` diff adds exactly 2 lines; lock diff removes 0 `"version"` lines; `npm ls` shows both at 8.0.0; ESM smoke prints SMOKE_OK; `npm run build` exits 0 (second run, all files present). Deviation: `npm audit` reports 3 moderate (transitive `minimatch` via `readdir-glob` from `archiver@8`); base was 0. The audit fix would install `archiver@7.0.1` (breaking, against the plan), so the finding stays open for acceptance.
- [x] Task: Study the existing Handlebars templates in `dashboard/` to understand the template compilation pattern and helper registration used in `lib/template-renderer.ts`. Document the pattern in a comment block at the top of the new exporter files. (commit 443dfd25)
  - Green 2026-11-29 — route: opencode-go/muse-spark-1.3-contributor#high (ra-quota pick green, run_id 6412). The block sits at the top of `lib/exporters/shared-styles.ts` and names the three facts: template path from `process.cwd()`, helpers on the global Handlebars object, cache outside development.
  - Strategy note 2026-11-29: No test. The only exporter file in this phase is `shared-styles.ts`, so the block goes there. `html-exporter.ts` and `scorm-exporter.ts` get the block when they are created. The block names three facts: the template path uses `process.cwd()`, the helpers register on the global Handlebars object, and the compiled template stays cached outside development.
- [x] Task: Create `dashboard/templates/digital/lesson-interactive.html` (the `.html` extension follows the loader pattern of `lib/template-renderer.ts`). Scaffold the full HTML structure: article section, vocabulary list, multiple-choice section (`{{#each comprehension_questions}}`, the schema field name in `dashboard/lib/workbook-schema.ts`), vocab-match section (`{{#each vocab_match}}`), fill-in-blank section (`{{#each vocab_fill}}`), writing prompt, and "Submit and Check" button. Embed client-side vanilla JS answer-checking logic (no external libraries). Build the vocab match with Pointer Events or a tap-to-select fallback (tap a word, then tap its definition) in addition to HTML5 drag. Render an activity without answer checking and without a score when its answer key is absent. Include a `{{#if scorm}}` block for SCORM API calls. Include all CSS inline in a `<style>` block. (commit c087c017)
  - Strategy note 2026-11-29: No Red test exists in this phase, because no exporter renders the template yet. Phase 2 Red tests prove its behavior. Phase 1 proves only that the template parses and holds the named blocks (`PROJECT_CHECKS`). Open design points with defaults, the fragment or document shell and the single CSS source, are in test-strategy.md section 8, Q5.
  - Green 2026-11-29 — route: opencode-go/muse-spark-1.3-contributor#high (ra-quota pick green, run_id 6412). Fragment with the `lesson.` context from the spec; `{{{css}}}` slot keeps one CSS source. A render probe with a synthetic English fixture shows the title, 3 radios, no `SCORM.setvalue` when `scorm: false`, the call when `scorm: true`, all `data-has-key` false with no keys, and omitted sections for empty `vocab_match`, `vocab_fill`, and `comprehension_questions`. Pointer Events (`pointerdown` for touch) plus tap-to-select plus HTML5 drag; wrong pairs reset after 1500 ms.
- [x] Task: Write a failing Vitest unit test for `getDigitalExportCss()` in `dashboard/lib/exporters/__tests__/shared-styles.test.ts`. Assert the returned string is non-empty and contains the expected class names. Confirm the test fails (Red). (commit 24f67c08)
  - Red 2026-11-29 — route: opencode-go/hy4-flash-free#high (ra-quota pick red, run_id 6410). role_base_sha: a1e5f4837f0d1360c26aad946116504b77dc0255. RED_TEST_COMMAND: `HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash ~/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c 'set -o pipefail; cd /home/daniebo/Desktop/Workbooks/dashboard && CI=true npx vitest run lib/exporters/__tests__/shared-styles.test.ts --maxWorkers=1 2>&1 | tee /home/daniebo/.cache/ide-p1-red/red.txt'`. Result: exit 1. First error: `Failed to resolve import "../shared-styles" from "lib/exporters/__tests__/shared-styles.test.ts"`. No test skipped. ESLint on the test file with `--max-warnings 0`: exit 0. `npx tsc --noEmit`: exit 2 with only TS2307 for `../shared-styles`. Green input: module `dashboard/lib/exporters/shared-styles.ts`; export `getDigitalExportCss(): string`; exported class contract `DIGITAL_EXPORT_CSS_CLASSES` in the test file. Classes: `digital-export`, `digital-sidebar`, `digital-lesson`, `activity-card`, `article-text`, `vocab-list`, `mc-question`, `mc-option`, `match-word`, `match-definition`, `selected`, `matched`, `wrong`, `fill-input`, `writing-prompt`, `feedback-correct`, `feedback-incorrect`, `score-box`, `submit-button`. The CSS must give `[]` from `cssViolations`: container max-width from 40rem to 80rem, every font-size at least 14px, no print rule, no remote URL, no `@import`, no `</style`, balanced braces, and the same string on repeated calls. Deviation from test-strategy.md 3.2: the template task had not run, so the test does not read the template with `fs`; the class names come from rule 2 of the strategy and the spec.
  - Strategy note 2026-11-29: Write this test after the template task, so it reads the real template with `fs`. The class names come from the template, not from memory. The file holds a local `cssViolations(css)` helper and mutant tests (test-strategy.md section 3.2). Red fails only because `../shared-styles` does not resolve. The Red role writes no product file.
- [x] Task: Create `dashboard/lib/exporters/shared-styles.ts` exporting `getDigitalExportCss(): string` — a stripped subset of workbook CSS adapted for interactive screen display (readable font sizes, max-width container, activity card styles). Confirm the test passes (Green). (commit 443dfd25)
  - Green 2026-11-29 — route: opencode-go/muse-spark-1.3-contributor#high (ra-quota pick green, run_id 6412). `GREEN_TEST_COMMAND` exits 0: 10 passed, 0 skipped. The Red test file has no diff between the Red and Green commits. JSDoc on the exported function.
- [x] Task: Run `npm run lint` and `npx tsc --noEmit`. Fix all errors introduced in this phase. (gates on tree of commit 443dfd25)
  - Green 2026-11-29 — route: opencode-go/muse-spark-1.3-contributor#high (ra-quota pick green, run_id 6412). `PROJECT_LINT` (`eslint lib/exporters --max-warnings 0`) exits 0. `npx tsc --noEmit` exits 0 inside `PROJECT_CHECKS` (exit 0). The unrelated whole-dashboard lint failures stay untouched.
  - Strategy note 2026-11-29: `npm run lint` of the whole dashboard already fails at base `7385051e`: 2 errors in `vitest-jest-dom.d.ts` and 4 warnings in 4 files. The phase gate lints `lib/exporters` with `--max-warnings 0` instead. `npx tsc --noEmit` exits 0 at base. Do not edit the unrelated files.
- [ ] Task: Measure — User Manual Verification 'Phase 1: Foundation — Templates & Shared Utilities' (Protocol in workflow.md)

## Phase 2: Standalone HTML Exporter

- [ ] Task: Write failing Vitest unit tests for `dashboard/lib/exporters/html-exporter.ts` in `dashboard/lib/exporters/__tests__/html-exporter.test.ts`. Use fixture `WorkbookLesson` objects. Assert: return type is a string; output contains `<!DOCTYPE html>`; output contains the lesson title; output contains the correct number of `<input type="radio">` elements matching the fixture's MC questions; output does not contain `SCORM.setvalue`. Confirm tests fail (Red).
- [ ] Task: Implement `dashboard/lib/exporters/html-exporter.ts`. Use `handlebars` to compile `lesson-interactive.html` with `scorm: false`. Wrap all lessons in a single HTML document with inline sidebar navigation. Call `getDigitalExportCss()` for the `<style>` block. Confirm unit tests pass (Green).
- [ ] Task: Write additional unit tests for edge cases: single-lesson project (no sidebar nav needed); a lesson with no `vocab_match` items (section is omitted gracefully); a lesson with no `vocab_fill` items.
- [ ] Task: Write failing unit tests for an absent answer key. Use a fixture lesson without `mc_answers`, `vocab_match_answer_string`, or `vocab_fill_answer_string`. Assert: the activity renders without answer checking; the output shows no score for that activity. Confirm the tests fail (Red), then fix the template or exporter until they pass (Green).
- [ ] Task: Write a test that the vocab match works by tap/click only (no drag). Use the repo's `jsdom` environment: load the exported HTML, run its inline script, dispatch click events (tap a word, then tap its definition), and assert the pair is marked matched. Confirm it fails (Red), then fix until it passes (Green).
- [ ] Task: Run `npm run test:coverage`. Verify >80% coverage on `html-exporter.ts`. Fix coverage gaps.
- [ ] Task: Measure — User Manual Verification 'Phase 2: Standalone HTML Exporter' (Protocol in workflow.md)

## Phase 3: SCORM Exporter

- [ ] Task: Write failing Vitest unit tests for `dashboard/lib/exporters/scorm-exporter.ts` in `dashboard/lib/exporters/__tests__/scorm-exporter.test.ts`. Assert: return type is `Buffer`; the Buffer is a valid zip (check magic bytes `PK\x03\x04`); a test-only unzip helper (Node `zlib`, no new dependency) reveals `imsmanifest.xml`; the manifest XML contains one `<item>` element per input lesson; each `lessons/{lesson_id}/index.html` exists in the zip; the lesson HTML contains `SCORM.setvalue`. Confirm tests fail (Red).
- [ ] Task: Create `dashboard/lib/exporters/scorm-api.js` — a static SCORM 1.2 API wrapper implementing `SCORM.init()`, `SCORM.setvalue()`, `SCORM.getvalue()`, `SCORM.commit()`, `SCORM.finish()` using the standard `window.API` lookup. This file is copied verbatim into the SCORM zip at `shared/scorm-api.js`.
- [ ] Task: Implement `dashboard/lib/exporters/scorm-exporter.ts`. Build the `imsmanifest.xml` string using template literals (no XML library needed at this scale). Use `archiver` in memory mode to build the zip buffer. Compile each lesson page using `handlebars` with `scorm: true`. Confirm unit tests pass (Green).
- [ ] Task: Write additional tests for the manifest: verify the manifest `identifier` attribute equals `{seriesName}-{levelNumber}` with spaces replaced by hyphens; verify `<organization>` contains the project `seriesName` as the title.
- [ ] Task: Write a failing manifest structure test. Assert the SCORM 1.2 content package structure: manifest `identifier`; metadata `schema` and `schemaversion` "1.2"; `organizations`/`organization`/`item` with `identifierref`; `resources`/`resource` with `adlcp:scormtype="sco"` and `href`. Run `xmllint --noout` on the manifest inside the test (well-formedness). Confirm the test fails (Red), then fix the manifest builder until it passes (Green). Vendor no XSD files.
- [ ] Task: Run `npm run test:coverage`. Verify >80% coverage on `scorm-exporter.ts`. Fix gaps.
- [ ] Task: Measure — User Manual Verification 'Phase 3: SCORM Exporter' (Protocol in workflow.md). Include the full ADL XSD check: load the zip into SCORM Cloud or the ADL test suite if available, and record the result.

## Phase 4: API Route & Dashboard UI

- [ ] Task: Write failing Vitest unit tests for `dashboard/app/api/projects/[projectId]/export/route.ts`. Mock `lib/exporters/scorm-exporter.ts` and `lib/exporters/html-exporter.ts`. Assert: `format: "scorm"` calls `generateScormPackage` and returns a 200 response with `Content-Type: application/zip`; `format: "html"` calls `generateStandaloneHtml` and returns 200 with `Content-Type: text/html`; unknown `format` value returns 400. Confirm tests fail (Red).
- [ ] Task: Create `dashboard/app/api/projects/[projectId]/export/route.ts`. Follow the pattern of `app/api/projects/[projectId]/compile/route.ts` (Next.js 16 async params); read `dashboard/AGENTS.md` and the guide it names in `node_modules/next/dist/docs/` first. Parse the request body, load lessons through `lib/filesystem.ts` only, call the appropriate exporter, and return the binary/string response with correct headers (`Content-Disposition: attachment; filename="..."` with a descriptive filename). Confirm tests pass (Green).
- [ ] Task: Add the "Export Digital" button and format dropdown (Radix Select, `@radix-ui/react-select`) to the compile page `dashboard/app/projects/[projectId]/compile/page.tsx`, beside the Print button. On selection, POST to the export API route, receive the response as a Blob, create an object URL, and trigger download via a temporary `<a>` element. Show a loading spinner during the request.
- [ ] Task: Run `npm run lint`, `npx tsc --noEmit`, and `npm run test:run`. Fix all errors.
- [ ] Task: Manually open the development server. Compile a test project. Click "Export Digital" > "Standalone HTML". Verify the download fires and the file opens in a browser showing interactive activities. Verify the vocab match works by tap/click only.
- [ ] Task: Manually test SCORM export: download zip, unzip, and open `lessons/{id}/index.html` directly in a browser. Confirm activities render and the Submit button shows scores.
- [ ] Task: Verify the exporter reads only `dashboard`-compiled lesson content: search the new files for any path under `~/Desktop/level-tests/` and record the result.
- [ ] Task: Run `npm run build`. Confirm zero build errors.
- [ ] Task: Update `measure/tech-debt.md` and `measure/lessons-learned.md` (prune to <=50 lines). Note the in-memory `archiver` pattern for SCORM zip generation and the single-file inlining approach.
- [ ] Task: Measure — User Manual Verification 'Phase 4: API Route & Dashboard UI' (Protocol in workflow.md)

## Spec review dispositions (2026-11-29)

Review: `measure/runs/interactive_digital_export_20260408/spec-review-ca953624.json`.

- F1 FIX: spec.md section 1 and plan.md Phase 4 name `compile/page.tsx`.
- F2 FIX: spec.md section 5 and plan.md Phase 1 template task use `comprehension_questions`.
- F3 FIX: spec.md Overview and section 2 drop `lib/db/lessons.ts`, name `lib/filesystem.ts`, and add the monorepo non-duplication sentence; plan.md Phase 4 route task matches.
- F4 FIX: plan.md Phase 1 has a `tech-stack.md` task before the dependency task.
- F5 FIX: spec.md target devices, section 6, and acceptance criteria; plan.md Phase 1 template task, Phase 2 tap/click test, Phase 4 manual check.
- F6 FIX: spec.md NFR and acceptance criteria; plan.md Phase 3 manifest structure test with `xmllint --noout` and the manual ADL check in Phase 3 verification.
- F7 FIX: spec.md section 5 and plan.md Phases 1 and 2 use `lesson-interactive.html`.
- F8 FIX: spec.md section 3 drops the zlib/stream mention and the line count.
- F9 FIX: spec.md Overview tradeoff paragraph and acceptance criterion; plan.md Phase 4 level-tests path check.
- F10 FIX: spec.md section 5 absent answer key rule and acceptance criterion; plan.md Phase 2 absent-key test task.
- F11 FIX: plan.md Phase 2 and Phase 3 coverage tasks use `npm run test:coverage`; spec.md NFR matches.
- F12 FIX: plan.md Phase 1 splits shared-styles into a Red test task and a Green implementation task.
- F13 FIX: spec.md section 1 and plan.md Phase 4 name the Radix Select.
- F14 FIX: plan.md Phase 4 route task follows the compile route pattern (Next.js 16 async params) and reads `dashboard/AGENTS.md`; spec.md section 2 matches.
