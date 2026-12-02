# Test strategy: Interactive Digital Export

Track: `interactive_digital_export_20260408`. Written 2026-11-29 for the plan of commit `7385051e`. Runner: Vitest 5.1 in `dashboard/` (`CI=true npx vitest run <files>`). Every heavy command runs in ONE `heavy-run.sh` wrapper and never nests. The exact commands are in plan.md, section "Gate commands (orchestrator environment)".

Section 3 covers Phase 1 in full (accepted, checkpoint `bfe93c90`). Section 4 covers Phase 2 in full (refreshed 2026-11-30). Section 6 covers Phase 3 in full (refreshed 2026-11-30 at role base `fc05bc45`). Section 7 covers Phase 4 in full (refreshed 2026-11-30 at role base `5af08d07`). Section 8 holds the risk list and open questions. The strategy role refreshes each outline before its phase starts.

## 1. phase_base_sha capture point

The orchestrator captures `phase_base_sha` after this strategy commit lands. Run `git rev-parse HEAD` right after the commit. Do it before the first Phase 1 task edits a file outside `measure/`. Record the value as immutable.

Do not use `7385051e` as the phase base. It is the role base, and it predates this strategy commit. The orchestrator ordered the tag `[phase_base_sha: 7385051e]` in the Phase 1 heading. The orchestrator replaces that value with the captured value.

Phase 2 follows the same rule. The Phase 2 heading holds the tag `[phase_base_sha: 41a1d1cd]`, which is the Phase 2 role base. It predates the Phase 2 strategy commit, so it is not the phase base. Right after the Phase 2 strategy commit lands, and before the Task 1 Red role edits a file outside `measure/`, the orchestrator runs `git rev-parse HEAD`. The orchestrator writes that value into the tag and treats it as immutable. Never embed a SHA taken before the committed strategy.

Phase 3 follows the same rule. The Phase 3 heading holds the provisional tag `[phase_base_sha: fc05bc45]`, which is the Phase 3 role base (`fc05bc459ef6a66dfe72c3adb8044d4f026791d5`, the Phase 2 checkpoint commit). That SHA predates this strategy commit, so it is not the phase base. The exact capture point is right after this strategy commit lands and before the Task 1 Red role edits a file outside `measure/`. At that point the orchestrator runs `git rev-parse HEAD`, writes the value into the Phase 3 tag, and treats it as immutable. This role never embeds a SHA that predates the committed strategy.

Phase 4 follows the same rule. The Phase 4 heading holds the provisional tag `[phase_base_sha: 5af08d07]`, which is the Phase 4 role base (`5af08d07`, the Phase 3 checkpoint commit). That SHA predates this strategy commit, so it is not the phase base. The exact capture point is right after this Phase 4 strategy refresh commit lands and before the Task 1 Red role edits a file outside `measure/`. At that point the orchestrator runs `git rev-parse HEAD`, writes the value into the Phase 4 tag, and treats it as immutable. This role never embeds a SHA that predates the committed strategy.

## 2. Phase map

| Phase | Tasks | Red | Green | Risk | Why |
|---|---|---|---|---|---|
| 1 Foundation | 1 to 4 setup, 5 Red, 6 Green, 7 gate, 8 manual | Task 5 | Task 6 | medium | A new dependency tree enters a public repo. The template holds client JS and has no test until Phase 2. |
| 2 Standalone HTML | Red, Green, edge, absent key, tap test, coverage, manual | Task 1 (true Red); Tasks 3, 4, 5 (guards, section 4.7) | Task 2; fixes for failing guards in Tasks 3 to 5 | high | Lesson text goes into HTML through one raw sink (`{{{sentence}}}`). The file leaves the repository. A student reads the score. |
| 3 SCORM | Red, API file, Green, manifest tests, coverage | Task 1 (true Red); Tasks 4, 5 (guards, section 6.1) | Tasks 2, 3; fixes for failing guards in Tasks 4, 5 | high | Lesson ids become zip paths. Titles become XML. The page talks to an LMS API. Compliance claims need proof. |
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

## 6. Phase 3: SCORM 1.2 Exporter (risk: high)

Refreshed 2026-11-30 at role base `fc05bc45` (Phase 2 accepted, checkpoint `6d208f93`). Tests live in `lib/exporters/__tests__/scorm-exporter*.test.ts`. Phase 3 reuses the fixtures of section 5 and the jsdom loader `fixtures/load-page.ts`. Every fixture is English and synthetic. No role reads a lesson JSON file for a test. This phase installs no system package, uploads no file, and uses no paid service. The full-suite and coverage gates set `TMPDIR=/home/daniebo/.cache/tmp`, because `/tmp` has less free space.

### 6.1 Task split and Red order

| Task | File | Kind |
|---|---|---|
| 1 Red | `scorm-exporter.test.ts` | True Red. It holds the whole exporter contract, groups Z1 to Z12. Every test fails because `../scorm-exporter` does not resolve. Green builds against this test. The Red role writes no product file. |
| 2 API wrapper | none | Static `lib/exporters/scorm-api.js`, copied verbatim into the zip. No unit test. `PROJECT_CHECKS` checks its syntax and its five methods. |
| 3 Green | none | Implements `scorm-exporter.ts` with an in-memory `ZipArchive` and the page shell. |
| 4 Manifest names | `scorm-exporter-manifest.test.ts` | Guards. The identifier and organization title already pass after Task 3. |
| 5 Manifest structure | `scorm-exporter-structure.test.ts` | Guards. The DOMParser structure rows and the tool-availability record already pass after Task 3. |
| 6 Coverage | none | Reads a labeled row (section 6.8). |
| 7 Manual verification | none | Browser and manual records (section 6.9). |

The plan wording "Confirm the test fails (Red)" applies to Task 1 and to any test that fails at its base. Tasks 4 and 5 write guards, as Phase 2 Tasks 3 to 5 did. A guard-only Red records `Red: guards only` plus the mutant table of section 6.7. Only one Red window is open at a time. If the orchestrator wants Task 5 to be a true Red, it must move groups Z5 and Z7 out of Task 1 and open a second window. That is a scope change, not a default of this strategy.

### 6.2 Decisions

