# Test strategy: Interactive Digital Export

Track: `interactive_digital_export_20260408`. Written 2026-11-29 for the plan of commit `7385051e`. Runner: Vitest 5.1 in `dashboard/` (`CI=true npx vitest run <files>`). Every heavy command runs in ONE `heavy-run.sh` wrapper and never nests. The exact commands are in plan.md, section "Gate commands (orchestrator environment)".

Section 3 covers Phase 1 in full (accepted, checkpoint `bfe93c90`). Section 4 covers Phase 2 in full (refreshed 2026-11-30). Sections 6 and 7 are outlines for Phases 3 and 4. Section 8 holds the risk list and open questions. The strategy role refreshes each outline before its phase starts.

## 1. phase_base_sha capture point

The orchestrator captures `phase_base_sha` after this strategy commit lands. Run `git rev-parse HEAD` right after the commit. Do it before the first Phase 1 task edits a file outside `measure/`. Record the value as immutable.

Do not use `7385051e` as the phase base. It is the role base, and it predates this strategy commit. The orchestrator ordered the tag `[phase_base_sha: 7385051e]` in the Phase 1 heading. The orchestrator replaces that value with the captured value.

Phase 2 follows the same rule. The Phase 2 heading holds the tag `[phase_base_sha: 41a1d1cd]`, which is the Phase 2 role base. It predates the Phase 2 strategy commit, so it is not the phase base. Right after the Phase 2 strategy commit lands, and before the Task 1 Red role edits a file outside `measure/`, the orchestrator runs `git rev-parse HEAD`. The orchestrator writes that value into the tag and treats it as immutable. Never embed a SHA taken before the committed strategy.

## 2. Phase map

| Phase | Tasks | Red | Green | Risk | Why |
|---|---|---|---|---|---|
| 1 Foundation | 1 to 4 setup, 5 Red, 6 Green, 7 gate, 8 manual | Task 5 | Task 6 | medium | A new dependency tree enters a public repo. The template holds client JS and has no test until Phase 2. |
| 2 Standalone HTML | Red, Green, edge, absent key, tap test, coverage, manual | Task 1 (true Red); Tasks 3, 4, 5 (guards, section 4.7) | Task 2; fixes for failing guards in Tasks 3 to 5 | high | Lesson text goes into HTML through one raw sink (`{{{sentence}}}`). The file leaves the repository. A student reads the score. |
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

## 4. Phase 2: Standalone HTML (risk: high)

Refreshed 2026-11-30 at role base `41a1d1cd` (Phase 1 accepted, checkpoint `bfe93c90`). Tests are in `lib/exporters/__tests__/html-exporter*.test.ts`. Fixtures are in section 5. The Phase 2 role base is not the phase base: the orchestrator captures `phase_base_sha` after the Phase 2 strategy commit (section 1).

### 4.1 What Phase 1 taught

- `lesson-interactive-template.test.ts` pins the template behavior: key grammars, tap pairing, partial and orphan keys, Submit marks, score text. Phase 2 does not copy those tests. It tests the exporter and the document the exporter builds.
- The template is a fragment. Its script finds its own lesson with `document.currentScript.closest('.digital-export')`. Two lessons on one page get two scripts and two separate states.
- Fixtures are English and hand-built. They pass `WorkbookLessonSchema.parse`. No role reads lesson JSON under `primary/` or `content/` for a test.
- The PM cap of Phase 1 is the default: one open round and one review pass. Items that are not a wrong result go to `measure/tech-debt.md`. Reviewers label each finding W (wrong result) or D (defer). The PM may change this.
- The three Phase 1 test files and the print files get no edit in Phase 2 (section 4.8).

### 4.2 Decisions

