# Test strategy: Interactive Digital Export

Track: `interactive_digital_export_20260408`. Written 2026-11-29 for the plan of commit `7385051e`. Runner: Vitest 5.1 in `dashboard/` (`CI=true npx vitest run <files>`). Every heavy command runs in ONE `heavy-run.sh` wrapper and never nests. The exact commands are in plan.md, section "Gate commands (orchestrator environment)".

Section 3 covers Phase 1 in full. Sections 4 to 8 are outlines for Phases 2 to 4, the risk list, and open questions. The strategy role refreshes each outline before its phase starts.

## 1. phase_base_sha capture point

The orchestrator captures `phase_base_sha` after this strategy commit lands. Run `git rev-parse HEAD` right after the commit. Do it before the first Phase 1 task edits a file outside `measure/`. Record the value as immutable.

Do not use `7385051e` as the phase base. It is the role base, and it predates this strategy commit. The orchestrator ordered the tag `[phase_base_sha: 7385051e]` in the Phase 1 heading. The orchestrator replaces that value with the captured value.

## 2. Phase map

| Phase | Tasks | Red | Green | Risk | Why |
|---|---|---|---|---|---|
| 1 Foundation | 1 to 4 setup, 5 Red, 6 Green, 7 gate, 8 manual | Task 5 | Task 6 | medium | A new dependency tree enters a public repo. The template holds client JS and has no test until Phase 2. |
| 2 Standalone HTML | Red, Green, edge, absent key, tap test, coverage | Tasks 1, 3, 4, 5 | Tasks 2, 4, 5 | high | Lesson text goes into HTML and an inline script. A student reads the score. |
| 3 SCORM | Red, API file, Green, manifest tests, coverage | Tasks 1, 4, 5 | Tasks 2, 3, 5 | high | Lesson ids become zip paths. Titles become XML. Compliance claims need proof. |
| 4 Route and UI | Red, route, UI, manual checks, closeout | Task 1 | Tasks 2, 3 | high | The route takes user input and sets headers. The UI triggers a download. |

No phase is `critical`. The track has no auth, no secret, no money, no database write, and no Thai. Its lesson content is practice content that is already public.

## 3. Phase 1: Foundation (risk: medium)

### 3.1 Task split

| Task | Kind | Proof |
|---|---|---|
| 1 `tech-stack.md` entry | Setup, document | `git log -- measure/tech-stack.md dashboard/package.json` lists the newer commit first. The `package.json` install commit must be newer than the `tech-stack.md` commit. The entry names `archiver`, `@types/archiver`, major 8, the purpose, and the ESM-only API. |
| 2 Install and build | Setup, no unit test | `PROJECT_CHECKS` import smoke, `PROJECT_AUDIT`, `PROJECT_BUILD`. The `package.json` diff adds exactly two lines. The lock diff removes 0 `"version"` lines. |
| 3 Study templates, comment block | Setup, document | The block sits at the top of `lib/exporters/shared-styles.ts`. It names three facts: the template path uses `process.cwd()`, the helpers register on the global Handlebars object, and the compiled template stays cached outside development. |
| 4 Create the template | Implementation with no Red test | `PROJECT_CHECKS` parses it with `Handlebars.precompile` and greps the named blocks. Phase 2 tests prove the behavior. |
| 5 Red test | Red | Section 3.2. |
| 6 Green | Green | Section 3.4. |
| 7 Lint and tsc | Gate | `PROJECT_LINT`, `PROJECT_CHECKS`. |
| 8 Manual verification | Manual | Section 3.4, closeout gate. |

Task 4 breaks test-first order by plan design (workflow Guiding Principle 3). Phase 2 Red tests drive its fixes, and the Phase 2 Green role may edit the template. Tasks 1 to 4 run before the Red window opens, so the aggregate suite stays green during them. A role marks its task `[~]` before it edits a file outside `measure/`.

### 3.2 Red design: `dashboard/lib/exporters/__tests__/shared-styles.test.ts`

Task 4 comes before Task 5, so the real template exists when Red runs. The test reads `dashboard/templates/digital/lesson-interactive.html` with `fs` from `process.cwd()`. It does not copy class names from memory.