| # | Decision | Reason |
|---|---|---|
| D9 | A lesson entry id is the lowercased slug of `lesson_title`: non-alphanumeric runs become `-`, leading and trailing `-` are trimmed. Each id is derived in input order against the set of ids already used, so a repeated slug gains the first unused numeric suffix (`-2`, `-3`, and so on), and a title whose own slug already equals an earlier suffixed id gains another unused suffix. The id contains no `..`, `/`, or `\`. | The schema has no `lesson_id` field. `readLesson` takes a file stem, which the exporter does not receive. A title slug gives a deterministic, path-safe mapping that a test can derive from a fixture. See Q13. The used-id rule matches `dashboard/lib/exporters/scorm-exporter.ts` and the Green contract at `plan.md:148`; the checkpoint commit corrects this row (Review A F8). |
| D10 | The score is an integer percent from 0 to 100. The wrapper writes `cmi.core.score.min` `0` and `cmi.core.score.max` `100` at init. The template writes `cmi.core.score.raw` on Submit, only when scoreable items exist (Q4, settled). | SCORM 1.2 stores a raw score plus its range. Phase 1 pinned the "no scoreable items" branch. |
| D11 | The page shell owns `SCORM.init()` on load and `SCORM.finish()` on `beforeunload`. The template owns the Submit writes. The wrapper owns `setvalue`, `getvalue`, `commit`, and the `window.API` lookup. | The plan assigns init and finish to the shell, and the writes to the template. One owner per call keeps the Red tests stable. |
| D12 | `scorm-api.js` is copied verbatim into the package-root `shared/scorm-api.js`. A lesson page at `lessons/<id>/index.html` loads it with `<script src="../../shared/scorm-api.js">`: two `..` segments resolve to the package root, while one resolves to the nonexistent `lessons/shared/scorm-api.js`. | The package must work offline inside an LMS, with no CDN. The relative path must name the entry the zip actually holds. |
| D13 | The exporter imports `loadLessonTemplate` and `sanitizeFillSentence` from `html-exporter.ts`. It renders each fragment with `scorm: true` through the isolated Handlebars instance. It opens no new raw sink and registers no global helper. | Phase 2 proved these exports. A second loader or sanitizer would let the SCORM page drift from the standalone page. |
| D14 | The SCORM page uses the same shell hooks as Phase 2: `lang="en"`, charset first in `head`, viewport meta, one style from `getDigitalExportCss()`, and a `main` wrapper around the lesson sections. | Review C r2 F11 pinned the first three. Review A r2 F9 found that shared CSS makes `body` a flex row at `min-width: 48rem`; a shell without `main` shrinks the paragraph. |
| D15 | `xmllint` is absent on this host. The always-on DOMParser check is the well-formedness and structure floor. The test records `xmllint: not run (absent)` and never skips. The external ADL XSD check is optional and manual; the record says `not run` until someone performs it (Q3 settled). | No system package install is allowed in this role. A missing optional tool must not hide the always-on check or fail the suite. |

### 6.3 Zip contract and the test-only unzip helper

The test file holds a local helper. It reads the End of Central Directory signature `PK\x05\x06` from the tail of the Buffer, walks the central headers `PK\x01\x02`, and inflates each entry with `zlib.inflateRawSync`. It never trusts local-header sizes, because `ZipArchive` writes sizes after streamed data. It returns `Map<string, Buffer>`.

The expected entry set for N lessons is exactly:

```
imsmanifest.xml
shared/scorm-api.js
shared/styles.css
lessons/<id-1>/index.html
...
lessons/<id-N>/index.html
```

An extra entry, a duplicate name, a `..` segment, a leading `/`, or a backslash fails the test. The helper is test-only and adds no npm dependency. A manual `unzip -t` and `unzip -l` cross-check uses the system `unzip`, which is present.

### 6.4 Task 1 groups (true Red)

| Group | How | Falsified by |
|---|---|---|
| Z1 Return and magic | `await generateScormPackage(lessons, meta)` returns a `Buffer`. Its first four bytes are `PK\x03\x04`. | A string return, an empty Buffer. |
| Z2 Unzip helper | The helper of section 6.3 decodes all entries and returns a Map. A local-header reader with wrong sizes fails this row. | A truncated or wrong-size entry. |
| Z3 Entry set | Three lessons give exactly eight entries by section 6.3. Every name is unique and path-safe. | An extra entry, a duplicate, `..`, a leading `/`, a backslash. |
| Z4 Deterministic ids | Two calls give the same entry names and the same bytes for each entry. Two lessons with the same title give `slug` and `slug-2`. | An index-dependent or time-dependent name, an overwritten duplicate. |
| Z5 Manifest structure | DOMParser parses `imsmanifest.xml` as `application/xml`. No `parsererror`. The required elements and attributes of the plan are present: `manifest@identifier`; `metadata/schema` and `schemaversion` `1.2`; `organizations/organization/item@identifierref`; `resources/resource@adlcp:scormtype="sco"` and `href`; the `xmlns` and `xmlns:adlcp` declarations. | A missing element or attribute, a malformed document. |
| Z6 Counts and names | Three lessons give three `<item>` elements and three SCO resources. `identifier` equals `{seriesName}-{levelNumber}` with spaces as hyphens. The organization title equals `seriesName`. | A count that matches by chance, a wrong separator, a title from the wrong field. |
| Z7 References | Every `resource@href` and every `<file href>` names a real zip entry. Every entry except the manifest appears in one `<file>`. Every `item@identifierref` names a real resource. | A dangling reference, an unlisted file. |
| Z8 Hostile names | `seriesName` and lesson titles hold `& < > " '`; one title holds a space and a dot. The manifest stays well-formed and the text round-trips after the XML parse. The derived ids stay ASCII-safe. | Broken XML, a lost character, an unsafe path. |
| Z9 Page shell | Every lesson page has one doctype, `lang="en"`, charset first in `head`, a viewport meta, one style from `getDigitalExportCss()`, a `main` wrapper, a relative script tag for `../../shared/scorm-api.js`, and the text `SCORM.setvalue`. No remote URL appears. | A missing hook, a style per lesson, no `main`, a CDN link, a relative path that does not resolve to the package-root entry. |
| Z10 Lifecycle with a mock LMS | The loader of section 4.6 runs the page with `window.API` installed in `beforeParse` as a recording stub (`LMSInitialize`, `LMSGetValue`, `LMSSetValue`, `LMSCommit`, `LMSFinish`). Init runs once on load with `""`. Min `0` and max `100` are written. After all scored items are answered and Submit runs, status is `completed`, raw is the expected integer percent, and commit follows the writes. A `beforeunload` event runs finish once. Without `window.API`, the page loads, Submit shows a local score, and `errors` is `[]`. | A wrong status or score, commit before the writes, finish on Submit, a crash without an LMS. |
| Z11 Preserved rendering and isolation | The Phase 2 sentence rows of section 4.5 run through `sanitizeFillSentence` in each SCORM page. No live `<script>` beyond the wrapper and lesson script appears. `window.__pwned` stays undefined. `Object.keys(Handlebars.helpers)` is equal before and after the call. Two lessons keep separate radio groups and separate scores. | The raw sink reopened, a global helper, a cross-lesson leak. |
| Z12 Template load | With `process.cwd` pointed at an empty temporary folder, the call throws an `Error` naming `lesson-interactive.html`. Importing the module reads no file. | A silent empty page, a template read at import. |
| Z13 Static wrapper bytes | The zip entry `shared/scorm-api.js` equals the file `lib/exporters/scorm-api.js` byte for byte. The file holds `init`, `setvalue`, `getvalue`, `commit`, and `finish`, and looks up `window.API`. | A copied-and-edited wrapper, a missing method. |