| # | Decision | Reason |
|---|---|---|
| D1 | The template stays a fragment. The exporter owns the shell and passes no `css` to the template, so the template emits no `<style>`. One `<style>` sits in `<head>` and holds `getDigitalExportCss()`. | Settles Q5. One CSS source. CSS appears once, not once per lesson. |
| D2 | The exporter sanitizes `vocab_fill[].sentence` on a copy before it renders. It keeps the exact marker `<span class="blank"></span>` and escapes every other `& < > " '`. The template keeps `{{{sentence}}}`. The print template keeps its own raw sink (Q10). | Probe 2026-11-30: a sentence `</p><script>window.__pwned=1</script>` reaches the output as a live `<script>` element. `lib/lesson-package/build.ts` emits exactly this marker. A read-only scan of the lesson JSON under `primary/` and `secondary/` found no tagged sentence with another tag, no other angle bracket, and no entity (counts are in the strategy log). The rule changes no real lesson. AI generators write some lesson fields, and the exported file leaves the repository. |
| D3 | One script per lesson, owned by the template. No shared script. | The Phase 1 tests pin the script, and Phase 3 reuses the template. The cost is about 16 KB per lesson (script) plus the CSS once (about 4.7 KB). The Green log records the measured bytes. |
| D4 | `generateStandaloneHtml(lessons, projectMeta): string` is synchronous. It reads the template on the first call, compiles it once, and caches it outside development. It uses `Handlebars.create()`, registers no global helper, and leaves `noEscape` and `strict` off. | Next.js and Vitest can import the module without a file read. The print helpers `icon` and `concat` stay untouched. |
| D5 | An empty lesson array returns a valid shell with no lesson section, no nav, and no script. It does not throw. | The Phase 4 route owns the HTTP answer for an empty project. |
| D6 | The lesson index is 1-based: lesson n has `id="lesson-n"`, `lessonIndex` n, and `totalLessons` N. | It matches the template label "Lesson n of N" and `data-lesson-index`. |
| D7 | With N of 2 or more, one `nav[aria-label="Lessons"]` holds N anchor links. With N of 1 or 0, no nav holds links. The per-lesson label nav and `h1` of the fragment stay as Phase 1 wrote them. | The plan says a single lesson needs no sidebar nav. Review C may label the repeated `h1` and `Lesson navigation` landmark D (Q9). |
| D8 | The `<title>` text contains `seriesName` and `levelNumber`, escaped. | Each export needs a page title. The spec names no format. |

### 4.3 Document contract

Tests query these hooks. Red may refine a hook and must state the reason in the Red log.

| Hook | Expectation |
|---|---|
| Doctype | `<!DOCTYPE html>` once, at index 0 of the string. |
| `html` | `lang="en"` (Review C F11). |
| `head` | First element is `<meta charset="utf-8">`. Also `<meta name="viewport" content="width=device-width, initial-scale=1">`, a non-empty `<title>`, and the one `<style>`. |
| Style | The `<style>` text equals `getDigitalExportCss()`. No `<style>` sits in `body`. |
| Lesson section | `[id="lesson-n"]` for n from 1 to N. Each holds one `.digital-export` with `data-lesson-index` n and `data-total-lessons` N. |
| Nav | See D7. Link n has `href="#lesson-n"`. The target id exists once. The link text equals the lesson title. |
| Scripts | `document.scripts.length` equals N. Each script is inline, has no `src`, and compiles with `new vm.Script`. |
| Offline | No `http:`, `https:`, or `//` in any `src`, `href`, `action`, `srcset`, or CSS `url(`. No `@import`, `link`, `img`, `iframe`, `object`, `embed`, or `form`. Every `a[href]` starts with `#`. |
| SCORM | The whole output holds no `scorm` in any letter case. |
| Radios | The count per lesson equals the sum of its fixture options. Each question has its own `name`. No `name` repeats in the document. |

### 4.4 Test files and the task split

| Plan task | File | Kind |
|---|---|---|
| 1 Red | `html-exporter.test.ts`, with the fixtures and the jsdom helper as test support files | True Red: every test fails because `../html-exporter` does not resolve. It holds the whole exporter contract, so Green builds against a Red test. |
| 2 Green | none | Implements `html-exporter.ts` (and at most one shared module, section 4.8). |
| 3 Edge cases | `html-exporter-edge.test.ts` | Guards: Phase 1 or Task 2 already gives the behavior. |
| 4 Absent key | `html-exporter-keys.test.ts` | Guards, plus the partial-key regression table. |
| 5 Tap path | `html-exporter-tap.test.ts` | Guards in a two-lesson document. |
| 6 Coverage | none | Reads a labeled value (section 4.7). |
| 7 Manual verification | none | Browser record (section 4.9). |