The file holds one local helper, `cssViolations(css: string): string[]`. It returns the list of broken rules. The real CSS must give `[]`. Rules 2 to 8 are rules of that helper.

| # | Rule | Asserts | Falsified by |
|---|---|---|---|
| 1 | CSS text | The value is a string with a trimmed length above 0. | An empty string or a non-string. |
| 2 | Class contract | Each required class has a rule `.name { ... }` with at least one declaration. The list comes from the template. It holds: page container, sidebar nav, lesson section, article, vocabulary list, MC question and option, match word card and definition card with `selected`, `matched`, and `wrong` states, fill input, correct and incorrect feedback, score box, submit button. | A deleted rule, an empty rule body, or a class renamed in the template. |
| 3 | Template coverage | Each static class token in a `class="..."` attribute has a rule or sits in an `UNSTYLED_OK` list with a reason. Tokens that hold `{{` are skipped. The token list is not empty. | A template class with no rule and no entry. An empty token list. |
| 4 | Print rules stripped | No `@page`, `page-break-`, `break-before`, `break-after`, `string-set`, or `target-counter`. | Any one of them. |
| 5 | Offline | No `@import`. No `url(` that holds `http:`, `https:`, or `//`. | A remote URL or an import. |
| 6 | Safe in a style block | No `</style` in any letter case. | That text inside the CSS. |
| 7 | Layout and size | The container rule has a `max-width` from 40rem to 80rem (640px to 1280px). Every `font-size` is 0.875rem (14px) or more. The test parses the number and the unit, not any digit. | No `max-width`, a value out of range, or `font-size: 8px`. |
| 8 | Balanced braces | The count of `{` equals the count of `}`. | A truncated or unclosed rule. |
| 9 | Pure | Two calls return the same string. | A value that changes between calls. |
| 10 | Mutants | The helper flags each mutant of the real CSS with its own violation: a rule removed, `@page` added, a remote URL added, `</style>` added, a brace removed, `font-size: 8px` added. | A rule that accepts its own mutant. |

The Red author may change the thresholds in rule 7 and must state the reason in the test comment. The test counts are not pinned.

### 3.3 Commands

The commands are in plan.md. Summary:

- `RED_TEST_COMMAND` and `GREEN_TEST_COMMAND` name the one test file. They need no `--changed`, because the file path is explicit.
- An inner loop that widens the scope may run `npx vitest run --changed <role_base_sha>` in `dashboard/`. The shared-styles test reads the template with `fs`, so the command must name the test file too. A gate never uses `--changed`.
- `PROJECT_TESTS` is the full dashboard suite in ONE run.

### 3.4 Gates

| Gate | Passes when |
|---|---|
| Red gate | `RED_TEST_COMMAND` exits non-zero. The first error names the unresolved `../shared-styles` module. No test is skipped. The test file has no other error, for example a syntax error. The Red role wrote no product file. |
| Green gate | `GREEN_TEST_COMMAND` exits 0 with no skipped test. The diff of the test file between the Red commit and the Green commit is empty. `PROJECT_LINT`, `PROJECT_CHECKS`, and `PROJECT_TESTS` exit 0. `PROJECT_TESTS` has no `--exclude` left. |
| Closeout gate | The Green gate commands exit 0 on the head. `PROJECT_AUDIT` exits 0. The Task 2 `PROJECT_BUILD` run exited 0. `git diff --stat <phase_base_sha> -- dashboard/lib/template-renderer.ts dashboard/templates/primary_template.html dashboard/templates/secondary_template.html dashboard/lib/workbook-schema.ts` lists 0 files. The `dashboard/package.json` diff adds exactly `archiver` and `@types/archiver`. The manual record (below) exists. |

Manual verification (Task 8) records these checks:

1. `npm ls archiver @types/archiver` shows both at major 8.
2. The install commit stages only the two package files.
3. The template holds each activity block and each state class that the CSS styles.
4. No file of `dashboard/lib/exporters/` or the template holds the text `measure/tracks` or `level-tests`.

### 3.5 Fixtures, mocks, and live proof

- Phase 1 needs no `WorkbookLesson` fixture and no mock.
- The real template file is a deliberate live input. A mock would hide template and CSS drift.
- Live proof in this phase: the Node ESM import of `archiver`, the Handlebars parse of the template, the `npm audit` run, and the build.
- Nothing in Phase 1 proves student-visible behavior. That proof starts in Phase 2.