The Red author may add a group and may not drop one. The Red author computes expected scores from fixture counts and pins the answer choices. No test counts appear in plan.md.

### 6.5 Groups for Tasks 4 and 5 (guards)

| Group | How | Falsified by |
|---|---|---|
| N1 Identifier differential | Two metadata objects, `Origins 3.1` and `Origins Advanced 4.2`, give `Origins-3.1` and `Origins-Advanced-4.2`. | An identifier from one field, a space left in place. |
| N2 Organization title | The organization title equals each `seriesName`, including the two-word name. | A title from `levelNumber`. |
| S1 Structure differential | Three manifest mutants fail the DOMParser rows: no `xmlns:adlcp`, no `schemaversion`, and an `<item>` with no `identifierref`. | A structure row that passes a broken manifest. |
| S2 Tool availability | `xmllint` availability is checked read only. When absent, the test records `xmllint: not run (absent)` and the DOMParser rows still run. When present, `xmllint --noout` receives the manifest on stdin and must exit 0. No `it.skip`, `it.todo`, or `skipIf` appears. | A skipped test, a silent absence, a failure caused only by the absent tool. |
| S3 XSD record | The manual ADL or SCORM Cloud XSD check is recorded as `not run` until a role performs it. No note says "SCORM compliant" from these tests alone. | An overstated compliance claim (A6). |

No wall-clock assertion appears in a unit test. The five-second download budget is a Phase 4 manual record.

### 6.6 Fixtures and mocks

- Reuse `fullLesson`, `secondLesson`, `hostileLesson`, `hostileMeta`, `makeLesson`, and `makeProjectMeta` from `fixtures/digital-lessons.ts`. Each fixture already passes `WorkbookLessonSchema.parse`.
- Add no test fixture under `primary/`, `content/`, or `~/Desktop/level-tests/`. All ids and titles stay synthetic English.
- The LMS mock is a recording stub installed in `beforeParse` of the shared loader. It stores each `LMS*` call with its arguments. It returns standard success strings and holds no network code.
- The wrapper source comes from the zip entry for the lifecycle test. The test inlines that source into the page string, because jsdom does not fetch a relative `src` with `runScripts: 'dangerously'`. The relative `<script src>` itself is an artifact check in Z9.
- Live proof: a real Buffer from `ZipArchive`, a real inflate of each entry, a real DOMParser parse, a real inline script run under jsdom, and the manual `unzip -t` cross-check. Byte greps prove presence only.

### 6.7 Mutants for guard tasks

A mutant lives in a scratch copy of `dashboard/` with a symlinked `node_modules`. It never changes a repository file. Each row names the first failing group or guard.

| Mutant | Change in the scratch copy | First failing row |
|---|---|---|
| P1 | The page shell omits the `main` wrapper. | Z9; browser record. |
| P2 | The exporter passes `scorm: false` to the template. | Z9, Z10. |
| P3 | The wrapper omits `LMSCommit`, or calls `LMSFinish` on Submit. | Z10. |
| P4 | The manifest omits `xmlns:adlcp` or `schemaversion`. | Z5, S1. |
| P5 | The unzip helper reads local headers instead of the central directory. | Z2. |
| P6 | The exporter skips `sanitizeFillSentence`. | Z11. |
| P7 | The id uses the raw title, with spaces and dots. | Z3, Z8. |
| P8 | The identifier uses `seriesName` only. | Z6, N1. |
| P9 | The exporter rewrites `shared/scorm-api.js` after the copy. | Z13. |

### 6.8 Gates, commands, and guardrails

| Gate | Passes when |
|---|---|
| Red gate (Task 1) | `RED_TEST_COMMAND` exits non-zero. The first error names the unresolved `../scorm-exporter` module. No test is skipped. No other error, for example a syntax error, exists. The Red role wrote no product file. |
| Green gate (Task 3) | `GREEN_TEST_COMMAND` exits 0 with no skipped test. The Task 1 test file has no diff between the Red and Green commits. `PROJECT_LINT`, `PROJECT_CHECKS`, and `PROJECT_TESTS` exit 0 with no `--exclude`. `PROJECT_TESTS` runs in ONE full-suite run with the cache-disk `TMPDIR`. |
| Guard tasks (4, 5) | Red per section 6.1 and section 6.7. Green: `GREEN_TEST_COMMAND` exits 0. A failing guard gets a fix in the exporter or the wrapper. The Phase 1 and Phase 2 tests stay green. |
| Coverage gate (Task 6) | `PROJECT_COVERAGE` exits 0. The text-table row of `scorm-exporter.ts` and of any new shared exporter module shows line coverage of 80 or more. The labeled values go to a log, not to plan.md (A5). The inline client script is a string, so v8 does not count it; Z10 and Z11 are its proof. |
| Closeout gate | The Green gate commands exit 0 on the head. `PROJECT_AUDIT` exits 0. `PROJECT_BUILD` exits 0. The browser and manual records of section 6.9 exist. Every artifact check below passes. |

Artifact checks (all `0 files` or `0 hits` unless noted):

- `git diff --stat <phase_base_sha> -- dashboard/lib/template-renderer.ts dashboard/templates/primary_template.html dashboard/templates/secondary_template.html dashboard/lib/workbook-schema.ts` lists 0 files. Print stays unchanged.
- `git diff --stat <phase_base_sha> -- dashboard/lib/exporters/__tests__/` lists only the new `scorm-exporter*.test.ts` files. The Phase 1 and Phase 2 test files keep no diff.
- `grep -rn "level-tests\|measure/tracks" dashboard/lib/exporters --include=*.ts --include=*.js` finds 0 hits in product files; test support files are excluded from this scan only (A7).
- `node --check dashboard/lib/exporters/scorm-api.js` exits 0. `PROJECT_LINT` covers `lib/exporters` with `--max-warnings 0`.
- `PROJECT_CHECKS` confirms the ESM `ZipArchive` import and the template parse, and it keeps its Phase 2 template greps.
- No new npm dependency appears. `dashboard/package.json` still adds only `archiver` and `@types/archiver`.

Commands (exact text is in plan.md):