Task 1 groups (all in `html-exporter.test.ts`):

| Group | How | Falsified by |
|---|---|---|
| G1 Plan assertions | The result is a `string`. The doctype is once at index 0. The title is the text of the `h1`. The radio count equals the sum computed from the fixture. No `SCORM.setvalue`. | A second doctype, a count mix-up, a SCORM call. |
| G2 Shell | `lang`, charset first in `head`, viewport, a non-empty title with `seriesName` and `levelNumber`, one `<style>` in `head`, none in `body`. | A missing meta tag, a style in each lesson. |
| G3 Offline and no SCORM | The Offline and SCORM rows of section 4.3 on the whole output. | A remote URL, a leftover SCORM word. |
| G4 Lessons and indices | Three lessons give ids `lesson-1` to `lesson-3`, the right `data-*` values, and unique ids and radio names across the document. | Every lesson rendered with index 1 (mutant M1). |
| G5 Nav | N of 3 gives one nav with three links that resolve. N of 1 gives no links. N of 0 gives no links. | A nav for one lesson, a dead anchor. |
| G6 Scripts | Count equals N. Each script has no fixture text. Each compiles. | A shared or missing script, lesson text inside a script. |
| G7 Hostile text | Section 4.5. | A live script, an `on*` attribute, a lost character. |
| G8 Radio isolation | In jsdom, checking an option in lesson 2 question 1 leaves lesson 1 question 1 as it was. | A repeated radio name. |
| G9 Template load | With `process.cwd` pointed at an empty temporary folder, the call throws an `Error` whose message names `lesson-interactive.html`. Optional: the import reads no file; a second call does not read again. | A silent empty page. |
| G10 Environment isolation | `Object.keys(Handlebars.helpers)` is equal before and after a call. Optional: a print render of a fixture is equal before and after. | A helper on the global object. |
| G11 Fixture check | Each valid fixture passes `WorkbookLessonSchema.parse`. The fixture counts are non-zero and differ from each other. | Fixture drift, a vacuous count. |

The Red author may add tests and may not drop a group.

Task 3 groups: E1 one lesson (no links, one section). E2 empty array (valid document, one style, zero scripts, no throw). E3 no `vocab_match` omits only `[data-match-section]`. E4 no `vocab_fill` omits only `[data-fill-section]`. E5 an empty `comprehension_questions` omits only `[data-mc-section]`. In E3 to E5 the article, vocabulary, writing prompt, and Submit button stay. E6 the input is unchanged (`JSON.stringify` equal before and after, for a keyed and a hostile lesson). E7 two calls return the same string. E8 a size guard: 30 copies of `fullLesson` stay under a limit that is 1.5 times the measured size, rounded up to 50 KB. The test comment names the measured value.

Task 4 groups (jsdom, whole document):

| Group | How | Falsified by |
|---|---|---|
| K1 Differential | The keyed `fullLesson` has non-empty `data-mc-key`, `data-match-key`, and `data-fill-key` (the control). Its twin without the three keys has all three empty. | A control that never had a key, a leaked key. |
| K2 No key | Answer MC, pair a match, type a fill, press Submit. No `.feedback-correct`, `.feedback-incorrect`, `.matched`, or `.wrong`. Every `.mc-result` stays hidden. The score text is `No scored activities in this lesson.` The keyed twin gives `Score: n / m`, parsed as two labeled integers. | A score for an unkeyed activity. |
| K3 Mixed | MC keyed, match and fill absent: the total equals the MC question count. | A total that counts unkeyed items. |
| K4 Partial-key table | The Phase 1 R4 and PA3 table runs in lesson 2 of a two-lesson document: an unkeyed pair before Submit, after Submit, a keyed definition re-paired to an unkeyed word, a key that names no rendered word (`99. a`), an orphan fill key (`99. cat`). Each row asserts no `.wrong` and no wrong `aria-label` on an unkeyed card, one visible summary, and the score text. Lesson 1 stays untouched. | The Phase 1 defects returning (mutants M6, M7). |
| K5 Unparseable key | A key `garbage` counts as absent. The script-ran probe: the match section reads `data-has-key="false"` after load, although the template rendered `true`. | A page whose script never ran. |

