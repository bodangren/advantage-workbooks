# Implementation Plan: Interactive Digital Export (Blended Learning Expansion)

## Phase 1: Foundation — Templates & Shared Utilities

- [ ] Task: Record `archiver` and its purpose (in-memory zip of the SCORM package) in `measure/tech-stack.md` before any install (workflow Guiding Principle 2).
- [ ] Task: Add `archiver` and `@types/archiver` to `dashboard/package.json` dependencies. Run `npm install`. Run `npm run build` to confirm zero regressions.
- [ ] Task: Study the existing Handlebars templates in `dashboard/` to understand the template compilation pattern and helper registration used in `lib/template-renderer.ts`. Document the pattern in a comment block at the top of the new exporter files.
- [ ] Task: Create `dashboard/templates/digital/lesson-interactive.html` (the `.html` extension follows the loader pattern of `lib/template-renderer.ts`). Scaffold the full HTML structure: article section, vocabulary list, multiple-choice section (`{{#each comprehension_questions}}`, the schema field name in `dashboard/lib/workbook-schema.ts`), vocab-match section (`{{#each vocab_match}}`), fill-in-blank section (`{{#each vocab_fill}}`), writing prompt, and "Submit and Check" button. Embed client-side vanilla JS answer-checking logic (no external libraries). Build the vocab match with Pointer Events or a tap-to-select fallback (tap a word, then tap its definition) in addition to HTML5 drag. Render an activity without answer checking and without a score when its answer key is absent. Include a `{{#if scorm}}` block for SCORM API calls. Include all CSS inline in a `<style>` block.
- [ ] Task: Write a failing Vitest unit test for `getDigitalExportCss()` in `dashboard/lib/exporters/__tests__/shared-styles.test.ts`. Assert the returned string is non-empty and contains the expected class names. Confirm the test fails (Red).
- [ ] Task: Create `dashboard/lib/exporters/shared-styles.ts` exporting `getDigitalExportCss(): string` — a stripped subset of workbook CSS adapted for interactive screen display (readable font sizes, max-width container, activity card styles). Confirm the test passes (Green).
- [ ] Task: Run `npm run lint` and `npx tsc --noEmit`. Fix all errors introduced in this phase.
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