- `RED_TEST_COMMAND` and `GREEN_TEST_COMMAND` use the substring filter `lib/exporters/__tests__/scorm-exporter`. It matches every Phase 3 test file and no other file. A mistyped name makes Vitest exit 1 with "No test files found", which is not a valid Red.
- While the Task 1 Red window is open, `PROJECT_TESTS` runs with `--exclude lib/exporters/__tests__/scorm-exporter.test.ts`. The Green gate removes the exclude. A guard task opens a window only when one of its tests fails at the base, and then excludes that file.
- An inner loop may run `npx vitest run --changed <role_base_sha>` and must name the `scorm-exporter` test files too, because the exporter reads the template with `fs`. A gate never uses `--changed`.
- `PROJECT_COVERAGE` and `PROJECT_TESTS` set `TMPDIR=/home/daniebo/.cache/tmp` and run once each. They are never split by folder.

Guardrails and changed-contract risks:

- The exporter stays pure: it takes `WorkbookLesson[]` and `ProjectMetadata` and returns a `Promise<Buffer>`. Only the Phase 4 route reads lessons, through `lib/filesystem.ts`.
- `html-exporter.ts` gains no behavior change in this phase. New exports are additive only. The Phase 2 suite must stay green.
- The `ZipArchive` import stays the ESM form `import { ZipArchive } from 'archiver'`. No default import returns.
- The wrapper uses browser globals. If `PROJECT_LINT` reports `no-undef` for `window`, Green adds a file-level `/* global window */` comment to `scorm-api.js`. No lint rule is disabled globally.
- Q13 records the risk that the Phase 4 route knows real lesson file stems. Passing those stems to the exporter would change the signature. That change needs a spec amendment, which is outside this strategy role.

### 6.9 Review applicability and the browser record

| Review | Applies | Scope |
|---|---|---|
| Security (Review B) | Yes | Defensive validation only: zip entry names, XML escaping, the sentence sanitizer, no `eval`, no remote URL, no `window.API` trust beyond the recorded stub. No vulnerability reproduction, exploit payload, or offensive workflow is authored. |
| UX/API (Review C) | Yes | The package contract, the exported function signature, the page shell, the `main` wrapper, and the LMS-present and LMS-absent page behavior. |
| Adversarial testing | Yes | Hostile names and titles, duplicate titles, a missing LMS, a missing template, and lesson counts 0, 1, and 3. All inputs are synthetic English. |
| Browser review | Yes, light | Unzip the package outside the repository. Open one `lessons/<id>/index.html` through `file://` with the network blocked. Record: page renders, tap pairing works, Submit shows a score, and no console error appears. Say "not run" for a check that did not run. |

Task 7 manual record also holds: `xmllint: not run (absent)` or its exit code; `ADL XSD / SCORM Cloud: not run`; the `unzip -t` and `unzip -l` result; and the note that no file was uploaded anywhere. No SCORM Cloud account or paid service is used in this phase.

### 6.10 Artifact tests and live behavior tests

| Class | Phase 3 items |
|---|---|
| Output shape (byte and string checks) | Z1 magic bytes, Z3 entry set, Z5 to Z8 manifest text, Z9 shell hooks, Z13 wrapper bytes, the artifact greps. They prove presence, not behavior. |
| Live behavior | Z2 inflate of real entries, Z10 jsdom run of the real wrapper and script with a mock LMS, Z11 hostile rendering and isolation, Z12 real template load, S2 real `xmllint` invocation when present. |
| Artifact or document | The task lines, the coverage reading, the `not run` records, the print-diff checks. They prove presence, not behavior. |

### 6.11 Anti-pattern coverage (Phase 3)

| ID | Defense in this phase |
|---|---|
| A3 | The item count comes from the fixture array length. The raw score is parsed as a labeled integer percent and checked against 0 and 100. The coverage value is read from the row of a named file. Cards are selected by `data-number` or `data-letter`, never by position. No digit-only regex proves a count. |
| A4 | `must(selector)` fails on an empty query. Z1 checks the Buffer type before its bytes. The LMS mock records calls, so "no call made" fails init and finish. S2 never skips when `xmllint` is absent. A guard-only Red needs the mutant table of section 6.7. No `it.skip`, `it.todo`, or `skipIf`. |
| A5 | A task becomes `[x]` only with its commit SHA and an exit code. No test count or coverage value sits in plan.md; both go to a log. A `not run` record is never rewritten as a pass. |
| A6 | No note says "SCORM compliant" before S1 and the manual XSD check. S3 records the XSD check as `not run`. The browser record says `not run` for a check that did not run. |
| A7 | The manifest, shell, and offline scans cover the whole output. The source scan excludes only named test support files, never bare English words such as "never". |
| A9 | No test reads `measure/tracks`, `primary/`, or `content/`. `PROJECT_CHECKS` fails on `measure/tracks` in `lib/exporters`. |
| A2, A10 | Not applicable: no publish gate and no generated facts. A1 and A8 are retired. The catalog holds no A11 entry. |

## 7. Phase 4: API Route and Dashboard UI (risk: high)

Refreshed 2026-11-30 at role base `5af08d07` (Phase 3 accepted, checkpoint `a18f8657`). This is the last phase. The role base is not the phase base; the orchestrator captures `phase_base_sha` after this strategy commit (section 1). Route tests follow the flat `dashboard/__tests__/` convention of `compile-route.test.ts`. Component tests follow the `@testing-library/react` convention of `lesson-from-source-modal.test.tsx`. Every fixture is synthetic English. No role opens lesson JSON under `primary/`, `content/`, or `~/Desktop/level-tests/`.

Read `dashboard/AGENTS.md` and these guides before choosing route or test shapes:

- `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/route.md`: route handlers use Web `Request` and `Response`; `context.params` is a Promise; read the body with `await request.json()`; return non-UI content with `new Response(body, { headers })`. The version history dates the promise parameter to `v15.0.0-RC`.
- `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/dynamic-routes.md`: a dynamic segment value is a `string`, and a client page reads it with `use(params)`.
- `node_modules/next/dist/docs/01-app/01-getting-started/15-route-handlers.md` and `02-guides/local-development.md`: `next dev` compiles routes on demand. A route unit test cannot replace one live dev-server run.

### 7.1 Task split and Red order