Task 5 groups (jsdom, two lessons, lesson 2 under test):

| Group | How | Falsified by |
|---|---|---|
| P1 Click path | Click word n, then click its definition. Both cards get `matched`. `aria-pressed` returns to `false`. Lesson 1 cards carry no state class. | A cross-lesson leak (mutant M10). |
| P2 Touch path | `pointerdown`, `pointerup`, `click` with `pointerType` `touch` gives the same result. | A double toggle. |
| P3 Wrong pair | The pair gets `wrong`. The recorder holds one 1500 ms request. After the test runs it, neither card has `wrong`. A matched pair stays matched. | A pair that never resets. |
| P4 Submit scope | Submit in lesson 2 shows its score. The `.score-box` of lesson 1 stays hidden. | A shared Submit. |
| P5 No drag | The test file sends no `dragstart`, `dragover`, or `drop` event. | A claim of "tap only" with a drag in the test. |

Select every match card by `data-number` or `data-letter` inside its lesson section. The script shuffles the definitions on load, so a position index fails by chance (A3).

### 4.5 Hostile text (G7)

`hostileLesson` puts hostile text in every string field. Sentence rows go through the D2 sanitizer. All other fields go through Handlebars escaping. `hostileMeta` holds `</title><script>window.__pwned=1</script>` as `seriesName`.

| Input | Expected after load |
|---|---|
| Sentence `The <span class="blank"></span> sleeps.` | One input sits at the blank. No empty blank remains. The Phase 1 T7 result holds through the exporter. |
| Sentence `a <b>bold</b> & "q" it's` | No `b` element. The paragraph text equals the input, escaped once (no visible `&amp;`). |
| Sentence `</p><script>window.__pwned=1</script>` | No extra `script` element. The text shows. |
| Sentence `<img src=x onerror="window.__pwned=1">` | No `img` and no element with an `on*` attribute in the fill section. |
| Sentence `<span class="blank" onclick="window.__pwned=1"></span>` | Not the exact marker, so it shows as text. No `onclick`. |
| Sentence `<span class="blank">x</span>` and `<!-- c -->` | Both show as text. No comment node. |
| Title, paragraph, word, definition, question, option, prompt: `</script><script>window.__pwned=1</script>`, quotes, `&`, `<`, `{{x}}`, U+2028 | `textContent` of the matching hook equals the raw string. `window.__pwned` stays unset. |
| `vocab_match_answer_string` `1. a" onmouseover="window.__pwned=1` | `getAttribute('data-match-key')` equals the raw string. The section has no `onmouseover`. |
| `hostileMeta` | `document.title` holds the raw text. `head` holds no `script`. |

Whole-document checks: `document.scripts.length` equals N, no element has an attribute that starts with `on`, and `window.__pwned` is `undefined`. The U+2028 row is a plain text round trip. No lesson text enters a script, so no script escaping is needed.

### 4.6 jsdom rules

- Put the loader in `__tests__/fixtures/load-page.ts` so Phases 3 and 4 reuse it. It builds `new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole, beforeParse })` from the `jsdom` package and loads the whole exported document, not a fragment inside a body.
- The Vitest jsdom environment does not run inserted scripts, so each test uses the `jsdom` package.
- Collect the virtual console `jsdomError` events. Each test asserts the list is `[]`. A script error does not fail a test by itself (A4).
- Replace `window.setTimeout` and `window.clearTimeout` in `beforeParse` with a recorder that stores the function and the delay. Tests assert the 1500 ms request, then run the stored function.
- Inline scripts run while the constructor parses. As in Phase 1, tests click after the constructor returns.
- A helper `must(selector)` throws when a query finds nothing, so an empty result never passes (A4).