### 3.6 Intentionally red aggregate suite

The Red window opens at the Red commit of Task 5 and closes at the Green commit of Task 6. While it is open, the orchestrator runs `PROJECT_TESTS` with `--exclude lib/exporters/__tests__/shared-styles.test.ts` and records the exclude in the gate log. The Green gate removes the exclude. One Red window is open at a time in this track.

### 3.7 Artifact tests and live behavior tests

| Class | Phase 1 items |
|---|---|
| Artifact or document | `tech-stack.md` entry, the comment block, the template greps, the lock diff checks. They prove presence, not behavior. |
| Live behavior | The shared-styles test (it runs `getDigitalExportCss()` against the real template), the archiver import, the Handlebars parse, `npm audit`, `npm run build`. |

### 3.8 Architecture guardrails and changed-contract risks

- Print stays unchanged: `template-renderer.ts`, both print templates, and `workbook-schema.ts` have no diff in this track.
- `package.json` gains only `archiver` and `@types/archiver` (spec NFR).
- Exporters stay pure: they take `WorkbookLesson[]` and `ProjectMetadata`. Only the Phase 4 route reads lessons, through `lib/filesystem.ts`.
- Do not stage `dashboard/raw.json` or `dashboard/AGENTS.md`. Commit with explicit paths.
- Changed contract: the new `templates/digital/` folder. No existing test lists the `templates/` folder (checked by grep), so no existing test breaks.

### 3.9 Anti-pattern coverage (Phase 1)

| ID | Defense in this phase |
|---|---|
| A3 | Rule 7 parses a number with its unit. Rule 2 checks a named selector with a declaration body. No check accepts "any digit". |
| A4 | Rule 3 fails on an empty token list. Rule 2 fails on an empty class list. No `it.skip`, `it.todo`, or `skipIf`. `PROJECT_LINT` fails on an empty path (it has no `--no-error-on-unmatched-pattern`). |
| A5 | A task becomes `[x]` only with its commit SHA and the exit code of its command. Logs record "exit 0", not counts. |
| A6 | No plan or registry note says "SCORM compliant" or "all checks pass" in this phase. Nothing is compliant yet. |
| A7 | The offline and print rules scan the whole CSS text. No filter drops lines that hold words such as "never". `PROJECT_CHECKS` excludes no path from its greps. |
| A9 | `PROJECT_CHECKS` fails when a file of `lib/exporters` holds `measure/tracks`. The track moves to `measure/archive` at closeout. |
| A2, A10 | Not applicable: no publish gate and no generated facts. A1 and A8 are retired. The file holds no A11 entry. |

### 3.10 Review applicability (Phase 1)

| Review | Applies | Scope |
|---|---|---|
| Security (Review B) | Narrow | The dependency only: `npm audit` stays at 0 vulnerabilities (base: 0) and the lock diff changes no existing version. No code review role. |
| UX/API (Review C) | No | No route, no UI, no rendered page. |
| Adversarial testing | No | No runtime input exists yet. The Phase 2 and 3 rounds cover the template and the zip. |
| Browser review | No | The template cannot render without an exporter. |

## 4. Phase 2 outline: Standalone HTML (risk: high)

Tests in `lib/exporters/__tests__/html-exporter.test.ts`. Fixtures are in section 5.