| Task | File | Kind |
|---|---|---|
| 1 Red | `__tests__/export-route.test.ts` | True Red. The route module is absent, so the import does not resolve. It holds groups R1 to R10 (section 7.4). The Red role writes no product file. |
| 2 Green | none | Implements `app/api/projects/[projectId]/export/route.ts`. |
| 3 Red and Green | `__tests__/export-digital-control.test.tsx` | Red half: the control module is absent (U1 to U6, section 7.5). Green half: implements `components/digital-export-control.tsx` and wires it into the compile page. One Red window at a time; the orchestrator may split this into two tasks. |
| 4 Gates | none | Lint, `tsc`, full suite. |
| 5, 6 Manual | none | Dev-server checks for HTML and SCORM (section 7.9). |
| 7 Source scan | none | Artifact check (section 7.8). |
| 8 Build | none | `PROJECT_BUILD`. |
| 9 Memory | none | `tech-debt.md` and `lessons-learned.md` at or below 50 lines. |
| 10 Verification | none | Measure closeout (section 7.10). |

Task 1 is the true Red of the phase. Task 3 has a true Red only if the control lives in a new module. If Green inlines the control into the compile page, the Red role renders that page with `next/navigation` mocked; the test then fails on the missing Export Digital control. State the chosen shape in the Red log. A guard that passes at the base records `Red: guards only` with a named mutant, as in section 4.7. No test count is pinned in plan.md.

### 7.2 Decisions