### 4.7 Red proof for guard tests, and mutants

A guard test passes at the role base because Phase 1 or Task 2 already gives the behavior. Task 1 is true Red. Tasks 3 to 5 write guards. The rules:

- A test that fails at the role base is Red as usual. Green fixes the exporter or the template.
- A task whose tests all pass records `Red: guards only`. The mid-red log holds one row per mutant: the mutant, the first failing test, and the exit code. This follows the Phase 1 record of guards that pass at the role base.
- The Task 3 Red role runs the sweep for Task 1 and Task 3 tests. The Task 4 and Task 5 Red roles run their own rows.
- A mutant lives in a scratch copy of `dashboard/` (symlink `node_modules`). It never changes a repository file. The Phase 1 probe in `~/.cache/ide-p1-red4b/` is the model.

| Mutant | Change in the scratch copy | First failing group |
|---|---|---|
| M1 | Every lesson renders with `lessonIndex: 1`. | G4, G8 |
| M2 | The exporter passes `css` to each lesson. | G2 |
| M3 | The exporter passes `scorm: true`. | G1, G3 |
| M4 | The exporter skips the sentence sanitizer. | G7 |
| M5 | The nav appears for N of 1, or a link target is off by one. | G5 |
| M6 | The template at `git show 21c63460~1:dashboard/templates/digital/lesson-interactive.html`. | K4 |
| M7 | The template at `git show ccab1781~1:dashboard/templates/digital/lesson-interactive.html`. | K4 |
| M8 | The exporter omits `lang`, charset, or viewport. | G2 |
| M9 | The exporter replaces the sentence in the input object. | E6 |
| M10 | Lesson 2 shares the script state of lesson 1 (one global `partnerOf`). | P1, P4 |

### 4.8 Gates, commands, and guardrails

| Gate | Passes when |
|---|---|
| Red gate (Task 1) | `RED_TEST_COMMAND` exits non-zero. The first error names the unresolved `../html-exporter` module. No test is skipped. No other error exists, for example a syntax error. The Red role wrote no product file. The fixtures and the loader exist. |
| Green gate (Task 2) | `GREEN_TEST_COMMAND` exits 0 with no skipped test. The Task 1 test file has no diff between the Red and Green commits. `PROJECT_LINT`, `PROJECT_CHECKS`, and `PROJECT_TESTS` exit 0, with no `--exclude`. The artifact checks below pass. |
| Guard tasks (3 to 5) | Red per section 4.7. Green: `GREEN_TEST_COMMAND` exits 0. A failing guard gets a fix in the exporter or the template, and the Phase 1 tests stay green. |
| Coverage gate (Task 6) | `PROJECT_COVERAGE` exits 0. The text table row of each Phase 2 source file under `lib/exporters/` (`html-exporter.ts` and any shared module) shows line coverage of 80 or more. The labeled values go into the Green log, not into plan.md (A5). |
| Closeout gate | The Green gate commands exit 0 on the head. `PROJECT_AUDIT` exits 0. `PROJECT_BUILD` exits 0. The browser record (section 4.9) exists. The artifact checks pass. |

Artifact checks (all `0 files` or `0 hits` unless noted):

- `git diff --stat <phase_base_sha> -- dashboard/lib/template-renderer.ts dashboard/templates/primary_template.html dashboard/templates/secondary_template.html dashboard/lib/workbook-schema.ts` lists 0 files.
- `git diff --stat <phase_base_sha> -- dashboard/lib/exporters/__tests__/lesson-interactive-template.test.ts dashboard/lib/exporters/__tests__/shared-styles.test.ts dashboard/lib/exporters/__tests__/shared-styles-touch.test.ts` lists 0 files, unless the orchestrator orders a Phase 1 remediation.
- The top 30 lines of `html-exporter.ts` hold the comment block with the three facts: the template path from `process.cwd()`, the helper scope on the global object, and the compiled-template cache (the Phase 1 plan note).
- `html-exporter.ts` imports `lib/filesystem.ts` as a type only, or not at all. The exporter reads no lesson file.
- `grep -nE "dragstart|dragover|drop['\"]" dashboard/lib/exporters/__tests__/html-exporter-tap.test.ts` finds 0 hits.
- No file of `lib/exporters/` holds `measure/tracks` or `level-tests` (the `measure/tracks` part is in `PROJECT_CHECKS`).