| Group | How | Falsified by |
|---|---|---|
| Document shape | Parse with jsdom. One `<!DOCTYPE html>`, one `<style>`, the lesson title as text. | A second doctype, a missing title. |
| Counts | The radio count equals the sum of fixture options (3 questions of 3 options give 9). Each question has its own radio group name. | A count mix-up. The fixture uses a different count for each activity. |
| No SCORM | The output of `scorm: false` holds no `SCORM.` call and no `scorm-api.js`. The scan covers the whole output. | A leftover call in a branch. |
| Edge cases | One lesson has no nav. Two lessons have one nav with two links. No `vocab_match` omits only that section. No `vocab_fill` omits only that section. Other sections stay present. | An empty output that passes an "absent" check. |
| Absent key | No key: the activity renders, the answer text is not in the HTML, Submit shows no feedback and no score for it. A partial key: the other activities still score, and the total counts only scored activities. An unparseable key string counts as absent. | An answer that leaks, a score for an unkeyed activity. |
| Behavior in jsdom | MC, fill, and match run through the real inline script. Tap a word, tap its definition, both get `matched`. A wrong pair gets `wrong`, then resets after a 1500 ms timer. Score text parses as `Score: <n> / <m>`. | A wrong score, a pair that never resets. |
| Hostile text | A lesson with `</script><script>window.__pwned=1</script>`, quotes, `&`, `<`, `{{`, and U+2028. After load, `window.__pwned` is unset. The title is text. The embedded data round-trips. | A script that runs, a lost character. |
| Multi-lesson | Two or more lessons: every `id` is unique, radio names are unique, a click in lesson 2 changes nothing in lesson 1. | A duplicate id, a shared state. |
| Script syntax | The inline script compiles with `new vm.Script`. | A broken script from a template substitution. |
| Print isolation | The print template output of a fixture equals itself before and after a digital render. | A clobbered global helper. |
| Fixture check | Each valid fixture passes `WorkbookLessonSchema.parse`. | Fixture drift from the schema. |

Jsdom rules for this phase:

- Create `new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, beforeParse })` from the `jsdom` package. The Vitest jsdom environment does not run inserted scripts.
- Collect the virtual console `jsdomError` events. The test fails on any event. Script errors do not fail a test by themselves (A4).
- Replace `window.setTimeout` in `beforeParse` with a recorder. Assert the 1500 ms request, then run the queued function.
- Wait for the `load` event before any click.

Not tested here, and why: drag and drop, pointer hit testing, and the visual look. Jsdom has no `DragEvent`, no `DataTransfer`, and no layout. A manual browser check covers them (Chrome desktop and a tablet viewport). Client script coverage does not appear in v8 numbers, because the script is a string. The behavior tests are the proof.

Green gate: the targeted command exits 0, then the full suite exits 0. The coverage task reads the line coverage of `html-exporter.ts` from the `npm run test:coverage` output (A5). Closeout adds `PROJECT_LINT`, `PROJECT_CHECKS`, and the manual browser record.

Review: security yes (script breakout, escaping, no external request). UX/API yes (activity rules). Adversarial yes (hostile fixtures). Browser yes (real pointer, drag, and tap).

## 5. Fixtures

Location: `dashboard/lib/exporters/__tests__/fixtures/digital-lessons.ts`. The plan puts the tests next to the code, so the fixtures sit next to the tests. The repo's flat `dashboard/__tests__/fixtures/` stays for older tests. Phase 2 creates the file. Phases 3 and 4 reuse it.

- A factory `makeLesson(overrides)` returns a typed `WorkbookLesson`.
- Fixtures: `fullLesson` (3 MC questions of 3 options, 4 match items, 5 fill items, all keys), `noMatchLesson`, `noFillLesson`, `noKeyLesson` (no `mc_answers`, no `vocab_match_answer_string`, no `vocab_fill_answer_string`), `hostileLesson`.
- Key strings follow the shipped format of `lib/lesson-package/build.ts`: match `1. c, 2. a`, fill `1. puppy, 2. cat`. One test pins the supported grammar. Another test shows that `garbage` counts as an absent key.
- All text is English and synthetic. No fixture copies a real lesson. No role reads lesson JSON under `primary/` or `content/` for a test. The Phase 4 manual check uses a project built from the fixtures in a temporary `WORKBOOKS_ROOT`. A real book needs a Claude role or the Thai filter of AGENTS.md.

## 6. Phase 3 outline: SCORM (risk: high)

Tests in `lib/exporters/__tests__/scorm-exporter.test.ts`.