| # | Decision | Reason |
|---|---|---|
| D16 | The `Content-Disposition` filename is built from `seriesName` and `levelNumber` when metadata exists, or from the decoded project id otherwise. Lowercase it, replace runs of unsafe characters with `-`, trim leading and trailing `-`, and add `.zip` for SCORM or `.html` for HTML. The name holds no quote, CR, LF, `/`, `\`, or `..`. The route never copies a raw request field into the header. | The UI needs a descriptive file name. A locally built name blocks header injection. Falsified by R8 and U6. |
| D17 | The Phase 3 `Review C N1` / `UX D1` item stays in `measure/tech-debt.md`. Phase 4 does not change the exporters for the lesson-index title unless a Phase 4 test pins `<title>` with the lesson index. If the orchestrator adds that test, Green may pass the existing `lessonIndex` and `totalLessons` into the title in both exporters, with the test named in plan.md. | The route and UI tasks pin headers and downloads, not the lesson page title. A silent exporter edit would hide a scope change (A6). |
| D18 | `lesson_ids` filters `listLessons()` by id and keeps the order of the request. An omitted or empty array exports all lessons in `listLessons()` order. A duplicate id is used once. An unknown id returns 400 and calls no exporter. | The spec pins the subset rule. A deterministic order makes the exporter arguments testable. Falsified by R6. |
| D19 | The route signature is `{ params }: { params: Promise<{ projectId: string }> }` with `const { projectId } = await params`. An unknown project or an empty lesson list returns 404. Missing, malformed, or unknown `format` returns 400. An exporter rejection returns a generic 500 with no path in the body. A traversal id returns 400 or 404, never 500. | The Next.js 16 guide and the sibling compile route set this shape. The route owns the HTTP answer for an empty project (Q8). Falsified by R1, R4, R5, R10. |
| D20 | SCORM returns `new Uint8Array(buffer)` with `Content-Type: application/zip`. HTML returns the string with `Content-Type: text/html; charset=utf-8`. Both use `Content-Disposition: attachment; filename="..."`. If `tsc` accepts a `Buffer` body, the test still asserts the response bytes. | A `Buffer` body can fail `tsc` (section 8). Falsified by R2 and R3. |
| D21 | Put the format Select, POST, Blob download, spinner, and error state in `components/digital-export-control.tsx`; the compile page renders it beside Print. The component test imports that module and stubs the Radix Select with a narrow `value` / `onValueChange` stand-in. | The unit test then avoids Radix pointer internals, which jsdom lacks. The browser review covers the real Select. |
| D22 | The export route calls no exporter when validation fails. It imports `WorkbookLesson` types only and reads lesson JSON through `lib/filesystem.ts` (`listLessons`, `readLesson`, `readProjectMetadata`). No file stem reaches an exporter (Q13). | Keeps the exporter signatures unchanged and the file reads in one module. Falsified by R6 and R7. |

### 7.3 Fixtures, mocks, and live-behavior proof

- Reuse `makeLesson`, `makeProjectMeta`, `fullLesson`, and `secondLesson` from `lib/exporters/__tests__/fixtures/digital-lessons.ts`. Each fixture is English and passes `WorkbookLessonSchema.parse`.
- Mock `@/lib/exporters/scorm-exporter` (`generateScormPackage`) and `@/lib/exporters/html-exporter` (`generateStandaloneHtml`) with `vi.fn()` for R1 to R8 and R10. Mock `listLessons`, `readLesson`, and `readProjectMetadata` from `@/lib/filesystem` with `vi.fn()`. A sentinel Buffer and sentinel HTML string make an omitted call visible.
- R9 uses the real exporters and a temporary `WORKBOOKS_ROOT` made with `fs.mkdtemp` under the cache disk. It follows `compile-route.test.ts`. The exporters read the template from `process.cwd()`, so gates run `cd dashboard`.
- The UI test uses `@testing-library/react`, `screen`, `fireEvent`, `@testing-library/jest-dom`, `vi.mock('next/navigation', ...)`, and a `global.fetch` stub. It stubs `URL.createObjectURL`, `URL.revokeObjectURL`, and `HTMLAnchorElement.prototype.click`. The Select stub keeps the `value` / `onValueChange` contract; it does not replace the POST or download code.
- Live proof: real `NextRequest` and `Response` objects and a real promise in `params`; real exporter bytes in R9; a real React render with state in U1 to U6; and the dev-server download in section 7.9. A mock returns a sentinel, never a passing answer by itself.

### 7.4 Route groups (`__tests__/export-route.test.ts`, true Red)

Every row uses a `NextRequest` POST and `{ params: Promise.resolve({ projectId }) }` unless stated.

| Group | How | Falsified by |
|---|---|---|
| R1 Async params | Resolve `params` to a distinct project id and assert `listLessons` receives that id. A plain object shape fails `tsc` and the test. | A route that reads `params` synchronously or hard-codes the id. |
| R2 SCORM response | Mock returns a Buffer with `PK\x03\x04`. Assert 200, `application/zip`, an attachment `.zip` filename, response bytes equal to the Buffer, and one exporter call with the loaded lessons and metadata. | A wrong status, a JSON body, a dropped byte, a missing filename, two calls. |
| R3 HTML response | Mock returns a string with a doctype. Assert 200, `text/html`, an attachment `.html` filename, the exact body text, and zero SCORM calls. | A JSON wrapper, a wrong header, a call to the other exporter. |
| R4 Invalid format | Rows `{}`, `{ format: 'pdf' }`, `{ format: 1 }`, and malformed JSON. Each gives 400 and no exporter call. | A 200 or 500, an exporter call with a bad format. |
| R5 Unknown project | `listLessons` rejects with `Project 'missing' not found` → 404. An empty list → 404. The body holds no absolute path. | A 500, a leaked path, a 200 with an empty export. |
| R6 Subset and order | Request ids 2 then 1 → exporter receives exactly those lessons in that order. Omitted and empty arrays → all lessons in `listLessons()` order. A duplicate id is used once. An unknown id → 400 with no call. | All lessons passed for a subset, a sorted or duplicated list, a call after 400. |
| R7 Filesystem only | Assert one `readLesson` call per requested id with `(decodedProjectId, id)`. Source scan of route, control, and compile page for `fs.readFile`, `level-tests`, `measure/tracks`, and `~/Desktop`. | A direct file read, a level-tests path, a hit in product code. |
| R8 Filename safety | Hostile project id and metadata with quote, CR, LF, `/`, `\`, and `..`. The parsed filename has none of those, ends with the right extension, and is ASCII-safe. | Header injection, a raw id echoed, a wrong extension. |
| R9 Real wiring | Real exporters, temporary `WORKBOOKS_ROOT`, two synthetic lessons. SCORM body has the PK magic and holds `imsmanifest.xml` plus one lesson page. HTML body has a doctype and both lesson sections. | A mock that hides a broken call, a missing template, a wrong `process.cwd()`. |
| R10 Error containment | Exporter rejects → 500, a generic error string, and no path in the body. A `console.error` spy records the cause. | A stack or absolute path in the response body, a swallowed 200. |

Parse status, header values, and filenames exactly. Do not assert that "a digit appears" (A3). A row that passes at the base needs a named mutant before it counts as proof (section 7.6).

### 7.5 UI groups (`__tests__/export-digital-control.test.tsx`)

| Group | How | Falsified by |
|---|---|---|
| U1 Control | Export Digital renders beside Print. The Select stand-in exposes the two labels `SCORM 1.2 Package` and `Standalone HTML` and calls `onValueChange`. | A missing control, a wrong label, no value flow. |
| U2 SCORM download | Select `scorm`. Assert one POST to `/api/projects/<id>/export`, JSON body `{ format: 'scorm' }`, `URL.createObjectURL(blob)`, one anchor with `download` = the header filename and `href` = the object URL, one `click()`, anchor removal, and one `revokeObjectURL`. | A wrong URL or body, no click, a leaked anchor, no revoke. |
| U3 HTML download | The same flow with `format: 'html'` and an `.html` filename. | A hard-coded `scorm` value, a wrong extension. |
| U4 Spinner | With a deferred fetch promise, the loading indicator is present while pending and absent after resolve. The control is disabled during the request, so two rapid clicks give one POST. | No spinner, a stuck spinner, two POSTs. |
| U5 Error state | A non-ok response with `{ error }`, and a rejected fetch, both show the error text. No anchor click occurs. The spinner clears and the control re-enables. A retry POST succeeds. | A silent failure, a download on error, a stuck spinner. |
| U6 Filename from header | The download name comes from `filename="..."` in `Content-Disposition`. A hostile header name is sanitized (D16). A missing header falls back to a safe local name with the right extension. | A raw header, header injection, an ignored server name. |

Every group has a falsification condition. No `it.skip`, `it.todo`, or `skipIf`. The real Radix Select, its portal, and pointer interaction stay in the browser review (section 7.9).

### 7.6 Guard mutants and Red proof

A mutant lives in a scratch copy of `dashboard/` with a symlinked `node_modules`. It never changes a repository file. The Task 1 Red role writes only tests. The UI Red role writes only the test file.

| Mutant | Change in the scratch copy | First failing row |
|---|---|---|
| Q1 | Read `params` as a plain object. | R1, and `tsc`. |
| Q2 | Return `Response.json({ bytes })` for SCORM. | R2. |
| Q3 | Call the wrong exporter for `html`. | R3. |
| Q4 | Accept any `format` string. | R4. |
| Q5 | Return 200 for an unknown project. | R5. |
| Q6 | Pass all lessons for a subset. | R6. |
| Q7 | Read lesson JSON with `fs.readFile` in the route. | R7. |
| Q8 | Echo the raw project id into the filename. | R8. |
| Q9 | Skip `URL.revokeObjectURL`. | U2. |
| Q10 | Show no spinner while the fetch is pending. | U4. |

Run a mutant only after a working route or control exists. Record the mutant, the first failing row, and the exit code in the mid-red log. No counts go into plan.md.

### 7.7 Commands, Red windows, and gates

Exact command text is in plan.md under "Gate commands". Summary:

- `RED_TEST_COMMAND` and `GREEN_TEST_COMMAND` name `__tests__/export-route.test.ts`. `RED_UI_TEST_COMMAND` and `GREEN_UI_TEST_COMMAND` name `__tests__/export-digital-control.test.tsx`. A mistyped name makes Vitest exit 1 with "No test files found"; that is not a valid Red.
- While the Task 1 Red window is open, `PROJECT_TESTS` runs with `--exclude __tests__/export-route.test.ts`. While the Task 3 Red window is open, it runs with `--exclude __tests__/export-digital-control.test.tsx`. One window at a time. The Green gate removes the exclude.
- An inner loop may run `npx vitest run --changed <role_base_sha>` in `dashboard/`. Name the route and UI test files too: the route test uses `fs` temp folders, and the UI test imports the control. A gate never uses `--changed`.
- `PROJECT_TESTS`, `PROJECT_COVERAGE`, and `PROJECT_COVERAGE_P4` set `TMPDIR=/home/daniebo/.cache/tmp` and run in ONE run each (AGENTS.md, "Temp dir").

| Gate | Passes when |
|---|---|
| Red gate (Task 1) | `RED_TEST_COMMAND` exits non-zero. The first error names the unresolved export route module. No test is skipped. No other error exists. The Red role wrote no product file. |
| Green gate (Task 2) | `GREEN_TEST_COMMAND` exits 0 with no skipped test. The Task 1 test file has no diff between the Red and Green commits. `PROJECT_LINT_P4`, `PROJECT_CHECKS_P4`, and `PROJECT_TESTS` exit 0 with no `--exclude`. |
| Red / Green gate (Task 3) | `RED_UI_TEST_COMMAND` exits non-zero on the missing control (or missing control hooks), then `GREEN_UI_TEST_COMMAND` exits 0. The Red test file has no diff between the Red and Green commits. The route tests stay green. |
| Gate task (4) | `PROJECT_LINT_P4`, `PROJECT_CHECKS_P4` (includes `tsc`), and `PROJECT_TESTS` exit 0. The whole-dashboard `npm run lint` keeps the base problem list: 2 errors and 4 warnings in 4 files (Q2). |
| Build gate (8) | `PROJECT_BUILD` exits 0. This is the Turbopack proof for the ESM `archiver` import. |
| Closeout gate | Every Green gate command exits 0 on the head. `PROJECT_AUDIT` exits 0. The manual records of section 7.9 exist. Every artifact check of section 7.8 passes. `measure/tech-debt.md` and `measure/lessons-learned.md` are at or below 50 lines. |

### 7.8 Guardrails, changed-contract risks, and artifact checks

- Print stays unchanged: `git diff --stat <phase_base_sha> -- dashboard/lib/template-renderer.ts dashboard/templates/primary_template.html dashboard/templates/secondary_template.html dashboard/lib/workbook-schema.ts` lists 0 files.
- The Phase 1 to 3 test files keep no diff unless the orchestrator orders a remediation.
- No new npm dependency appears. `@radix-ui/react-select@2.2.6` and `next@16.4.6` are already installed. Stage only explicit paths. `next dev` writes untracked `dashboard/AGENTS.md`; never stage it, and never stage `dashboard/raw.json`.
- Exporter signatures stay as they are. Real lesson stems reach no exporter (Q13). A change to that contract needs a spec amendment, outside this strategy role.
- `next.config.ts` still holds no `outputFileTracingIncludes` and no `serverExternalPackages` entry (Phase 3 Review A F6). The route test with real exporters and `PROJECT_BUILD` are the Phase 4 proof. The config gap stays in tech debt unless a Phase 4 test pins it.
- Artifact checks (all `0 files` or `0 hits` unless noted): the route holds `await params`, `Content-Disposition`, and an import from `@/lib/filesystem`; a source scan of route, control, and compile page finds no `level-tests`, `measure/tracks`, or `~/Desktop`; the coverage rows are read into a log, never into plan.md. The scan excludes no product file and drops no line (A7).

### 7.9 Review applicability and manual records

| Review | Applies | Scope |
|---|---|---|
| Security (Review B) | Yes, defensive validation only | `projectId` traversal, format and `lesson_ids` validation, filename header safety, no absolute path in the body, no `level-tests` read. No exploit payload, no vulnerability reproduction, and no offensive workflow is authored. |
| UX/API (Review C) | Yes | Route status codes, headers, and body shape; the Export Digital control states; the filename rule; keyboard and pointer behavior of the real Radix Select in the browser. |
| Adversarial testing | Yes | Hostile project id, metadata, and format values; missing and unknown lesson ids; an empty lesson list; an exporter rejection. Every input is synthetic English. |
| Browser review | Yes | The dev server at `PROJECT_DEV_URL`, a real download, the offline open, and the Radix Select. The vocab tap path is Phase 2 and 3 behavior; re-check it as a regression, and do not present it as new proof. |

`PROJECT_DEV_URL='http://127.0.0.1:3127'`. The browser role starts `next dev -p 3127 -H 127.0.0.1` in the background inside ONE heavy-run job, runs the checks, then stops the server with a trap and verifies port 3127 is free. Never leave the server running. Check the port before the start; if it is taken, pick a free port and record the new URL. `UX_REQUIRED=always`.

Manual record 1 (HTML): set a temporary `WORKBOOKS_ROOT`, put two synthetic English lessons and a `project.json` in a test project, start the dev server, open the compile page, select "Standalone HTML", and confirm a `.html` download. Open that file through `file://` with the network blocked. Record the two lesson sections, one nav, tap pairing, and the score. Record "not run" for a check that did not run (A6).