Commands (exact text is in plan.md):

- `RED_TEST_COMMAND` and `GREEN_TEST_COMMAND` use the substring filter `lib/exporters/__tests__/html-exporter`. It matches every Phase 2 test file and no other file. A mistyped file name makes Vitest exit 1 with "No test files found", which is not a valid Red. The Red gate needs the named first error.
- While the Task 1 Red window is open, the orchestrator runs `PROJECT_TESTS` with `--exclude lib/exporters/__tests__/html-exporter.test.ts`. The Green gate removes the exclude. A guard task opens a window only when one of its tests fails at the base, and then it excludes that file.
- An inner loop may run `npx vitest run --changed <role_base_sha>` and must name the `html-exporter` test files too, because the exporter reads the template with `fs`. A gate never uses `--changed`.
- `PROJECT_COVERAGE` is the narrowed form of `npm run test:coverage`. The Green role runs it once and confirms that the text table has a row for each source file. If the narrowed form fails, the role runs the full `npm run test:coverage` and reads the same rows.

Guardrails and changed-contract risks:

- Print stays unchanged (first artifact check). The exporter is pure: it takes `WorkbookLesson[]` and `ProjectMetadata`, and only the Phase 4 route reads lessons.
- Green may add one shared module under `lib/exporters/` for the template load and the sanitizer, so Phase 3 reuses both and never opens the sentence sink again. Then coverage covers both files.
- Green may add rules to `shared-styles.ts` for the shell classes. The Phase 1 CSS tests (class contract, 14 px floor, no print rule, offline, balanced braces) must stay green.
- Green may edit the template only when a Phase 2 test proves a defect. Each edit needs a named test.
- `scorm: false` stays the only flag Phase 2 sets. The Phase 3 shell reuses the three pinned shell facts of the plan note (Review C r2 F11).
- The keyed export holds the answer keys in `data-*` attributes. The spec accepts this tradeoff (Answer visibility). Review B Nit 2 is a D item in tech debt.

### 4.9 Review applicability and the browser record

| Review | Applies | Scope |
|---|---|---|
| Security (Review B) | Yes | The sentence sanitizer, every escaped sink, key attributes, no external request, no `eval`, no network. |
| UX/API (Review C) | Yes | The document shell, the nav, the exported function contract, the activity rules in the full document, and the repeated landmark and `h1` (Q9). |
| Adversarial testing | Yes | Hostile fixtures of section 4.5, lesson counts 0, 1, and 30, duplicate titles, two identical lessons. |
| Browser review | Yes | The exported file opened through `file://`. Section below. |

Task 7 browser record. Generate the file once, outside the repository:

`mkdir -p /tmp/ide-p2 && cd dashboard && npx tsx -e "Promise.all([import('./lib/exporters/html-exporter'), import('./lib/exporters/__tests__/fixtures/digital-lessons'), import('fs')]).then(([e, f, fs]) => fs.writeFileSync('/tmp/ide-p2/digital-p2.html', e.generateStandaloneHtml([f.fullLesson, f.secondLesson], f.makeProjectMeta())))"`

The command form is untested at strategy time. The role that runs it adjusts the import names to the fixture exports and records the final form. Record these checks: (1) Chrome desktop opens the file with the network blocked and shows both lessons. (2) A tablet viewport (820 by 1180) shows no horizontal scroll. (3) A real pointer drag pairs cards. (4) A tap or click pairs cards without drag. (5) Each nav link scrolls to its lesson. (6) The keyboard reaches the nav, the cards, and Submit with a visible focus ring. (7) The score text appears per lesson. Say "not run" for a check that did not run (A6). Phase 1 left drag and layout unproven in jsdom, so this record is the only proof of both.

### 4.10 Artifact tests and live behavior tests