| Group | How | Falsified by |
|---|---|---|
| Zip shape | The test helper parses the central directory with Node `zlib`. It does not trust local headers, because streamed zip entries can carry sizes after the data. The entry list equals exactly `imsmanifest.xml`, `shared/scorm-api.js`, `shared/styles.css`, and one `lessons/<id>/index.html` for each lesson. | An extra entry, a duplicate, a path with `..`, a leading `/`, or a backslash. |
| Manifest structure | Required elements and attributes of the plan. Parse with jsdom `DOMParser` as `application/xml` (always on). Run `xmllint --noout` too. | A missing element, a `parsererror`. |
| Counts and names | Three lessons give three `<item>` elements. `identifier` equals `{seriesName}-{levelNumber}` with spaces as hyphens. The organization title equals `seriesName`. | A count that matches by chance. |
| References | Each `resource@href` and each `<file href>` names a zip entry. Each entry except the manifest sits in a `<file>`. | A dangling or unlisted file. |
| Hostile names | A series name and a title with `& < > " '`, and a lesson id with a space. The manifest stays well-formed, and titles round-trip after the XML parse. | A broken manifest. |
| Page behavior | Jsdom runs the lesson page with `scorm-api.js` and a mock `window.API`. After Submit, `cmi.core.lesson_status` is `completed` and `cmi.core.score.raw` is the expected integer. No API present: the page still works, no `jsdomError`, no endless loop. | A wrong score, a crash without an LMS. |

Rules and risks:

- `xmllint` is not installed on this host (`which xmllint` is empty, 2026-11-29). The test must fail with a clear message when it is absent. It must not skip (A4). The always-on `DOMParser` check keeps a floor. See section 8, Q3.
- The score unit is open. Default: an integer percent from 0 to 100, with `cmi.core.score.min` 0 and `max` 100. The test asserts the range. See Q4.
- Do not assert wall-clock time in a unit test. The 5-second budget is a manual record in Phase 4.
- The manual ADL or SCORM Cloud check result is recorded. When no tool is available, the record says "not run". A closeout note never says "SCORM compliant" beyond the structural test and `xmllint` (A6).
- `scorm-api.js` is a plain `.js` file under `lib/`. `PROJECT_LINT` covers it, so check the lint result early in Phase 3.

Review: security yes (zip names, XML escaping). UX/API yes (package contract and LMS-less page). Adversarial yes (hostile names and ids). Browser yes, light: open an unzipped `index.html` through `file://`.

## 7. Phase 4 outline: Route and UI (risk: high)

Read `dashboard/AGENTS.md` and `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/route.md` before the route. The doc confirms `params` is a `Promise`.

| Group | How | Falsified by |
|---|---|---|
| Format and headers | `NextRequest` POST, exporters mocked. `scorm` gives 200, `application/zip`, and an attachment filename. `html` gives 200 and `text/html`. A missing or unknown format gives 400. A bad JSON body gives 400. | A wrong status or header. |
| Lesson subset | `lesson_ids` passes only those lessons, in that order. An omitted list passes all lessons. | An exporter call with all lessons for a subset. |
| Errors | An unknown project gives 404. A traversal id (`../x`) gives 400 or 404. The body holds no absolute path. | A 500, a leaked path. |
| Filename | A hostile project id gives a filename with no quote, CR, or LF. | Header injection. |
| Real wiring | One test uses the real exporters and a temporary `WORKBOOKS_ROOT` (the pattern of `compile-route.test.ts`). The zip has the magic bytes and the manifest. | A mock that hides a broken call. |
| Source scan | The route and exporters hold no `level-tests` path. The scan covers whole files and excludes only the test files (A7). | A hit in product code. |

Not unit tested: the Radix Select and the Blob download. Jsdom lacks `URL.createObjectURL` and the pointer APIs that Radix needs. The browser review covers them with a screenshot path. If `tsc` rejects a `Buffer` as a response body, copy it with `new Uint8Array(buffer)`.

Closeout lint: lint the new and changed files with `--max-warnings 0`. The whole-dashboard run must keep the base problem list (2 errors and 4 warnings in 4 files). See Q2. `npm run build` must exit 0. It is the Turbopack proof for the `archiver` import, which Phase 1 cannot give.

Review: security yes (route input, headers, path). UX/API yes (route contract, button flow). Adversarial yes (route inputs). Browser yes (dashboard button, download, tap and drag).

## 8. Risks and open questions

### Risk list