Manual record 2 (SCORM): select "SCORM 1.2 Package", confirm a `.zip` download, unzip it outside the repository, and open `lessons/<id>/index.html` through `file://`. Record the article, activities, and Submit score. Keep the `unzip -t` cross-check. No file is uploaded and no paid service is used.

### 7.10 Artifact tests, live behavior tests, and closeout

| Class | Phase 4 items |
|---|---|
| Artifact or document | The plan task lines, the source scans, the coverage row reads, the filename grep, the `not run` records, and the tech-debt and lessons-learned edits. They prove presence, not behavior. |
| Live behavior | Route groups R1 to R10 with real `NextRequest` and `Response` objects, R9 with real exporters, UI groups U1 to U6 with a real React render, and both manual browser records. A mock supplies a sentinel; it never supplies the verdict. |

Closeout also records which earlier D items still touch Phase 4: Phase 3 Review A F4 (empty lesson boundary, answered at the route by D19, exporter side stays debt), F6 (Next.js trace and `archiver` config), Review B F1 (control characters in the manifest), Review C N1 and UX D1 (lesson index in the title, D17), Phase 2 Review C F5 (input validation, answered at the route) and Review B F5 (sentence length, untouched). The Phase 1 `status: pass` wording stays out of new logs; use `status: complete`.

### 7.11 Anti-pattern coverage (Phase 4)