| Class | Phase 2 items |
|---|---|
| Output shape (string checks on the result) | G1 doctype, title, and radio count; the SCORM and offline scans; the size guard. They check the text, not a running page. |
| Live behavior (jsdom runs the real script) | G7, G8, K1 to K5, P1 to P5, E-group behavior rows, the script-ran probe. |
| Artifact or document | The comment block, the grep checks, the plan lines, the coverage reading. They prove presence, not behavior. |

### 4.11 Anti-pattern coverage (Phase 2)

| ID | Defense in this phase |
|---|---|
| A3 | The radio count is an integer computed from the fixture, not "any digit". The score text parses as `Score: <n> / <m>` with labeled integers. The coverage value is read from the row of a named file. Cards are selected by `data-number` or `data-letter`, never by position. |
| A4 | Fixture counts are asserted non-zero before an output count is compared. `must(selector)` fails on an empty query. K1 has a keyed control. The script-ran probe proves the script executed. Each `jsdomError` list is asserted `[]`. No `it.skip`, `it.todo`, or `skipIf`. A guard-only Red needs the mutant table (section 4.7). |
| A5 | A task becomes `[x]` only with its commit SHA and an exit code. No count and no coverage value sits in plan.md; both go to a log. |
| A6 | No note says "XSS-safe", "offline-proven", or "works on tablets" before the matching test or browser check. The browser record says "not run" for a check that did not run. |
| A7 | The offline and SCORM scans cover the whole output and drop no line. The hostile checks scan every element. |
| A9 | No test reads `measure/tracks`, `primary/`, or `content/`. `PROJECT_CHECKS` fails on `measure/tracks` in `lib/exporters`. |
| A2, A10 | Not applicable: no publish gate and no generated facts. A1 and A8 are retired. |

### 4.12 Not tested here, and why

- Drag and drop, pointer hit testing, and the visual look: jsdom has no `DragEvent`, no `DataTransfer`, and no layout. The browser record covers them.
- Client script line coverage: the script is a string, so v8 does not count it. The behavior tests are the proof.
- The SCORM page shell and `SCORM.` calls: Phase 3.
- The route, the filename, and the download: Phase 4.

## 5. Fixtures

Location: `dashboard/lib/exporters/__tests__/fixtures/digital-lessons.ts`. The plan puts the tests next to the code, so the fixtures sit next to the tests. The repo's flat `dashboard/__tests__/fixtures/` stays for older tests. Phase 2 creates the file. Phases 3 and 4 reuse it.