| Risk | Phase | Check or mitigation |
|---|---|---|
| `archiver@8.0.0` is ESM-only. It has `"type": "module"`, `exports: "./index.js"`, no default export, and no `archiver('zip')` factory. The API is `new ZipArchive(options)`. | 1, 3, 4 | Install both packages at major 8. `@types/archiver@8.0.0` declares `ZipArchive`, so `tsc` rejects the old default import. The Phase 1 smoke imports `ZipArchive` under Node 24. Phase 3 tests load it under Vitest 5. Phase 4 `npm run build` loads it under Turbopack. Fallback: `serverExternalPackages: ['archiver']`, or pin `archiver@7.0.1` with `@types/archiver@7.0.0` (CJS). Record any fallback in `tech-stack.md` first. |
| The Phase 1 build cannot prove the load, because no code imports `archiver` yet. | 1 | The import smoke in `PROJECT_CHECKS`. |
| The template path uses `process.cwd()`, as `template-renderer.ts` does. A run from the repo root gives ENOENT. | 2, 3, 4 | All gates use `cd dashboard`. A missing template rejects with the path in the message. |
| Handlebars helpers are global per process. A clash with `icon` or `concat` changes print output. | 2 | Use `Handlebars.create()` or unique helper names. The print isolation test. |
| `{{` inside the inline JS parses as a Handlebars tag. | 1, 2 | The Phase 1 precompile and the Phase 2 script-syntax test. |
| Lesson text goes into HTML and a `<script>` block. | 2 | The hostile fixture. Escape `</script`, `<!--`, and U+2028 and U+2029 in embedded data. |
| Answer key strings are free text (`1. c, 2. a`, but one test file uses `1-A`). | 2 | A pinned grammar and the "unparseable means absent" rule. |
| Jsdom runs no inserted script and has no drag, no layout, and no real timers for the window. | 2, 3 | The jsdom rules in section 4. Manual browser review for the rest. |
| `xmllint` is absent on this host. | 3 | Q3. |
| A zip helper that reads local headers gets wrong sizes. | 3 | Read the central directory. A manual `unzip -t` and `unzip -l` cross-check (both exist here). |
| A lesson id can hold spaces or `..`, for example `01-First _workbook`. | 3, 4 | The hostile id tests. The manifest `href` resolves to a real entry. |
| Whole-dashboard `npm run lint` fails at base. | 1, 4 | Q2. |
| A new dependency tree enters a public repo. | 1 | `PROJECT_AUDIT` (base: 0 vulnerabilities). The lock diff removes 0 `"version"` lines. |
| The offline claim breaks if a page links a remote image or font. | 2 | The CSS offline rule. The spec lists no article images. Inline any image as a data URI. |
| `Buffer` as a `Response` body can fail `tsc` under TypeScript 5.9. | 4 | `new Uint8Array(buffer)`. |

### Open questions (non-blocking, each has a default)

- Q1. The Phase 1 heading tag holds the role base `7385051e`, as ordered, but the role rule says the phase base must not predate the strategy commit. Default: keep the tag, and recapture after the strategy commit (section 1).
- Q2. The spec criterion "`npm run lint` passes with zero errors" is false at base: 2 errors in `vitest-jest-dom.d.ts` and 4 warnings in 4 files. Default: scope lint to this track's files with `--max-warnings 0`, keep the whole-run list equal to base, leave the unrelated file alone, and record the deviation at closeout. The PM may order a separate fix.
- Q3. `xmllint` is absent. Default: the Phase 3 test fails when it is absent and the always-on `DOMParser` check runs. The orchestrator or PM installs `libxml2-utils` before the Phase 3 Red, or amends the task to the in-process parse. This role cannot install a system package.
- Q4. The SCORM score unit is not in the spec. Default: an integer percent from 0 to 100 with min 0 and max 100.
- Q5. The template and the document shell. Task 4 says "full HTML structure" and "all CSS inline". Phase 2 says the standalone page wraps many lessons in one document. Default: the template is a fragment with no doctype, the exporters own the shell, and one CSS source feeds both (`getDigitalExportCss()` through one `{{{css}}}` slot or the exporter shell). The Phase 2 strategy refresh settles it.
- Q6. The plan puts tests in `lib/exporters/__tests__/`, but the repo keeps older tests in the flat `dashboard/__tests__/`. Vitest finds both. Default: keep the plan paths, and keep the fixtures next to the tests.