| ID | Defense in this phase |
|---|---|
| A3 | Status codes and header values are compared as exact strings. The filename is parsed from a labeled `filename="..."` form, not from "any digit". The subset count comes from the fixture array length, not a digit regex. The coverage value is read from the row of a named file. |
| A4 | Mocked exporters return sentinels, and each row asserts one call with named arguments. U2 asserts one anchor click and one revoke, not "at least none". `must`-style queries fail on an empty result. `PROJECT_LINT_P4` has no `--no-error-on-unmatched-pattern`, so an empty path fails. A guard-only Red needs a mutant from section 7.6. No `it.skip`, `it.todo`, or `skipIf`. |
| A5 | A task becomes `[x]` only with its commit SHA and an exit code. No count and no coverage value sits in plan.md; both go to a log. |
| A6 | No note says "download works" or "SCORM compliant" before the matching test or browser record. Manual checks that did not run say "not run". D17 keeps the title fix out of an untested exporter edit. |
| A7 | The source scan covers whole product files and excludes no product path. It does not filter on bare English words. Test files are outside the product scan. |
| A9 | No test reads `measure/tracks`, `primary/`, `content/`, or a lesson JSON file. The source scan fails on `measure/tracks` in the new product files. |
| A2, A10 | Not applicable: no publish gate and no generated facts in this phase. A1 and A8 are retired. This catalog holds no A11 entry; add its defense before closeout if one is published. |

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
| `xmllint` is absent on this host (checked read only 2026-11-30). | 3 | Q3 settled: DOMParser is the always-on floor; the tool row records `not run (absent)` and never skips. The external XSD check stays `not run`. No install, no upload. |
| A zip helper that reads local headers gets wrong sizes. | 3 | Section 6.3 reads the central directory. A manual `unzip -t` and `unzip -l` cross-check; `unzip` is present. |
| `WorkbookLesson` has no `lesson_id` field, and the exporter receives no file stems. | 3, 4 | Q13 settled by default: derive a path-safe slug from `lesson_title` and add a collision suffix (D9). Real stems need a signature change and a spec amendment, outside this role. |
| An LMS API may be absent when a page opens outside an LMS. | 3 | D11 and Z10: the wrapper is a no-op without `window.API`; the page still scores locally, with no `jsdomError`. |
| Whole-dashboard `npm run lint` fails at base. | 1, 4 | Q2. |
| A new dependency tree enters a public repo. | 1 | `PROJECT_AUDIT` (base: 0 vulnerabilities). The lock diff removes 0 `"version"` lines. |
| The offline claim breaks if a page links a remote image or font. | 2 | The CSS offline rule. The spec lists no article images. Inline any image as a data URI. |
| `Buffer` as a `Response` body can fail `tsc` under TypeScript 5.9. | 4 | D20: `new Uint8Array(buffer)`. R2 and R3 assert the response bytes in either form. |
| The export route takes a user-controlled project id, format, and lesson id list. | 4 | D18, D19, and D22: defensive validation only. R4, R5, R6, R8, and R10 pin the status codes, the filename, and the error body. Review B stays defensive; no exploit payload is authored. |
| A browser download needs the right body type and two response headers. | 4 | D20 and D16. R2, R3, and R8 pin the bytes, `Content-Type`, and `Content-Disposition`; U2, U3, and U6 pin the anchor and filename. |
| Jsdom lacks pointer APIs, a Radix portal, and URL object methods that the Select and Blob download need. | 4 | D21: the unit test stubs the Select value flow and the URL and anchor methods. The real control is a browser check at `PROJECT_DEV_URL` (section 7.9). |
| `next dev` writes untracked `dashboard/AGENTS.md` and rewrites `next-env.d.ts`. | 4 | Stage only explicit paths. Never stage `AGENTS.md` or `raw.json` (section 7.8). |
| The dev-server port can be occupied by another session. | 4 | Check port 3127 before the start. If it is taken, pick a free port and record the new `PROJECT_DEV_URL`. Stop the server with a trap; verify the port is free. |
| Two lessons with the same title give the same tab title (Phase 3 Review C N1, UX D1). | 3, 4 | D17: leave the exporter title as debt unless a Phase 4 test pins the lesson index. No silent exporter edit. |

### Open questions (non-blocking, each has a default)

- Q1. The Phase 1 heading tag holds the role base `7385051e`, as ordered, but the role rule says the phase base must not predate the strategy commit. Default: keep the tag, and recapture after the strategy commit (section 1).
- Q2. The spec criterion "`npm run lint` passes with zero errors" is false at base: 2 errors in `vitest-jest-dom.d.ts` and 4 warnings in 4 files. Default: scope lint to this track's files with `--max-warnings 0`, keep the whole-run list equal to base, leave the unrelated file alone, and record the deviation at closeout. The PM may order a separate fix.
- Q3. SETTLED 2026-11-30 (D15). `xmllint` is absent, confirmed read only. The DOMParser check of Z5 and S1 is the always-on well-formedness and structure floor. S2 records `xmllint: not run (absent)` and never skips. The ADL XSD or SCORM Cloud check stays `not run` until a role performs it. No system package is installed and no file is uploaded.
- Q4. SETTLED 2026-11-30 (D10). The score is an integer percent from 0 to 100, with min 0 and max 100. Phase 1 already pins the "no scoreable items" branch.
- Q5. SETTLED 2026-11-30 (D1). The template is a fragment with no doctype. The exporter owns the shell, passes no `css`, and puts the one `<style>` in `<head>`.
- Q6. The plan puts tests in `lib/exporters/__tests__/`, but the repo keeps older tests in the flat `dashboard/__tests__/`. Vitest finds both. Default: keep the plan paths, and keep the fixtures next to the tests.
- Q7. The raw sink `{{{sentence}}}`: sanitize in the exporter, or trust in-house content. Default: sanitize (D2). If the PM reverses this, the sentence rows of section 4.5 and mutant M4 drop. The title, paragraph, option, and key rows stay.
- Q8. An empty lesson array. Default: a valid shell and no throw (D5). The Phase 4 route may reject it with 400 or 404 before the call.
- Q9. The fragment repeats an `h1` and a `Lesson navigation` landmark in each lesson. Default: leave them (D7). Review C may label them D. A fix means a template edit with a named test.
- Q10. The print template holds the same raw sink at `primary_template.html:2080`. Default: out of scope. The print path renders in-house content to a PDF, and the track must not change print files (guardrail, section 4.8).
- Q11. `UX_REQUIRED`. Default: `always` for Phase 2. No `PROJECT_DEV_URL` is needed, because the browser record opens the exported file through `file://` (section 4.9). The orchestrator may set `auto`. Phase 3 follows the same `file://` form (section 6.9). Phase 4 is different: `UX_REQUIRED=always` with `PROJECT_DEV_URL='http://127.0.0.1:3127'`, because the Export Digital flow needs the dev server (section 7.9). The browser role starts and stops that server in one job.
- Q12. The Red gate for guard tasks (3 to 5). Default: a task whose tests all pass at the role base records `Red: guards only` with the mutant table of section 4.7. The orchestrator accepts this form. The plan wording "Confirm the tests fail (Red)" holds for Task 1 and for any test that fails at the base. Phase 3 Tasks 4 and 5 use the same form (section 6.1).
- Q13. The schema has no `lesson_id`, and `generateScormPackage` receives no file stems. Default: derive the zip folder from a normalized `lesson_title` slug, with a collision suffix (D9). The Phase 4 route knows real stems; passing them would change the signature and the spec. That amendment is outside the strategy role. State it at the Phase 3 handoff.
- Q14. jsdom does not fetch a relative script `src` with `runScripts: 'dangerously'`. Default: assert the relative `<script src="../../shared/scorm-api.js">` as an artifact (Z9), and run the jsdom lifecycle test with the wrapper source from the zip inlined into the page string (section 6.6). The W1 test of the bounded fix round opens a real extracted page through `file://` in Chrome with no inlining, so the relative load itself has a failing-first proof.
- Q15. The download filename. SETTLED 2026-11-30 by D16: build the name from metadata or the project id, sanitize it locally, and add the format extension. R8 and U6 pin it. No raw request field reaches the header.
- Q16. The duplicate tab title of Phase 3 Review C N1 and UX D1. SETTLED 2026-11-30 by D17: keep the item in `measure/tech-debt.md`. Fix it in the exporters only when a Phase 4 test names the lesson index in `<title>`. Record that test in plan.md before any exporter edit.