- A factory `makeLesson(overrides)` returns a typed `WorkbookLesson` that passes `WorkbookLessonSchema.parse` (the schema requires `short_answer_question`). A factory `makeProjectMeta(overrides)` returns a `ProjectMetadata`.
- Fixtures: `fullLesson` (3 MC questions of 3, 4, and 2 options, so 9 radios; 4 match items; 5 fill items; 6 vocabulary entries; 2 article paragraphs; all keys). Each count differs from the others, so a mix-up shows. Then `secondLesson` (2 questions of 2 and 3 options, 3 match items, 1 fill item, all keys), `noMatchLesson`, `noFillLesson`, `noKeyLesson` (the `fullLesson` copy without `mc_answers`, `vocab_match_answer_string`, and `vocab_fill_answer_string`, so the keyed twin is the control), `hostileLesson`, and `hostileMeta`.
- Export these names from `fixtures/digital-lessons.ts`: `makeLesson`, `makeProjectMeta`, `fullLesson`, `secondLesson`, `noMatchLesson`, `noFillLesson`, `noKeyLesson`, `hostileLesson`, `hostileMeta`. The Task 7 command and Phases 3 and 4 import them.
- The jsdom loader lives in `fixtures/load-page.ts` (section 4.6). Vitest runs only `*.test.ts` files, so the support files under `fixtures/` do not run as tests.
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
- Phase 3 reuses the Phase 2 sentence sanitizer (D2) and the three pinned shell facts (`lang`, charset, viewport). A SCORM page must never open the `{{{sentence}}}` sink again. The Phase 3 hostile fixtures include the Phase 2 sentence rows.
- The Phase 2 shared CSS makes `body` a flex row at `min-width: 48rem`. The Phase 3 SCORM page shell must therefore hold a `main` wrapper around the lesson content. A shell without `main` gives a 552.8 px paragraph inside a 1264 px body at 1280 px wide. This is a rule for the Phase 3 shell, not a defect in the delivered Phase 2 export. Source: `measure/runs/interactive_digital_export_20260408/review-a-p2-r3-fa565d90.json`, finding F9.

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
| The template path uses `process.cwd()`, as `template-renderer.ts` does. A run from the repo root gives ENOENT. | 2, 3, 4 | All gates use `cd dashboard`. A missing template throws with the path in the message (G9). The exporter reads the template on the first call, never at import, so a Next.js build that imports the module reads no file. `next.config.ts` has no `output` setting and no `outputFileTracingIncludes`, and `template-renderer.ts` already loads by `process.cwd()`. Phase 2 adds no config. The Phase 4 build and route test show the load under Next. |
| Handlebars helpers are global per process. A clash with `icon` or `concat` changes print output. | 2 | D4: `Handlebars.create()` and no helper. G10 compares `Object.keys(Handlebars.helpers)` before and after. |
| `{{` inside the inline JS parses as a Handlebars tag. | 1, 2 | The Phase 1 precompile and the Phase 2 script-syntax check (G6). |
| Lesson text reaches the page through two sinks: Handlebars escaped output, and the raw `{{{sentence}}}`. No lesson data enters the `<script>` (data reaches it through `data-*` attributes). | 2 | D2: the exporter sanitizes the sentence. The hostile fixture of section 4.5. M4 proves the test can fail. |
| Radio `name` is `mc-<lessonIndex>-<number>`. A repeated `lessonIndex` makes lessons share radio groups, so a choice in lesson 2 clears a choice in lesson 1. | 2 | G4 and G8. M1 proves the tests can fail. |
| The script is about 16 KB per lesson, so a 30-lesson file carries the script 30 times. | 2 | D3. The Green log records the bytes. E8 is a gross-growth guard, not a budget. |
| Answer key strings are free text (`1. c, 2. a`, but one test file uses `1-A`). | 2 | A pinned grammar and the "unparseable means absent" rule. |
| Jsdom runs no inserted script and has no drag, no layout, and no real timers for the window. | 2, 3 | The jsdom rules in section 4.6. Manual browser review for the rest (section 4.9). |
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
- Q5. SETTLED 2026-11-30 (D1). The template is a fragment with no doctype. The exporter owns the shell, passes no `css`, and puts the one `<style>` in `<head>`.
- Q6. The plan puts tests in `lib/exporters/__tests__/`, but the repo keeps older tests in the flat `dashboard/__tests__/`. Vitest finds both. Default: keep the plan paths, and keep the fixtures next to the tests.
- Q7. The raw sink `{{{sentence}}}`: sanitize in the exporter, or trust in-house content. Default: sanitize (D2). If the PM reverses this, the sentence rows of section 4.5 and mutant M4 drop. The title, paragraph, option, and key rows stay.
- Q8. An empty lesson array. Default: a valid shell and no throw (D5). The Phase 4 route may reject it with 400 or 404 before the call.
- Q9. The fragment repeats an `h1` and a `Lesson navigation` landmark in each lesson. Default: leave them (D7). Review C may label them D. A fix means a template edit with a named test.
- Q10. The print template holds the same raw sink at `primary_template.html:2080`. Default: out of scope. The print path renders in-house content to a PDF, and the track must not change print files (guardrail, section 4.8).
- Q11. `UX_REQUIRED`. Default: `always` for Phase 2. No `PROJECT_DEV_URL` is needed, because the browser record opens the exported file through `file://` (section 4.9). The orchestrator may set `auto`.
- Q12. The Red gate for guard tasks (3 to 5). Default: a task whose tests all pass at the role base records `Red: guards only` with the mutant table of section 4.7. The orchestrator accepts this form. The plan wording "Confirm the tests fail (Red)" holds for Task 1 and for any test that fails at the base.
