# Test strategy: primary_v2_look_20261020

## Scope and base

Track: `primary_v2_look_20261020`. This file holds the risk-based test strategy for Phase S4. S4 gives the 13 printed steps their app names in the `chibi-quest` look. S4 changes static print text only. It does not change a route, a flag, or the `look` option of S1.

No earlier phase has a strategy file in this track. This file opens the record with S4.

**phase_base_sha capture point.** After the commit of this strategy file lands, the orchestrator captures `phase_base_sha = $(git rev-parse HEAD)` at once. This capture is immutable for the phase. Do not use the SHA in the role brief (`d42e36b0`); that commit predates this strategy. If the strategy is refreshed, capture the base again after the newest strategy commit. The Red test file, the Green code, and every gate run judge the diff from that captured base.

## Phase S4: App step names in the v2 books

**Risk classification: medium.** The change touches a template that every book prints. A wrong name or a cross-look leak would ship in a printed book. The change adds no input, no route, and no rendering logic. Tests assert exact strings and byte identity, so the risk is bounded.

### Owned scope (from plan.md)

- S4.1 (done, plan text only): the step-name table and its source lines.
- S4.2 (Red): new file `dashboard/__tests__/chibi-quest-step-names.test.ts`.
- S4.3 (Green): the 13 `h2.section-title` strings in `dashboard/templates/primary_template.html`, gated by the `chibi_quest` flag; the `Key Vocabulary` heading in `dashboard/lib/document-wrapper/sections/teacher-guide.ts`; the one-line look pass in `dashboard/lib/workbook-document-wrapper.ts` line 98. No change in `dashboard/lib/teacher-manual/`.
- Phase gates: Reviews A and B, one adversarial round, phase acceptance, and the checkpoint.

### Top risks

1. The classic golden files `content/primary/origins-3.2/print/golden/lesson-05.html` and `lesson-05-no-key.html` must stay byte-identical.
2. Step 6 keeps its ` – {{grammar_search_term}}` conditional in both looks (template line 1806).
3. Steps 9, 10, and 11 keep their printed names: Vocabulary Practice, Sentence Practice, Guided Writing. No single app step maps to them.
4. `dashboard/lib/teacher-manual/` stays pinned. `i18n/en.ts` and `app-section.ts` keep the classic step names and the STEP_MAP.
5. The answer key and the in-book teacher pages also change by look. `Multiple Choice:` and `Short Answer Hint:` stay; `Key Vocabulary` becomes `Preview Vocabulary` only for `chibi-quest`.
6. The TOC lists lesson titles only. It holds no step name and must not change.

### Targeted Red command

Every heavy command uses one wrapper. Do not nest wrappers.

```
HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash ~/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c 'set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/chibi-quest-step-names.test.ts'
```

Red condition: the new file exists and compiles. It fails only on the new step-name assertions. The golden byte-identity, classic-name, and pinned-i18n assertions pass at Red, because they protect present behavior. A Red that fails on a syntax error or a missing import is not a valid Red. Exit 75 from the wrapper means the pre-flight hold outlasted its wait; rerun, and do not record a pass.

### Green gate

Run four commands. Each command uses one heavy-run wrapper, never nested.

- `GREEN_TEST_COMMAND`: the targeted vitest command above. It must exit 0.
- `PROJECT_TESTS`: `set -o pipefail; cd dashboard && CI=true npx vitest run --exclude __tests__/storytime-unit2-sound-stage.test.ts`. It must exit 0 apart from the recorded earlier failures below.
- `PROJECT_LINT`: `set -o pipefail; cd dashboard && npx eslint lib/document-wrapper/sections/teacher-guide.ts lib/workbook-document-wrapper.ts __tests__/chibi-quest-step-names.test.ts --no-error-on-unmatched-pattern`. It must exit 0. eslint does not lint the `.html` template; the tests cover the template text.
- `PROJECT_CHECKS`: `set -o pipefail; cd dashboard && npx tsc --noEmit`. It must exit 0.

Each new rule must have a mutant that a named test catches. Record the mutant, the catching test, and the exit code in the run log.

### Closeout gate

The phase acceptance role runs on the head after S4.3. Gates: `RED_TEST_COMMAND` and `GREEN_TEST_COMMAND` exit 0, and `PROJECT_TESTS`, `PROJECT_LINT`, and `PROJECT_CHECKS` exit 0 in heavy-runs. The role states the exit code of each gate. It writes `measure/runs/primary_v2_look_20261020/phase-acceptance-s4-<sha8>.json` with PASS and 0 open blockers. It records that result file in `plan.md`. The checkpoint commit and its git note then follow the workflow protocol. If any gate other than the recorded earlier failures exits non-zero, the closeout gate fails.

### Fixtures, mocks, and live-behavior proof

- Fixture A, lesson render: `content/primary/quest-5/l01.json`. Parse it with `LessonPackageSchema`, build it with `buildWorkbookLesson`, then render it with `renderMultipleLessons(..., { type: 'primary', look: 'chibi-quest' })`. This is the render route of `chibi-quest-kit.test.ts`.
- Fixture B, byte identity: the two golden files under `content/primary/origins-3.2/print/golden/`.
- Fixture C, book document: `wrapWorkbookDocument` with `look: 'chibi-quest'`, `tocEntries`, `answerKey`, and a `teacherGuide` entry.
- Fixture D, pinned text: `dashboard/lib/teacher-manual/i18n/en.ts` and `dashboard/lib/teacher-manual/app-section.ts`.
- Mocks: none. The render functions are pure string builders. No network, database, or timer mock is needed.
- Live-behavior proof: none in S4. All assertions are on produced HTML strings or on source bytes. No browser, no PDF render, and no font check. Visual proof of the printed names belongs to S5 page proofs. The S3 print-kit review already covered the visual CSS.

### Artifact tests and live behavior tests

Every S4 test is an artifact test. It reads a static input or a source file and compares HTML strings or bytes. No test starts a server, opens a browser, rasterizes a page, or checks a font. Do not record an artifact test as live-behavior proof. The byte identity of the classic golden is the strongest output guard, and it remains a string comparison.

### Architecture guardrails and changed-contract risks

- The `chibi_quest` flag comes from `dashboard/lib/template-renderer.ts` line 148 (`options.look === 'chibi-quest'`). The template must gate all 13 renamed titles on that flag. Classic output keeps the present strings.
- `generateTeacherGuideSection` has one caller: `wrapWorkbookDocument` at `dashboard/lib/workbook-document-wrapper.ts` line 98. The graph inspection confirmed the single call edge. The look passes through that one line. A second caller or a new signature would be a changed contract and needs its own test.
- `dashboard/lib/teacher-manual/` is pinned by the spec. The test reads `i18n/en.ts` and `app-section.ts` and asserts that the classic names and the STEP_MAP stay. A change there fails the test.
- `step-map.ts` is read-only in the monorepo. This repository does not edit it. The S4.1 table cites its lines and the app title lines of `messages/en.json`.
- The `look` option, its values, and the `classic` default do not change in S4. The `--look` CLI flag and the compile route of S1 stay as they are.
- A commit on `primary_template.html` triggers S7. After the golden check, send the commit id to the PM for the monorepo session.

### Intentionally-red aggregate suite

`PROJECT_TESTS` includes files from other tracks. Three tests fail at the tracked baseline `afbfcf0e` and later. They also fail at the role base:

- `dashboard/__tests__/constants.test.ts`: "includes Adventures 1.0 as a primary workbook option".
- `dashboard/__tests__/origins-thai-support.test.ts`: `origins-2-a0` and `origins-3.1-a0`.

Evidence: `measure/runs/levels_5_9_20261006/green-g2-baseline-r2.txt`. The acceptance role records these as earlier failures outside this track. The exclude of `__tests__/storytime-unit2-sound-stage.test.ts` stays until that track's Task 3.6 Green closes. Any other failure in `PROJECT_TESTS` fails the gate. Do not fix these tests in S4.

### Review gate applicability

- **Review A, correctness: applies. Lead review.** Check every name against the S4.1 table: all 13, in order, in the right look. Check the byte-identical classic output, the step 6 conditional, the steps 9 to 11 names, and the unchanged `lib/teacher-manual/`. Result file: `measure/runs/primary_v2_look_20261020/review-a-s4-<sha8>.json`.
- **Review B, security: applies, narrow.** For this template text change there is no new input and no new route. The check is that no look leaks its names into the other, and that no new string uses un-escaped lesson data. The changed teacher-guide heading is a literal; the surrounding vocabulary still passes through `escapeHtml`. Result file: `review-b-s4-<sha8>.json`.
- **Review C, route or CLI contract: does not apply. Confirmed.** No route, flag, or option changes. The `look` option of S1 is unchanged. The plan's "not applicable" is correct.
- **Adversarial testing: applies. One round.** Attack surfaces: a name misspelled; a step missed; a classic name left in the chibi-quest output; an app name leaked into the classic output; the pinned `lib/teacher-manual/` touched; the golden changed; the step 6 conditional dropped. Reuse the Green mutants. Result file: `adversarial-s4-<sha8>.json`.
- **UX and API review: does not apply in S4.** The API side of that gate is Review C, which does not apply. The UX side was covered by the S3 visual kit review. S4 changes text only.
- **Browser review: does not apply.** No dev route serves the print HTML. The HTML comes from a render function and is asserted as a string. A browser render adds no coverage beyond the artifact tests. Visual confirmation of the printed names is deferred to S5 page proofs.

Each review role from a model family other than the Red and Green families audits the head. It reports, and it fixes nothing. No open Blocker may remain at closeout.

### Anti-pattern coverage and falsification

The catalog has A2 to A10 active. A1 and A8 are retired. A2, the consent-blind publish gate, has no publish gate in S4; record it as not applicable. Each defense below has a falsification condition. A falsification condition is the specific mutant that makes the test fail.

| Anti-pattern | Defense test | Falsification condition |
|---|---|---|
| A3, digit-only as a labeled count | Assert each of the 13 exact title strings, in order. Assert the nine classic-only exact names are absent. Do not use `rg '[0-9]+'` or a bare header count. | A test that only counts 13 headers passes when names are wrong. The exact-string test fails when one name differs. |
| A4, vacuous-pass on nothing-done | Assert that the render produced 13 `section-title` headers before the absence assertions, as `chibi-quest-kit.test.ts` already does. | A test that only checks "no classic name" passes on an empty render. The length check fails on zero headers. |
| A5, false-claim text versus test reality | Run each gate command and record its real exit code. Red must fail before Green. Green must exit 0 after. | If `RED_TEST_COMMAND` exits 0 before Green, the Red claim is false. If a Green gate exits non-zero, the pass claim is false. |
| A6, registry-note overstatement | Before any "resolved" or closeout claim, read the adversarial JSON and require 0 blocking findings. | A claim of pass while `adversarial-s4-*.json` holds a Blocker is false. |
| A7, over-broad filter swallowing real hits | Check absence with exact strings for each of the nine classic names and each app-only name. Do not exclude by bare English words such as "never". | A filter that drops lines containing "Before" hides a step 1 leak. The exact-string absence check still fails. |
| A9, pre-existing test references archived track paths | The new test references live paths only. A static gate resolves each `measure/tracks/<id>/plan.md` reference and fails when that id lives in `measure/archive/`. | A test that points at an archived track dir breaks forever. The resolve gate fails. |
| A10, generated-facts drift after structural change | The S4.3 Done condition requires the `primary_template.html` commit id to go to the PM for S7, after the golden check. | A template commit with no PM handoff leaves the monorepo print output stale. The S7 gate fails. |

Mutant set for Green. Each mutant must be caught by a named test:

- Rename one of the 13 titles to a wrong string.
- Swap two adjacent titles.
- Leave one classic name in the chibi-quest output.
- Leak one app name into the classic output.
- Delete the step 6 grammar conditional.
- Change a steps 9 to 11 name.
- Alter one pinned string in `teacher-manual/`.
- Change one byte in a golden file.

Record each mutant, the test that caught it, and the exit code in the run log.

### Handoff to the orchestrator

Capture the immutable `phase_base_sha` at the commit of this file, before Red starts. Assign Review A, Review B, one adversarial round, and phase acceptance. Skip Review C, UX review, and browser review for the reasons above. Use the targeted Red command for S4.2, the four Green commands for S4.3, and the acceptance gate for closeout. Treat the three other-track failures as recorded earlier failures.

---

## Phase S5: Page proofs for Daniel

**Risk classification: medium.** The original proofs changed no product code. A wrong proof sends Daniel to the wrong pages and delays the printer file, now on hold with no date (strategy v1.18). No production write happens before his approval. The F5 remediation below adds a bounded CSS change; its own risk note governs that change.

**phase_base_sha capture point (S5).** The strategy commit is the commit with subject `measure(strategy): primary_v2_look Phase S5 test strategy for the page proofs`. Immediately after that commit lands, the orchestrator captures `phase_base_sha = $(git rev-parse HEAD)`. That SHA is immutable for the phase. Do not use `8b27c9ea` from the role brief; it predates the strategy commit. If the strategy is refreshed, capture the base again after the newest strategy commit. No proof file, driver, or gate run may start before the capture. This paragraph supersedes the historical S4 capture paragraph above for Phase S5. It is now superseded for this refresh by the capture point in "S5 remediation (2026-11-19)" below; use the newest strategy commit only.

### Inputs and what exists

- Quest 5 lesson 1 is `content/primary/quest-5/l01.json`.
- The longest Adventure 9 lesson is `content/primary/adventure-9.2/l09.json`, "The Explorers' Last Trip". Measure: English word count of the printed prose. The count uses the `text`, `bank`, `print`, and `activities` sections of a package after the Thai filter. The score is 1310 words, the highest of the 42 Adventure 9 packages. Its article paragraphs hold 476 words, the second highest. Filter evidence: `THAI_PROOF: 0 Thai characters in 42 filtered output files`.
- `primary/` holds projects for Origins 2, Origins 3.1, Origins 3.2, Quest 4, and Adventures 1.0. It holds no project for Quest 5 or Adventure 9.x. Those books exist only as packages in `content/primary/`.
- `scripts/render-lesson-html.ts` already renders packages through `renderMultipleLessons` and `wrapWorkbookDocument`. Those are the render and document functions of the compile page. The script accepts `--look`. It also derives the look from the book folder with `bookLook()`. `lib/look.ts` lists Quest 5 and Adventure 9.x in `CHIBI_QUEST_BOOKS`. Both derive `chibi-quest`.
- `make-book-pdf.ts` needs a dashboard project in `primary/`. `make-lesson-pdfs.ts` needs a key in `PRINT_BOOKS`. Neither key exists for these two books.

### Proof generation: no product code change

No new render option is needed. `--look` and `bookLook()` already work. No dashboard project is needed. `render-lesson-html.ts` reads the packages directly. PDF generation reuses `renderPagedPdf` from `lib/print/render.ts`, the function `make-book-pdf.ts` calls. The driver is a proof-only script under `measure/runs/primary_v2_look_20261020/proof-s5/`. It is not product source. It changes no template, no font, and no contract.

Red and Green do not apply to this phase. No Red file is written. No product code is committed. If the orchestrator instead wants a product CLI flag, for example `make-lesson-pdfs.ts --package`, that is a code change. It becomes a Red/Green task with a Red file under `dashboard/__tests__/`. Refresh this strategy before that work starts. That path is not the default.

Driver steps, in order:

1. Run the Thai filter as the first command that touches a package. The script drops `th` and `*_th` keys, strings with a character from U+0E00 to U+0E7F, and the part after ` | `. It writes filtered copies under `/tmp/opencode/thai-filtered/` and prints the proof line. Stop when the Thai count is not 0.
2. Render each proof HTML with the same render route as the compile page. Use one heavy-run wrapper per command. Do not nest wrappers.
   ```
   HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash ~/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c 'cd dashboard && npx tsx scripts/render-lesson-html.ts ../content/primary/quest-5/l01.json --out ../measure/runs/primary_v2_look_20261020/proof-s5/quest5-l01.html --look chibi-quest'
   ```
   The second command uses `../content/primary/adventure-9.2/l09.json` and output `adventure92-l09.html`.
3. Assert that each HTML holds `look-chibi-quest` on the wrapper body. A classic look fails the proof.
4. Make each Chrome PDF with `renderPagedPdf` and the Paged.js polyfill from `node_modules`. Write to a new versioned folder `~/Desktop/print-ready/primary-v2-look/proof-s5-r<N>/`. Never overwrite a fixed proof folder. Refuse a folder that already holds a different hash.
5. Rasterize every page at about 100 dpi into one contact sheet per proof. Place the app capture of the same step next to its printed page. The captures live at `/home/daniebo/Desktop/advantage-pr/assets/screenshots/primary-advantage/parity-run2-2026-10-19/student/lesson-step*.png`. Each printed step page carries the capture for that step number. Steps 9 to 11 print without one app step; label those rows with their printed names. Keep `before-restyle` and `night` captures out of the sheet. A page without a tile fails the sheet check.

Output paths:

- `~/Desktop/print-ready/primary-v2-look/proof-s5-r<N>/quest5-l01.pdf`
- `~/Desktop/print-ready/primary-v2-look/proof-s5-r<N>/quest5-l01-contact.jpg`
- `~/Desktop/print-ready/primary-v2-look/proof-s5-r<N>/adventure92-l09.pdf`
- `~/Desktop/print-ready/primary-v2-look/proof-s5-r<N>/adventure92-l09-contact.jpg`
- Driver, manifest, and check logs under `measure/runs/primary_v2_look_20261020/proof-s5/`.

### Automated proof checks

No targeted Red command exists for S5. No Green gate exists. The checks below are the automated gate. Run each through one heavy-run wrapper. Record each exit code.

| ID | Check | Falsification condition |
|---|---|---|
| P1 | `pdfinfo -box` through `parsePdfinfo`; width 595.28 pt and height 807.87 pt, slack 2 | An A4 page at 841.89 pt high fails. |
| P2 | `pdffonts`; every font embedded; no Type 3 font | A synthetic bold face listed as Type 3 fails. |
| P3 | `pdftotext`; the 13 exact names of the S4.1 table in order; the nine classic-only names absent | A swapped pair or a leftover "Before You Read" fails. |
| P4 | Labeled `Pages:` integer from `pdfinfo`; greater than 0; equal to the contact-sheet tile count | A frozen render gives a low count and fails. |
| P5 | One rasterized tile per page, about 100 dpi, paired with the matching app capture; sheet file exists | A sheet missing one page fails. |
| P6 | Thai filter proof; 0 Thai characters in filtered output; only filtered output reaches a non-Claude role | One Thai character in the output fails the run. |
| P7 | Wrapper body holds `look-chibi-quest`; no classic body class | A proof rendered in the classic look fails. |
| P8 | Manifest records git HEAD and package SHA256 | A proof from a stale package fails the identity check. |
| P9 | No `Primary-Advantage-Quest-5_PDFX-1a.pdf` under `~/Desktop/print-ready/` before approval | Its presence before the approval line fails the gate. |

### Fixtures, mocks, and live-behavior proof

- Fixtures: the two filtered packages; the app capture directory named above; the S4.1 step-name table in `plan.md`; the proof driver under `measure/runs/`.
- Mocks: none. Chrome, Paged.js, poppler, and picture download are real. A missing picture fails the proof. Do not substitute a blank image.
- Live-behavior proof: yes. S5 is the first live phase of this track. A real Chrome PDF, real font embedding, and real page rasterization form the proof. S4 was artifact-only. Do not record an artifact check as live proof.

### Artifact tests versus live behavior tests

The checks P1 to P4 and P6 to P9 read produced bytes or source text. They are artifact checks. P5 reads rasterized pages; it is live proof. Daniel's look of the sheets is a human gate, not a test. Record his notes and date in `plan.md`.

### Architecture guardrails and changed-contract risks

- `bookLook()` in `lib/look.ts` lists both book folders. If a folder is removed, the look falls back to classic. Pass `--look chibi-quest` and assert P7.
- `render-lesson-html.ts` sets `mediaBase` from the package path. Keep the packages in `content/primary/<book>/`. Moving them breaks picture URLs; P1 and P5 fail.
- Paged.js can freeze on a dropped animation frame (lessons-learned, 2026-08-03). `renderPagedPdf` sets a 900 s timeout. P4 catches a low page count. Rerun once. If it freezes again, stop and report.
- The classic CSS uses `!important` rules (lessons-learned, 2026-10-20). A CSS check passes while the PDF hides text. Only the contact sheet and Daniel's look prove visibility.
- A fixed output folder can overwrite an approved proof (lessons-learned, 2026-10-30). Use a new versioned folder and refuse a hash mismatch.
- `pdftotext` drops Thai tone marks in PDF/X (lessons-learned, 2026-10-02). These proofs are Chrome PDFs. Thai correctness is the filter proof plus Daniel's reading.
- No product source, golden, or pinned path changes. S7 is not triggered.

### Intentionally-red aggregate suite

S5 adds no vitest file and no Red command. If the orchestrator runs `PROJECT_TESTS` as a regression guard, three earlier failures stay: `constants.test.ts` "includes Adventures 1.0 as a primary workbook option", and `origins-thai-support.test.ts` cases origins-2-a0 and origins-3.1-a0. The exclude of `__tests__/storytime-unit2-sound-stage.test.ts` stays. Evidence: `measure/runs/levels_5_9_20261006/green-g2-baseline-r2.txt`. Do not fix these tests in S5. Any other failure fails the gate. The `RED_TEST_COMMAND` and `GREEN_TEST_COMMAND` of the top gate block do not apply to this phase.

### Review gate applicability

- **Review A, correctness: applies. Lead review.** Check the two input packages, the chibi-quest look, the 13 names in S4.1 order, the page and font checks, and the pairing of each printed page with its app capture. Result file: `measure/runs/primary_v2_look_20261020/review-a-s5-<sha8>.json`.
- **Review B, security: applies, narrow.** The driver downloads pictures and writes outside the repository. Check that only filtered input reaches a non-Claude role, that no proof file lands inside the repository, and that a fixed-name overwrite is refused. No new product input path exists. Result file: `review-b-s5-<sha8>.json`.
- **Review C, route or CLI contract: does not apply.** No route, flag, or option changes. `--look` and `bookLook()` already exist.
- **Adversarial testing: applies. One round.** Attack surfaces: a wrong lesson chosen; a classic look; A4 instead of the book page; a missing or reordered step name; a classic name left in; a Thai leak; a page without a contact-sheet tile; a capture paired with the wrong step; a stale PDF after a package edit; a printer file made before approval. Result file: `adversarial-s5-<sha8>.json`.
- **UX and API review: UX applies and is required (UX_REQUIRED).** The API side is Review C and does not apply. This phase judges printed pages against app captures. String checks cannot judge a visual match. The role records screenshots of each sheet and the paired capture. If the browser tool is unavailable, report `webbridge_status: not_run` with the reason. Daniel's gate stays binding.
- **Browser review: applies (UX_REQUIRED), for the same reason.** It audits the proof HTML and contact sheets, not a dev route.

Each review role from a model family other than the Red and Green families audits the head. It reports; it fixes nothing. No open Blocker may remain at closeout.

### Anti-pattern coverage and falsification

A1 and A8 are retired. The active classes are A2 to A10. Each defense below names the check above and its falsification condition.

| Anti-pattern | Defense in S5 | Falsification condition |
|---|---|---|
| A2, consent-blind publish gate | P9. The proof-to-printer step needs Daniel's dated approval in `plan.md`; S6 stays blocked. | A printer PDF exists before the approval line. The gate fails. |
| A3, digit-only as a labeled count | P1 and P4 parse labeled integers from `pdfinfo`; never `rg '[0-9]+'`. | A date passes a bare digit regex. The labeled parse fails on a wrong count. |
| A4, vacuous-pass on nothing-done | P4 asserts `Pages:` greater than 0 before the absence assertions of P3. | An empty PDF passes "no classic name" but fails `Pages: 0`. |
| A5, false-claim text versus test reality | Record the real exit of each check P1 to P9; write "all checks pass" only when all exit 0. | A recorded non-zero exit with a pass claim is false. |
| A6, registry-note overstatement | P9 and plan text: no approval claim before the dated approval note. | An approval claim without the dated note is false. |
| A7, over-broad filter swallowing real hits | P6 uses the U+0E00 to U+0E7F class and exact step strings; no bare English filter tokens. | A filter that drops a line holding "never" hides a classic-name leak. P3 fails. |
| A9, pre-existing test references archived track paths | The driver and this strategy name live paths only. A static check resolves each `measure/tracks/<id>` reference. | A reference to `measure/archive/<id>` fails the resolve check. |
| A10, generated-facts drift after structural change | P8 records HEAD and package SHA256 in the manifest. No template or font file changes. | A proof from a stale package has a manifest that differs from HEAD. The check fails. |

### Human gate and closeout gate

- Closeout gate: after checks P1 to P9 and the four reviews pass, the phase acceptance role writes `measure/runs/primary_v2_look_20261020/phase-acceptance-s5-<sha8>.json` with PASS and 0 open blockers. It records that file in `plan.md`. The checkpoint commit and git note then follow the workflow protocol. A non-zero check or an open Blocker fails the gate.
- Human gate, S5 task 2: Daniel looks at both contact sheets. Evidence class: human approval and manual verification. The plan records the date, his notes word for word, each fix, and the new proof version path for each round. Repeat the proofs until he approves. Record the approval line with date in `plan.md`. The Phase S5 manual verification task closes on that line. The deferred S4 manual gate closes on the same proofs.
- Given no approval, no printer file is made. S6 stays blocked.

### Handoff to the orchestrator

Capture the immutable base at the strategy commit, as stated above. Assign Review A, Review B, one adversarial round, the UX/browser review (UX_REQUIRED), phase acceptance, and then Daniel's gate. Run no Red or Green role for the original proofs. The F5 remediation below adds one Red/Green task. The capture directory is `/home/daniebo/Desktop/advantage-pr/assets/screenshots/primary-advantage/parity-run2-2026-10-19/student/`. The long lesson is `adventure-9.2/l09.json`. The original proofs needed no product code change.

### S5 remediation (2026-11-19)

Reviews A and B at `c8fe15ba` returned one Blocker and five Major findings. Review A adds Nits F6 to F10; Review B adds Nits F2 to F4. This sub-section records the fixes and restates the gates. It adds P10, strengthens P2 to P6, and adds an F5 Red/Green task. It does not remove a check above.

**phase_base_sha capture point (authoritative for this refresh).** The capture commit is the commit with subject `measure(strategy): primary_v2_look S5 remediation, picture keep fix and proof r2`. Immediately after that commit lands, the orchestrator runs `git rev-parse HEAD` once and sets `phase_base_sha` to that value. The SHA is immutable for the rest of Phase S5. Do not use `14ba57a6` (the first S5 strategy) or `c8fe15ba` (the role base and the review head). Both predate this committed strategy. If another refresh lands, capture the base again after the newest strategy commit. No Red file, Green fix, driver edit, proof build, or gate run starts before the capture.

**Risk classification: medium.** F5 changes print CSS in `dashboard/lib/document-wrapper/chibi-quest-styles.ts` only. The rule is scoped to `.look-chibi-quest`. The classic wrapper never calls `getChibiQuestStyles()`; `workbook-document-wrapper.ts` line 30 is the only production call. A byte-identity test on the two classic golden files bounds the risk. The r2 proof, the UX/browser review, and Daniel's gate prove the visual result. If a fix needs a change in `primary_template.html` or `workbook-document-wrapper.ts`, the risk becomes high. Refresh this strategy again before that work starts.

#### 1. F5 product change: keep the inline picture with its caption

Review A F5: on Adventure 9.2 lesson 9, pages 3 and 4, the hero picture ends page 3 and its caption "The guide welcomes the Explorers." starts page 4. The template already sets `break-inside: avoid` on `.article-image-area` and `.article-image-box` (`primary_template.html` lines 1320 to 1331), but `.article-image-area` floats left at 55% width. Paged.js splits the float. The fix adds a scoped keep rule in the chibi-quest styles only. The classic golden stays byte-identical.

Red file: `dashboard/__tests__/chibi-quest-picture-keep.test.ts`.

The test asserts:

- `getChibiQuestStyles()` holds a rule scoped to the inline figure wrapper. The rule names `.look-chibi-quest .article-image-box`, `.look-chibi-quest .article-image-area`, and `.look-chibi-quest .inline-img-box`. The rule declares both `break-inside: avoid` and `page-break-inside: avoid`. A bare selector or a repeat of the classic template rule does not count. The test reads the declaration under the `.look-chibi-quest` prefix.
- A minimal literal DOM fragment copied from the template lines 1674 to 1687 holds the `<img>` and its `.article-image-caption` inside the same `.article-image-box` wrapper that carries the keep rule. The test reads no package, no Thai, and no image.
- The two classic golden files `content/primary/origins-3.2/print/golden/lesson-05.html` and `lesson-05-no-key.html` stay byte-identical.
- The styles keep the S3 flat-fill rule: no `gradient`, `rgba(`, `opacity`, shadow, or emoji.

RED_TEST_COMMAND (F5):

```
HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash ~/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c 'set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/chibi-quest-picture-keep.test.ts'
```

Red condition: the new file exists and compiles. It fails only on the new keep-rule assertion. The golden byte-identity, flat-CSS, and DOM-fragment assertions pass at Red, because they protect present behavior. A Red that fails on a syntax error or a missing import is not a valid Red. Exit 75 means the pre-flight hold outlasted its wait; rerun and do not record a pass.

GREEN_TEST_COMMAND (F5): the same targeted command, which must exit 0 after the CSS fix.

Green gates for F5. Each runs through one heavy-run wrapper, never nested.

- `GREEN_TEST_COMMAND`: the targeted command above; exit 0.
- `PROJECT_TESTS`: `set -o pipefail; cd dashboard && CI=true npx vitest run --exclude __tests__/storytime-unit2-sound-stage.test.ts`; exit 0 apart from the three recorded earlier failures.
- `PROJECT_LINT`: `set -o pipefail; cd dashboard && npx eslint lib/document-wrapper/chibi-quest-styles.ts __tests__/chibi-quest-picture-keep.test.ts --no-error-on-unmatched-pattern`; exit 0.
- `PROJECT_CHECKS`: `set -o pipefail; cd dashboard && npx tsc --noEmit`; exit 0.

Mutants for F5. Record each mutant, the catching test, and the exit code in the run log.

- Remove `break-inside: avoid` from the chibi-quest figure rule: the keep-rule assertion fails.
- Add `!important` to the classic template rule instead: the scoped-rule assertion fails and the golden changes.
- Put the caption outside the `.article-image-box` wrapper: the DOM-fragment assertion fails.
- Change one byte in a golden file: the byte-identity assertion fails.
- Add a gradient to the chibi-quest styles: the flat-fill assertion fails.

Changed-contract risk: `getChibiQuestStyles()` is called once in production (`workbook-document-wrapper.ts` line 30) and by three test files. Keep its signature. Do not add a parameter. A second production caller is a changed contract and needs a fresh strategy. The fix changes no template path, so the classic golden does not change. Treat the `chibi-quest-styles.ts` commit as an S7 `styles.ts` trigger: send its commit id to the PM for the monorepo session.

Live-behavior proof for F5: the CSS test is an artifact test. The real page split is proven only by the r2 Adventure 9.2 contact sheet, the UX/browser review, and Daniel's look. Do not record the CSS assertion as visual proof.

#### 2. Green proof task: driver and checks for proof-s5-r2

Owner: Green, after the F5 product fix and its four Green gates pass. Scope: `measure/runs/primary_v2_look_20261020/proof-s5/` and `.gitignore`. No product source changes in this task.

Build a new folder `~/Desktop/print-ready/primary-v2-look/proof-s5-r2/`. Render with the book name and level so the header matches the printed book. Use one heavy-run wrapper per command, never nested.

```
HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash ~/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c 'cd dashboard && npx tsx scripts/render-lesson-html.ts ../content/primary/quest-5/l01.json --out ../measure/runs/primary_v2_look_20261020/proof-s5/quest5-l01.html --look chibi-quest --series "Quest 5" --level A1'
```

The second command uses `../content/primary/adventure-9.2/l09.json`, output `adventure92-l09.html`, `--series "Adventure 9.2"`, and `--level A2+`. Run the Thai filter first as in step 1 above. The filter prints 0 Thai characters before any non-Claude role reads a package. Keep all proof binaries outside the repository.

Fixes to the driver and checks:

- P10 (new): read the `workbook-title` string of each proof. Require `Primary Advantage • Quest 5 • A1` and `Primary Advantage • Adventure 9.2 • A2+`. Fail when the book name is absent or when "Primary Advantage" occurs twice. Falsification: the r1 string `Primary Advantage • Primary Advantage • A1` fails P10.
- P2 (strengthened): fail when `pdffonts` lists 0 fonts. Read the `emb` column as `parsePdffonts` in `lib/print/pdfx.ts` does; do not test `yes` not in row. Falsification: an empty folder or a row `Helvetica Type 1 WinAnsi no no yes` fails.
- P3 (strengthened): each of the 13 S4.1 names occurs exactly once, in order; the nine classic-only names occur 0 times. Falsification: a doubled render or a swapped pair fails.
- P4 (strengthened): compare the PDF page count with the page-box count returned by `renderPagedPdf`, not with tiles made from the same PDF. Falsification: a frozen render with a low page-box count fails.
- P5 (strengthened): assert each TSV pair against the step-to-capture table of the plan. Fail when an `img src` file is missing. Falsification: a reversed capture column or a missing picture fails.
- P6 (strengthened): fail when 0 filtered files are found. Falsification: a missing filter folder fails.
- Contact sheet (Review A F2): shorten or wrap the five overprinting captions. Label a page by the step at its top. Give the Thai translation page its own label and no capture. Falsification: a label wider than its room or a translation page paired with the Lesson Summary capture fails the sheet check.
- Overwrite (Review B F1): refuse to write when the target `--out` already exists. Keep the round-identity refusal. Falsification: a second run against an existing PDF exits 1 and changes no file.
- CDN (Review B F2): strip the unpkg script tag in the driver, as `make-book-pdf.ts` does, in addition to the DNS mapping. Falsification: a proof HTML that still holds the unpkg tag fails.
- P9 (Review B F3): match the prefix `Primary-Advantage-Quest-5`. Falsification: a renamed printer file in `~/Desktop/print-ready/` fails P9.
- `.gitignore` (Review B F4): add the two proof HTML names `measure/runs/primary_v2_look_20261020/proof-s5/quest5-l01.html` and `measure/runs/primary_v2_look_20261020/proof-s5/adventure92-l09.html`. Falsification: `git status --porcelain` lists either file as untracked.

P1, P7, P8, and P9 stay as above. P8 adds `git status --porcelain` over the render pathspecs. Review A r4 F21 showed that the original eight-path scope missed nine render imports and the font folder. "S5 fix round 2 (2026-11-20)" below gives the authoritative scope. All checks P1 to P10 run through one heavy-run wrapper each; record every exit code. "All checks pass" is written only when all ten exit 0.

F6 to F9 stay deferred as tech debt. F10 is for the plan author: fix the stale Quest 5 date in `plan.md` and `spec.md`, name `proof-s5-r2` and `manifest-r2` in the S5 task, and add the `seriesName`, `levelNumber`, and `cefrLevel` assertions to the S6 test list. The strategy role owns none of those files.

#### 3. Order of work

Run these steps in order. Do not start a later step while an earlier gate is open.

1. Capture `phase_base_sha` at the refresh commit.
2. Red F5: write the Red file and run RED_TEST_COMMAND; record the failure.
3. Green F5: apply the CSS fix and run the four Green gates. Send the commit id to the PM for S7.
4. Green proof task: fix the driver and checks, build `proof-s5-r2`, and run P1 to P10.
5. Review A and Review B again on the new head.
6. One adversarial round, then the UX/browser review (UX_REQUIRED).
7. Phase acceptance on the new head.
8. Daniel's human gate. S6 stays blocked until his dated approval line.

An open Blocker at any step stops the sequence.

#### 4. Review applicability

Review applicability is unchanged from the S5 section above unless the F5 code change alters it. The fix stays inside `chibi-quest-styles.ts`, so no review gate is added or dropped.

- Review A, correctness: applies as lead. Add the picture-keep rule, the classic golden byte-identity, the P10 header, the strengthened P2 to P6, and the corrected contact-sheet labels to its checks.
- Review B, security: applies, narrow. Add the no-overwrite refusal, the CDN tag strip, the printer-file prefix, and the `.gitignore` rule to its checks.
- Review C, route or CLI contract: does not apply. No route, flag, or option changes.
- Adversarial testing: applies, one round. Add the five F5 mutants and the P2 to P6 falsification fixtures.
- UX and API review: UX applies and is required (UX_REQUIRED). The API side is Review C and does not apply. Add the fixed page-3 and page-4 split to the visual checks.
- Browser review: applies (UX_REQUIRED), for the same reason. It audits the r2 proof HTML and contact sheets, not a dev route.

Each review role uses a model family other than the Red and Green families. It reports and fixes nothing. No open Blocker may remain at closeout.

#### 5. Anti-pattern coverage and falsification for the remediation

A1 and A8 are retired. A2 to A10 are active. A11 is reserved in the catalog and has no definition, so no class is defined for it. Every test below has a falsification condition.

| Anti-pattern | Defense in the remediation | Falsification condition |
|---|---|---|
| A2, consent-blind publish gate | P9 prefix match and P10 header, plus no printer file before the dated approval in `plan.md`. | A `Primary-Advantage-Quest-5*` file exists before the approval line. The gate fails. |
| A3, digit-only as a labeled count | P1 and P4 parse labeled integers from `pdfinfo` and the page-box result. The F5 test asserts exact CSS declarations, not a digit count. | A date passes a bare regex but fails the labeled parse. The CSS test passes on a wrong digit count. |
| A4, vacuous-pass on nothing-done | P3 asserts 13 exact names once each before the absence assertions. The F5 test asserts the keep rule before the golden byte assertion. | An empty render passes "no classic name" but fails the count. A CSS file with no keep rule fails the F5 test. |
| A5, false-claim text versus test reality | Record the real exit of RED_TEST_COMMAND, GREEN_TEST_COMMAND, the three Green gates, and P1 to P10. | Red exits 0 before Green, or a recorded non-zero exit carries a pass claim. The claim is false. |
| A6, registry-note overstatement | No approval claim before the dated note. No "resolved" claim while a Review A Blocker is open. | An approval claim without the dated note is false. |
| A7, over-broad filter swallowing real hits | P3, P6, and P10 use exact strings. P5 uses the exact step-to-capture table. No bare English filter token. | A filter that drops a line holding "never" hides a classic-name leak. P3 fails. |
| A9, pre-existing test references archived track paths | The Red file and the driver name live paths only. A static check resolves each `measure/tracks/<id>` reference. | A reference to `measure/archive/<id>` fails the resolve check. |
| A10, generated-facts drift after structural change | P8 records HEAD, package SHA256, and `git status --porcelain` over the four render pathspecs of "S5 fix round 2". The S7 handoff sends the F5 commit id. | A stale package or an uncommitted edit of a render input fails P8. A test-only edit passes. |

### Handoff to the orchestrator (remediation)

Capture the immutable base at the refresh commit, not at a SHA that predates it. Assign the F5 Red role and the F5 Green role first. Then assign the Green proof task for `proof-s5-r2`. Then assign Reviews A and B again, one adversarial round, the UX/browser review (UX_REQUIRED), phase acceptance, and Daniel's gate. Use the RED_TEST_COMMAND and GREEN_TEST_COMMAND of the F5 block above. Keep the three earlier `PROJECT_TESTS` failures and the storytime exclude as recorded earlier failures; do not fix them in this phase. Do not stage `strategy-s5-8b27c9ea.log`, the review files, the HTML files, `video/**`, or `dashboard/raw.json`. No push, amend, or reset.

#### Shipped design and checks (2026-11-20)

Review A at `338e68eb` returned one Blocker (F11, a squashed hero), one Major (F13, two weak test assertions), and Nits F12 and F14 to F17. Green shipped the fixes in commits `0b2bd81f`, `9b95646e`, `95345e90`, and `178a4e2f`. Proof round r5 passes P1 to P13 (`checks-r5.txt`, 13 checks, 0 failures). This part records the shipped design. It supersedes the r3 requirement in section 1 that the keep rule names three wrappers, and it renames the F5 subject from an inline picture to the hero picture. The r3 text stays as the record of that round.

**phase_base_sha capture point (this refresh).** The capture commit has subject `measure(strategy): primary_v2_look S5 shipped design and checks P11 to P13 (review A F14)`. Immediately after that commit lands, the orchestrator runs `git rev-parse HEAD` once and sets `phase_base_sha` to that value. Do not use `a5f1938a` (role base), `82c58b7e` (the r3 strategy), or an earlier SHA. If another refresh lands, capture the base again after the newest strategy commit.

**Risk classification: medium.** The shipped rules sit in `chibi-quest-styles.ts` and carry a `.look-chibi-quest` scope. The classic wrapper never calls `getChibiQuestStyles()`. The classic golden and `lib/teacher-manual/` stay unchanged. Six Red assertions, P11, P12, P13, and Daniel's gate bound the visual risk. No route, flag, or option changed.

**The three shipped rules and the reason for each.**

| Rule | Reason |
|---|---|
| `.look-chibi-quest .inline-img-box { break-inside: avoid; page-break-inside: avoid; }` (`0b2bd81f`, scoped in `9b95646e`) | It follows the S3 rule "inline pictures do not split" (`spec.md` line 72). It is scoped to the chibi-quest look. Test 2 guards it. |
| No keep rule on the hero wrappers `.article-image-area` and `.article-image-box` in the chibi-quest styles (`9b95646e`) | An avoid rule on those wrappers made Paged.js drop the hero (round 2 probe, `proof-s5/g1-hero-drop.txt`). Test 3 guards the absence. The classic template keeps its own avoid rules at `primary_template.html` lines 1320 to 1331. |
| `.look-chibi-quest .hero-img-box img { width: auto; max-width: 100%; max-height: 240px; }` (`95345e90` added the cap, `178a4e2f` added `width: auto`) | The cap keeps the hero caption on the picture's page (P12). `width: auto` with `max-width: 100%` keeps the square source square (P13). The cap alone gave x-ppi 435 and y-ppi 640 (`check-P13-r4.txt`, exit 1). The shipped rule gives 640 and 640 (`checks-r5.txt` P13). All 154 hero sources are 1600 x 1600. |

**P11 to P13 in the form of the P1 to P10 table.** Each check runs through one heavy-run wrapper. Record each exit code. "All checks pass" is written only when all 13 exit 0.

| ID | Check | Falsification condition | Round that proved it falsifiable |
|---|---|---|---|
| P11 | `pdfimages -list` count per lesson: package pictures, HTML `file://` srcs, and PDF images. Fail when a picture is absent or an `img src` file is missing. | A text-only PDF gives `package_pictures 3`, `pdf_images 0`, exit 1 (`falsification-r2.txt` line 17). | Round 2, `falsification-r2.txt`. |
| P12 | For each caption of the Thai-filtered package, the `pdftotext` page text holds that caption on the page of its picture; caption and picture counts match. | The r3 Adventure hero caption is on page 4 while its picture is on page 3: `same_page False`, exit 1 (`check-P12-r3.txt`). | Round 3, `check-P12-r3.txt`; also fails on r2 (2 pictures for 3 captions, `counts_match False`). |
| P13 | For every `pdfimages -list` row, x-ppi and y-ppi differ by at most 2 percent. | The r4 hero has x-ppi 435 and y-ppi 640: `ratio_delta 0.3203`, `within_2pct False`, exit 1 (`check-P13-r4.txt`). | Round 4, `check-P13-r4.txt`; r5 passes with 0 of 3 images off (`checks-r5.txt` lines 54 to 62). |

P8 now also compares the manifest `git_head` with HEAD (Review A F16). `checks-r5.txt` line 27 records `same_head True` and `product_changed_since_manifest False`.

**The six assertions of the Red file and what each guards.** The file is `dashboard/__tests__/chibi-quest-picture-keep.test.ts`.

| Assertion | What it guards |
|---|---|
| 1. A scoped rule on `.look-chibi-quest .hero-img-box img` declares `max-height: 240px`, `width: auto`, and `max-width: 100%`; the classic `styles.ts` holds no `hero-img-box`. | F11: the hero keeps its aspect ratio. It also guards look isolation. Removing `width: auto` fails this assertion. |
| 2. A scoped keep rule on `.look-chibi-quest .inline-img-box` declares both keep properties. | The S3 inline-picture rule and F5 retention. Removing either declaration fails. |
| 3. No keep rule on `.look-chibi-quest .article-image-area` or `.look-chibi-quest .article-image-box`. | The P11 hero drop. Adding an avoid rule to either wrapper fails. |
| 4. The real `primary_template.html` holds an `<img>` and an `article-image-caption` inside each `article-image-box inline-img-box` wrapper. | F13: the assertion reads the template, not a literal in the test file. Moving the caption out of the wrapper fails. |
| 5. `lessonDocument` output stays byte-identical to `lesson-05.html` and `lesson-05-no-key.html` for the default, classic, no-key, and classic no-key variants. | The S1 classic byte identity. A one-byte change in a golden fails. |
| 6. The chibi-quest styles hold no gradient, `rgba(`, `hsla(`, `opacity`, shadow, or emoji. | The S3 flat-fill rule and PDF/X-1a. Adding a gradient fails. |

Mutants M6a and M6b were caught (`green-s5g1-r4-mutants.txt`). Add the mutant that keeps `max-height: 240px` and removes `width: auto`; assertion 1 and P13 must fail. Record the mutant, the catching check, and the exit code in the run log.

**Decline of F12.** Keep the inline keep rule. Review A F12 found that it changes no page in the current proofs or in the whole-book renders: the Quest 5 book has 30 inline pictures, and pagination and page text stay the same with and without the rule. Decline the proposed removal. The rule follows the S3 acceptance criterion "inline pictures do not split" (`spec.md` line 72), and a future lesson may need it. The rule is scoped to `.look-chibi-quest`, so the classic output does not change. Assertion 2 guards the rule; assertion 3 keeps the hero wrappers clear. Record any future lesson where the rule changes a page break. No action now.

**Open Nits for Daniel's look.** No Blocker stays after r5. The phase acceptance and Daniel's gate still run.

- F15: PM decision 1 (2026-11-20) closed the choice. The hero prints at full inline width; P14 measures 84.67 mm at r7 and r8. The strip beside the hero closed. Daniel confirms at his look.
- F17: the scoped `margin-top: 4mm` rule (S5.G3) closed the touching headers. P15 measures a 3.89 mm minimum at r7 and r8. Daniel confirms at his look.
- F10: closed for the plan author (2026-11-21). The plan dates read on hold everywhere, and the S6 test list now asserts `seriesName`, `levelNumber`, and `cefrLevel`. The strategy role owns none of those files.

**Review applicability.** Review applicability stays as in the S5 remediation section. The three rules change scoped print CSS only. Review A, correctness, leads and checks R1 to R3, the six assertions, and P11 to P13. Review B, security, stays narrow and unchanged. Review C does not apply; no route, flag, or option changed. Adversarial testing applies, one round, and adds the `width: auto` mutant and the P13 squash fixture. UX and API review keeps UX_REQUIRED; the API side stays not applicable. Browser review applies (UX_REQUIRED) for the r5 proof HTML and contact sheets. Each review role uses a model family other than the Red and Green families. It reports and fixes nothing. No open Blocker may remain at closeout.

#### S5 fix round 2 (2026-11-20)

Review A r4 at `d2c2304c` returned F21, a Blocker: the eight-path P8 scope misses nine render imports and `dashboard/assets/print-fonts`. UX browser review at the same head returned UX-1, a Major: step headers touch the panel above on five pages. The PM set three owner defaults on 2026-11-20 for Daniel's one look. This part records the fixes and supersedes the P8 scope statements above.

**PM design defaults (2026-11-20).**

1. The hero prints at full inline width, 84.8 mm, like the other pictures. The strip beside it closes.
2. For ages 9 to 12: labels at least 8 pt; writing lines at least 8 mm apart; Thai glosses 8 pt upright, not italic.
3. The book keeps its fixed 13 printed steps with its own numbers and names. The app mapping stays in the teacher notes, not on the page. No step number or name changes.

**phase_base_sha capture point.** The capture commit has subject `measure(strategy): primary_v2_look S5 fix round 2, PM look decisions, UX-1, P8 scope (review A F21)`. Immediately after that commit lands, the orchestrator runs `git rev-parse HEAD` once and sets `phase_base_sha` to that value. Do not use `d2c2304c`, `82c58b7e`, or an earlier SHA.

**Risk classification: medium.** All five product changes are scoped print CSS in `dashboard/lib/document-wrapper/chibi-quest-styles.ts`. The classic wrapper never calls `getChibiQuestStyles()`. Two Red files, a byte-identity assertion on the two golden files, P1 to P16, and Daniel's look bound the risk. No route, flag, or option changes. No template change is planned. If a scoped rule cannot win, the only candidate is the float and image rules in `primary_template.html` (lines 902 and 1320 to 1331). That edit would change the classic golden; refresh this strategy before it starts.

**(a) Product changes, Red assertions, and falsifying mutants.** Each change uses a `.look-chibi-quest` selector in `chibi-quest-styles.ts`.

| Change | Red assertion | Falsifying mutant |
|---|---|---|
| Add `margin-top: 4mm` to `.look-chibi-quest div.section-header` (current line 86). This guards UX-1. | The new file `chibi-quest-print-sizes.test.ts` parses the scoped rule and asserts `margin-top` from 3 mm to 5 mm. It asserts no top margin of 0 in that rule. | Remove `margin-top` or set it to 0. The assertion fails and P15 fails at r6. |
| Replace the 240 px cap with `.look-chibi-quest .hero-img-box img { width: 84.8mm; max-width: 100%; height: auto; }` (current line 105). Delete `max-height: 240px` and `width: auto`. | In `chibi-quest-picture-keep.test.ts`, keep assertions 2 to 6. Change assertion 1 to require exact `width: 84.8mm`, `max-width: 100%`, and `height: auto`, and no `max-height`. Update the adversarial width parser to the new declaration. | Restore `max-height: 240px` or set `width: 63.5mm`. Assertion 1 and P14 fail. The hero at 84.8 mm leaves about 9 mm of the 93.5 mm float box instead of 35 mm, so the strip closes. P12 must still keep the caption on the picture page. If P12 fails at 84.8 mm, do not restore the cap; adjust scoped spacing or report a Blocker. |
| Set scoped font-size rules for `.q-label`, `.a-label`, `.para-note-label`, `.tip-label`, `.planning-label`, `.qr-label`, and any other label under 8 pt; use 11 px (8.25 pt). | For each named selector, the scoped rule declares `font-size` of at least 10.67 px. The test asserts the exact selector list, not a digit count. | Set 9 px or move the rule to the classic styles. The assertion fails and P16 fails at r6. |
| Set scoped rules on `.writing-line` and `.writing-line-small` so min-height plus margins give at least 8 mm pitch (about 30 px). | The test parses each scoped rule and asserts pitch of at least 30 px from `min-height` plus margins. | Restore `min-height: 20px` with `margin: 4px 0`. The assertion fails. The UX review and Daniel check the printed pitch at r6; no P-check measures lines. |
| Set `.look-chibi-quest .thai-translation { font-size: 11px; font-style: normal; }`. | The scoped rule declares `font-size` of at least 10.67 px and `font-style: normal`. No italic declaration sits in that scoped rule. | Set italic or 9 px. The assertion fails and P16 fails at r6. |

The new Red file also asserts that the classic golden files `lesson-05.html` and `lesson-05-no-key.html` stay byte-identical for the default, classic, no-key, and classic no-key variants. A one-byte change fails it. The new file reads no package, no Thai, and no image.

RED_TEST_COMMAND and GREEN_TEST_COMMAND cover both files:

```
HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash ~/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c 'set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/chibi-quest-print-sizes.test.ts __tests__/chibi-quest-picture-keep.test.ts'
```

The command is RED_TEST_COMMAND before Green and GREEN_TEST_COMMAND after Green. Red condition: the new file exists and compiles; it fails only on the new size assertions; `chibi-quest-picture-keep.test.ts` fails only on assertion 1; the golden byte-identity assertion passes at Red. A syntax error or a missing import is not a valid Red. Exit 75 means the pre-flight hold outlasted its wait; rerun and do not record a pass.

Green gates: GREEN_TEST_COMMAND exits 0. `PROJECT_TESTS` is `set -o pipefail; cd dashboard && CI=true npx vitest run --exclude __tests__/storytime-unit2-sound-stage.test.ts` and exits 0 apart from the three recorded earlier failures. `PROJECT_LINT` is `set -o pipefail; cd dashboard && npx eslint lib/document-wrapper/chibi-quest-styles.ts __tests__/chibi-quest-print-sizes.test.ts __tests__/chibi-quest-picture-keep.test.ts --no-error-on-unmatched-pattern` and exits 0. `PROJECT_CHECKS` is `set -o pipefail; cd dashboard && npx tsc --noEmit` and exits 0. Record each mutant, the catching check, and the exit code.

**(b) Driver and checks for proof round 6.**

P8 scope (F21). Use four Git pathspecs: `dashboard`, `:(exclude)dashboard/__tests__`, `content/primary/quest-5`, and `content/primary/adventure-9.2`. Keep the manifest `git_head` compare, the `COMMIT_ID` validation, `--end-of-options`, the artifact hashes, and the head compare. Fixtures: a change to `dashboard/lib/template-renderer.ts` fails P8; a change only under `dashboard/__tests__/` passes P8. Record the scope as these four pathspecs, not as "dashboard and content" (F22). The nine omitted render imports and `dashboard/assets/print-fonts` are now inside the scope.

P14 to P17 use the P1 to P13 table form. Run each through one heavy-run wrapper and record the exit code.

| ID | Check | Falsification condition | Round that proved it falsifiable |
|---|---|---|---|
| P14 | Read `pdfimages -list`. Convert the hero `x_ppi` to printed width in mm. Require 84.8 mm within 1 mm in both lessons. | The r5 hero prints 63.5 mm and fails. A restored 240 px cap fails. | The r5 fixture fails first; r6 must pass. |
| P15 | No step header within 3 mm of the element above. Best automated form: `pdftotext -bbox` word boxes, the topmost word box of each step title, and the bottom of the nearest text or panel border above it on the same page. Fail below 3 mm. If the border is absent from the text layer, use a PIL pixel-column scan at 300 dpi as the UX review did, with the same threshold. Record the method used. | The r5 gaps of 0.0 mm on Quest 5 pages 5 and 6 and Adventure page 8, and 0.25 mm on Quest 5 page 10 and Adventure page 12, fail. | The r5 fixture fails first; r6 must pass. UX review and Daniel stay binding for visual gaps. |
| P16 | From `pdffonts` and the Ghostscript `txtwrite` XML: no text under 8 pt (0.05 pt tolerance) and no italic Thai gloss face. Print counts and English label names only. | The r5 labels at 6.7 pt and 7.3 pt fail. A Sarabun Italic gloss face fails. | The r5 fixture fails first. P16 also failed at r7 on real under-8 pt text and passed at r8 after the F23 fix. |
| P17 | The step 3 header shares its page with the hero picture or paragraph 1 in both proofs. Read the step 3 page, the hero page, and the paragraph 1 start page from the PDF text. | A proof with the step 3 header alone on its page fails. | The first r11 attempt failed P17 on Adventure 9.2 (`proof-s5/checks-r11-attempt1.txt`); r7 to r11 pass. |

P16 reads font names and counts; it reads the span sizes from the Ghostscript `txtwrite` XML. It never prints a Thai string. P1 to P13 stay as recorded. Build proof round 6 in `~/Desktop/print-ready/primary-v2-look/proof-s5-r6/`. Refuse an overwrite of an existing PDF. Keep the two proof HTML names in `.gitignore`. Run P1 to P17; write "all checks pass" only when all exit 0.

**(c) Order of work.** Run these steps in order. Stop on an open Blocker.

1. Capture `phase_base_sha` at this strategy commit.
2. Red: write `chibi-quest-print-sizes.test.ts` and change `chibi-quest-picture-keep.test.ts` for the hero; run RED_TEST_COMMAND.
3. Green, product: apply the five scoped CSS changes; run GREEN_TEST_COMMAND and the three other Green gates; send the commit id to the PM for S7.
4. Green, driver: fix P8 and add P14, P15, and P16; build proof r6; run P1 to P16.
5. Review A and Review B again on the new head. F21 must close here.
6. One adversarial round, then the UX browser review. UX-1 must pass P15.
7. Phase acceptance on the new head.
8. Daniel's one look. His PM defaults are the answers unless he overrides them. No printer file is made without his dated approval.

**(d) Records.** The S5 risk line now gives the printer file as "on hold, no date (strategy v1.18)". The stale dates in `spec.md` and `plan.md`, the S6 test list, and the naming of the F5 picture stay with the plan author. The hero-drop record is `proof-s5/g1-hero-drop.txt` (F20). Review applicability stays as above; the new rules change scoped print CSS only, and no route, flag, or option changes.

---

## Phase S8: Default look for new editions

**Risk classification: medium.** The change alters the default look of every Primary Advantage project that has no `look` value. A wrong default sends a new Origins 1 to Quest 4 edition to the wrong look. A missed shipped edition changes a printed book. The change touches no template, no CSS, no font, and no route contract. Tests assert exact look strings, exact edition identities, and byte identity against golden files. Those bounds keep the risk at medium.

**phase_base_sha capture point (S8).** After the commit with subject `measure(strategy): primary_v2_look S8 default look for new editions` lands, the orchestrator runs `git rev-parse HEAD` once and sets `phase_base_sha` to that value. That SHA is immutable for the phase. Do not use `75766085` from the role brief. That commit predates this strategy. If this strategy is refreshed, capture the base again after the newest strategy commit. No Red file, Green code, project edit, or gate run starts before the capture.

### Design default: shipped edition versus new edition

Recorded decision: write `look: "classic"` into the `project.json` of each of the 5 shipped editions. In `dashboard/lib/look.ts`, change the no-look default of `projectLook` from `bookLook(book)` to `chibi-quest`. Keep `bookLook`, `CHIBI_QUEST_BOOKS`, and `parseLook` unchanged.

Reason for this choice:

1. All 5 shipped `project.json` files hold no `look` key today. Adding one gives those editions an explicit classic marker that a new project does not have.
2. `projectLook` receives `ProjectMetadata` (series, number, level, look). It cannot see the project folder id. A pinned list of shipped editions inside `look.ts` cannot tell a shipped Origins 2 edition from a new Origins 2 edition. Both map to the same `origins-2` string. Only an explicit `look: "classic"` in the shipped project makes the two cases differ.
3. `bookLook` stays as it is. The content-folder path of Origins 1 to Quest 4 keeps printing `classic`. Those folders feed the shipped print files. The two golden HTML files and the 70 print files of 08bb160 stay byte-identical.
4. A rewritten edition is told apart by being a new project with no `look` key. A graph-first rewrite creates that project; it does not reuse the shipped project's explicit classic marker. `projectLook` then returns `chibi-quest` for it.

The 5 shipped editions are `primary/origins-2-a0`, `primary/adventures-1.0-a1`, `primary/origins-3.1-a0`, `primary/origins-3.2-a0`, and `primary/quest-4-a1`. Note that `adventures-1.0-a1` declares `seriesName` "Origins" and `levelNumber` "2". It still gets an explicit `look: "classic"`.

### Owned scope (from plan.md)

- S8 task 1 (Green): the no-look default of `projectLook` is `chibi-quest`; the 5 shipped edition `project.json` files carry `look: "classic"`.
- S8 task 2 (Red): new file `dashboard/__tests__/default-look-new-editions.test.ts`. The golden byte-identity tests stay unchanged.
- S8 task 3: no shipped or on-order print file is rebuilt.
- Phase gates: Reviews A, B, and C, one adversarial round, phase acceptance, and the checkpoint.

### Top risks

1. The classic golden files `content/primary/origins-3.2/print/golden/lesson-05.html` and `lesson-05-no-key.html` must stay byte-identical.
2. The 70 print files of 08bb160 must stay byte-identical. `export-print-data.ts` must give no git change.
3. A new Origins 1 to Quest 4 edition with no `look` must get `chibi-quest`. The present code gives it `classic`.
4. Each of the 5 shipped editions must stay `classic`, even when it has no `look` key before Green.
5. `parseLook` must still throw on an unknown look. Do not turn an unknown value into a silent default.
6. The content-folder path through `bookLook` must stay `classic` for Origins 1 to Quest 4.
7. Existing assertions in `dashboard/__tests__/workbook-look.test.ts` that expect classic for a no-look Quest 4 or Origins 3.2 project become stale. Green updates them.

### Targeted Red command

Every heavy command uses one wrapper. Do not nest wrappers.

```
HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash ~/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c 'set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/default-look-new-editions.test.ts __tests__/workbook-look.test.ts'
```

Red condition: the new file exists and compiles. It fails only on the new-edition default assertions. The shipped-edition, explicit-look, unknown-look, book-folder, and golden byte-identity assertions pass at Red, because they protect present behavior. `workbook-look.test.ts` still holds its old assertions at Red and passes. A syntax error or a missing import is not a valid Red. Exit 75 means the pre-flight hold outlasted its wait; rerun and do not record a pass.

### Green gate

Run four commands. Each command uses one heavy-run wrapper, never nested.

- `GREEN_TEST_COMMAND`: the targeted vitest command above. It must exit 0. Green also updates the stale assertions in `workbook-look.test.ts` (top risk 7).
- `PROJECT_TESTS`: `set -o pipefail; cd dashboard && CI=true npx vitest run --exclude __tests__/storytime-unit2-sound-stage.test.ts`. It must exit 0 apart from the recorded earlier failures below.
- `PROJECT_LINT`: `set -o pipefail; cd dashboard && npx eslint lib/look.ts __tests__/default-look-new-editions.test.ts __tests__/workbook-look.test.ts --no-error-on-unmatched-pattern`. It must exit 0. eslint does not lint the `project.json` files; the tests read them.
- `PROJECT_CHECKS`: `set -o pipefail; cd dashboard && npx tsc --noEmit`. It must exit 0.

Each new rule must have a mutant that a named test catches. Record the mutant, the catching test, and the exit code in the run log.

### Closeout gate

Phase acceptance runs on the head after the S8 implementation. Gates: `RED_TEST_COMMAND` and `GREEN_TEST_COMMAND` exit 0; `PROJECT_TESTS`, `PROJECT_LINT`, and `PROJECT_CHECKS` exit 0 in heavy-runs. The role states the exit code of each gate. It also checks that `git diff --exit-code -- ':(glob)content/primary/**/print/**'` is empty and that no new printer file exists under `~/Desktop/print-ready/`. It writes `measure/runs/primary_v2_look_20261020/phase-acceptance-s8-<sha8>.json` with PASS and 0 open blockers. It records that file in `plan.md`. The checkpoint commit and its git note then follow the workflow protocol. Any gate failure other than the recorded earlier failures fails the closeout gate.

### Test cases in `dashboard/__tests__/default-look-new-editions.test.ts`

1. New edition with no `look` gets `chibi-quest` at each series: `projectLook` of Origins 1, Origins 2, Origins 3.2, Quest 4, Quest 5, and Adventure 9.3, each without a `look` key, returns `chibi-quest`.
2. Rewritten edition: a temporary project with `seriesName` "Origins", `levelNumber` "3.2", and no `look` returns `chibi-quest` through `projectLook`. This is a new project, not the shipped one.
3. Each of the 5 shipped editions stays `classic`: read each `primary/<id>/project.json` and assert `projectLook(meta)` is `classic`. The `adventures-1.0-a1` case covers the Origins 2 declaration in that file.
4. Explicit `look` in `project.json` still wins: a Quest 5 project with `look: "classic"` returns `classic`; an Origins 1 project with `look: "chibi-quest"` returns `chibi-quest`.
5. Unknown `look` still throws: `projectLook({ ..., look: 'riven-lands' })` throws, and `parseLook('riven-lands', where)` throws with the source name in the message.
6. Golden byte identity: `lessonDocument` of the `origins-3.2/print/p05.json` record with no look and with `classic` equals `lesson-05.html`; the no-key variant equals `lesson-05-no-key.html`. One byte of change fails the test.
7. Book-folder path stays classic: `bookLook('origins-1')`, `bookLook('origins-2')`, `bookLook('origins-3.1')`, `bookLook('origins-3.2')`, and `bookLook('quest-4')` each return `classic`. The content folders that feed shipped print files do not change.
8. No shipped print file is rebuilt: the test reads git status over `content/primary` and fails when any tracked print file differs from HEAD. It also fails when a new file appears under that path. The phase check uses the pathspec `':(glob)content/primary/**/print/**'` (PA-S8-1); it matches the tracked print files.

### Fixtures, mocks, and live-behavior proof

- Fixture A, shipped editions: the 5 `primary/<id>/project.json` files. Read only `seriesName`, `levelNumber`, and `look`. No lesson text and no Thai text is read. If any lesson JSON is ever read, run the Thai filter first as the first command.
- Fixture B, byte identity: the two golden files under `content/primary/origins-3.2/print/golden/` and the `p05.json` print record.
- Fixture C, new edition: literal `ProjectMetadata` objects in the test, and a temporary `WORKBOOKS_ROOT` project for the compile route if that path is asserted.
- Fixture D, book folders: the book names passed to `bookLook`. No package file is read.
- Mocks: none. `projectLook`, `bookLook`, and `parseLook` are pure functions. No network, database, or timer mock is needed.
- Live-behavior proof: none in S8. Every assertion reads a returned string, a `project.json` byte, an HTML byte, or a git path. No browser, no PDF render, and no font check is needed.

### Artifact tests and live behavior tests

Every S8 test is an artifact test. Do not record an artifact test as live behavior proof. The byte identity of the two golden files and the git check over the print folder are the strongest output guards. Both are string or byte comparisons. A future rebuild of a shipped book would need a real PDF check; S8 forbids that rebuild.

### Architecture guardrails and changed-contract risks

- `projectLook` has 3 production callers: `bookLessons` at `dashboard/lib/print/book-lessons.ts` line 57, the compile route at `dashboard/app/api/projects/[projectId]/compile/route.ts` line 176, and the render route at `dashboard/app/api/render/route.ts` line 25. The new default changes all three. Green must check each caller.
- `bookLook` has 2 production callers: `bookLessons` at line 61 and `dashboard/scripts/render-lesson-html.ts` line 58. Keep `bookLook` unchanged. A new edition built from a content folder with no `--look` flag still prints `classic`; that path is a package render, not an edition build. An edition build creates a project and uses `projectLook`.
- The `look` option, its two values, and the `--look` flag do not change. The change is a default inside `look.ts`. Review C checks that no route or CLI contract changes.
- `dashboard/__tests__/workbook-look.test.ts` lines 58 and 59 and the compile route case at lines 160 to 163 expect classic for a no-look level 1 to 4 project. Green updates them to `chibi-quest`. This is the changed contract of S8. Record the update in the Green evidence.
- `dashboard/lib/teacher-manual/` and `primary_template.html` stay unchanged. S7 is not triggered.
- Every `git commit` on a template path goes to the PM for the monorepo session (S7). S8 has no such commit.

### Intentionally-red aggregate suite

`PROJECT_TESTS` includes other tracks' files. Keep the three recorded files: exclude `dashboard/__tests__/storytime-unit2-sound-stage.test.ts` until that track's Task 3.6 Green closes; record `dashboard/__tests__/constants.test.ts` "includes Adventures 1.0 as a primary workbook option" and `dashboard/__tests__/origins-thai-support.test.ts` cases `origins-2-a0` and `origins-3.1-a0` as earlier failures outside this track. Evidence: `measure/runs/levels_5_9_20261006/green-g2-baseline-r2.txt`. Do not fix these tests in S8. Any other failure fails the gate.

### Review gate applicability

- **Review A, correctness: applies. Lead review.** Check each new-edition default, each of the 5 shipped editions, the explicit-look rule, the book-folder path, and the golden byte identity. Check that the 5 `project.json` files differ only by the added `look: "classic"` key. Result file: `measure/runs/primary_v2_look_20261020/review-a-s8-<sha8>.json`.
- **Review B, security: applies, narrow.** The change adds no input and no route. Check that an unknown look still throws and that no look string reaches HTML without the existing literal path. Result file: `review-b-s8-<sha8>.json`.
- **Review C, route or CLI contract: applies, narrow.** The `look` option and the `--look` flag are unchanged, but the compile route and the render route change their no-look output for level 1 to 4 projects. Check that the option shape is unchanged and that the new default is intended. Result file: `review-c-s8-<sha8>.json`.
- **Adversarial testing: applies. One round.** Attack surfaces: a new edition left at `classic`; a shipped edition switched to `chibi-quest`; the explicit look ignored; an unknown look accepted; a content folder switched to `chibi-quest`; one golden byte changed; a print file rebuilt; a stale assertion left in `workbook-look.test.ts`. Reuse the Green mutants. Result file: `adversarial-s8-<sha8>.json`.
- **UX and API review: does not apply.** The API side is Review C, which applies above. The UX side changes no visible page, no print CSS, and no print kit. S5 holds the visual review of the printed look.
- **Browser review: does not apply.** No dev route serves the changed output for visual review. The look decision is a pure function and a `project.json` key. A browser render adds no coverage beyond the artifact tests.

Each review role from a model family other than the Red and Green families audits the head. It reports, and it fixes nothing. No open Blocker may remain at closeout.

### Anti-pattern coverage and falsification

The catalog has A2 to A10 active. A1 and A8 are retired. A11 is reserved and has no definition. A2 has no consent publish gate in S8; record it as not applicable. Every defense below names a test or check and its falsification condition.

| Anti-pattern | Defense in S8 | Falsification condition |
|---|---|---|
| A2, consent-blind publish gate | Not applicable. No publish gate runs in S8. The "no rebuild" check of test 8 guards the print folder. | A rebuild or a new print file fails test 8 and the closeout check. |
| A3, digit-only as a labeled count | Assert exact look strings and the exact list of 5 edition ids. Do not use a digit regex or a bare count. | A test that only counts 5 editions passes with the wrong ids. The exact-list test fails. |
| A4, vacuous-pass on nothing-done | Assert that the 5 `project.json` files were read and that the new-edition case list is non-empty before the look assertions. | An empty edition list passes "all classic". The length assertion fails. |
| A5, false-claim text versus test reality | Record the real exit of Red, Green, lint, and tsc. Red must fail before Green. Green must exit 0 after. | Red exits 0 before Green, or a Green gate exits non-zero with a pass claim. The claim is false. |
| A6, registry-note overstatement | No "byte-identical" or "resolved" claim until the golden diff is empty and the adversarial JSON holds 0 Blockers. | A byte-identity claim with a golden diff is false. |
| A7, over-broad filter swallowing real hits | Match edition ids and look strings by exact equality. Do not filter on bare English words. | A filter that drops a line hides a shipped edition. The exact-id test fails. |
| A9, pre-existing test references archived track paths | The new test names live paths only. A static check resolves each `measure/tracks/<id>/plan.md` reference. | A reference to `measure/archive/<id>` fails the resolve check. |
| A10, generated-facts drift after structural change | Test 8 checks the tracked print folder against HEAD. The closeout check also compares no new printer file. The 5 edition ids are read from the files, not copied into a count. | A changed print byte or a new print file fails test 8. |

Mutant set for Green. Record each mutant, the catching test, and the exit code in the run log.

- Set the no-look default of `projectLook` back to `bookLook(book)`: test 1 fails on Origins 1, Origins 2, Origins 3.2, and Quest 4.
- Remove `look: "classic"` from one shipped `project.json`: the shipped-edition test fails on that id.
- Set a shipped `project.json` look to `chibi-quest`: the shipped-edition test fails.
- Make `projectLook` ignore an explicit `look`: the explicit-look test fails.
- Make `parseLook` return `classic` for an unknown look: the unknown-look test fails.
- Switch a content folder such as `bookLook('quest-4')` to `chibi-quest`: the book-folder test fails, and the print-folder guard fails.
- Change one byte in a golden file: the byte-identity test fails.
- Leave one stale classic assertion in `workbook-look.test.ts`: `PROJECT_TESTS` fails after Green.

### Handoff to the orchestrator

Capture the immutable `phase_base_sha` at this strategy commit, before Red starts. Assign the Red role on `dashboard/__tests__/default-look-new-editions.test.ts`, then Green for `lib/look.ts` and the 5 `project.json` files plus the stale assertion updates. Assign Reviews A, B, and C, one adversarial round, and phase acceptance. Skip UX and browser reviews for the reasons above. Use the targeted Red and Green commands of this section. The two tasks under `## Close` fall inside the S8 block, because the gate script splits phases at `## Phase `. Record them as track close, not as S8 tasks. Do not mark any box `[x]` in this role. Keep the three recorded `PROJECT_TESTS` files and the storytime exclude as earlier failures. Do not push.

---

## Phase S6: Quest 5 printer file

*This part was added on 2026-12-12, after the S8 part. It covers the reopened phase.*

**Risk classification: medium.** S6 makes one print file and holds it. It spends no money, writes no database row, deploys nothing, and publishes nothing. The file stays on hold with the cover print Task `QW5LZGtvVFZGalFhVW5VSQ`, with no date. The risk sits in the data: a wrong project, a wrong lesson order, a wrong QR address, or a wrong page reaches the printer. Every rule of the file is asserted by a named row with a mutant. The risk stays medium while the file stays held.

**phase_base_sha capture point (S6).** The capture commit has the subject `measure(strategy): primary v2 look phase S6 (track_id: primary_v2_look_20261020)`. Immediately after that commit lands, the orchestrator runs `git rev-parse HEAD` once and sets `phase_base_sha` to that value. That value is immutable for the phase. Do not use `a090fad6` from the role brief. That commit is the role base and it predates this strategy. If the strategy is refreshed, capture the base again after the newest strategy commit. No Red file, no Green change, no build, and no gate run starts before the capture.

### Owned scope (from plan.md)

- S6 task 1 (Red): the new file `dashboard/__tests__/quest-5-project.test.ts`.
- S6 task 2 (Implement): the project folder `primary/quest-5-a1/` with one `project.json` and 14 lesson files, one `PRINT_BOOKS` entry in `dashboard/lib/print/book-lessons.ts`, the book PDF, the PDF/X-1a file, and the 14 lesson PDFs.
- S6 task 3 (Verify): the gates of the table below.
- S6 task 4 (Thai lines): one page for the PM, then Drive.
- S6 task 5 (Deliver): `~/Desktop/print-ready/Primary-Advantage-Quest-5_PDFX-1a.pdf`, held, no date.
- No template, style, icon, font, route, or app change. S7 is not triggered.

### Decision D-S6-1 (orchestrator, before Red): the metadata values and the printed name

The plan names `seriesName` 'Quest 5', `levelNumber` 5, and `cefrLevel` 'A1'. The present code joins the series name and the level number into the printed book name:

- `dashboard/app/api/projects/[projectId]/compile/route.ts` line 174: `const bookName = \`${seriesName}${levelNumber ? ` ${levelNumber}` : ''}\`;`
- `dashboard/lib/print/book-lessons.ts` line 57: the same join for the lesson PDFs.

With the plan's values the printed name reads 'Quest 5 5'. Then P10 fails, the PDF title reads 'Primary Advantage Workbook - Quest 5 5', and the lesson PDF file names read 'Primary-Advantage-Quest-5-5-Lesson-01-...'. Two value sets satisfy the plan and the code:

| Set | `seriesName` | `levelNumber` | `cefrLevel` | The derived printed name |
|---|---|---|---|---|
| A | 'Quest' | '5' | 'A1' | 'Quest 5' |
| B | 'Quest 5' | '' | 'A1' | 'Quest 5' |

Set A matches the shipped projects. `primary/quest-4-a1/project.json` holds `seriesName` 'Quest', `levelNumber` '4', `cefrLevel` 'A1-', `type` 'primary', `look` 'classic'. The orchestrator picks one set, writes it in `plan.md` before Red starts, and the Red file holds the set in one constant, `EXPECTED_META`. The recommendation is set A. Row R09 holds under both sets.

### Top risks

1. The printed book name is not 'Quest 5' (decision D-S6-1).
2. The 14 lesson files sit in the wrong order. The book order comes from `listLessons`, which sorts on the display name, not on the file name alone.
3. A lesson points at the wrong article. The `article_url` must be `https://primary.reading-advantage.com/b/q5/<n>` with n its own lesson number.
4. A lesson PDF has no answer key on its last page.
5. A classic project, template, style, icon, or font file changes.
6. The PDF/X-1a check fails, or a font is not embedded, or a Type 3 font appears.
7. A QR code points at an address that does not answer.

### Red rows for `dashboard/__tests__/quest-5-project.test.ts`

The file reads the project folder, the 14 packages, and the git state. It reads no lesson body. Every assertion prints English values only. The test file holds no Thai character. The Red role runs the Thai filter `measure/runs/primary_v2_look_20261020/proof-s5/thai-filter.py` as its first command that touches a package.

RED rows fail before Green and pass after Green. PIN rows pass before Green and after Green. The mutant column names the change that the Green role must show failing.

| ID | Row | State | Falsification condition | Mutant |
|---|---|---|---|---|
| R01 | The folder `primary/quest-5-a1/` and its `project.json` exist, and the file holds a JSON object. | RED | The folder or the file is missing, or the file is not an object. | M1: delete the file. |
| R02 | `listLessons('quest-5-a1')` gives 14 lesson files. Their order gives the lesson numbers 1 to 14, with no gap and no repeat. | RED | The count is not 14, or the numbers skip one, or two positions hold the same number. | M2: delete one lesson file. M3: add a 15th file. M4: swap two file names. |
| R03 | `project.json` holds the values of `EXPECTED_META` (decision D-S6-1): `seriesName`, `levelNumber`, `cefrLevel`, `type` 'primary', and `look` 'chibi-quest'. `levelNumber` and `cefrLevel` are strings. No other key is present. | RED | A value differs, a number sits in place of a string, `look` is not 'chibi-quest', or an extra key is present. | M5: set `look` to 'classic'. M6: set `levelNumber` to the number 5. M7: add one key. |
| R04 | `projectLook(project.json)` returns 'chibi-quest'. | RED | The function returns 'classic' or throws. | M8: set `look` to 'classic'. |
| R05 | For each lesson number n from 1 to 14, the lesson file at that position holds `article_url` `https://primary.reading-advantage.com/b/q5/<n>`. | RED | One address differs, or a position holds the address of another number. | M9: change one `article_url` to `/b/q5/15`. |
| R06 | For each n, the package `content/primary/quest-5/l<n>.json` holds `meta.number` n and `meta.key` `q5/<n>`. The project lesson number n matches the package number n, and the built lesson holds `stableLessonUrl(package)`. | RED | A package number, a package key, or a project number differs. | M10: set the `meta.key` of l08 to `q5/9`. |
| R07 | Every lesson file parses with `WorkbookLessonSchema` from `dashboard/lib/workbook-schema.ts`. Every `project.json` value matches the `ProjectMetadata` type of `dashboard/lib/filesystem.ts`. | RED | The schema rejects a file, or a value has the wrong type. The row prints a boolean only. | M11: remove `article_url` from one lesson file. |
| R08 | Determinism: the built lesson equals the committed lesson file byte for byte. The test builds with `buildWorkbookLesson` from `dashboard/lib/lesson-package/build.ts` and the media base `/api/files?root=content&path=`, the same base the shipped project files use, then compares the SHA-256 of both texts. | RED | The two digests differ. The row prints the two digests only. | M12: change one word in a committed lesson file. |
| R09 | The printed book name is exactly 'Quest 5'. The test computes it the way the compile route and `bookLessons` compute it: the series name plus the level number when the level number is not empty. | RED | The name reads 'Quest 5 5', 'Quest', or any other value. | M13: set `seriesName` 'Quest 5' with `levelNumber` '5'. |
| R10 | The classic projects stay untouched. `primary/quest-4-a1/project.json` is byte-equal to its HEAD version, and no other file under `primary/` changed. | PIN | One byte of `primary/quest-4-a1/project.json` differs from HEAD, or the git status of `primary/` lists another file. | M14: add one key to `primary/quest-4-a1/project.json`. |
| R11 | The print kit files stay untouched. `git diff --name-only <phase_base_sha>..HEAD` lists no file under `dashboard/templates`, `dashboard/lib/document-wrapper`, `dashboard/lib/styles*`, `dashboard/lib/icons*`, `dashboard/lib/print-fonts*`, or `dashboard/assets/print-fonts`. The base comes from the env var `MEASURE_PHASE_BASE_SHA`. When that variable is empty, the row compares the working tree with HEAD. | PIN | The diff lists any file under those paths. | M15: change one line of `dashboard/lib/document-wrapper/chibi-quest-styles.ts`. |
| R12 | The Thai proof: the committed test file and the Red run log hold 0 Thai characters. | PIN | One Thai character in the test file or in the log. | none; the row reads the two files. |

Notes for the Red role:

- R02 uses the product function `listLessons`, so the row proves the book order of the shipped code and not a test rule of its own.
- R05 and R06 print addresses and numbers only. A failed assertion of R05 prints two English addresses. A failed assertion of R06 prints two English keys.
- R07 asserts `result.success` as a boolean. It never prints a lesson body.
- R08 prints two SHA-256 digests. It never prints a lesson body.
- The test file holds no Thai literal.

### Mutant set for Green

The Green role shows each mutant below failing, and names the row that caught it and the exit code.

- M1 to M4 break the folder or the lesson order. R01, R02, R05, or R06 fails.
- M5 and M8 change the look. R03 and R04 fail.
- M6 gives a number in place of a string. R03 fails.
- M7 adds a key. R03 fails.
- M9 changes one address. R05 fails.
- M10 changes one package key. R06 fails.
- M11 removes a field. R07 fails.
- M12 edits a committed lesson file. R08 fails.
- M13 takes the plan's values as they stand. R09 fails.
- M14 edits a classic project. R10 fails.
- M15 edits a print kit file. R11 fails.

### Non-Vitest gates for Green and for the look judge

Every command runs inside one heavy-run wrapper. Never nest a wrapper. Record the real exit code of every command.

| ID | Gate | Pass condition | Falsification condition |
|---|---|---|---|
| S6-V01 | Book PDF: `cd dashboard && npx tsx scripts/print/make-book-pdf.ts quest-5-a1 --out <folder>/quest-5-a1.pdf` | exit 0; the line reads 'done quest-5-a1'; the reported lesson count is 14; the page is 210 x 285 mm; no Type 3 font; every font embedded | a compile error, a page size outside 2 pt, a Type 3 font, or a font that is not embedded |
| S6-V02 | Determinism at the command level: for each of the 14 packages, `npx tsx scripts/build-workbook-json.ts ../content/primary/quest-5/l<n>.json --media-base '/api/files?root=content&path=' --out <tmp>/l<n>.json`, then compare each file with the committed lesson file | 14 of 14 files are byte-equal; the temp folder sits outside the repository | one file differs, or the run writes into the repository |
| S6-V03 | PDF/X-1a: `npx tsx scripts/print/make-pdfx.ts <book.pdf> --out ~/Desktop/print-ready/Primary-Advantage-Quest-5_PDFX-1a.pdf --keep-fonts` | exit 0; the report reads 'All checks pass.'; the file holds the PDF/X-1a marker, the output intent, PDF 1.3, a TrimBox, no Type 3 font, every font embedded, no RGB image, no soft mask | any FAIL line, a non-zero exit, or a report without 'All checks pass.' |
| S6-V04 | Delivery check: `npx tsx scripts/print/make-pdfx.ts ~/Desktop/print-ready/Primary-Advantage-Quest-5_PDFX-1a.pdf --check` | exit 0 and 'All checks pass.' on the delivered file itself | the delivered file is the Chrome PDF, an older file, or a file that fails a check |
| S6-V05 | Fonts: `pdffonts` on the delivered file | every face is embedded; no face is Type 3; every face name stands in the face list of `dashboard/lib/document-wrapper/print-fonts.ts` or in the classic font list | one non-embedded face, one Type 3 face, or a face that no list names |
| S6-V06 | The 14 lesson PDFs: `npx tsx scripts/print/make-lesson-pdfs.ts quest-5 --out <folder>` under the lock | exit 0; 14 'done' lines and no 'FAIL' line; each file is A4; every font embedded; no Type 3; the answer key sits on the last page | a FAIL line, a count below 14, or a last page without 'Answer Key' |
| S6-V07 | Each lesson PDF as PDF/X: for each of the 14 files, `make-pdfx.ts <file> --out <file>-pdfx1a.pdf --keep-fonts` and then `make-pdfx.ts <file>-pdfx1a.pdf --check` | 28 of 28 commands exit 0; every check reads 'All checks pass.' | any non-zero exit, or a check without 'All checks pass.' |
| S6-V08 | The S5 proof checks at book scale, through the driver `measure/runs/primary_v2_look_20261020/proof-s5/checks.py` in its S6 mode | every check P1 to P20 exits 0; the record reads 'checks run 20, failures 0' | one check exits non-zero, or the record reads one failure or more |
| S6-V09 | The page count and page order against the S5 proof: the driver writes the page map of the book (the step that starts on each page) and compares the map of lesson 1 with the map of `~/Desktop/print-ready/primary-v2-look/proof-s5-r11/quest5-l01.pdf`, counted from the first page of lesson 1 | the same 13 steps start on the same page numbers; the page count of the lesson 1 part equals the page count of the proof. The S5 proof has no header strip, and the book adds one on the first page of lesson 1. The driver prints both maps and the difference, and only that first page may differ | a step moves to another page, a step is missing, or the page count differs |
| S6-V10 | The look judge: a Claude role looks at every page of the book | the judge writes the page count, the number of pages with findings, the number of blocking findings, and the numbers of the worst pages. The gate passes when every page was looked at and 0 blocking findings stand | a page with no tile, a page the judge did not see, or one blocking finding |
| S6-V11 | The 3 QR scans: the driver rasterizes the page of lesson 1, lesson 8, and lesson 14 at 300 dpi and decodes every code with jsqr from `dashboard/node_modules` | 3 of 3 codes decode; the payload of each equals the `article_url` of that lesson | a code that does not decode, or a payload of another lesson |
| S6-V12 | The 3 live address reads: one read-only public GET of each scanned address | each answers 307 to `https://primary.reading-advantage.com/th/b/q5/<n>` and then 200 with the title 'Primary Advantage'. The read sends no cookie and no auth header | a 404, a 500, a sign-in page, or another final path |
| S6-V13 | The delivery identity: the SHA-256 of `~/Desktop/print-ready/Primary-Advantage-Quest-5_PDFX-1a.pdf` equals the manifest value; the file name holds no date; the print folder holds no other Quest 5 interior file | the two digests match; the file name reads exactly 'Primary-Advantage-Quest-5_PDFX-1a.pdf' | a Chrome PDF at that path, an older file, or a second Quest 5 interior file |
| S6-V14 | The delivery stays held: no print order, no spend, no deploy, and no database write. The plan line and the PM message carry no date for the file | the phase holds no spend record, no deploy record, and no dated delivery line | a dated delivery line or a print order record |

Facts measured on 2026-12-12 for S6-V12, to be read again at delivery: each of the three addresses answers 307 to `https://primary.reading-advantage.com/th/b/q5/<n>`, and the final page answers 200 with the title 'Primary Advantage'.

#### The S5 checks P1 to P20 at book scale

The driver keeps its check names and its code. The scale parameters change. The table below names the change for each check.

| Check | Applies | The change at book scale | Falsification condition |
|---|---|---|---|
| P1 | yes | one PDF, the book | a page that is not 210 x 285 mm |
| P2 | yes | the faces of the book | a Type 3 face or a face that is not embedded |
| P3 | yes | each of the 13 names occurs once per lesson, so 14 times in the book, in the S4.1 order inside each lesson. The nine classic-only names occur 0 times | a name that occurs twice in one lesson, a name out of order, or a classic name |
| P4 | yes | the page count of the book, the page-box count, and the tile count | a count that differs, or 0 pages |
| P5 | yes | one tile per page of the book; the capture row of each step page; a label of at most 3 lines | a page with no tile, a wrong capture row, a label over 3 lines |
| P6 | yes | the 14 filtered packages | one Thai character in the filtered output, or 0 filtered files |
| P7 | yes | the book HTML and its stripped print copy | a body class other than 'look-chibi-quest', or an unpkg tag in the print copy |
| P8 | yes | the manifest holds the 14 packages, the project files, the book PDF, and the contact sheet. The render scope is `dashboard`, `:(exclude)dashboard/__tests__`, `content/primary/quest-5`, and `primary/quest-5-a1` | a digest that differs, or a tracked file edited in the scope |
| P9 | the sense changes | the printer file must now exist at the delivery path, and its digest must equal the manifest. No other Quest 5 interior file may sit in the print folder | the file is missing, its digest differs, or a second Quest 5 interior file exists |
| P10 | yes | the book header reads 'Primary Advantage • Quest 5 • A1' and the PDF title reads 'Primary Advantage Workbook - Quest 5' | a doubled product name, a missing book name, or the name 'Quest 5 5' |
| P11 | yes | per lesson: the package pictures, the HTML sources, and the PDF images | a picture absent from the PDF, or a missing source file |
| P12 | yes | per lesson: every caption prints on the page of its picture | a caption on another page |
| P13 | yes | every image of the book | an image off by more than 2 percent |
| P14 | yes | the hero of each of the 14 lessons prints at 84.8 mm within 1 mm | a hero at another width |
| P15 | yes | every step header of the book keeps a gap of at least 3 mm | a gap below 3 mm |
| P16 | yes | no text of the book prints under 8 pt minus 0.05, and no italic face prints | a span under the floor, or an italic face |
| P17 | yes | per lesson: the step 3 header shares its page with the hero or with paragraph 1 | the header alone on its page |
| P18 | yes | per lesson: the step 11 header shares its page with the writing box | the box on the next page |
| P19 | yes | per lesson: the self-assessment strip stays on the page of the score box | the strip on the page of the next step |
| P20 | yes | per lesson: paragraph 1 starts on the page of the hero | paragraph 1 on another page |

#### The look judge

The judge is a Claude role, because the pages hold Thai text. The judge reads the contact sheet of the book and the zoom rasters of the pages it marks as the worst. The judge records these numbers: the page count of the book, the pages looked at, the pages with findings, the blocking findings, and the page numbers of the worst pages.

The judge checks these points on every page: the 13 steps of the lesson stand in the S4.1 order; no placeholder picture and no missing picture; no cut text and no overlapping element; no empty page; the write-in lines and boxes are usable; the front matter and the back matter are correct; the answer key stands on the last page of each lesson; the Thai text is not cut.

A page without a tile in the contact sheet fails the gate before the judge reads it. The gate passes when every page was looked at and 0 blocking findings stand.

#### The Thai-lines task

A Claude role, because the task reads Thai text. The role takes the book HTML of the build and the Thai fields of the 14 app packages, and finds the Thai lines of the book that no app package holds. The candidates sit in the front matter, the preface, the certificate, the progress tracker, the spelling practice, the glossary, the flashcards, and the step labels. The role writes one page with those lines, each line with its page number in the book. The PM uploads the page to Drive and opens Daniel's Thai Task.

Rules of the task:

- The task reads the book HTML, not the PDF text layer. `pdftotext` drops Thai tone marks in a PDF/X file.
- The task collects only the lines that no package holds. A line that a package holds is live already and stays out of the page.
- The build and the delivery do not wait on this task. The task runs after the delivery file is in place.
- The task writes no Thai into the repository. The page goes to Drive through the PM.

### Heavy-run rules, gate commands, TMPDIR, delivery, and routing

Every heavy command (every vitest run, every tsc run, the book PDF, the PDF/X build, the 14 lesson PDFs, the contact sheet, the QR rasters) runs inside ONE wrapper, never nested: `HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash ~/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c '<command>'`. The wrapper takes the lock and runs the pre-flight inside the lock. Exit 75 means that the pre-flight hold outlasted its wait: rerun, and record no pass. Never use a plain `flock` inside a heavy job.

```bash
RED_TEST_COMMAND='set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/quest-5-project.test.ts'
GREEN_TEST_COMMAND='set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/quest-5-project.test.ts'
PROJECT_LINT='set -o pipefail; cd dashboard && npx eslint lib/print/book-lessons.ts __tests__/quest-5-project.test.ts --no-error-on-unmatched-pattern'
PROJECT_CHECKS='set -o pipefail; cd dashboard && npx tsc --noEmit'
PROJECT_TESTS='set -o pipefail; cd dashboard && CI=true npx vitest run --exclude __tests__/storytime-unit2-sound-stage.test.ts'
```

The `PROJECT_TESTS` line runs the whole dashboard suite at the end of the phase. It keeps the exclude of `__tests__/storytime-unit2-sound-stage.test.ts`. It records the three earlier failures of other tracks as earlier failures: `__tests__/constants.test.ts` 'includes Adventures 1.0 as a primary workbook option', and `__tests__/origins-thai-support.test.ts` cases origins-2-a0 and origins-3.1-a0. Evidence: `measure/runs/levels_5_9_20261006/green-g2-baseline-r2.txt`. Do not fix those tests in this phase. Any other failure fails the gate.

TMPDIR rule: the heavy builds run with TMPDIR off /tmp, on a short path that points at the disk (`TMPDIR=/tmp/opencode`). The short path matters, because a long temp path breaks the Chrome socket limit. The Ghostscript step keeps TMPDIR=/tmp, because `ghostscriptEnv()` in `dashboard/lib/print/pdfx.ts` sets it for that process. Run the full suite in ONE run with one TMPDIR. Do not split it.

Delivery: `~/Desktop/print-ready/Primary-Advantage-Quest-5_PDFX-1a.pdf`. The file name holds no date. The file is held with the cover print Task `QW5LZGtvVFZGalFhVW5VSQ`. No spend, no print order, no deploy, and no database write happen in this phase.

Routing: every role step takes the exact `ra-quota pick` route for its role, and the orchestrator applies the independence rules. Red and Green sit in different families: `ra-quota pick red --not-family <green family>` and `ra-quota pick green --not-family <red family>`. The look judge and the Thai-lines task use a Claude route, because both read Thai text; the pick for those two steps must return a `claude-agent/*` route, and the orchestrator records the route. The phase acceptance route must sit outside the Red family and outside the Review A family.

### Fixtures, mocks, and live-behavior proof

- Fixture A: the project folder `primary/quest-5-a1/` with its `project.json` and its 14 lesson files. The test reads the metadata fields and the addresses only.
- Fixture B: the 14 packages `content/primary/quest-5/l01.json` to `l14.json`. The test reads `meta.number`, `meta.key`, and the built lesson. The Red role filters the packages before the first read.
- Fixture C: `primary/quest-4-a1/project.json` and the git state of `primary/`.
- Fixture D: the S5 proof PDF `~/Desktop/print-ready/primary-v2-look/proof-s5-r11/quest5-l01.pdf` and its page map.
- Fixture E: the 3 QR pages of the book PDF, rasterized at 300 dpi.
- Mocks: none. Chrome, Paged.js, Ghostscript, poppler, PIL, and jsqr are real. A missing picture, a missing font, or a broken QR fails the gate. Never substitute a blank image.
- Live-behavior proof: yes. S6 is a live phase. The book PDF, the PDF/X-1a file, the 14 lesson PDFs, the rasters, and the live address reads are the proof. The Red rows are artifact tests. Do not record an artifact row as live proof.

### Artifact tests and live behavior tests

Every Red row is an artifact test. It reads a file, a git state, or a built object. The gates S6-V01 to S6-V09 and S6-V11 to S6-V14 read produced bytes or run a live command. The look judge (S6-V10) reads rasters. Only the look judge and the live address reads (S6-V12) judge what a person sees.

### Architecture guardrails and changed-contract risks

- `PRINT_BOOKS` in `dashboard/lib/print/book-lessons.ts` gains one key, `quest-5`, pointing at the project `quest-5-a1`. The 5 existing keys stay unchanged. The key is a changed contract, and R03, R09, and S6-V06 cover it.
- The book name is the join of the metadata (decision D-S6-1). A change in that join changes the title page, every lesson header, the PDF title, and the lesson PDF file names.
- `listLessons` sorts on the display name. The file names must start with the zero-padded lesson number, so the order of the book holds.
- `stableLessonUrl` in `dashboard/lib/lesson-package/build.ts` builds the address from `meta.key`. The packages hold `q5/<n>`, so the address is `https://primary.reading-advantage.com/b/q5/<n>`. A change in that function changes every QR code.
- `template-renderer.ts` line 472 builds the QR from `lesson.article_url`, and line 480 builds the writing QR from `lesson.writing_practice_url`. The scanned code must be the article code.
- The print kit paths (`dashboard/templates`, `dashboard/lib/document-wrapper`, `dashboard/assets/print-fonts`, and the `dashboard/lib/styles*`, `dashboard/lib/icons*`, `dashboard/lib/print-fonts*` globs) stay unchanged. R11 guards them. No S7 handoff is due, because no template file changes.
- `dashboard/lib/teacher-manual/` stays pinned. S6 does not touch it.
- The classic golden files stay byte-identical. S6 rebuilds no classic book.

### Intentionally-red aggregate suite

`PROJECT_TESTS` includes files of other tracks. The three earlier failures stay as recorded earlier failures, and the exclude of `__tests__/storytime-unit2-sound-stage.test.ts` stays until that track's Task 3.6 Green closes. Do not fix those tests in S6. Any other failure fails the gate.

### Review gate applicability

- **Review A, correctness: does not apply.** S6 changes no product source beyond one `PRINT_BOOKS` key. Every field that the plan names is asserted by a named Red row, and each row has a mutant. The one thing a Review A would add is a check that the delivered file is the file that the gates proved. That check is the machine check S6-V13, not a review. The visual part of a Review A is the look judge, which runs over every page with numbers.
- **Review B, security: does not apply.** S6 adds no input path, no route, no authentication, no secret, and no user data. The only network call is a read-only public GET of 3 addresses, with no cookie and no auth header. The only writes are to the repository and to the local print folder. The book holds no personal data. The one narrow rule is inside S6-V12: the read stays read-only and never signs in.
- **Review C, route or CLI contract: does not apply.** No route, flag, or option changes. The `look` option of S1 and the `--look` flag stay as they are.
- **Adversarial testing: does not apply as a separate round.** S6 adds no new logic; the logic was attacked in S5 in three rounds. The mutant set M1 to M15 of this part is the adversarial coverage: each mutant is a hostile input that the Green role must show failing. If the orchestrator wants a separate round, the lightest honest scope is that mutant list, report-only, with no new code.
- **UX and API review: the API side does not apply. The UX side is the look judge (S6-V10).** The judge is a Claude role, because the pages hold Thai text. It looks at every page and records numbers.
- **Browser review: does not apply.** No dev route serves the book for a browser review. The visual proof is the printed page raster and the contact sheet. The S5 UX and browser review already covered the look code.

### What is NOT tested

- The classic golden files are not rebuilt in S6. Their byte identity rests on R11: no file under the print kit paths changes in the phase. The S1 and S8 test files keep the golden byte identity, and `PROJECT_TESTS` runs them.
- The shipped classic books are not rebuilt. Their project files stay byte-equal to HEAD, which R10 guards.
- The 14 lesson PDFs get no page-by-page look. The judge looks at the book. The lesson PDFs get the mechanical checks only: A4 pages, embedded fonts, no Type 3, the answer key on the last page, and the PDF/X checks.
- The Thai text of the book is not checked for correctness. Daniel checks the Thai. The Thai-lines page collects the lines that are not live; it does not judge them.
- The cover is out of this phase. The interior build does not depend on it.
- The monorepo print kit (S7) is not touched.
- The spend, the print order, and the release of the file are out of this phase. The file stays held.

### Anti-pattern coverage and falsification

A1 and A8 are retired. A2 to A10 are active. A11 is reserved and has no definition. Every defense below names a row or a gate, and every defense has a falsification condition.

| Anti-pattern | Defense in S6 | Falsification condition |
|---|---|---|
| A2, consent-blind publish gate | Not applicable. S6 publishes nothing, writes no database row, and holds the file. The rule that the right file is delivered is S6-V13, and the rule that nothing was spent or released is S6-V14. | A spend record, a publish record, or a file at the delivery path that the manifest does not name fails S6-V13 or S6-V14. |
| A3, digit-only as a labeled count | The counts are exact list lengths (`expect(lessons.length).toBe(14)`) and labeled integers parsed from `Pages:` in `pdfinfo`. No bare digit regex is used. | A date or a year passes a bare digit regex. The labeled parse of `Pages:` fails on a wrong count. |
| A4, vacuous-pass on nothing-done | R02 asserts that 14 lesson files were read before the address rows. P3 asserts that the 13 names were found before the absence rows. P4 asserts a page count above 0 before the tile rows. | An empty project passes 'no classic name' and fails R02. An empty PDF passes the name check and fails P4. |
| A5, false-claim text versus test reality | Record the real exit code of RED_TEST_COMMAND, GREEN_TEST_COMMAND, PROJECT_TESTS, PROJECT_LINT, PROJECT_CHECKS, and every gate S6-V01 to S6-V14. The words 'all checks pass' are written only when all of them exit 0. | Red exits 0 before Green, or a recorded non-zero exit carries a pass claim. The claim is false. |
| A6, registry-note overstatement | The plan line of the delivery stays 'held, no date'. The board line of the track states the hold. No 'print-ready' claim stands before the gates and the judge pass. | A 'print-ready' or 'resolved' claim while a gate fails or the judge holds a blocker is false. |
| A7, over-broad filter swallowing real hits | The Thai filter uses the class U+0E00 to U+0E7F and the key names 'th' and '*_th'. The Thai-lines task compares exact strings. No filter drops a line for an English word. | A filter that drops a line holding 'never' hides a Thai line. The exact-string comparison still finds it. |
| A9, pre-existing test references archived track paths | The new test names live paths only: `primary/quest-5-a1`, `content/primary/quest-5`, and the print kit paths. A static check resolves each `measure/tracks/<id>` reference and fails when that id lives in `measure/archive/`. | A reference to `measure/archive/<id>` fails the resolve check. |
| A10, generated-facts drift after structural change | P8 records the git HEAD, the digests of the 14 packages, the project files, the book PDF, and the contact sheet, and compares them with HEAD over the render scope. S6-V13 compares the delivered file with the manifest. | A build from a stale package, an edited project file, or a file at the delivery path that the manifest does not name fails P8 or S6-V13. |

### Handoff to the orchestrator

1. Capture the immutable `phase_base_sha` at the strategy commit, before Red starts.
2. Decide D-S6-1 and write the decided metadata values in `plan.md`.
3. Assign the Red role on `dashboard/__tests__/quest-5-project.test.ts`, on a `ra-quota pick red` route. The Red role writes the file and runs RED_TEST_COMMAND.
4. Assign the Green role on a `ra-quota pick green` route from another family. The Green role builds the project folder, adds the `PRINT_BOOKS` key, shows each mutant M1 to M15 failing, and runs GREEN_TEST_COMMAND, PROJECT_LINT, and PROJECT_CHECKS.
5. Assign the build and the gates of S6-V01 to S6-V09 and S6-V11 to S6-V14 to one role, in the order of the table.
6. Assign the look judge (S6-V10) to a Claude route, and the Thai-lines task to a Claude route.
7. Assign the phase acceptance on a route outside the Red family and outside the Review A family. The acceptance states the exit code of each gate.
8. Record the delivery file and its digest. The file stays held, with no date.

Skip Review A, Review B, Review C, the separate adversarial round, and the browser review, for the reasons above. Do not fix the three recorded `PROJECT_TESTS` failures. Do not stage the files of other tracks under `measure/runs/`. No push, no amend, and no reset.

## Phase S6: fix round 1

*Added on 2026-12-12, after the S6 part above. This part covers fix round 1 of the reopened phase. It supersedes the D1 and D2 statements of the part above.*

**Risk classification: high.** The round edits the shared print-kit CSS and the preface loader. A wrong CSS rule drops the hero, cuts the QR box, or moves the answer key. A wrong loader rule prints the Origins preface in a Quest book, or removes a preface that a book has today. The classic golden files must stay byte-identical. The CSS change reaches the monorepo print kit through the PM, so the blast radius crosses into another repository. The delivery file stays held, and no date, no spend, and no order follow from this round. Amendment 1 keeps the class high. The route change adds a second changed contract, so D2 rises from medium to high. Amendment 2 keeps the class high. The D1 fix now adds a keep container to the shared partial `dashboard/templates/partials/primary/read-the-article.html`. That change reaches the classic output unless the chibi condition holds, and it changes the stored chibi hashes of `section-order-regression`. Amendment 3 keeps the class high. The partial now splits `.article-container` in two inside the chibi condition. The render of the 5 chibi cases changes by more than the two container tags.

The two fixes carry different classes.

| Fix | Class | Reason |
|---|---|---|
| D1, the step 3 header and QR box orphan | high | The rule sits in the print kit of every chibi-quest book. A wrong rule drops a hero or moves an answer key. The keep container sits in a partial that the classic books share. |
| D2, the preface by series | high | The loader holds one text per series. The route now passes the series name. The change picks a text and touches a route. A wrong pick shows a wrong preface page. |

**phase_base_sha capture point (fix round 1).** Five bases exist and they never mix.

1. The S6 phase base stays `981eba3a`, the value in `plan.md`. It does not change in this round.
2. The fix-round base is the HEAD right after the fix-round strategy commit landed. The orchestrator captured it then, and the Red role used it. The Red log records that value as `fix_round_base_sha`.
3. The amendment base is the HEAD right after the amendment 1 strategy commit lands. That commit has the subject `measure(strategy): primary v2 look S6 fix round 1 amendment 1 (track_id: primary_v2_look_20261020)`. The orchestrator runs `git rev-parse HEAD` once, right after that commit lands. The Green role uses that value as its `role_base_sha` and writes it into its run log. The re-run gates read that value from `MEASURE_PHASE_BASE_SHA`.

4. The amendment 2 base is the HEAD right after the Red commit that widens row R11 to five files. That commit has the subject `measure(red): phase S6 fix round 1 row R11 allows the read-the-article partial (track_id: primary_v2_look_20261020)`. The amendment 2 strategy commit comes first. The Red R11 widening commit follows it. The orchestrator runs `git rev-parse HEAD` once, right after the widening commit lands. The Green role uses that value as its `role_base_sha` and writes it into its run log. The re-run gates read that value from `MEASURE_PHASE_BASE_SHA`. Row R30 reads that value too. The amendment 2 base replaces the amendment base of point 3 from that moment.

5. The re-pin base (amendment 3) is the HEAD right after the amendment 3 strategy commit lands. That commit has the subject `measure(strategy): primary v2 look S6 fix round 1 amendment 3 (track_id: primary_v2_look_20261020)`. The orchestrator runs `git rev-parse HEAD` once, right after that commit lands and before the re-pin Red role starts. The re-pin Red role uses that value as its `role_base_sha` and writes it into its log. That value is the new side of the render diff. The old side is the fix-round base. The amendment 2 base stays the value of `MEASURE_PHASE_BASE_SHA` for rows R11 and R30 and for the re-run gates. The re-pin base replaces no other base.

The orchestrator captures the amendment 2 base before the Green role starts. The amendment 2 strategy commit is not the base, because Green must start from a tree where row R11 already allows the fifth file. No Green change, no build, and no gate run starts before that capture. No SHA of an earlier commit stands in for the amendment 2 base or for the re-pin base. This section embeds no SHA, because every SHA of this round predates the commit that holds this text.

Do not use `0b0ff816` from the role brief. That commit is the role base and it predates this strategy.

### Owned scope

- The new Red file `dashboard/__tests__/quest-5-fix-r1.test.ts`.
- One changed row in the existing file `dashboard/__tests__/quest-5-project.test.ts`: row R11 changes its allowed path set. The S6 part states R11 in that file, so the change stays inside the strategy. Amendment 2 changes the set again: it grows from four to five files. A Red role makes that change before Green starts.
- Green edits five files: `dashboard/lib/document-wrapper/chibi-quest-styles.ts`, `dashboard/templates/primary_template.html`, `dashboard/lib/preface-loader.ts`, `dashboard/app/api/projects/[projectId]/compile/route.ts`, and `dashboard/templates/partials/primary/read-the-article.html`. The route change is decided by amendment 1. The partial is decided by amendment 2. Green edits no test file and no fixture.
- A Red role re-pins the 5 chibi-quest entries of `dashboard/__tests__/fixtures/section-order-hashes.json` and adds row R30 to `dashboard/__tests__/quest-5-fix-r1.test.ts`. That role works in one separate commit, after the Green commit. Decision D-S6-2 needs the series name where the preface is chosen, and the route holds it. Green may add a new exported function in the loader that takes the series name and the CEFR level. The route calls that function. The old function `getPrefaceByCefrLevel(cefrLevel)` stays and keeps its behavior for every other caller, so row R27 stays.
- The rebuild of the Quest 5 book PDF, the PDF/X-1a file, and the 14 lesson PDFs.
- The run log under `measure/runs/primary_v2_look_20261020/`.

No other test file changes. No content package changes. No classic project changes.

### Decision D-S6-3 (orchestrator): the D1 fix site

The fix goes in the chibi-quest print kit. The rule keeps the step 3 header and the QR box with the hero row. The classic golden must stay byte-identical. Every commit on `dashboard/lib/document-wrapper/chibi-quest-styles.ts` or `dashboard/templates/primary_template.html` goes to the monorepo session through the PM. That handoff is the S7 task.

The root cause sits in `dashboard/lib/document-wrapper/chibi-quest-styles.ts`. The comment at lines 97 to 105 names the residual risk F29: a taller hero row moves whole to the next page and leaves the step 3 header and the QR box alone. The `.chibi-hero-row` rule at line 115 carries `break-inside: avoid`. The scoped step 3 rules at lines 137 and 138 set the margins of the step 3 header and the QR box, and they carry no keep rule.

The known trap holds: Paged.js dropped a tall hero under `break-inside: avoid` on the hero wrappers (P11, round 2). A keep rule on `.article-image-area` or `.article-image-box` is forbidden.

The Green role tunes the scoped rule until three facts hold at once: the 5 lessons lose the orphan, the hero still prints, and the page map of lesson 1 stays the same. If no scoped rule satisfies all three, the Green role stops and reports a Blocker. It does not change the page size, the margin, or the font sizes to force the fit.

Amendment 2 (orchestrator, 2026-12-13, option A) records the result of that tuning. The Green run 10697 found that two scoped `break-after: avoid` rules fix lessons 4, 8, 9, and 14. Lesson 13 still orphans the step 3 header, so row R23 stays red. The hero-keep neutraliser of the Note for Green changed nothing. One shape passed R23: a keep container with `break-inside: avoid`, inside the chibi scope. The container holds the step 3 header, the QR box, the marking key, and the hero row. That shape needs the partial `dashboard/templates/partials/primary/read-the-article.html`. The orchestrator approved it. Green now keeps the two `break-after` rules and adds the container on top. The container opens and closes under the chibi condition only. The container selector sits under `.look-chibi-quest`. No keep rule goes on `.article-image-area` or on `.article-image-box`.

### Decision D-S6-2 (orchestrator): the D2 fix rule

A preface text prints only when the series of the book matches the series of the preface.

| Preface key | Series of that text |
|---|---|
| A1 | Origins |
| A2 | Quest |
| B1 | Adventure |
| B2 | Hero |
| C1 | Legend |

The series of the book comes from `project.json` `seriesName`. The rule holds for every key, and a key with no matching series prints no preface. The Quest 5 project holds `seriesName` 'Quest' and `cefrLevel` 'A1'. The A1 text belongs to Origins, so Quest 5 prints no preface page, as Quest 4 does today.

`getPrefaceByCefrLevel(cefrLevel)` keeps its present behavior for its other callers. The new selection sits beside it. The compile route calls the new selection with the CEFR level and the series name. The print book path calls the compile route, so both paths take one decision.

The preface is chosen in the compile route, at `dashboard/app/api/projects/[projectId]/compile/route.ts` line 188. The route reads the series name at line 169. The rule needs the series name at that place, so the route passes it. The function `getPrefaceByCefrLevel(cefrLevel)` takes only the CEFR level, so it cannot express the rule.

Green may add a new exported function in `dashboard/lib/preface-loader.ts`. The new function takes the series name and the CEFR level. The compile route calls the new function. The old function `getPrefaceByCefrLevel(cefrLevel)` stays, and it keeps its behavior for every other caller. Row R27 pins that.

The print book path calls the compile route at `dashboard/scripts/print/make-book-pdf.ts` line 53. It therefore takes the same decision. Row R28 pins that.

A book that holds a preface today keeps that preface. A book with no `project.json` gets the fallback series name 'Reading Advantage', which matches no preface series, so it prints no preface.

### Top risks

1. The keep rule drops the hero picture (P11). R21 guards it.
2. The keep rule moves the answer key or the step 11 box to another page. P18 and P19 guard them at book scale.
3. The rule pushes the step 3 header to the next page with the hero, which changes the page map of lesson 1. S6-V09 guards it.
4. The classic golden changes. R22 guards it.
5. The A1 preface still prints in the Quest 5 book. R24 and S6-V15 guard it.
6. A preface that a book has today disappears. R25 and R26 guard it.
7. The loader change breaks another caller. R27 and the existing `preface-loader.test.ts` guard it.
8. The compile route and the print book path choose different prefaces. R28 and S6-V15 guard it.
9. The delivery file at the delivery path is stale after the rebuild. S6-V13 guards it.
10. The route change changes the preface of every book that the route serves. R24, R25, R26, and R28 guard it.
11. The container prints in the classic books. The partial is shared. R22 and the 12 non-chibi hashes of `section-order-regression` guard it. R30 guards the fixture.
12. The container drops the hero at book scale (P11). R21 guards the wrappers. The gate S6-V08 runs P11 and P17 at book scale.
13. The container moves a step of lesson 1 to another page. S6-V09 guards it, and the role reports the move.
14. The re-pin hides a real change. A re-pin accepts any new bytes. R30 limits the changed keys to the 5 chibi keys. The old to new diff of the render limits the changed bytes to the allowed set of amendment 3: the container tags, one split pair of `.article-container`, and indentation. The check script and row R31 enforce that limit.
15. The container pushes a whole group to the next page and leaves white space on the page before. No row pins this. The look judge (task S6.F4) checks it with numbers.
16. The split of `.article-container` changes the look. The CSS gives the class no margin, no padding, and no border, so the second copy adds no visible box. The first `::after` with `clear: both` now sits between the hero row and the article text. The hero row is a grid with `float: none`, so no float crosses that point. The Paged.js flow could still differ. No row pins the look. Gate S6-V10 checks it with numbers. Gates S6-V08 and S6-V09 stay as written.

### Red rows for `dashboard/__tests__/quest-5-fix-r1.test.ts`

The file holds 10 rows (R20 to R29). Amendment 2 adds row R30 in a later Red commit. Amendment 3 adds row R31 in the same Red commit. The file then holds 12 rows. The file reads no content package, no Thai, and no image. Every assertion prints English values and counts only. Rows R20, R21, R22, R27, and R29 are artifact tests. Rows R23, R24, R25, R26, and R28 are live behavior tests.

The Red role runs the Thai filter `measure/runs/primary_v2_look_20261020/proof-s5/thai-filter.py` as its first command that touches a file with Thai content. No fixture holds Thai.

RED rows fail before Green and pass after Green. PIN rows pass before Green and after Green. The RED rows of this round are R20, R23, R24, R26, and R28 (5 rows). The PIN rows are R21, R22, R25, R27, and R29 (5 rows). The Red run at HEAD exits 1 with 5 failed, 17 passed, and 0 skipped.

| ID | Row | State | Falsification condition | Mutant |
|---|---|---|---|---|
| R20 | The chibi-quest CSS holds a scoped keep rule that binds the step 3 header and the QR box to the content that follows. The test uses the S5 method of `chibi-quest-picture-keep.test.ts` (`scopedBlocks`, `scopedRule`, `scopedKeepRule`) and the CSSOM method of `chibi-quest-print-sizes.test.ts` (`rules()`, `winningProperty()`). The rule sits under `.look-chibi-quest`. It declares `break-after: avoid` for the step 3 header and for the QR box. Amendment 2 accepts two shapes for the product. Shape 1 is the two scoped `break-after: avoid` rules. Shape 2 is one keep container with `break-inside: avoid`, scoped under `.look-chibi-quest`. The container holds the step 3 header, the QR box, the marking key, and the hero row. The container never puts a keep rule on `.article-image-area` or on `.article-image-box` (row R21). The container exists in the chibi branch only (row R22). Row R23 is the arbiter of the product. The committed R20 test reads the shape 1 form only (lines 206 to 216 of the test file). Green therefore keeps the two `break-after` rules and adds the container on top. A CSS with the container alone fails R20 as committed. The orchestrator then asks a Red role to widen R20 first. Amendment 2 does not schedule that widening. | RED | The scoped rule is missing, sits outside the `.look-chibi-quest` scope, or declares `break-after: auto`. | M16: remove the scoped `break-after: avoid` from the step 3 header. M17: set the step 3 header rule to `break-after: auto`. M18: move the keep rule out of the `.look-chibi-quest` scope. |
| R21 | No keep rule sits on the hero wrappers. The scoped CSS must not declare `break-inside: avoid` or `page-break-inside: avoid` on `.article-image-area` or `.article-image-box` inside `.look-chibi-quest`. The test reads the scoped blocks of both selectors, as `chibi-quest-picture-keep.test.ts` reads them today. The row reads the chibi-quest CSS file only. It passes at HEAD and must pass after Green. The keep container of amendment 2 uses its own selector, never a wrapper selector, so the row stays unchanged. | PIN | Either wrapper holds a keep declaration in the chibi-quest scope. | M19: add `break-inside: avoid` to `.look-chibi-quest .chibi-hero-row .article-image-area`. |
| R22 | The classic golden lesson stays byte-identical. The test builds `lessonDocument` for the origins-3.2 golden record in four variants, the default look, `look: 'classic'`, `answerKey: false`, and both, and compares each with the committed file, as `chibi-quest-picture-keep.test.ts` does today. The step 3 header and the QR box sit outside the `chibi_quest` condition in the partial. The container tags therefore open and close under the chibi condition, and the classic render holds no byte of them, no blank line, and no space. | PIN | One byte of either golden file differs. | M20: change one classic rule that the golden lesson reads. |
| R23 | The 5 lessons keep the step 3 header with the hero. The test renders one lesson page set for lessons 4, 8, 9, 13, and 14, one Chrome call for each lesson, into a temp folder outside the repository, and reads the PDF text layer and the PDF image list. The step 3 page holds 'First Reading', the hero page holds the first image of that lesson, and the paragraph 1 start page holds the first paragraph. The row passes when one page holds the step 3 header and that page is the hero page or the paragraph 1 page. The method is the method of P17 in `measure/runs/primary_v2_look_20261020/proof-s5/checks-s6.py`. The row runs under the heavy-run wrapper. | RED | One of the 5 lessons holds the step 3 header on a page of its own, or the header sits on two pages. | M21 (changed by amendment 2): remove the keep container, or remove its `break-inside` rule. The orphan returns on lesson 13 and R20 still passes, because the two `break-after` rules stay. The old M21 (step 3 header bottom margin 60px) cannot tell the fix apart: Green showed it passing on the container shape. |
| R24 | The Quest 5 project prints no preface. The test sets `WORKBOOKS_ROOT` to a temp root, writes a project folder with `seriesName` 'Quest', `levelNumber` '5', `cefrLevel` 'A1', `type` 'primary', and one lesson file, then calls the compile route `GET` as `compile-route.test.ts` calls it. The response HTML holds no `section-preface`. | RED | The response HTML holds a `section-preface` section. | M22: remove the series check from the new selection. |
| R25 | An Origins book with the A1 level keeps the Origins preface. The same fixture method writes a project folder with `seriesName` 'Origins', `cefrLevel` 'A1', and one lesson file. The response HTML holds one `section-preface` section and the Origins preface text. The test asserts the series word in the preface title and never prints the preface body. The current loader answers the Origins case with the A1 level. The row passes at HEAD and must pass after Green. | PIN | The response HTML holds no preface section, or the text belongs to another series. | M23: give the A1 key the Quest text. |
| R26 | The preface prints only when the series matches. The test runs one fixture per case below and counts the `section-preface` sections in each response HTML. The cases are: Origins with A1 gives the Origins text; Quest with A2 gives the Quest text; Adventure with B1 gives the Adventure text; Hero with B2 gives the Hero text; Legend with C1 gives the Legend text; Quest with A1 gives no preface; Origins with B1 gives no preface; Adventure with A2 gives no preface; a project with no `project.json` gives no preface. | RED | One case gives the wrong count or the wrong series word. | M24: let every key serve every series. |
| R27 | `getPrefaceByCefrLevel` keeps its behavior for the other callers. The test asserts the same facts that `dashboard/__tests__/preface-loader.test.ts` asserts today: A1 gives the Origins title, A2 gives the Quest title, B1 gives the Adventure title, B2 gives the Hero title, C1 gives the Legend title, 'PRE-A1' gives the A1 text, 'A0' gives null, an empty string gives null, and 'a1' gives the A1 text. The existing test file stays green and changes in this round. | PIN | One of the nine facts differs, or the existing test file fails. | M25: return null for 'PRE-A1'. |
| R28 | The print book path and the compile route take one preface decision. The test reads `dashboard/scripts/print/make-book-pdf.ts` and asserts that it holds the compile route address and no direct call to `getPrefaceByCefrLevel`. It then calls the compile route for the Quest fixture of R24 and asserts 0 preface sections. | RED | The print script calls the loader itself, or the route HTML holds a preface section. | M26: read the preface in the print script from the loader. |
| R29 | The test file and the Red run log hold 0 Thai characters. The test counts the characters of the class U+0E00 to U+0E7F in both files. | PIN | One Thai character sits in the test file or in the log. | none; the row reads the two files. |
| R30 | The chibi hash re-pin changes only the 5 chibi-quest entries. The test reads `dashboard/__tests__/fixtures/section-order-hashes.json` at the base (`git show <base>:dashboard/__tests__/fixtures/section-order-hashes.json`) and in the working tree. It asserts 5 facts. Both files hold the same 17 keys. The 12 entries that are not chibi-quest are byte-equal: FULL, SPARSE, ABSENT, LEGACY, and FULL-strip in primary and secondary (10 keys), and multi/primary and multi/secondary (2 keys). Every changed key is one of FULL/chibi-quest, SPARSE/chibi-quest, ABSENT/chibi-quest, LEGACY/chibi-quest, and FULL-strip/chibi-quest. Every changed value is 64 lowercase hex digits and differs from the old value. The row reads the 17 keys of the base before it compares any value. The base comes from `MEASURE_PHASE_BASE_SHA`, which holds the amendment 2 base. When that variable is empty, the row compares the working tree with HEAD. The file holds whole-document hashes, one per case key, and no per-section hash. The live byte proof stays in `section-order-regression.test.ts`, which renders each case and hashes the output. R30 reads the fixture only, and it renders nothing. It cannot see a change that sits in the new bytes. Amendment 3 therefore adds the render-diff rule: the check script of the notes for the Red re-pin role (a Red log step) and row R31 (its Vitest form). The only allowed differences between the old render and the new render are the container tags, one split pair of `.article-container`, and indentation. | PIN | The re-pin changes a key outside the 5 chibi-quest keys, adds a key, drops a key, or writes a value that is not 64 hex digits. | M28: change one hex digit of `FULL/primary` in the fixture, and again of `multi/secondary`. Each run fails R30. M30 passes R30 on purpose, because R30 reads the fixture only. R31 and the check script fail M30. |
| R31 | The render of the 5 chibi-quest cases differs from the fix-round render only by the allowed set of amendment 3. The test renders FULL, SPARSE, ABSENT, LEGACY, and FULL-strip in the chibi-quest variant. It uses the same render helper and the same fixture lessons as `section-order-regression.test.ts`. The fixture lessons hold no Thai. For each case the test normalises the HTML with the two regular expressions of the re-pin notes. It asserts that the string holds `<div class="chibi-step3-keep">` exactly once. It asserts that the string holds `</div></div><div class="article-container"><div class="article-text">` exactly once. It makes the two replacements of step 3. It asserts that the div open count of the step 3 section equals its div close count. It computes the SHA-256 of the result and compares it with the stored constant of that case. The 5 constants sit in the test file, and each is 64 lowercase hex digits. The test asserts that 5 renders were read before it compares any value. Every assertion prints counts and case keys only. | PIN | The normalised render of one case differs from its constant. Or the keep tag or the split sequence occurs a number of times other than 1. Or the div counts of the step 3 section differ. Or fewer than 5 renders were read. R31 is written after Green, so it has no red state. M30 supplies its falsification. | M30: (a) rename the class of the second container, the one that holds `<div class="article-text">`, from `article-container` to `article-container-b` in the chibi branch of the partial. (b) Add a class to the keep container, so the tag reads `<div class="chibi-step3-keep x">`. In each run the role re-pins the 5 chibi keys from the mutated render, so R30 passes. Each run fails R31 and fails the check script. The Red role restores the partial after each run. |

Notes for the Red role:

- R20 names the exact selector or the exact container class. The row fails when the Green role picks a different shape, and the orchestrator then refreshes this strategy. Amendment 2 settles the shape: the two `break-after` rules stay and the container comes on top.
- R21 keeps the P11 guard. A keep rule on the hero wrappers fails the row before the build, so the build never runs with a dropped hero. R21 is a PIN guard now. It passes at HEAD and must pass after Green.
- R23 runs under the heavy-run wrapper, one wrapper per command. The row renders 5 lesson PDFs. It does not build the 229-page book.
- R24, R25, R26, and R28 write their fixture projects into a temp root. The repository stays clean.
- R25 is a PIN guard now. The current loader answers the Origins case with the A1 level. The row passes at HEAD and must pass after Green.
- The test file holds no Thai literal.
- The Red run at HEAD exits 1 with 5 failed, 17 passed, and 0 skipped. The 5 failures are R20, R23, R24, R26, and R28. The 5 passing rows of the new file are R21, R22, R25, R27, and R29.

### Notes for the Red role of the re-pin (amendment 2, changed by amendment 3)

The re-pin Red role starts after the Green commit. It does one thing in one commit: it re-pins the 5 chibi-quest entries and adds rows R30 and R31. Run 10723 stopped on a diff that held more than the container tags. The orchestrator accepted the split of `.article-container` on 2026-12-13. Amendment 3 states the allowed diff and the check script below.

1. The role renders the 5 chibi-quest cases at the fix-round base (`d23171ba`) and at HEAD, the re-pin base. It uses a temporary worktree outside the repository for the old render. First it proves that all 17 renders at the fix-round base hash to the 17 stored values. Then it proves that the 12 non-chibi renders are byte-equal at both commits.
2. Only three kinds of difference are allowed between the old render and the new render of a chibi case. (a) The open tag `<div class="chibi-step3-keep">` and its close tag `</div>`. (b) One extra `</div>` and one extra `<div class="article-container">`. This pair splits `.article-container` in two. The first container closes before the keep container closes. The second container opens after the keep container and holds `<div class="article-text">`. (c) A whitespace-only change of the indentation of the lines inside the keep container. The div counts follow: new `<div` opens = old opens + 2, and new `</div>` closes = old closes + 2. The nesting stays balanced.
3. The role runs this check as a script for each of the 5 cases. The role writes the script and its output into the log, so the judge and Review A can repeat it.
   - Step 1: read both HTML strings.
   - Step 2: normalise whitespace in both strings. Replace each run of whitespace with one space: `s.replace(/\s+/g, ' ')`. Then delete each space that touches `<` or `>`: `s.replace(/ ?([<>]) ?/g, '$1')`. Do not delete the other spaces. The spaces inside text and inside attribute values stay.
   - Step 3: in the normalised new string, delete the named tags. Assert that `<div class="chibi-step3-keep">` occurs exactly once, and delete it. Assert that the sequence `</div></div><div class="article-container"><div class="article-text">` occurs exactly once, and replace it with `<div class="article-text">`. That sequence holds the close tag of the keep container, the closing `</div>` of the first container, and the open tag of the second container.
   - Step 4: compare the old string with the new string by strict equality. The two strings must be equal.
   - Step 5: count the `<div` opens and the `</div>` closes in both whole documents. Assert new opens = old opens + 2 and new closes = old closes + 2. Walk the `<div` depth over the new step 3 section, from `<section class="section phase-1 read-article-step">` to the `</section>` that closes it. The depth never goes below 0 and ends at 0.
   - Step 6: when step 3, 4, or 5 fails, tokenise both normalised strings with `/<[^>]+>|[^<]+/g` and diff the token lists. The expected inserted tokens, in order, are `<div class="chibi-step3-keep">`, then `</div>`, `</div>`, `<div class="article-container">`. The expected deleted tokens are none. Report the first other token and its position.
4. Any other changed token, attribute, class, text, or tag fails the check. The role stops, does not re-pin, and reports a Blocker with the case key, the first differing token, and its position.
5. The role writes a table in its log: the key, the old hash, the new hash. The table holds exactly the changed keys. The table holds no other key.
6. The role changes only `dashboard/__tests__/fixtures/section-order-hashes.json` and `dashboard/__tests__/quest-5-fix-r1.test.ts`. The role adds rows R30 and R31. The 5 constants of R31 come from step 2 of the check, applied to the old render: the SHA-256 of the normalised old string of each case. The role edits no product source and no other test. The one exception is the temporary mutation of M30, which the role restores.
7. The role shows mutant M28 failing R30 on two keys. It shows mutant M30 failing the check script and row R31 in each of its two runs. In each M30 run the role first re-pins the 5 chibi keys from the mutated render. Then `section-order-regression.test.ts` and R30 pass, because a re-pin accepts any new bytes. R31 and the check script must still fail. The role restores the fixture and the partial after each run. After M30 it shows `git diff --stat` empty for `dashboard/templates/partials/primary/read-the-article.html` and for the fixture.
8. The role runs `section-order-regression.test.ts`, `quest-5-fix-r1.test.ts`, and `quest-5-project.test.ts`. All three exit 0 after the re-pin.

### Note for Green

A Red probe found that the hero keep rules of the classic `@media print` block reach a rendered chibi-quest document. The print block of `dashboard/templates/primary_template.html` sets `page-break-inside: avoid` and `break-inside: avoid` on `.article-image-area` (lines 1320 to 1326) and on `.article-image-box` (lines 1328 to 1331). Those rules sit outside the `.look-chibi-quest` scope, so they apply to the chibi-quest book too.

If the R20 rule alone does not remove the orphan in R23, Green may also neutralise those hero keep rules inside the chibi scope. Green must never add a keep rule on `.article-image-area` or on `.article-image-box` in the chibi scope. Row R21 pins that, because it is the S5 P11 guard.

Green reports which change was needed. The report names the rule that changed and the row that proved it.

Amendment 2 answers that report. Run 10697 showed that the neutraliser changed nothing. The two `break-after` rules did not fix lesson 13. The keep container fixed it. Green keeps the two `break-after` rules, adds the container, and does not add the neutraliser. Green does not edit a test file, and Green does not edit `dashboard/__tests__/fixtures/section-order-hashes.json`.

### The changed row in `dashboard/__tests__/quest-5-project.test.ts`

Row R11 changes in this round. The other rows stay as they are.

| ID | Row | State | Falsification condition | Mutant |
|---|---|---|---|---|
| R11 | The print kit files stay untouched, except for the named files of this round. The test lists the files that `git diff --name-only <fix-round base>..HEAD` reports. No file under `dashboard/templates`, `dashboard/lib/document-wrapper`, `dashboard/lib/styles*`, `dashboard/lib/icons*`, `dashboard/lib/print-fonts*`, or `dashboard/assets/print-fonts` appears, except these 5 files: `dashboard/lib/document-wrapper/chibi-quest-styles.ts`, `dashboard/templates/primary_template.html`, `dashboard/lib/preface-loader.ts`, `dashboard/app/api/projects/[projectId]/compile/route.ts`, and `dashboard/templates/partials/primary/read-the-article.html`. The route sits outside the protected path list, so the row passes on the route change. The fifth name states the whole Green scope of this round. The list matches each name by exact path. A directory prefix or a glob in the list fails the row. The base comes from the env var `MEASURE_PHASE_BASE_SHA`, which holds the amendment 2 base for this round. When that variable is empty, the row compares the working tree with HEAD. A Red role widens the list from four to five names before Green starts. | PIN | The diff lists any file under those paths other than the 5 named files. | M27: change one line of `dashboard/lib/document-wrapper/styles.ts`. M29 (new, run by the Red role that widens the list): change one line of another file under `dashboard/templates/partials/primary/`, not `read-the-article.html`. Each of M27 and M29 fails R11. |

Rows R01 to R10 and R12 stay as the S6 part states them. Row R10 keeps the classic projects byte-equal to HEAD. Row R12 keeps the Thai proof.

### Mutant set for Green

The Green role shows each mutant below failing, and names the row that caught it and the exit code. The mutants M16 to M27 keep their ids and their rows. Amendment 2 changes the text of M21 only. M19 and M23 are guard mutants, because R21 and R25 pass at HEAD. M28 and M29 are new. They belong to the Red roles, so the Green role does not run them. M28 belongs to the re-pin Red role (row R30). M29 belongs to the Red role that widens row R11. Amendment 3 adds M30. M30 belongs to the re-pin Red role. It fails row R31 and the check script of the re-pin notes.

- M16, M17, and M18 fail R20.
- M19 fails R21. This mutant is a guard mutant.
- M20 fails R22.
- M21 fails R23. M21 now removes the keep container, or its `break-inside` rule. Green runs M21 on the final tree, where R23 passes. The removal must turn R23 red on lesson 13.
- M22 fails R24.
- M23 fails R25. This mutant is a guard mutant.
- M24 fails R26.
- M25 fails R27.
- M26 fails R28.
- M27 fails R11.

### Gates after Green

The Green role rebuilds the artifacts first. The build commands run under the heavy-run wrapper, one wrapper per command. Every heavy build and every Vitest run sets `TMPDIR=/home/daniebo/.cache/tmp`, because the PM order sends them to that path. The Ghostscript step keeps `TMPDIR=/tmp`, because the helper `ghostscriptEnv()` in `dashboard/lib/print/pdfx.ts` sets that path for the Ghostscript process.

```
cd dashboard && TMPDIR=/home/daniebo/.cache/tmp npx tsx scripts/print/make-book-pdf.ts quest-5-a1 --out <folder>/quest-5-a1.pdf
cd dashboard && TMPDIR=/home/daniebo/.cache/tmp npx tsx scripts/print/make-pdfx.ts <folder>/quest-5-a1.pdf --out ~/Desktop/print-ready/Primary-Advantage-Quest-5_PDFX-1a.pdf --keep-fonts
cd dashboard && TMPDIR=/home/daniebo/.cache/tmp npx tsx scripts/print/make-lesson-pdfs.ts quest-5 --out <folder>
```

Then the gates run again, each by name, with the exit code recorded. The re-run gates read the amendment base from `MEASURE_PHASE_BASE_SHA`.

| ID | Gate | Pass condition | Falsification condition |
|---|---|---|---|
| S6-V01 | The book PDF builds. | exit 0; the line reads 'done quest-5-a1'; the lesson count is 14; the page is 210 x 285 mm; no Type 3 font; every font embedded | a compile error, a page size outside 2 pt, a Type 3 font, or a font that is not embedded |
| S6-V02 | The determinism of the 14 packages holds. | 14 of 14 files are byte-equal; the temp folder sits outside the repository | one file differs, or the run writes into the repository |
| S6-V03 | The PDF/X-1a file builds. | exit 0; the report reads 'All checks pass.'; the file holds the PDF/X-1a marker, the output intent, PDF 1.3, a TrimBox, no Type 3 font, every font embedded, no RGB image, no soft mask | any FAIL line, a non-zero exit, or a report without 'All checks pass.' |
| S6-V04 | The delivery check runs on the delivered file. | exit 0 and 'All checks pass.' on the delivered file itself | the delivered file is the Chrome PDF, an older file, or a file that fails a check |
| S6-V05 | The fonts of the delivered file hold. | every face is embedded; no face is Type 3; every face name stands in the face list of `dashboard/lib/document-wrapper/print-fonts.ts` or in the classic font list | one non-embedded face, one Type 3 face, or a face that no list names |
| S6-V06 | The 14 lesson PDFs build. | exit 0; 14 'done' lines and no 'FAIL' line; each file is A4; every font embedded; no Type 3; the answer key sits on the last page | a FAIL line, a count below 14, or a last page without 'Answer Key' |
| S6-V07 | Each lesson PDF holds as PDF/X. | 28 of 28 commands exit 0; every check reads 'All checks pass.' | any non-zero exit, or a check without 'All checks pass.' |
| S6-V08 | The S5 proof checks run at book scale through `measure/runs/primary_v2_look_20261020/proof-s5/checks-s6.py`. | every check P1 to P20 exits 0; the record reads 'checks run 20, failures 0'; the P11 line (the S5 hero-drop check) exits 0 and finds the hero of every lesson; the P17 line reads 'same_page True' for all 14 lessons | one check exits non-zero, a P11 line that misses a hero, or one P17 line reads 'same_page False' |
| S6-V09 | The page map of lesson 1 holds. The driver writes the page map of the book and compares the map of lesson 1 with the map of `~/Desktop/print-ready/primary-v2-look/proof-s5-r11/quest5-l01.pdf`, counted from the first page of lesson 1. | the same 13 steps start on the same page numbers, counted from the first page of lesson 1; only the first page may differ, because the S5 proof has no header strip. The keep container must not move a step of lesson 1 | a step moves to another page, a step is missing, or the lesson 1 part changes length. If the container moves a step, the role reports the step and both page numbers to the orchestrator. The role never hides the move, and never changes the S5 map to fit |
| S6-V10 | The look judge checks the split of `.article-container` (amendment 3, task S6.F4). The scope is the 5 former orphan pages (the pages that hold the step 3 group of lessons 4, 8, 9, 13, and 14) and at least pages 6 to 9 of lesson 1, counted from the first page of lesson 1 (the step 3 and step 4 area). The judge compares each page of lesson 1 with the S5 proof `quest5-l01.pdf`, and each of the 5 pages with the contact sheet of the earlier round. For each page the record holds numbers in mm: the page margins; the y position of the step 3 header, the QR box, the marking key, the hero row, and the first line of the article text; the gap between the hero row and the first line of the article text; and the count and the y position of each rule or border. The record states for each page whether the split changed a margin, a rule, or a clear: both effect. Gates S6-V08 (P1 to P20) and S6-V09 stay as written. | the record covers every page of the scope; every item holds a number; each change is stated with its size in mm, or the item reads none with the two numbers that were compared; the judge reports a visible change to the orchestrator and does not hide it | a page of the scope is missing; an item holds a verdict and no number; a visible change of a margin, a rule, or a gap sits on a page and the record leaves it out |
| S6-V11 | The 3 QR codes decode. | 3 of 3 codes decode; the payload of each equals the `article_url` of that lesson | a code that does not decode, or a payload of another lesson |
| S6-V12 | The 3 live addresses answer. | each answers 307 to `https://primary.reading-advantage.com/th/b/q5/<n>` and then 200 with the title 'Primary Advantage'; the read sends no cookie and no auth header | a 404, a 500, a sign-in page, or another final path |
| S6-V13 | The delivery identity holds. The SHA-256 of `~/Desktop/print-ready/Primary-Advantage-Quest-5_PDFX-1a.pdf` equals the new manifest value; the file name holds no date; the print folder holds no other Quest 5 interior file. | the two digests match; the file name reads exactly 'Primary-Advantage-Quest-5_PDFX-1a.pdf' | a Chrome PDF at that path, an older file, or a second Quest 5 interior file |
| S6-V14 | The delivery stays held. | no print order, no spend, no deploy, and no database write; the plan line and the PM message carry no date | a dated delivery line or a print order record |
| S6-V15 | The fix-round book checks. The driver names the page of the step 3 header and the page of the hero for every lesson, and the book HTML holds no preface section. | the 5 lessons 4, 8, 9, 13, and 14 hold the step 3 header on the hero page or on the paragraph 1 page; the other 9 lessons keep the same rule; the book HTML holds 0 `section-preface` sections; the book HTML holds one keep container for each of the 14 lessons; the page count of the book is recorded, not pinned | one of the 5 lessons holds the header alone, another lesson breaks the rule, a lesson without a container, or the book HTML holds a preface section |

The page count of the book changes in this round. The preface page goes away, and the keep container may move a group to the next page in some lessons. The driver records the new count, and the manifest holds it. No check pins the old count of 229.

The look judge S6-V10 does not run again as a full pass in this round. The round changes no text, no picture, and no font. The acceptance role compares each page that the driver names as changed with the contact sheet of the earlier round. If a changed page holds new text, a new picture, or a new element, the judge runs on that page. Amendment 2 adds one fixed scope for the look judge (task S6.F4): the 5 former orphan pages and the pages of lesson 1, with numbers. The judge checks one question there. Does the container push a whole group to the next page and leave white space on the page before? The strategy does not decide that question. No row pins it.

Amendment 3 adds gate S6-V10 for the split of `.article-container`. The CSS gives the class no margin, no padding, and no border. A look check is therefore the only proof that the split adds nothing visible. The judge checks the 5 former pages and at least pages 6 to 9 of lesson 1, with numbers. The judge states the raster pixel size. A difference larger than one raster pixel is a change, and the judge reports it.

### The classic golden check and the S7 note

The classic golden check runs in the S5 style. The test builds the origins-3.2 golden lesson in four variants and compares each with the committed file (R22). The driver also compares the classic book HTML and the classic print files with their HEAD versions, and the diff must hold 0 lines. A one-byte change in the classic output fails the round.

The S7 handoff is due in this round. The print kit changes. The PM receives the commit id of every commit that touches `dashboard/lib/document-wrapper/chibi-quest-styles.ts`, `dashboard/templates/primary_template.html`, or `dashboard/templates/partials/primary/read-the-article.html`. The commit ids go to the monorepo session through the PM, as the S7 task states. The preface loader change lives in this repository and stays out of the print kit handoff.

### Fixtures, mocks, and live-behavior proof

- Fixture A: a temp `WORKBOOKS_ROOT` with 9 fixture projects. Each holds `project.json` and one lesson file. The cases are the 9 cases of R26.
- Fixture B: the origins-3.2 golden record `content/primary/origins-3.2/print/p05.json` and the two golden files beside it.
- Fixture C: the 5 lesson PDFs of lessons 4, 8, 9, 13, and 14, rendered into a temp folder for R23.
- Fixture D: the S5 proof PDF `~/Desktop/print-ready/primary-v2-look/proof-s5-r11/quest5-l01.pdf` and its page map, for S6-V09.
- Fixture E: the stored hash file `dashboard/__tests__/fixtures/section-order-hashes.json` (17 keys) and its fixture lessons `dashboard/__tests__/fixtures/section-order-lessons.ts`, for R30, for R31, and for `section-order-regression.test.ts`.
- Fixture F: the old render of the 5 chibi-quest cases at the fix-round base, in a temporary worktree outside the repository. Only the re-pin Red role reads it. It supplies the 5 constants of R31 and the old side of the check script. The role removes the worktree after the run.
- Mocks: none. The compile route, Chrome, Paged.js, Ghostscript, poppler, and the QR decoder are real. A missing picture, a missing font, or a broken QR fails the gate. Never substitute a blank image.
- Live-behavior proof: yes. The rebuilt book, the 14 lesson PDFs, the P17 check at book scale, the 5 orphan pages that went away, and the preface page that went away are the proof.

### Artifact tests and live behavior tests

Rows R20, R21, R22, R27, R29, and R30 are artifact tests. They read a file, a CSS string, a git state, a fixture file, or a function result. Row R30 reads two versions of a hash file and renders nothing. The byte proof of the 5 re-pinned hashes sits in `section-order-regression.test.ts`, which renders each case. Rows R23, R24, R25, R26, and R28 are live behavior tests. They render a lesson or they run the compile route. The gates S6-V01 to S6-V09 and S6-V11 to S6-V15 read produced bytes or run a live command. Gate S6-V10 reads the printed raster. Row R31 runs the real renderer and compares the bytes of the markup. It is a render test, not a proof of the page layout. The layout proof stays with R23 and the gates S6-V08, S6-V09, and S6-V10. Do not record an artifact row as live proof.

### Architecture guardrails and changed-contract risks

- `dashboard/lib/document-wrapper/chibi-quest-styles.ts` is the file of the D1 fix. The classic wrapper never calls `getChibiQuestStyles()`. The scoped rule stays inside `.look-chibi-quest`. R20 and R21 guard both.
- `dashboard/templates/primary_template.html` is the second D1 site. A change there reaches the classic output. R22 and the classic diff guard it.
- `dashboard/templates/partials/primary/read-the-article.html` is the third D1 site (amendment 2). The classic books share it. The step 3 header and the QR box sit outside the `chibi_quest` condition. The container tags open and close under that condition only. R22 and the 12 non-chibi hashes of `section-order-regression` guard it. A changed contract: the 5 chibi-quest hashes change, and R30 limits that change. Amendment 3: the partial splits `.article-container` in two inside the chibi condition. The CSS rule of that class sets no margin, padding, or border. The check script and R31 limit the render change to the allowed set, and gate S6-V10 checks the look.
- The container holds the step 3 header, the QR box, the marking key, and the hero row. The hero wrappers get no keep rule (R21). Paged.js dropped a tall hero under a keep rule on the wrappers (P11). The container is a new case: the gate S6-V08 runs P11 at book scale.
- `dashboard/lib/preface-loader.ts` gains the series rule in a new exported function. The new function takes the series name and the CEFR level. `getPrefaceByCefrLevel` keeps its contract and its nine facts. R27 guards it. The existing `dashboard/__tests__/preface-loader.test.ts` changes in no way.
- `dashboard/app/api/projects/[projectId]/compile/route.ts` reads the preface through the new function and passes the series name. That call is a changed contract. R24, R25, R26, and R28 guard it. The route sits outside the protected path list of R11, so the row passes. The fifth name of the allowed set states the whole Green scope (amendment 2).
- The print book path calls the compile route, so it takes the same decision. S6-V15 counts the preface sections in the built book HTML.
- `PRINT_BOOKS` in `dashboard/lib/print/book-lessons.ts` stays as it is. The key `quest-5` stays.
- The preface decision changes the printed book of every project whose series matches no preface series. The books of the 5 shipped editions hold no preface today, so their output stays the same.
- The project `primary/quest-5-a1/` stays as it is. Its `seriesName` and `cefrLevel` do not change.

### Intentionally-red aggregate suite

`PROJECT_TESTS` keeps its exclude of `__tests__/storytime-unit2-sound-stage.test.ts`. The three earlier failures stay as recorded earlier failures: `__tests__/constants.test.ts` 'includes Adventures 1.0 as a primary workbook option', and `__tests__/origins-thai-support.test.ts` cases origins-2-a0 and origins-3.1-a0. Do not fix those tests in this round. Any other failure fails the gate.

Amendment 2 adds one accepted red set, and it lives between two commits only. After the Green commit and before the re-pin commit, `__tests__/section-order-regression.test.ts` fails exactly 7 tests. Those are the 5 per-key tests of the chibi-quest keys, the aggregate test 'renders every case to the stored bytes', and the test 'renders the lesson with an undefined section_order like the lesson without the key: chibi-quest'. Any other failure fails the Green gate. The 12 non-chibi per-key tests pass. The re-pin commit turns the 7 tests green. After that commit the suite holds no accepted red test of this round. The three earlier failures above stay recorded. The Green role does not edit the hash fixture to make the 7 tests pass.

The new file `dashboard/__tests__/quest-5-fix-r1.test.ts` joins the suite. Its row R23 renders 5 lesson PDFs, so the suite run needs the heavy-run wrapper and one TMPDIR. The suite runs with `TMPDIR=/home/daniebo/.cache/tmp`. Run the full suite in ONE run. Do not split it.

### Review gate applicability

- **Review A, correctness: applies.** One pass, on a route from a family other than the Red family and the Green family. The round changes the print-kit CSS and a loader that decides a printed page. The row set and the mutant set below cover each change, so the review looks for a change the rows do not cover: a rule that breaks a page flow no row reads, or a preface case no fixture holds. Amendment 2 adds two reads. The review reads the old to new render diff of the re-pin log, and confirms that only the allowed set of amendment 3 changed: the container tags, one split pair of `.article-container`, and indentation. The review repeats the check script of the re-pin log, or reads its output. The review reads the container markup for valid nesting, because the header and the QR box sit outside `.article-container` and the hero row sits inside it. The review names the commit it read.
- **Review B, security: does not apply.** The round adds no input path, no route, no authentication, no secret, and no user data. The loader reads the CEFR level and the series name from `project.json` on disk. The only network call is the read-only public GET of S6-V12, with no cookie and no auth header. The one narrow rule stays inside S6-V12.
- **Adversarial testing: does not apply as a separate round.** The round adds no new logic of its own. The mutant set M16 to M27 is the adversarial coverage: each mutant is a hostile change that the Green role must show failing. M28, M29, and M30 add the coverage of the three Red changes of amendments 2 and 3. If the orchestrator wants a separate round, the lightest honest scope is that mutant list, report-only, with no new code.
- **UX and API review: the API side does not apply. The UX side does not run as a new review.** The round changes no instruction text, no button, and no step name. The visual proof is the printed page raster, the P17 check, and the 5 orphan pages that went away. The look judge runs on a changed page only when the acceptance role finds new text, a new picture, or a new element on it.
- **Browser review: does not apply.** No dev route serves the book for a browser review. The visual proof is the printed raster and the contact sheet. One lesson page set renders through Chrome inside R23, and that render is a proof, not a review.

### What is NOT tested

- The classic books are not rebuilt in this round. Their byte identity rests on R11, R22, the 12 non-chibi hashes of `section-order-regression`, R30, and the classic diff of the driver.
- Not decided (amendment 2): whether the keep container pushes a whole group to the next page and leaves white space on the page before. No row and no gate pins it. The look judge (task S6.F4) checks the 5 former orphan pages and the pages of lesson 1, with numbers.
- Not decided (amendment 3): whether the split of `.article-container` changes the look or the Paged.js flow. No row pins it. Gate S6-V10 records numbers, and the judge reports any change.
- The page count of the book is not pinned. It changes with the container and with the preface page.
- The 14 lesson PDFs get no page-by-page look. The judge looks at the book, and only on a changed page.
- The preface text itself is not judged for wording. The rows check the series of each text, not its words.
- The Thai text of the book is not checked. The Thai-lines task stays open and unchanged.
- The cover is out of this round.
- The monorepo print kit is out of this round. The PM carries the commit ids.
- The spend, the print order, and the release of the file are out of this round. The file stays held.

### Anti-pattern coverage and falsification

A1 and A8 are retired. A2 to A10 are active. A11 is reserved and has no definition. Every defense below names a row or a gate, and every defense has a falsification condition.

| Anti-pattern | Defense in fix round 1 | Falsification condition |
|---|---|---|
| A2, consent-blind publish gate | Not applicable. The round publishes nothing, writes no database row, and holds the file. S6-V13 checks that the right file sits at the delivery path. S6-V14 checks that nothing was spent or released. | A spend record, a publish record, or a file at the delivery path that the manifest does not name fails S6-V13 or S6-V14. |
| A3, digit-only as a labeled count | The counts are exact list lengths and exact page numbers. The page count comes from the labeled `Pages:` field of `pdfinfo`. The preface count is a count of the string `section-preface` in the book HTML. No bare digit regex is used. | A date or a year passes a bare digit regex. The labeled parse of `Pages:` fails on a wrong count. |
| A4, vacuous-pass on nothing-done | R23 asserts that 5 lesson PDFs were read before the page rows. R26 asserts that 9 fixture responses were read before the count rows. R20 asserts that the CSS holds the scoped rule before the keep rows. R21 reads the chibi-quest CSS file and R25 reads a response with a counted preface, so neither row passes on nothing. R30 asserts that the base file holds 17 keys before it compares any value, so an empty or missing base cannot pass. R31 asserts that 5 renders were read and that the keep tag occurs exactly once before it compares any hash. | An empty render set passes the page rule. The length assertion fails. An empty base file passes R30. The 17-key assertion fails. An empty render passes R31. The keep tag count of 1 fails. |
| A5, false-claim text versus test reality | The log holds the real exit code of RED_TEST_COMMAND, GREEN_TEST_COMMAND, PROJECT_LINT, PROJECT_CHECKS, PROJECT_TESTS, and every gate S6-V01 to S6-V15. The words 'all checks pass' are written only when all of them exit 0. | Red exits 0 before Green, or a recorded non-zero exit carries a pass claim. The claim is false. |
| A6, registry-note overstatement | The delivery line stays 'held, no date'. No 'print-ready' claim stands before the gates pass. The page count of the book is written as a measured value, not as a promise. | A 'print-ready' or 'resolved' claim while a gate fails is false. |
| A7, over-broad filter swallowing real hits | The Thai filter uses the class U+0E00 to U+0E7F. The preface rows match on the exact string `section-preface` and on the series word of a title. No filter drops a line for an English word. | A filter that drops a line holding 'never' hides a Thai line. The count still finds it. |
| A7b, over-broad normaliser in the re-pin check | The whitespace normaliser of the re-pin check keeps the spaces inside text and attribute values. It deletes only the spaces next to `<` and `>`. A class rename cannot hide behind it. | A normaliser that deletes every whitespace character turns two class names into one string and hides a class rename. Mutant M30 fails the check script as written. |
| A9, pre-existing test references archived track paths | The new file names live paths only: `dashboard/lib/document-wrapper/chibi-quest-styles.ts`, `dashboard/lib/preface-loader.ts`, `dashboard/scripts/print/make-book-pdf.ts`, and `content/primary/origins-3.2/print/`. A static check resolves each `measure/tracks/<id>` reference and fails when that id lives in `measure/archive/`. | A reference to `measure/archive/<id>` fails the resolve check. |
| A10, generated-facts drift after structural change | The driver records the git HEAD, the digests of the 14 packages, the project files, the book PDF, and the contact sheet, and compares them with HEAD over the render scope. S6-V13 compares the delivered file with the rewritten manifest. The re-pin is a second drift site: the stored hashes could follow the code and hide a change. R30 limits the changed keys to the 5 chibi-quest keys. The re-pin log holds the old to new table and the render diff, which holds the allowed set of amendment 3 only. R31 repeats that limit in Vitest. | A build from a stale package, an edited project file, or a file at the delivery path that the manifest does not name fails the driver or S6-V13. A re-pin that changes a key outside the 5 chibi-quest keys, or a render diff with a change outside the allowed set of amendment 3, fails R30 or R31, or stops the re-pin role. M30 shows the second case: R30 passes it and R31 fails it. |

### Handoff to the orchestrator

1. Assign a Red role to widen row R11 from four to five names, right after the amendment 2 strategy commit lands. The Red role adds the exact path `dashboard/templates/partials/primary/read-the-article.html` to `ALLOWED_PRINT_KIT_FILES` in `dashboard/__tests__/quest-5-project.test.ts`. It changes no other line. It shows M27 and M29 failing R11, and it shows R11 passing at HEAD. The commit subject is `measure(red): phase S6 fix round 1 row R11 allows the read-the-article partial (track_id: primary_v2_look_20261020)`. The role runs RED_TEST_COMMAND and PROJECT_CHECKS.
2. Capture the amendment 2 base right after that Red commit lands, before the Green role starts. The orchestrator runs `git rev-parse HEAD` once. The Green role takes that value as its `role_base_sha`. The re-run gates and row R30 take it as `MEASURE_PHASE_BASE_SHA`. The S6 phase base stays `981eba3a`.
3. The first Red role ran already. Its result sits in `measure/runs/primary_v2_look_20261020/mid-red-s6fix1-9b30cdef.log`: 5 failed, 17 passed, 0 skipped. The Red file and the first Red change of row R11 stay as they are.
4. Assign the Green role on a `ra-quota pick green` route from another family. The Green role edits the five named files, shows each mutant M16 to M27 failing (M21 with its new text), and runs GREEN_TEST_COMMAND, PROJECT_LINT, and PROJECT_CHECKS. The Green role reports which change was needed for the D1 orphan, as the Note for Green asks. The Green role runs PROJECT_TESTS and lists the failures. The accepted red set is the 7 tests of `section-order-regression.test.ts`. Any other failure blocks the commit.
5. Assign a Red role for the re-pin, after the Green commit. First the orchestrator captures the re-pin base: right after the amendment 3 strategy commit lands, it runs `git rev-parse HEAD` once. The Red role takes that value as its `role_base_sha`. It follows the Notes for the Red role of the re-pin, as amendment 3 changes them. It adds rows R30 and R31. It runs REPIN_TEST_COMMAND and PROJECT_TESTS. PROJECT_TESTS then holds no failure of this round.
6. Assign the rebuild and the gates S6-V01 to S6-V09 and S6-V11 to S6-V15 to one role, in the order of the table. The driver rewrites `measure/runs/primary_v2_look_20261020/s6-manifest.txt` with the new digests and the new page count. The driver runs after the re-pin commit.
7. Assign the look judge (task S6.F4) with the added scope of the 5 former orphan pages and the pages of lesson 1, with numbers. Amendment 3 adds gate S6-V10: the judge also checks the 5 former pages and at least pages 6 to 9 of lesson 1 for any visible change from the split.
8. Assign Review A on one pass, on a route from a family other than the Red family and the Green family.
9. Assign the phase acceptance on a route outside the Red family and outside the Review A family.
10. Send the commit ids of every print-kit commit to the PM for the monorepo session. That is the S7 handoff. It now includes the commits on the partial.
11. Record the delivery file and its new digest. The file stays held, with no date.

The Red and Green commands of this round:

```bash
RED_TEST_COMMAND='set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/quest-5-fix-r1.test.ts __tests__/quest-5-project.test.ts'
GREEN_TEST_COMMAND='set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/quest-5-fix-r1.test.ts __tests__/quest-5-project.test.ts'
PROJECT_LINT='set -o pipefail; cd dashboard && npx eslint lib/document-wrapper/chibi-quest-styles.ts lib/preface-loader.ts __tests__/quest-5-fix-r1.test.ts __tests__/quest-5-project.test.ts --no-error-on-unmatched-pattern'
PROJECT_CHECKS='set -o pipefail; cd dashboard && npx tsc --noEmit'
PROJECT_TESTS='set -o pipefail; cd dashboard && CI=true npx vitest run --exclude __tests__/storytime-unit2-sound-stage.test.ts'
REPIN_TEST_COMMAND='set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/section-order-regression.test.ts __tests__/quest-5-fix-r1.test.ts __tests__/quest-5-project.test.ts'
```

REPIN_TEST_COMMAND belongs to the re-pin Red role (amendment 2). The Green role never runs it as a gate, because the re-pin comes after Green.

Every command above runs with `TMPDIR=/home/daniebo/.cache/tmp`, inside ONE heavy-run wrapper. The Ghostscript step keeps `TMPDIR=/tmp`.

Skip Review B, the separate adversarial round, the UX review as a new round, and the browser review, for the reasons above. Do not fix the three recorded `PROJECT_TESTS` failures. Do not stage the files of other tracks under `measure/runs/`. No push, no amend, and no reset.

### Amendment 1, 2026-12-13

This amendment changes four points of the fix-round part. Every row keeps its falsification condition.

1. **The allowed path set of row R11 gains a fourth file.** Decision D-S6-2 needs the series name at the place where the preface is chosen. The function `getPrefaceByCefrLevel(cefrLevel)` takes only the CEFR level, so it cannot express the rule. The compile route holds the series name, so the route passes it. The print book path calls the compile route, so it takes the same decision. That path is row R28. The allowed set is now exactly these four files: `dashboard/lib/document-wrapper/chibi-quest-styles.ts`, `dashboard/templates/primary_template.html`, `dashboard/lib/preface-loader.ts`, and `dashboard/app/api/projects/[projectId]/compile/route.ts`. Green may add a new exported function in the loader that takes the series name and the CEFR level. The route calls that function. The old function `getPrefaceByCefrLevel(cefrLevel)` stays, and it keeps its behavior for every other caller, so row R27 stays.
2. **Row marks.** The Red run at HEAD shows R21 and R25 passing. R21 reads the chibi-quest CSS file only. R25 counts a preface in the response of the Origins case with the A1 level, which the current loader answers. Both rows are PIN guards now. Each must pass before Green and after Green. The RED rows of the round are R20, R23, R24, R26, and R28 (5 rows). The Red result: 5 failed, 17 passed, 0 skipped. The mutants M16 to M27 stay as they are. M19 (R21) and M23 (R25) are guard mutants.
3. **One NOTE for Green.** A Red probe found that the hero keep rules of the classic `@media print` block reach a rendered chibi-quest document. If the R20 rule alone does not remove the orphan in R23, Green may also neutralise those hero keep rules inside the chibi scope. Green must never add a keep rule on `.article-image-area` or on `.article-image-box` in the chibi scope. Row R21 pins that, because it is the S5 P11 guard. Green reports which change was needed. The Note for Green above holds the full text.
4. **TMPDIR.** The heavy builds and the Vitest runs use `TMPDIR=/home/daniebo/.cache/tmp`. The Ghostscript step keeps `TMPDIR=/tmp`. The Red run used `/tmp`. That value changes in this round.

The capture point of the amendment base sits in the section 'phase_base_sha capture point (fix round 1)', point 3. Amendment 2 supersedes point 1 of this note: the allowed set of row R11 now holds five files.

### Amendment 2, 2026-12-13

*The Green run 10697 ended blocked on row R23. The orchestrator chose option A. This amendment changes five points of the fix-round part. Every row keeps its falsification condition. The edits sit in place in the rows named below.*

1. **The allowed path set of row R11 gains a fifth file.** The set is exactly: `dashboard/lib/document-wrapper/chibi-quest-styles.ts`, `dashboard/templates/primary_template.html`, `dashboard/lib/preface-loader.ts`, `dashboard/app/api/projects/[projectId]/compile/route.ts`, and `dashboard/templates/partials/primary/read-the-article.html`. The match is by exact path. Any other print-kit file fails R11. Mutant M27 stays. Mutant M29 is new: another partial fails R11. A Red role widens the test before Green starts.
2. **Row R20 accepts two shapes for the product.** Shape 1 is the two scoped `break-after: avoid` rules. Shape 2 is one keep container with `break-inside: avoid`, under `.look-chibi-quest`. It holds the step 3 header, the QR box, the marking key, and the hero row. The container never puts a keep rule on `.article-image-area` or `.article-image-box` (row R21). The container exists in the chibi branch only (row R22). Row R23 is the arbiter. The committed R20 test reads shape 1 only, so Green keeps the two `break-after` rules and adds the container on top. A container-only CSS needs a Red widening of R20 first, and this amendment does not schedule it. The mutant list changes at M21 only: M21 now removes the keep container or its `break-inside` rule. M16 to M20 and M22 to M27 keep their text.
3. **Row R30 is new, with mutant M28.** After Green commits the container, only the 5 chibi-quest entries of `section-order-hashes.json` may change: FULL, SPARSE, ABSENT, LEGACY, and FULL-strip in the chibi-quest variant. The file holds whole-document hashes, one per case key, and no per-section hash. The 12 other entries stay byte-equal. A Red role re-pins the 5 entries in one separate commit after Green. The log holds an old hash to new hash table, one line for each changed entry. The role also proves, by an old to new render diff, that the container tags are the only changed bytes. A re-pin that changes any other entry fails R30. Mutant M28 changes one hex digit of a non-chibi key.
4. **The gates after Green change in three rows.** S6-V08 names P11 (the S5 hero-drop check) and P17 as exit 0 at book scale. S6-V09 keeps the lesson 1 page map against the S5 proof. If the container moves a step of lesson 1, the role reports it and does not hide it. S6-V15 adds one keep container for each lesson. The page count of the book may change. The driver records it and no check pins it.
5. **Not decided.** Whether the container pushes a whole group to the next page and leaves white space on the page before. The look judge (task S6.F4) checks the 5 former orphan pages and the pages of lesson 1, with numbers. No row and no gate pins this question.

Two more points follow from the five. The Green gate accepts exactly 7 red tests in `section-order-regression.test.ts` between the Green commit and the re-pin commit. The S7 handoff to the PM now lists the commits on the partial.

The capture point of the amendment 2 base sits in the section 'phase_base_sha capture point (fix round 1)', point 4.

### Amendment 3, 2026-12-13

*The Red re-pin run 10723 ended blocked: the render diff held more than the container tags. The orchestrator accepted the split of `.article-container` (option 1). This amendment changes five points. Every row keeps its falsification condition. The edits sit in place in the notes, the rows, and the gate table named below.*

1. **The allowed render diff.** Only three kinds of difference are allowed between the chibi render at the fix-round base and at the re-pin base. (a) The open tag and the close tag of the keep container `chibi-step3-keep`. (b) One extra `</div>` and one extra `<div class="article-container">`, a balanced split. The div opens and the div closes each grow by exactly 2, and the nesting stays balanced. (c) A whitespace-only change of the indentation of the lines inside the group. The check removes those three kinds of difference. The remaining text, ignoring whitespace, must be identical. Any other changed token, attribute, class, text, or tag fails the check, and the Red role stops. The notes for the Red re-pin role state the check as a script: normalise whitespace, delete the named tags, compare.
2. **The look gate.** The split must not change the look. Gate S6-V10 is new. The look judge (task S6.F4) checks the 5 former pages and at least pages 6 to 9 of lesson 1 (the step 3 and step 4 area) for any visible change from the split. The judge records margins, rules, and `clear: both` effects with numbers. Gates S6-V08 and S6-V09 stay as written.
3. **Row R31 and mutant M30.** R30 reads the fixture only. It cannot see a class change that a re-pin hides. The render-diff rule has two forms: a Red log step (the check script) and the Vitest row R31, which renders the 5 chibi cases at HEAD without Thai and compares a normalised hash with 5 constants. Mutant M30 renames the class of the second container, or adds a class to the keep container. R31 and the check script fail M30. R30 passes M30 on purpose. Mutant M28 stays.
4. **The capture point.** The re-pin base is the HEAD right after the amendment 3 strategy commit. The orchestrator runs `git rev-parse HEAD` once, right after that commit lands. The re-pin Red role takes it as its `role_base_sha`. The amendment 2 base stays the value of `MEASURE_PHASE_BASE_SHA`. The S6 phase base stays `981eba3a`.
5. **Not decided.** Whether the split changes the Paged.js flow. The CSS says no: the class has no margin, padding, or border, and the hero row is a grid with `float: none`. Only the look judge can confirm it.

The accepted red set of the Green gate does not change. The 7 red tests of `section-order-regression.test.ts` turn green in the re-pin commit.

## Phase S9: Interiors of the other 10 Primary books

*Added on 2026-12-13, after the S6 fix round 1 part. This part covers Phase S9 of the reopened track: Quest 6.1, Quest 6.2, Adventure 7.1, 7.2, 8.1, 8.2, 8.3, 9.1, 9.2, and 9.3. The part "Phase S6: Quest 5 printer file" and the part "Phase S6: fix round 1" are the template. This part says what stays the same and writes only what differs.*

**Risk classification: medium.** S9 adds data and one registry key for each book: a project folder, one `PRINT_BOOKS` key, one test file, and held print files. S9 changes no print kit file, no template, no style, no loader, and no route. S9 spends no money, writes no database row, deploys nothing, and publishes nothing. Every file stays held with no date. The risk sits in the data of each book: a wrong project name, a wrong level or CEFR text, a wrong QR key, a missing picture, a wrong lesson order, or a printed file that is not the proved file. Each of these has a named row or gate below. The class rises to high if any role proposes a print kit change. Then the orchestrator refreshes this part before work goes on.

**phase_base_sha capture point (S9).** The capture commit has the subject `measure(strategy): primary v2 look phase S9 (track_id: primary_v2_look_20261020)`. Immediately after that commit lands, the orchestrator runs `git rev-parse HEAD` once and sets `phase_base_sha` to that value. The value is immutable for S9. The orchestrator exports it as `MEASURE_PHASE_BASE_SHA` for every S9 role. Do not use `ca3c598b` from the role brief: that commit is the role base and it predates this strategy. If this part is refreshed, capture the base again after the newest S9 strategy commit. No Red file, no Green change, no build, and no gate run starts before the capture. S9 plans no amendment re-base, because S9 allows no print kit change. This section embeds no phase SHA.

The kit baseline of row S9-R11 is a different value, and it is fixed: `S6_CLOSE_KIT_SHA` = `ca3c598b22e197c51dde06a0880cf755e9fc4d07`, the commit that closed S6. Measured on 2026-12-13: `git diff --name-only 714893dc ca3c598b` over the print kit paths and the five named kit files lists 0 files, so the kit at `714893dc` and at the S6 close is the same. The value is a past fact, not a phase base.

### What stays the same as S6

- Decision D-S6-1, set A: `seriesName` is the series word, `levelNumber` is a string, and the printed name is `seriesName` + ' ' + `levelNumber`.
- The top risks 1 to 7 of the S6 part, the Thai filter `proof-s5/thai-filter.py` as the first command that touches a package, and the rule that no test file, log, or plan line holds a Thai character.
- Rows R01 to R10 and R12 of the S6 part, restated for each book below as S9-R01 to S9-R10 and S9-R12.
- Gates S6-V01 to S6-V15 as S9-V01 to S9-V15 with the names of the book.
- The 14 lessons per book, the 13 printed steps, the 20 checks P1 to P20, the heavy-run wrapper (one wrapper per command, never nested), the TMPDIR rule (Chrome and Vitest `TMPDIR=/home/daniebo/.cache/tmp`, Ghostscript steps `TMPDIR=/tmp`), and the routing rule.
- The fix-round code stays as it is: the keep container for the step 3 group, the series-matched preface, and the book name join. The S6 tests pin them.
- No mocks. Chrome, Paged.js, Ghostscript, poppler, and the QR decoder are real.

### What differs from S6

1. **No print kit change.** Row S9-R11 is stricter than S6 R11. It allows no file. If a book needs a kit change, that is a new decision of the orchestrator.
2. **The `Adventure` series word.** Six books print the series word `Adventure`. The step names, the keep container, and the template stay the same. The header strip reads `Primary Advantage • Adventure 7.1 • A2-`.
3. **The CEFR text holds a sign.** The packages hold `A1+`, `A2-`, `A2`, and `A2+`. The project holds the package value exactly. The printed level text must hold the sign.
4. **`levelNumber` is the dotted string of the folder** (`6.1`), and not the package field `raLevel` (`6`). A `levelNumber` of `6` prints `Quest 6`. Row S9-R03 and S9-R09 catch it.
5. **Per-book test files and one shared helper.** See the section "Test files".
6. **A one-time Red change in `quest-5-project.test.ts` row R10.** Its working-tree check lists any path under `primary/` outside `primary/quest-5-a1/`. A new project folder, uncommitted, fails it. See task S9.0.
7. **The proof driver is hardcoded for Quest 5.** One Green task of the first book fixes it. See the section "The driver".
8. **Fallback fonts.** The Adventure texts are longer and may hold characters that the Quest 5 text does not hold. A character outside the print fonts gives a fallback face or a tofu box. Gate S9-V05 and the look judge catch it.
9. **The S5 proof covers two lessons only.** See gate S9-V09.

### Decision D-S9-1 (orchestrator, before the first Red): the project folder name

The folder name generator `generateProjectId` in `dashboard/lib/filesystem.ts` keeps the CEFR sign: it gives `quest-6.1-a1+`. The shipped folder `primary/quest-4-a1/` holds `cefrLevel` 'A1-', so the shipped practice drops the sign. The recommendation is to drop the sign: it avoids a `+` or a trailing `-` in a folder name, in a compile URL, and in a shell glob. The project holds the package CEFR value with its sign. The Red file holds the folder name in ONE constant, `PROJECT_ID`. The orchestrator writes the decision in `plan.md` before the first Red starts. If the orchestrator gives no answer, the recommended names stand.

### The per-book table

Facts measured on 2026-12-13 through the Thai filter (0 Thai characters in the output): each book has 14 packages `l01.json` to `l14.json`, `meta.number` 1 to 14 with no gap, `meta.key` `<key>/<n>`, and one `meta.cefrLevel` value. `primary/` holds 6 project folders today and `secondary/` holds `origins-3.1-a1`, so no new folder name clashes. The 10 addresses `https://primary.reading-advantage.com/b/<key>/1` each answered 307 to `https://primary.reading-advantage.com/th/b/<key>/1` (read-only GET, no cookie, first hop only).

| # | Task | Package folder | Project folder | `seriesName` | `levelNumber` | `cefrLevel` | Lessons | `PRINT_BOOKS` key | QR key | Printed name | Delivery file (held) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | S9.1 | quest-6.1 | primary/quest-6.1-a1 | Quest | 6.1 | A1+ | 14 | quest-6.1 | q6-1 | Quest 6.1 | Primary-Advantage-Quest-6.1_PDFX-1a.pdf |
| 2 | S9.2 | quest-6.2 | primary/quest-6.2-a1 | Quest | 6.2 | A1+ | 14 | quest-6.2 | q6-2 | Quest 6.2 | Primary-Advantage-Quest-6.2_PDFX-1a.pdf |
| 3 | S9.3 | adventure-7.1 | primary/adventure-7.1-a2 | Adventure | 7.1 | A2- | 14 | adventure-7.1 | a7-1 | Adventure 7.1 | Primary-Advantage-Adventure-7.1_PDFX-1a.pdf |
| 4 | S9.4 | adventure-7.2 | primary/adventure-7.2-a2 | Adventure | 7.2 | A2- | 14 | adventure-7.2 | a7-2 | Adventure 7.2 | Primary-Advantage-Adventure-7.2_PDFX-1a.pdf |
| 5 | S9.5 | adventure-8.1 | primary/adventure-8.1-a2 | Adventure | 8.1 | A2 | 14 | adventure-8.1 | a8-1 | Adventure 8.1 | Primary-Advantage-Adventure-8.1_PDFX-1a.pdf |
| 6 | S9.6 | adventure-8.2 | primary/adventure-8.2-a2 | Adventure | 8.2 | A2 | 14 | adventure-8.2 | a8-2 | Adventure 8.2 | Primary-Advantage-Adventure-8.2_PDFX-1a.pdf |
| 7 | S9.7 | adventure-8.3 | primary/adventure-8.3-a2 | Adventure | 8.3 | A2 | 14 | adventure-8.3 | a8-3 | Adventure 8.3 | Primary-Advantage-Adventure-8.3_PDFX-1a.pdf |
| 8 | S9.8 | adventure-9.1 | primary/adventure-9.1-a2 | Adventure | 9.1 | A2+ | 14 | adventure-9.1 | a9-1 | Adventure 9.1 | Primary-Advantage-Adventure-9.1_PDFX-1a.pdf |
| 9 | S9.9 | adventure-9.2 | primary/adventure-9.2-a2 | Adventure | 9.2 | A2+ | 14 | adventure-9.2 | a9-2 | Adventure 9.2 | Primary-Advantage-Adventure-9.2_PDFX-1a.pdf |
| 10 | S9.10 | adventure-9.3 | primary/adventure-9.3-a2 | Adventure | 9.3 | A2+ | 14 | adventure-9.3 | a9-3 | Adventure 9.3 | Primary-Advantage-Adventure-9.3_PDFX-1a.pdf |

Common values: `type` 'primary', `look` 'chibi-quest', and no other key (5 keys, as `primary/quest-5-a1/project.json`). `article_url` of lesson n is `https://primary.reading-advantage.com/b/<QR key>/<n>`. The header strip reads `Primary Advantage • <Printed name> • <cefrLevel>`. The PDF title reads `Primary Advantage Workbook - <Printed name>`. A cover file `Primary-Advantage-<Printed name with hyphens>-Cover_PDFX-1a.pdf` already sits in `~/Desktop/print-ready/` for all 10 books. S9 never writes it.

### Tasks before the first Red

**S9.0a (Red, own commit, before the Quest 6.1 Red file).** Change row R10 in `dashboard/__tests__/quest-5-project.test.ts` only. The filter `others` ignores a path that starts with one of the 10 exact S9 folder prefixes (`primary/quest-6.1-a1/` and so on). No other line changes. Any other path under `primary/` still counts. The commit subject is `measure(red): phase S9 row R10 allows the S9 project folders (track_id: primary_v2_look_20261020)`. Mutant M40: an untracked file `primary/zz-stray-a1/x.json` still fails R10. The role restores the repository after M40. Falsification: with the change, R10 fails on a stray folder and passes on a new S9 folder.

**S9.0b (Green of Quest 6.1, driver).** See the section "The driver".

### Test files

**Choice: one file for each book, plus one shared helper.** Files: `dashboard/__tests__/<package folder>-project.test.ts` (for example `quest-6.1-project.test.ts`, `adventure-7.1-project.test.ts`) and the helper `dashboard/__tests__/helpers/book-project-rows.ts`. Each book file is a short config (the values of the table) that calls the helper. Reasons: (a) A single parametrised file stays red until the 10th book, and it keeps the aggregate suite red for the whole phase. One file per book is red only between that book's Red and Green. (b) Each book keeps its own Red log, its own exit codes, and its own mutant proof. (c) The helper holds the rows once, so a row cannot differ between two books. Risk of the helper: one defect hides in all 10 books. Rows S9-R15 and the mutant runs cover it. The Quest 6.1 Red role writes the helper and the first file in one commit. Later Red roles write one config file each. A later change of the helper is a new decision.

The helper is not a test file (no `.test.ts` suffix), so Vitest does not collect it. The helper holds these constants: the 6 old project folders (`origins-2-a0`, `adventures-1.0-a1`, `origins-3.1-a0`, `origins-3.2-a0`, `quest-4-a1`, `quest-5-a1`), the 10 S9 folders, the 6 old `PRINT_BOOKS` entries, and `S6_CLOSE_KIT_SHA`.

### Red rows (for each book, in `<book>-project.test.ts`)

The file reads the project folder, the 14 packages, and the git state. It prints English values, counts, keys, addresses, and digests only. The file and the Red log hold 0 Thai characters. The Red role runs the Thai filter as its first command that touches a package. RED rows fail before Green and pass after Green. PIN rows pass before and after.

| ID | Row (restates) | State | Falsification condition | Mutant |
|---|---|---|---|---|
| S9-R01 (R01) | The folder `PROJECT_ID` and its `project.json` exist. The file holds a JSON object. | RED | The folder or the file is missing, or the file is not an object. | M1 delete the file. |
| S9-R02 (R02) | `listLessons(PROJECT_ID)` gives 14 files. The count equals the number of packages on disk, and 14 is asserted before any order row. The `lesson_number` values read 1 to 14 with no gap and no repeat. Each file name starts with its zero-padded number `01-` to `14-`. | RED | The count is not 14, a number skips or repeats, or a file name prefix differs from its number. | M2 delete one lesson file. M3 add a 15th file. M4 swap two file names. |
| S9-R03 (R03) | `project.json` holds exactly the 5 keys: `seriesName`, `levelNumber`, `cefrLevel`, `type` 'primary', `look` 'chibi-quest', with the table values, as strings. Cross-check against the packages: the 14 packages hold one distinct `meta.cefrLevel`, and it equals the project value. `levelNumber` equals the folder suffix of the package folder (`6.1`) and differs from `raLevel` when `raLevel` has no dot. `seriesName` lower case equals the folder prefix. | RED | A value differs, a number replaces a string, an extra key exists, the package CEFR differs from the project, or `levelNumber` equals `raLevel`. | M5 `look` 'classic'. M6 `levelNumber` as a number. M7 add one key. M41 set `cefrLevel` to the wrong sign (`A1` for `A1+`). |
| S9-R04 (R04) | `projectLook(project.json)` gives 'chibi-quest'. `bookLook(<package folder>)` gives 'chibi-quest'. | RED | Either call gives 'classic' or throws. | M8 `look` 'classic'. |
| S9-R05 (R05) | For n = 1 to 14, the lesson file at position n holds `article_url` `https://primary.reading-advantage.com/b/<QR key>/<n>`. The test reads 14 files before it compares. | RED | One address differs, or a position holds another number or another book key. | M9 change one address to `/b/<QR key>/15`. M42 use the key of another book. |
| S9-R06 (R06) | For each n, `content/primary/<package folder>/l<nn>.json` holds `meta.number` n and `meta.key` `<QR key>/<n>`. The built lesson holds `stableLessonUrl(package)`. The project lesson number equals the package number. | RED | A number, a key, or an address differs. | M10 set one `meta.key` to `<QR key>/9` in a copy. |
| S9-R07 (R07) | Every lesson file parses with `WorkbookLessonSchema`. `project.json` matches `ProjectMetadata`. The row prints booleans only. | RED | The schema rejects a file, or a value has the wrong type. | M11 remove `article_url` from one file. |
| S9-R08 (R08) | Determinism: `buildWorkbookLesson(package, { mediaBase: '/api/files?root=content&path=' })` equals the committed lesson file byte for byte (SHA-256 of `JSON.stringify(x, null, 2) + '\n'`). | RED | One digest pair differs. The row prints two digests only. | M12 change one word in a committed lesson file. |
| S9-R09 (R09) | The printed name equals the table value. Two reads: the join `seriesName` + ' ' + `levelNumber` from `project.json`, and `bookLessons('<registry key>', contentDir).name` (the product function). The product call also gives `level` = `cefrLevel`, `look` 'chibi-quest', and 14 lessons. | RED | The name reads `Quest 6`, `Quest 6.1 6.1`, or any other value. The product call throws or differs. | M13 set `seriesName` to the full name with `levelNumber` set. M43 set `levelNumber` to the package `raLevel`. |
| S9-R10 (R10 changed) | Other projects stay untouched. (a) For each of the 6 old project folders, `git diff --name-only <base> -- primary/<folder>` is empty and `git status --porcelain -- primary/<folder>` is empty. (b) No changed or untracked path under `primary/` sits outside the 6 old folders and the 10 S9 folders. (c) In each of the 9 other S9 folders, `git diff --name-status <base> -- primary/<folder>` shows the status `A` only. The base is `MEASURE_PHASE_BASE_SHA`; when empty, `HEAD`. | PIN | One byte of an old project differs, a path outside the allowed folders exists, or a committed S9 folder of another book is modified or deleted after the base. | M14 add one key to `primary/quest-4-a1/project.json`. M44 edit one file of an earlier S9 book. M40 stray folder. |
| S9-R11 (R11 changed) | The print kit stays unchanged from the S6 close. `git diff --name-only S6_CLOSE_KIT_SHA -- <paths>` is empty (the working tree against the S6 close, so a committed and an uncommitted edit both count). The paths are the six kit paths of S6 R11 and the five named files: `dashboard/lib/document-wrapper/chibi-quest-styles.ts`, `dashboard/templates/primary_template.html`, `dashboard/lib/preface-loader.ts`, `dashboard/app/api/projects/[projectId]/compile/route.ts`, `dashboard/templates/partials/primary/read-the-article.html`. The row asserts that the commit exists and that the 5 files exist before the diff. The allowed list is empty. | PIN | The diff lists any file, the commit does not exist, or a named file is missing. | M38 change one line of each of the five files in turn (five runs). M27 change one line of `dashboard/lib/document-wrapper/styles.ts`. |
| S9-R12 (R12) | The test file, the helper, and the Red run log hold 0 Thai characters (class U+0E00 to U+0E7F). The three files are read first (3 files found). | PIN | One Thai character in a file, or fewer than 3 files read. | none; the row reads the files. |
| S9-R13 (new) | The registry holds the book. `PRINT_BOOKS['<package folder>']` equals `{ project: PROJECT_ID }` with no `name` key. The 6 old entries equal their S6 values (held in the helper). Every key outside the 6 old ones is one of the 10 S9 keys. Every registered S9 key has an existing project folder. | RED | The key is missing or its value differs, an old entry changed, an unknown key exists, or a key has no project folder. | M31 register the key with no project folder. M45 change the value of `quest-5`. M46 add an 11th key. |
| S9-R14 (new) | Every media address resolves. The test walks every string of the 14 lesson files that starts with `/api/files?root=content&path=`. It asserts the count is above 0, then asserts that each path exists under `content/`. | RED | The count is 0, or one referenced file is missing. | M47 change one picture path in a copy of a lesson file to a name that does not exist. |
| S9-R15 (new) | The helper stays pinned. The helper has at most 1 commit (`git log --format=%H -- <helper>` gives 0 or 1 lines, parsed as a labeled count) and, when tracked, `git diff --quiet HEAD -- <helper>` exits 0. | PIN | The helper has 2 commits or an uncommitted edit. | M48 edit one line of the helper (the role restores it). |
| S9-R16 (new) | The book prints no preface. `getPrefaceBySeries(seriesName, cefrLevel)` returns null for the project values. (The A2 text belongs to Quest and the B1 text to Adventure. No S9 book holds a matching series and level.) | RED | The call returns a preface. | M49 set `seriesName` 'Quest' and `cefrLevel` 'A2' in a copy of the Adventure book: the A2 preface is the Quest text, so the series matches and the call returns a preface. (The form 'Adventure' with 'A2' cannot fail the row: the A2 preface is the Quest text, so the call stays null.) |

At the Red run of a book: `RED_TEST_COMMAND` exits 1 with 12 failed rows (R01 to R09, R13, R14, R16) and 4 passed rows (R10, R11, R12, R15), 0 skipped. The Red role states this count in its log. Another count is a defect of the Red file.

### Mutant sets for Green

The Green role shows each mutant failing its named row, with the exit code, and shows `git diff --stat` empty after each restore.

- **Full set (Quest 6.1 and Adventure 7.1):** M1 to M14, M27, M31, M38 (five runs), M40 to M49. The first book of each series word proves the pattern.
- **Short set (the other 8 books):** M2, M6, M9, M10, M12, M13, M14, M31, M38 (one run, the preface loader), M43. Each mutant fails its row.
- M19 to M26 of the fix round do not repeat. The S6 files pin that code.

### Registry change

`dashboard/lib/print/book-lessons.ts` gains exactly one line in `PRINT_BOOKS` for each book: `'<package folder>': { project: '<project folder>' },`. The Green role of that book adds the line. A role never adds a key for a later book. No other line of the file changes. `make-lesson-pdfs.ts` and `export-print-data.ts` build every registered book when they get no book argument. Every S9 command therefore names its book. A no-argument run is a defect.

### The driver

The driver `measure/runs/primary_v2_look_20261020/proof-s5/checks-s6.py` and its helpers hold Quest 5 as literals. It already reads two env names: `S6_GATES` and `S6_LOOK`. The Green role of Quest 6.1 makes this minimal change as its first task, S9.0b. The files sit under `measure/runs`, not in product code.

1. One env name, `S6_BOOK`, default `quest-5`. A table `BOOKS` in `s6lib.py` holds, for each of the 11 books: the project folder, the printed name, the CEFR text, the QR key, and the delivery file name. `s6lib.py` derives `F`, `BOOK`, `DELIV`, `PACKAGES`, and `PROJECT` from it. For `quest-5`, every value equals today's value. For another book, `F` is `~/Desktop/print-ready/primary-v2-look/s9-<package folder>`.
2. `checks-s6.py` literal sites: the `SCOPE` and `SERIES, LEVEL` lines (lines 32 and 33), the two package paths (lines 69 and 242), the three book HTML names (lines 247, 256, 260, 280, 281, 698), the P9 file name filter (line 348), the doubled-name check `Quest 5 5` (line 363: it becomes `<name> <levelNumber>`), the QR address `b/q5/` (line 665), and `OLD_ORPHANS` (line 677: it applies to `quest-5` only). `s6-pipeline.sh` (the folder, the delivery path, the package path, the v02 glob, the v06 key, the v07 folder), `s6-manifest.py` (the title line and the superseded line), and `make-s6-thai-input.py` (the HTML name) take the same table.
3. P10 gains one assertion: each of the 14 lesson start pages holds the chip text `Level <levelNumber>` and `CEFR <cefrLevel>` of the project. The first dotted level number and the first signed CEFR value pass through this code, so the check reads them.
4. Regression proof (falsification of the change): with `S6_BOOK` unset, `python3 -I -B checks-s6.py --check P10` and `--check P20` each print output equal to `s6-gates-f3/run-P10.txt` and `run-P20.txt` (the chip assertion adds lines; the S6 lines stay equal). With `S6_BOOK=quest-6.1` and no build, the same command fails with a missing-file message that names `s9-quest-6.1` and no Quest 5 path. `grep -c -i 'quest-5\|quest 5\|quest5\|q5/\|Quest-5' <driver files>` outside the `BOOKS` table gives 0. `bash -n` on both shell scripts exits 0.
5. The P8 manifest scope for a book is `dashboard`, `:(exclude)dashboard/__tests__`, `content/primary/<package folder>`, and `primary/<project folder>`. Each book writes its own manifest `s9-<package folder>-manifest.txt` and its own gate folder `s9-<package folder>-gates/` (`S6_GATES`).

### Gates after Green (for each book)

Commands run under the heavy-run wrapper, one wrapper per command. `<F>` is the working folder `~/Desktop/print-ready/primary-v2-look/s9-<package folder>`. `<D>` is the delivery path `~/Desktop/print-ready/<Delivery file>`. Every command names its book. The pass and falsification conditions of S6 apply, with the differences in the last column.

| ID | Gate (command) | Pass condition | Falsification condition |
|---|---|---|---|
| S9-V01 | `make-book-pdf.ts <project folder> --out <F>/<project folder>.pdf` | exit 0; the line reads `done <project folder>`; 14 lessons; 210 x 285 mm within 2 pt; no Type 3; every font embedded; the page count is recorded, not pinned | a compile error, a wrong size, a Type 3 face, a font not embedded, or a lesson count other than 14 |
| S9-V02 | `build-workbook-json.ts ../content/primary/<package folder>/l<nn>.json --media-base '/api/files?root=content&path=' --out <tmp>/l<nn>.json` for 14 packages, then `cmp` with the committed file | 14 of 14 byte-equal; the temp folder sits outside the repository | one file differs, or a run writes into the repository |
| S9-V03 | `make-pdfx.ts <F>/<project folder>.pdf --out <D> --keep-fonts` (TMPDIR=/tmp) | exit 0; `All checks pass.`; PDF/X-1a marker, output intent, PDF 1.3, TrimBox, no RGB image, no soft mask | any FAIL line, a non-zero exit, or no `All checks pass.` |
| S9-V04 | `make-pdfx.ts <D> --check` (TMPDIR=/tmp) | exit 0 and `All checks pass.` on the delivered file | the delivered file is the Chrome PDF, an older file, or fails a check |
| S9-V05 | `pdffonts <D>`, and a census of the non-ASCII, non-Thai characters of the book text (the driver lists each character with its page numbers) | every face embedded; no Type 3; the face names equal the 7-face set of the Quest 5 delivered file (names without the subset prefix); each census character that the Quest 5 book does not hold is listed with its pages for the judge | one face not embedded, a Type 3 face, a face outside the 7-face set (a fallback face), or a census character with no page number |
| S9-V06 | `make-lesson-pdfs.ts <package folder> --out <F>/lessons` under the lock | exit 0; 14 `done` lines and no `FAIL`; each file A4; every font embedded; no Type 3; `Answer Key` on the last page of each | a FAIL line, a count below 14, a last page without `Answer Key`, or a file for another book in the folder |
| S9-V07 | `make-pdfx.ts <file> --out <file>-pdfx1a.pdf --keep-fonts` then `--check`, for each of 14 files | 28 of 28 commands exit 0 with `All checks pass.` | any non-zero exit or a check without the pass line |
| S9-V08 | `checks-s6.py` with `S6_BOOK=<package folder>`: P1 to P21 at book scale (the fix round 2 added P21) | every check exits 0; the record reads `checks run 21, failures 0`; P11 finds the hero of every lesson; P17 reads `same_page True` for 14 of 14 lessons; P10 holds the printed name, the PDF title, and the 14 chips | one check exits non-zero, a P11 line that misses a hero, or one `same_page False` |
| S9-V09 | The page map of the book (the page on which each of the 13 steps starts, for each lesson, counted from the first page of the lesson) | see the section "Gate S9-V09" | see that section |
| S9-V10 | The look judge, every page, with numbers | see the section "The look judge" | see that section |
| S9-V11 | The 3 QR scans: the pages of lessons 1, 8, and 14 at 300 dpi, decoded with jsqr | 3 of 3 decode; each payload equals the `article_url` of that lesson (`https://primary.reading-advantage.com/b/<QR key>/<n>`) | a code that does not decode, or a payload of another lesson or book |
| S9-V12 | The 3 live address reads (read-only public GET, no cookie, no auth header) of the 3 scanned addresses | each answers 307 to `https://primary.reading-advantage.com/th/b/<QR key>/<n>`, then 200 with the title `Primary Advantage` | a 404, a 500, a sign-in page, or another final path |
| S9-V13 | Delivery identity. The SHA-256 of `<D>` equals the manifest value. The file name holds no date. The print folder holds no second interior file of this book. Cross-book proof: the Quest 5 file digest equals `b2f2f26dc9c5a4546ff7bbae0f36c88c449b64ff10df3ac76682fd7e991ebec0`, each earlier S9 file equals its manifest, and the cover file of this book has the same digest before and after the build. No other file of `~/Desktop/print-ready/` changed. | all digests match; the name reads exactly as the table | a Chrome PDF at the path, an older file, a second interior file, an earlier held file that changed, or a cover file that changed |
| S9-V14 | The delivery stays held: no print order, no spend, no deploy, no database write; the plan line and the PM message carry no date | no spend record, no deploy record, no dated delivery line | a dated line or a print order record |
| S9-V15 | The book checks of the fix round: the book HTML holds 0 `section-preface` sections and 14 keep containers (one for each lesson); the step 3 header shares its page with the hero or paragraph 1 in 14 of 14 lessons | 0 prefaces; 14 containers; 14 of 14 same page | a preface section, a lesson without a container, or a header alone on a page |

`OLD_ORPHANS` (the five Quest 5 pages) does not apply to the 10 books. The page count of each book is recorded in its manifest and no check pins it.

#### Gate S9-V09: the page map

The S5 proofs exist for two lessons only: `~/Desktop/print-ready/primary-v2-look/proof-s5-r11/quest5-l01.pdf` (Quest 5 lesson 1, 14 pages) and `adventure92-l09.pdf` (Adventure 9.2 lesson 9, the longest Adventure 9 lesson, 16 pages). Fact checked on 2026-12-13: the Adventure 9.2 proof holds lesson 9, not lesson 1. The Quest 5 comparison ran in S6. S9 uses these comparisons:

- **Adventure 9.2 only (S9.9):** the driver compares the page map of lesson 9 in the book with the map of `adventure92-l09.pdf`, counted from the first page of lesson 9, as S6-V09 does for Quest 5. The same 13 steps start on the same page numbers. Only the first page may differ, because the proof has no header strip. A moved step is reported, and the role never changes the proof map to fit.
- **The other 9 books (no proof exists):** the comparison is the rule set that a layout drift would break. The 13 steps stand in the S4.1 order in all 14 lessons (P3). The relations P17 to P20 hold in all 14 lessons (and not only lesson 1). The hero width of P14 holds. The driver writes the map table of the book (14 lessons, 13 steps) into the manifest folder as the baseline of the book. It pins no absolute page number. The orchestrator may order an S5-style proof for a book. S9 does not.
- Falsification: a step out of order, a relation that fails in any lesson, a hero off by more than 1 mm, or (Adventure 9.2) a step on another page than in the proof.

### The look judge (for each book)

A Claude route, because the pages hold Thai text. The judge follows the S6-V10 method: the contact sheets of every page, montages, 150 dpi crops of flagged pages, and machine checks on all pages (blank space below the last element, the text layer, QR decode, picture presence, and the ToC target of each lesson). The page-seen table covers every page. The judge writes the page count, the pages looked at, the pages with findings, the blocking findings, and the worst pages with numbers.

**The white space rule (S6 decision, orchestrator 2026-12-13).** White space before the step 3 group is the accepted price of the keep container. The 35 percent bar is NOT a blocking rule. The judge reports each page with blank space over 35 percent as a nonblocking note with its number (percent of the page height and the page number). A page that is blank for a reason other than a section end or the keep container is also a note with its number. The PM or Daniel may order another layout later.

**The blocking list (S6):**

- a step header or a QR box alone at a page foot, with its content on the next page;
- a missing picture, a placeholder picture, or a picture cut by the page edge;
- clipped text or overlapping elements;
- a tofu box or a fallback glyph (the judge zooms on every census page of gate S9-V05);
- a wrong series word, a wrong level number, or a wrong CEFR text in the front matter, the header strip, the chips, or the certificate;
- a missing or unreadable QR code, or a QR code of another lesson;
- a wrong ToC target (the ToC page number differs from the lesson start page; the machine check reads 14 of 14);
- an empty page, a step out of order, a missing answer key, or a preface page.

Nonblocking notes: white space over 35 percent, the ToC with no line for the glossary, the answer key, the spelling practice, and the certificate (S6 note N5), the white band at the top and bottom of the title page (N3), and pages that equal the S5 proofs. The gate passes when every page was looked at and 0 blocking findings stand. A page with no tile in the contact sheet fails the gate before the judge reads it.

### The Thai-lines step (for each book)

A Claude route. The Thai line of the book that is not in the app packages is the heading `Full Article Translation (Thai / ...)`. It lives in the template (`dashboard/templates/primary_template.html`, line 1556) and it prints once for each lesson. The template is unchanged, so the line is already known and its page is already made: `/home/daniebo/Desktop/handoff/quest-5-thai-lines-2026-12-13/Quest-5-thai-lines.pdf`. For each book, the role takes the book HTML and the Thai fields of the 14 packages of the book. It lists the Thai text nodes of the book HTML that no package holds and that differ (exact string) from that one heading. A page for the book is needed only if the list holds at least 1 new line. The role then writes one page for that book, and the PM uploads it to Drive. If the list is empty, one shared page serves all 10 books, and the role writes no new page. The role records the count of nodes read, the count held by the packages, the count equal to the known heading, and the count of new lines. The build and the delivery do not wait on this step. The role writes no Thai into the repository.

Falsification: a new Thai line (for example, a series text that only an Adventure book prints) appears in the count of new lines and forces a page. A role that reads the PDF text layer instead of the book HTML drops tone marks, so the step reads the book HTML.

### Order, parallelism, and routing

1. **One book at a time.** The heavy builds take the lock. The order is the plan order: Quest 6.1, Quest 6.2, Adventure 7.1, 7.2, 8.1, 8.2, 8.3, 9.1, 9.2, 9.3. A book starts when the previous book is delivered held. The look judge and the Thai-lines step of book n may overlap the Red of book n+1, if each role commits with an explicit path list and the builds keep the lock. The default is no overlap. The PM may reorder the books.
2. **The first book fixes the driver and the pattern.** Quest 6.1 goes first: it carries S9.0a, the helper, and S9.0b. After its judge pass the later books repeat the steps with no strategy refresh. If the first book finds a defect in the pattern, the orchestrator refreshes this part first.
3. **The steps of each book:** Red (the config file; the helper in the first book); Green A (the project folder from the 14 packages with `build-workbook-json.ts`, the 5-key `project.json` by hand, and the registry line; the mutants; GREEN_TEST_COMMAND, PROJECT_LINT, PROJECT_CHECKS); Green B (the build and the gates S9-V01 to S9-V09 and S9-V11 to S9-V15; the manifest); the look judge (S9-V10); the Thai-lines step; the plan line. A Green role commits the project folder before it runs `PROJECT_TESTS`, so the working tree is clean for the other tests.
4. **Heavy-run and TMPDIR.** One wrapper for each heavy command. Chrome and Vitest `TMPDIR=/home/daniebo/.cache/tmp`. Every Ghostscript step `TMPDIR=/tmp`. One writer at a time. A long build runs detached with `setsid nohup`, as S6 did, and the role reads its stage log.
5. **Routing.** Each role takes the exact `ra-quota pick` route for its role. Red and Green sit in different families: `ra-quota pick red --not-family <green family>` and `ra-quota pick green --not-family <red family>`. The look judge and the Thai-lines step pick a `claude-agent/*` route. The orchestrator records each route. No role dispatches another role. A build session never starts a subagent. A role never runs `opencode` or `openchamber` in a shell.
6. **Disk.** The working folder of a book holds the Chrome PDF, 28 lesson files, and rasters. The judge may delete its rasters under `~/.cache/s9-<package folder>-look` after its pass. No PDF and no PNG is committed.

### Commands for each book

```bash
RED_TEST_COMMAND='set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/<package folder>-project.test.ts'
GREEN_TEST_COMMAND='set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/<package folder>-project.test.ts __tests__/quest-5-project.test.ts <the project test files of the earlier S9 books>'
PROJECT_LINT='set -o pipefail; cd dashboard && npx eslint lib/print/book-lessons.ts __tests__/<package folder>-project.test.ts __tests__/helpers/book-project-rows.ts __tests__/quest-5-project.test.ts --no-error-on-unmatched-pattern'
PROJECT_CHECKS='set -o pipefail; cd dashboard && npx tsc --noEmit'
PROJECT_TESTS='set -o pipefail; cd dashboard && CI=true npx vitest run --exclude __tests__/storytime-unit2-sound-stage.test.ts'
```

Every command runs with the TMPDIR above, inside ONE heavy-run wrapper. In a Red or Green inner loop, `npx vitest run --changed <role_base_sha>` is allowed (AGENTS.md). The gates keep the full commands. The S6 files `quest-5-fix-r1.test.ts` (row R23 renders 5 lesson PDFs) and the other S6 files stay in `PROJECT_TESTS`. For S9 runs, `MEASURE_PHASE_BASE_SHA` holds the S9 base. Rows R11 and R30 of the S6 files pass, because no kit file and no hash fixture changes.

### Intentionally-red aggregate suite

The earlier recorded failures of other tracks stay recorded as in the S6 part (`__tests__/constants.test.ts` 'includes Adventures 1.0 as a primary workbook option', and `__tests__/origins-thai-support.test.ts` cases origins-2-a0 and origins-3.1-a0), and the exclude of `__tests__/storytime-unit2-sound-stage.test.ts` stays. Do not fix them in S9. Any other failure fails the gate. Between the Red commit and the Green commit of one book, the aggregate holds exactly 1 intentional red file: the new Red file with 12 failed rows. Between books, the aggregate holds none of this phase. The one-time S9.0a change keeps `quest-5-project.test.ts` green while a new S9 folder sits in the working tree.

### Fixtures, mocks, and live-behavior proof

- Fixture A: the project folder of the book with its `project.json` and 14 lesson files. Fixture B: the 14 packages of the book (filtered before the first read). Fixture C: the 6 old project folders and the git state of `primary/`. Fixture D: the S5 proof of Adventure 9.2 lesson 9 (S9.9 only). Fixture E: the 3 QR pages at 300 dpi. Fixture F: the Quest 5 delivered file and the cover file of the book, for the digest checks of S9-V13.
- Mocks: none.
- Live-behavior proof: yes. The book PDF, the PDF/X file, the 14 lesson PDFs, the rasters, and the live address reads are the proof. Rows S9-R01 to S9-R08 and S9-R10 to S9-R16 are artifact tests (S9-R09 and S9-R13 call a product function). Do not record an artifact row as live proof. Only the look judge and the live address reads judge what a person sees.

### Architecture guardrails and changed-contract risks

- `PRINT_BOOKS` gains one key for each book (a changed contract). S9-R13 covers the value, the old entries, the unknown keys, and the project folder. No-argument runs of `make-lesson-pdfs.ts` and `export-print-data.ts` build every registered book. S9-V06 names the book.
- `bookLook` and `CHIBI_QUEST_BOOKS` in `dashboard/lib/look.ts` already hold the 10 folders. S9 does not change `look.ts`. The project look comes from `project.json`.
- The print kit stays unchanged (S9-R11). No S7 handoff is due, because no kit file changes.
- `listLessons` sorts by display name. The file names start with the zero-padded lesson number (S9-R02).
- `stableLessonUrl` builds the QR address from `meta.key`. The packages hold `<QR key>/<n>`. A key typo changes every QR code of the book (S9-R05, S9-R06, S9-V11).
- The compile route picks the preface by series and level. S9-R16 and S9-V15 pin 0 prefaces.
- `dashboard/lib/teacher-manual/` stays pinned. The classic goldens stay byte-identical. S9 rebuilds no classic book.

### Review gate applicability

- **Review A, correctness: does not apply to S9 as a phase.** S9 adds data, one registry line for each book, and one test file for each book. It adds no print kit code. The rows R01 to R16 and the mutants cover each data rule. The look judge covers what a person sees. Trigger: if any S9 role proposes a change in a file outside `primary/<project>/`, `dashboard/lib/print/book-lessons.ts`, the book test file, the helper, `quest-5-project.test.ts` row R10, or `measure/runs/`, the orchestrator refreshes this part, and Review A then applies to that change.
- **Review B, security: does not apply.** S9 adds no input path, route, authentication, secret, or user data. The only network call is the read-only public GET of S9-V12, with no cookie and no auth header. The gates write to the repository and the local print folder only.
- **Review C, route or CLI contract: does not apply.** No route, flag, or option changes.
- **Adversarial testing: does not apply as a separate round.** S9 adds no logic. The mutant sets are the adversarial coverage. If the orchestrator wants a round, the lightest honest scope is the mutant list, report-only, with no new code.
- **UX and API review: the API side does not apply. The UX side is the look judge (S9-V10) for each book.**
- **Browser review: does not apply.** No dev route serves the book. The visual proof is the printed raster and the contact sheet.

### What is NOT tested

- The classic golden files and the shipped classic books are not rebuilt. Their identity rests on S9-R10 and S9-R11.
- The 14 lesson PDFs of a book get the mechanical checks only (A4, fonts, answer key, PDF/X). The judge looks at the book.
- The Thai text is not checked for correctness. Daniel checks the Thai. The Thai-lines step collects the lines that are not live.
- No absolute page number of a book is pinned, except Adventure 9.2 lesson 9 against its proof.
- The article text, the pictures, and the audio are content of the injector track. S9 checks that they exist (S9-R14, P11) and that they match the packages (S9-R08). It does not judge their wording or art.
- The covers are out of S9. The PM decides which cover file goes to the printer.
- The monorepo print kit (S7) is not touched. The live address answers are read, not tested for content beyond the title.
- The spend, the print order, and the release of every file are out of S9. Every file stays held with no date.
- The recorded facts of the 10 live addresses are the first hop only. The second hop is read at gate S9-V12.

### Anti-pattern coverage and falsification

A1 and A8 are retired. A2 to A10 are active. A11 is reserved. Every defense names a row or a gate and has a falsification condition.

| Anti-pattern | Defense in S9 | Falsification condition |
|---|---|---|
| A1, A8 | Retired. | not applicable |
| A2, consent-blind publish gate | Not applicable: S9 publishes nothing, writes no database row, and holds every file. S9-V13 checks the right file at the path. S9-V14 checks that nothing was spent or released. | A spend record, a publish record, or a file at a delivery path that the manifest does not name fails S9-V13 or S9-V14. |
| A3, digit-only as a labeled count | Counts are exact list lengths (`expect(files.length).toBe(14)`), a labeled `Pages:` parse of `pdfinfo`, and the labeled count of `git log` lines in S9-R15. No bare digit regex. | A date or a year passes a bare digit regex. The labeled parse fails on a wrong count. |
| A4, vacuous-pass on nothing-done | S9-R02 asserts 14 files before the order rows. S9-R05 reads 14 files first. S9-R14 asserts a count above 0 before the existence rows. S9-R11 asserts that the commit and the 5 files exist before the diff. S9-R12 asserts 3 files read. P3 finds the 13 names before the absence rows. | An empty project passes the address rows and fails S9-R02. A missing kit file passes an empty diff and fails the existence assertion. |
| A5, false-claim text versus test reality | The log holds the real exit code of every command. The Red log states 12 failed and 4 passed. The words `all checks pass` appear only when every gate exits 0. | Red exits 0 before Green, a different failed count, or a recorded non-zero exit with a pass claim. |
| A6, registry-note overstatement | Each delivery line reads `held, no date`. No `print-ready` claim stands before every gate and the judge pass. The page count is a measured value. | A `print-ready` claim while a gate fails or a blocker stands. |
| A7, over-broad filter swallowing real hits | The Thai filter uses the class U+0E00 to U+0E7F and the keys `th` and `*_th`. The Thai-lines step compares exact strings and reads the book HTML. The S9-V05 census lists every character that the Quest 5 book does not hold. | A filter that drops a line holding an English word hides a Thai line. The exact-string count still finds it. |
| A9, pre-existing test references archived track paths | The test files and the helper name live paths only. A static check resolves each `measure/tracks/<id>` reference and fails when the id lives in `measure/archive/`. | A reference to `measure/archive/<id>` fails the check. |
| A10, generated-facts drift after structural change | The manifest of each book records HEAD, the digests of the 14 packages, the project files, the book PDF, and the contact sheet, and P8 compares them over the render scope. S9-V13 compares the delivered files with the manifests. S9-R08 and S9-V02 compare the committed lessons with a fresh build. The driver table `BOOKS` is checked against the packages by S9-R03 and S9-R05. | A build from a stale package, an edited project file, a delivered file that no manifest names, or a driver value that differs from the package fails P8, S9-V13, or a row. |

### Handoff to the orchestrator

1. Capture the immutable `phase_base_sha` at the S9 strategy commit, before any Red starts. Export it as `MEASURE_PHASE_BASE_SHA`.
2. Decide D-S9-1 (the project folder names) and write it in `plan.md`. The recommended names are in the table.
3. Assign S9.0a (the R10 change in `quest-5-project.test.ts`) to a Red role as the first commit of S9.
4. Assign the Red role of Quest 6.1: the helper and `quest-6.1-project.test.ts`. The Red result is 12 failed and 4 passed. Assign the Green role from another family: the project folder, the registry line, and the full mutant set. Assign the build role: S9.0b (the driver) and the gates S9-V01 to S9-V09 and S9-V11 to S9-V15. Assign the look judge and the Thai-lines step to Claude routes.
5. Repeat for each later book in the table order, one book at a time, with the short mutant set (the full set again for Adventure 7.1).
6. Record each delivery file, its digest, and its page count in the manifest. Every file stays held with no date.
7. Send no commit id to the monorepo session: S9 changes no kit file. Facts changed: none.

Skip Review A, B, C, the separate adversarial round, and the browser review, for the reasons above. Do not fix the recorded `PROJECT_TESTS` failures. Do not stage the files of other tracks under `measure/runs/`. No push of a role, no amend, no reset.

## Phase S9: fix round 1 (the lesson header badge fit)

*Added on 2026-12-13, after the Quest 6.2 build (Green B). The part "Phase S9: Interiors of the other 10 Primary books" says that S9 changes no kit file. This part changes one kit file, so that rule holds for the rest of S9 only through this round.*

### The defect

The Level badge and the CEFR badge of the lesson header print on two lines when the lesson title is long. The badge row is a flex item of the lesson header. The row shrinks with the title, so each badge box becomes narrower than its text and the value drops to the next line. Quest 6.2, lesson 2, "The Three Goats and the Bridge", prints "Level" over "6" and "CEFR" over "A1+". The row P10 of the driver reads the chip text of the first page of each lesson. It reads 13 of 14 chips at HEAD. The pages of Quest 5 and of Quest 6.1 hold no wrapped badge, so the defect starts with the longer titles.

The fix keeps the badge row at its natural width in the chibi-quest look. The row then does not shrink, and the title column takes the space that the row no longer takes. The classic print stays unchanged, because the rule sits in the chibi-quest CSS block.

### The rows

| Row | What the test asserts | Kind | It fails when | Mutant |
| R17 | The chibi-quest CSS holds a scoped rule for `.look-chibi-quest .level-badges` that declares `flex-shrink: 0` or `flex: none`, and a scoped rule for `.look-chibi-quest .badge` that declares `white-space: nowrap`. The test reads the CSS text only, as `chibi-quest-picture-keep.test.ts` reads it today. | RED | The badge row rule is missing, sits outside the chibi-quest scope, or the badge text may wrap. | M50: remove the `flex-shrink: 0` from the badge row rule. M51: remove the `white-space: nowrap` from the badge rule. |
| R18 | The classic print holds no badge row rule with `flex-shrink` and no badge rule with `white-space: nowrap`. The test reads the primary template with its partials and `dashboard/lib/document-wrapper/styles.ts`. | PIN | One classic rule holds one of the two declarations. | none; the row reads the two files. |

### The gates

1. The Green test command runs the new test file `dashboard/__tests__/chibi-quest-badge-fit.test.ts`. It fails at the Red base and passes at the Green head.
2. The build of Quest 6.2 runs again after the fix: the pipeline stages html to v07, the look inputs, the manifest, the 20 checks, V09, V11, V12, and V15. The row P10 reads 14 of 14 chips.
3. Quest 5 and Quest 6.1 run again, because the kit file sits in the render scope of their row P8. The page images of each book must be equal to the images of the judged build, page for page. The judges of both books keep their result.
4. The manifest of each of the three books is rewritten at the new head.
5. The commit id of the kit file goes to the monorepo session through the PM, as task S6.F6 did.

### The decisions

D-S9-4 (the fix now): the defect is fixed before the next book is built. A later fix would rebuild all ten books. The cost is the rebuild of Quest 5 and of Quest 6.1, whose pages do not change.

D-S9-5 (the scope): one kit file changes: `dashboard/lib/document-wrapper/chibi-quest-styles.ts`. The classic golden stays byte-identical. No other kit file changes. The file `dashboard/lib/print/book-lessons.ts` does not change.

### The pin rows of the shared helper

Row S9-R11 of `dashboard/__tests__/helpers/book-project-rows.ts` held the whole print kit at its bytes from the close of phase S6. The fix round 1 changes one kit file, so the row now holds every other kit file at its bytes and names the badge lines of the one file that the round may change. Row S9-R15 held the helper at one commit. The helper now has a second commit, the one that updated rows R11 and R15, so the row holds the helper at two commits.

D-S9-6 (the pin rows): the fix round 1 updates the two pin rows of the shared helper in one commit. The commit changes no expectation of a RED row. Row R17 of the new badge test file still fails at the base and still passes at the Green head.

D-S9-7 (the kit file): the row names the badge lines, so a later round that changes another kit rule fails the row and needs a new decision. The row allows no change to the template, to the preface loader, to the compile route, and to the article partial.

## Phase S9: fix round 2 (the table of contents drops a lesson)

*Added on 2026-12-13, after the part "Phase S9: fix round 1" and its pin-row amendment. The look judge of Quest 6.2 (file `look-judge-s9-quest-6.2-14b295a6.json`, finding B1) found that the book table of contents prints 13 of 14 lessons. This part states the proved cause, the fix, the rows, and the gates. Round 1 already rebuilt the three books at `160dc453`. Round 2 needs one more rebuild. The look judge runs once, after it.*

**Risk classification: high.** The fix changes the CSS of the shared chibi-quest print kit. It moves the table of contents of 9 of the 10 S9 books to two pages, so their page count and every page number grow by one. It also changes the shared test helper for the third time. A wrong value loses an entry again, or it pushes a short book to two pages. The classic print, the Quest 5 pages, and the Quest 6.1 pages must stay equal. Every delivery file stays held, with no date, no spend, and no deploy.

**phase_base_sha capture point (fix round 2).** The strategy commit has the subject `measure(strategy): phase S9 fix round 2 the table of contents (track_id: primary_v2_look_20261020)`. Immediately after that commit lands, the orchestrator runs `git rev-parse HEAD` once. The value is `fix2_base_sha`. It is immutable. The orchestrator exports it as `MEASURE_FIX2_BASE_SHA` for the Red role, the Green role, and the rebuild role. The Red role takes it as its `role_base_sha`. The Green role and the rebuild role take the HEAD at their start as `role_base_sha` and name `fix2_base_sha` in their logs. This value does not replace `MEASURE_PHASE_BASE_SHA` (the S9 phase base `eec618ea`). It does not replace `d23171ba`, the value that the S9 gates give to the Quest 5 tests (decision D-S9-3). No Red file, no Green change, no build, and no gate run starts before the capture. This part embeds no SHA of a later commit. The round 1 Green commit `160dc453` and the round 1 helper commit `d631170d` are older than this part, so they are inputs and not bases.

### The defect

The table of contents on page 2 of the Quest 6.2 book prints 13 of 14 lessons. Lesson 14, "A Stamp for Aunt Sue" (start page 203), has no line. The book HTML holds the entry. The Chrome book PDF and the delivered PDF/X file do not print it. No overflow page exists. Quest 5 and Quest 6.1 print 14 of 14. No check of the proof driver counts the table of contents lines, so the 20 checks and gate S9-V15 passed.

### The cause (proved, read-only)

Paged.js decides what fits on the table of contents page before the lesson style sheet is part of the document. The page then grows, and Paged.js never lays out a finished page again.

1. Each lesson holds its own `<style>` element inside the lesson content. Paged.js moves the body into a template before it collects the style sheets (`wrapContent`, line 82, and `removeStyles`, line 102, of `node_modules/pagedjs/src/polyfill/previewer.js`; `preview` calls them in that order at lines 141 and 145). It therefore does not collect those blocks. They join the document when it lays out the first lesson page, which is page 4. The table of contents is page 2.
2. Measured on the real book HTML `quest-6.2-a1.local.html`, with a handler on `afterPageLayout`. At the end of the layout of page 2, the document holds 5 style sheets. The `body` has `line-height: normal`. The page holds 14 of 14 entries inside the page area. At the end, the document holds 6 style sheets. The `body` has `line-height: 26.4px` in print. The page holds 13 of 14 entries inside the area.
3. Computed styles of the table of contents, layout time to the end: `line-height` normal to 26.4 px; the heading `h2.section-header` margin-top 22.1 px to 0, margin-bottom 30 px to 16 px, height 50 px to 62 px; the list `ul.toc-list` margins 16 px to 0; one two-line entry 40 px to 52.8 px. The list grows from 678 px to 861 px. The lesson sheet holds `* { margin: 0; padding: 0 }`, `.section-header { margin-bottom: 16px }`, and, in `@media print`, `body { line-height: 1.65 }`.
4. The extra height pushes the last entry into a second column of the page content box. The PDF clips that column. The DOM keeps all 14 entries, as the judge saw in the book HTML.
5. A second, smaller cause: the page number of an entry is `target-counter(attr(href), page)`. Paged.js fills it in after the target page exists. At layout time it reads `0`, one digit, 9.8 px wide. The final number has 1 to 3 digits, up to 27.5 px. A few entries then wrap one line more. The measured growth is 6.6 mm for each extra line: at most 3 lines (19.8 mm) in Quest 5, which is far from the page limit, and 2 lines (13.2 mm) in Adventure 8.3, which is near it.

Proof that the method is sound. (a) A stub of the front matter (the real head, title page, table of contents, and tracker of the book HTML, plus 14 stub lessons that hold the lesson `<style>` and pad pages to the real start pages) gives a page 2 raster that equals page 2 of the delivered Chrome PDF byte for byte, in 3 of 3 books (Quest 5, 6.1, 6.2; sha256 of the 100 dpi raster). (b) A full layout of each existing book HTML with no change reproduces the delivered Chrome PDF on every page: 227 of 227, 238 of 238, and 239 of 239 pages (sha256 of each 60 dpi page raster). The comparison method is therefore valid and the layout is deterministic.

### What the experiment measured

Eleven books, the stub method of point (a), with the table of contents lines built from the packages (English `title`, `genre`, `textType` only). The page numbers of the Adventure books are the Quest 6.2 numbers. The worst-digit scenario (every number has 3 digits) gives the same failing set. Columns: entries printed today; entries per table of contents page with the three pins only; entries per page with the pins and the 17 mm guard.

| Book | Printed today (of 14) | Three pins only | Three pins and guard |
|---|---|---|---|
| Quest 5 | 14 | 14 | 14 (1 page) |
| Quest 6.1 | 14 | 14 | 14 (1 page) |
| Quest 6.2 | 13 | 13 + 1 | 12 + 2 |
| Adventure 7.1 | 13 | 13 + 1 | 12 + 2 |
| Adventure 7.2 | 14 | 14 | 13 + 1 |
| Adventure 8.1 | 14 | 14 | 13 + 1 |
| Adventure 8.2 | 13 | 13 + 1 | 12 + 2 |
| Adventure 8.3 | 13 | **13 of 14 (loses one)** | 13 + 1 |
| Adventure 9.1 | 12 | 12 + 2 | 11 + 3 |
| Adventure 9.2 | 13 | 13 + 1 | 11 + 3 |
| Adventure 9.3 | 14 | 14 | 12 + 2 |

The three pins alone leave Adventure 8.3 at 13 of 14 (cause 5). The guard closes that case. The real book HTML of Quest 6.2 with the pins and the 17 mm guard prints 240 pages, 12 + 2 entries on pages 2 and 3, the tracker on page 4, and 14 of 14 entry numbers equal to the lesson start pages (5 to 204).

### The fix

One block in `dashboard/lib/document-wrapper/chibi-quest-styles.ts`. Green places it right after the rule `.look-chibi-quest h2.section-header`. The comment is ONE line that holds the words `table of contents` and none of the words that `chibi-quest-kit.test.ts` bans in the whole CSS text (gradient, opacity, dotted, dashed, transparent, shadow).

```css
/* The table of contents is paged before the lesson style sheet joins the document: pin the values that sheet sets later, and keep a guard for page numbers that grow. */
.look-chibi-quest .section-toc { line-height: 1.65; }
.look-chibi-quest .section-toc h2.section-header { margin-top: 0; margin-bottom: 16px; }
.look-chibi-quest .section-toc ul.toc-list { margin: 0; padding-bottom: 17mm; }
```

The first value equals the print line height of the lesson sheet. The two margins equal the final values of that sheet. The guard does not absorb growth. It moves the split point up, so that a long list divides at layout time, before the page numbers grow.

The safe window of the guard is narrow. It was measured on the 22 scenarios (11 books, two digit scenarios) with the stub, and on the 3 real books for 17 mm. The values 14, 15, 16, 17, 18, 19, and 20 mm pass all of them. A guard of 12 mm fails Adventure 8.1 in the worst-digit scenario. A guard of 22 mm fails Quest 6.1 in that scenario. A guard of 28 mm fails Quest 5 in both. The lower limit follows from the shortest Adventure list (Adventure 8.1, 228.3 mm at layout): it splits only when the guard is above 13.5 mm. The upper limit follows from Quest 6.1 (215.1 mm at layout, 221.7 mm in the worst-digit scenario): the guard must leave it on one page. The value is 17 mm, the middle of the window.

The list height at layout time does not depend on the page numbers. It is known from the package text. Only Quest 5 (195.2 mm) and Quest 6.1 (215.1 mm) stay below 224.8 mm, which is the one-page limit with the guard. The Adventure lists are 228.3 mm or more, so each one splits at layout time. A book with a list height from about 205 mm to 225 mm and a growth of more than a few millimetres can still lose an entry. No S9 book is there. Quest 6.1 is, with growth 0 in the real build. The screen preview of the table of contents uses line height 1.65 and not 1.85. The print is the product.

Rejected, with the measured reason:

- A reserved number width (`min-width: 3ch` on `a::after`) gives layout equal to final in all 22 scenarios. It changes page 2 of Quest 5 (20 691 pixels differ at 100 dpi) and of Quest 6.1 (92 262 pixels; two more entries wrap). The brief forbids that change. It stays as fallback D-S9-12.
- A guard that is a pseudo-element (`ul::after`) or padding on the last entry fails in the stub: Adventure 8.3 still loses an entry.
- A guard outside 14 to 20 mm fails a book in the stub (12 mm: Adventure 8.1; 22 mm: Quest 6.1; 28 mm: Quest 5).
- Moving the lesson style sheet into the document head is the structural fix. It changes the shared wrapper and the classic print. It is out of scope.
- Shorter titles are a content change. They are out of scope.

### Red rows for `dashboard/__tests__/chibi-quest-toc-fit.test.ts`

The file reads the CSS text as `chibi-quest-picture-keep.test.ts` does. A rule counts only when its selector list holds the exact selector. A longer selector that starts with it does not count. The file holds no Thai literal and prints English values, counts, and digests only. Rows R19 to R21 and R24 read text. Rows R22 and R23 lay out real pages in system Chrome and are live behavior tests.

| ID | Row | State | Falsification condition | Mutant |
|---|---|---|---|---|
| R19 | The chibi-quest CSS holds the rule `.look-chibi-quest .section-toc` with a unitless `line-height`. The value equals the `line-height` of the `body` rule inside the `@media print` block of `dashboard/templates/primary_template.html` (today 1.65, line 1384). The test reads the value from the template. | RED | The rule is missing, sits on a longer selector, has no `line-height`, or the value differs from the template value. | M52: delete the `line-height` (9 R22 cases fail). M53: set it to `1.85`. M54: in the template, set the print body `line-height` to `1.5`. |
| R20 | The rule `.look-chibi-quest .section-toc h2.section-header` declares `margin-top` of `0` and a `margin-bottom` equal to the `margin-bottom` of the first `.section-header` rule of the primary template (today `16px`, line 82). The rule `.look-chibi-quest .section-toc ul.toc-list` declares `margin: 0`. | RED | A rule or a declaration is missing, or one value differs from the template value. | M55: set the heading `margin-bottom` to `30px` (Quest 6.1 fails R22). M56: set the list margin to `16px` (both books fail R23). M57: set the heading `margin-top` to `22px` (Quest 6.1 fails R22). |
| R21 | The rule `.look-chibi-quest .section-toc ul.toc-list` declares `padding-bottom` in `mm`, from 16 to 18 (the value is 17). | RED | The declaration is missing, uses another unit, or is below 16 or above 18. | M58: delete it (Adventure 8.3 fails R22). M59: set `5mm` (Adventure 8.3 fails R22). M60: set `28mm` (Quest 5 fails R22; both books fail R23). |
| R22 | The table of contents prints one line for every lesson in all 11 books. The test builds the front matter with the real wrapper `wrapWorkbookDocument` in the chibi-quest look, lays it out with `renderPagedPdf` of `dashboard/lib/print/render.ts`, and reads `pdftotext -layout`. One case for each book (`it.each`), two renders for each case. Details are in the notes below. | RED | A case reads fewer or more than the 14 lines `Lesson 1:` to `Lesson 14:` once each in order, or a printed number differs from the start page of its lesson. | M52 (9 cases fail), M58 (Adventure 8.3 fails), and M61: rename `.section-toc` to `.section-toc-x` in all three rules (the 6 base cases fail). |
| R23 | The pins and the guard do not change page 2 of Quest 5 and Quest 6.1. For each of the two books the test renders twice: with the product CSS and with every rule whose selector starts `.look-chibi-quest .section-toc` removed. It asserts that the removal took out at least 3 rules. It then asserts equal page counts, one table of contents page in both, and equal sha256 of the 100 dpi raster of page 2 (`pdftoppm -r 100 -f 2 -l 2`). | RED | Fewer than 3 rules removed (so it is RED at the base), the page counts differ, the book prints two table of contents pages, or the two rasters differ. | M56 and M60 (both books fail). M62: add the rule `.look-chibi-quest .section-toc li.toc-item { margin-bottom: 8px; }` (the raster of page 2 changes). |
| R24 | The classic print keeps its table of contents rules. The test builds `getPrintStyles` and takes the text from `.section-preface, .section-toc` up to the line `.glossary-list {`. Its sha256 equals the constant that the Red role computes at the Red base. The classic output holds no `.look-chibi-quest` text and no `padding-bottom: 17mm`. | PIN | The digest differs, or the classic output holds a chibi-quest rule. | M63: change `margin-bottom: 12px` of `li.toc-item` in `dashboard/lib/document-wrapper/styles.ts`. M64: add `padding-bottom: 17mm` to the classic `ul.toc-list`. |
| R26 | The test file and the Red run log hold 0 Thai characters (class U+0E00 to U+0E7F). The test reads 2 files and asserts that 2 were found. | PIN | A Thai character sits in either file, or fewer than 2 files were read. | none; the row reads the two files. |

Row R25 is the helper change below. It sits in the per-book test files and not in this file.

Notes for the Red role of R22 and R23:

- Fixtures. For each book read `content/primary/<book>/l01.json` to `l14.json`. Use only `meta.title`, `meta.genre`, and `meta.textType`. Assert that each of the three strings holds no Thai character, and stop if one does. The role never prints a package, and it runs `measure/runs/primary_v2_look_20261020/proof-s5/thai-filter.py` first when it looks at one. The entry for lesson n is `{ id: 'lesson-<n-1>', title: 'Lesson <n>: <title>', genre, articleType: <textType> }`. The 11 books are `quest-5`, `quest-6.1`, `quest-6.2`, `adventure-7.1`, `adventure-7.2`, `adventure-8.1`, `adventure-8.2`, `adventure-8.3`, `adventure-9.1`, `adventure-9.2`, and `adventure-9.3`.
- Lessons. Pass 14 stub lessons as `lessonsHtml`. Each is `<div id="lesson-<k-1>" class="lesson-section">`, then the `<style>` block of the HTML that `lessonDocument` returns for the golden record `content/primary/origins-3.2/print/p05.json` with `{ look: 'chibi-quest' }` (the call of `chibi-quest-picture-keep.test.ts`), then `<p>lesson</p>`, then pad pages. The options are those that the compile route passes to `wrapWorkbookDocument` (`dashboard/app/api/projects/[projectId]/compile/route.ts`, line 191) for a Primary book: `look: 'chibi-quest'`, the progress tracker on, and no preface. The lesson sheet in the stub is what makes the stub honest. A stub with no lesson sheet would pass at the base.
- Pad pages. A pad page is `<div class="padpg"><p>pad</p></div>` and the head holds `<style>.padpg { break-before: page }</style>`. Paged.js ignores an inline style. The start pages of lesson 1 to 14 are `[4, 20, 35, 51, 66, 81, 97, 112, 127, 142, 157, 172, 188, 203]` for 9 books, `[4, 18, 33, 47, 62, 77, 91, 105, 120, 135, 149, 163, 177, 192]` for Quest 5, and `[4, 20, 35, 50, 65, 80, 95, 111, 127, 142, 157, 172, 187, 202]` for Quest 6.1 (read from the delivered table of contents pages). The second scenario adds 100 pad pages before lesson 1.
- Layout. Remove the unpkg script tag from the HTML as `make-book-pdf.ts` does. Launch `chromium.launch({ channel: 'chrome' })` once for the file. Give each case a 900 s timeout. Run under the heavy-run wrapper.
- Reading. The table of contents pages are page 2 up to the page before the first page whose first non-empty line is `My Reading Journey`. Match `^\s*Lesson (\d+):.*?\s(\d{1,3})\s*$` on each line. The expected number is `STARTS[k] + (second scenario ? 100 : 0) + (table of contents pages - 1)`. Assert before any count that 22 renders were read, that at least 1 table of contents page exists, and that the tracker page exists.
- Expected at the Red base (measured with the same method): R22 fails for `quest-6.2`, `adventure-7.1`, `adventure-8.2`, `adventure-8.3`, `adventure-9.1`, and `adventure-9.2`. It passes for `quest-5`, `quest-6.1`, `adventure-7.2`, `adventure-8.1`, and `adventure-9.3`. The Red role reports any other result to the orchestrator and does not adjust the row to fit.
- Build the HTML for R23 once. Make the second variant by removing the rules from that string with `/\.look-chibi-quest \.section-toc[^{}]*\{[^}]*\}/g`. This does not touch the classic print rules, whose selectors do not hold `.look-chibi-quest`.

The Red run at the base exits 1 with 11 failed, 7 passed, and 0 skipped (18 tests). The failed tests are R19, R20, R21, six R22 cases, and the two R23 cases. The passed tests are five R22 cases, R24, and R26.

### The helper change (row R25)

Row S9-R11 of `dashboard/__tests__/helpers/book-project-rows.ts` allows a changed line of `chibi-quest-styles.ts` only when it matches `/badge/i`. The ToC lines do not match, so the row would fail in every per-book test file after the Green commit. Row S9-R15 caps the helper at two commits, and the update is a third commit. A Red role changes both rows before Green starts, in one commit.

| ID | Row | State | Falsification condition | Mutant |
|---|---|---|---|---|
| R25 (S9-R11 and S9-R15 changed) | S9-R11 allows a changed line of `dashboard/lib/document-wrapper/chibi-quest-styles.ts` when it matches `/badge|\.section-toc|table of contents/i`. Every other kit file keeps its bytes. S9-R15 allows at most 3 commits of the helper and no uncommitted edit. The change touches no other expectation of the helper. | PIN | A changed line names neither a badge nor the table of contents, another kit file differs, or the helper has 4 commits. | M65: change the `font-weight` of `.look-chibi-quest .lesson-title` in the kit file. M66: change one line of `dashboard/lib/document-wrapper/styles.ts`. |

The Red role runs `quest-6.1-project.test.ts` and `quest-6.2-project.test.ts` after the helper commit. Both pass with 0 failed rows. The role shows M65 and M66 failing S9-R11 in both files, and restores the files.

### Mutants for Green

Green shows each mutant M52 to M64 failing its named row with the exit code. Green shows `git diff --stat` empty after each restore. M54, M63, and M64 edit a file outside the product change, so Green restores it at once. The Red role runs M65 and M66 (row R25). Green adds no row and edits no test file.

### The proof driver: check P21

The Green B role adds check P21, "the table of contents prints one line per lesson", to `measure/runs/primary_v2_look_20261020/proof-s5/checks-s6.py`. It runs for every book from now on, in the rebuild of Quest 6.2 and in Green B of each later book.

- Input: `L.BOOK` and `L.DELIV`, as the other checks use them.
- Table of contents pages: page 2 up to the page before the first page whose first non-empty line is `My Reading Journey`. The check fails when no tracker page is found or no table of contents page exists.
- Entries: on each table of contents page, match `^\s*Lesson (\d+):.*?\s(\d{1,3})\s*$` on `pdftotext -layout`.
- Pass: the entry numbers read 1 to 14 once each in order, and each printed number equals the page of the line `LESSON n` of that lesson (the lesson start pages of `L.lesson_ranges`).
- The record prints labeled counts: `toc_pages`, `tracker_page`, `toc_entries N of 14`, `entries_per_toc_page`, `target_equals_start_page N of 14`, `lesson_starts_found N`.
- Edits: add `check_p21`, set `CHECKS` to `range(1, 22)`, change the text `P1 to P20` and `checks run 20` in the docstrings and in gate S9-V08 to `P1 to P21` and `checks run 21`, set `seq 1 21` in `s6-checks-run.sh`, and update `rerun-gates.sh` and the manifest script if they name 20.
- Prototype result (read-only, English counts): the held Quest 6.2 Chrome PDF and the delivered PDF/X file give `toc_entries 13 of 14`, FAIL. Quest 5 and Quest 6.1 (Chrome PDF), and the delivered Quest 5 PDF/X, give 14 of 14 and `target_equals_start_page 14 of 14`, PASS. The Quest 6.2 PDF made with the fix gives `toc_pages [2, 3]`, `entries_per_toc_page [12, 2]`, 14 of 14, PASS.
- Control (gate F2-G4): P21 runs on the held files before the rebuild. It must give PASS, PASS, FAIL for Quest 5, 6.1, 6.2. A check that passes on Quest 6.2 is vacuous and fails the gate.

### The gates (the second rebuild)

Commands run under the heavy-run wrapper, one wrapper for each command, as in the S9 part. Every command names its book. `TMPDIR` is `/home/daniebo/.cache/tmp`, except Ghostscript steps (`/tmp`).

| ID | Gate | Pass condition | Falsification condition |
|---|---|---|---|
| F2-G1 | Red at the base. | `RED_TEST_COMMAND` exits 1 with 11 failed, 7 passed, 0 skipped. The two per-book project files still pass after the helper commit. | Another count, or a project file that fails. |
| F2-G2 | Green. | `GREEN_TEST_COMMAND` exits 0. `PROJECT_LINT` and `PROJECT_CHECKS` exit 0. `PROJECT_TESTS` fails only the recorded earlier failures. | Any other failure. |
| F2-G3 | Mutants. | M52 to M64 each fail the named row with a recorded exit code (Green). M65 and M66 fail S9-R11 (Red). The tree is clean after each restore. | A mutant that passes, or a tree that is not clean. |
| F2-G4 | The P21 control on the held files, before the rebuild. | Quest 5 PASS, Quest 6.1 PASS, Quest 6.2 FAIL with `toc_entries 13 of 14`. | Quest 6.2 passes, or Quest 5 or 6.1 fails. |
| F2-G5 | One rebuild of Quest 6.2, Quest 5, and Quest 6.1 after the Green commit and the P21 driver, with the method of round 1 (log `jr-green-s9fix1-160dc453.log`). Quest 6.2 builds in its own folders. Quest 5 and Quest 6.1 build outside the held folders (`primary-v2-look/s9-fix2-quest-5`, `s9-fix2-quest-6.1`, `s9-fix2-delivery`) with the env names `S6_WORK`, `S6_DELIV`, `S6_MANIFEST`, `S6_GATES`, and `S6_LOOK`, because the PDF/X conversion is not byte-deterministic. Stages: html to v07, look inputs, manifest, checks, V09, V11, V12, V15. | Each book reads `checks run 21, failures 0`. P10 reads 14 of 14 chips. P21 reads 14 of 14. | One check fails. |
| F2-G6 | Quest 5 and Quest 6.1 page images. | `python3 -I -B proof-s5/s9-compare-look.py <judged look folder> <new look folder>` reads `equal 227, changed 0` for Quest 5 (judged folder `~/.cache/s6-look-r2`) and `equal 238, changed 0` for Quest 6.1 (judged folder `~/.cache/s9-quest-6.1-look`). These are the baselines of round 1. Each table of contents stays on one page. The two held files keep their bytes (`b2f2f26d` and `e477f55d`). The read-only run with the 17 mm block gave 227 of 227 and 238 of 238 equal pages. | A changed page, a page count that differs, or a held file that changed. |
| F2-G7 | Quest 6.2 against the round 1 build. Before the rebuild the role copies `primary-v2-look/s9-quest-6.2/quest-6.2-a1.pdf` (239 pages, delivered digest `8276dc9c`) to `~/.cache/s9-fix2-baseline/quest-6.2-a1-fix1.pdf`. | The page count is recorded (the read-only run gave 240, which is 239 plus 1). Pages 2 and 3 hold 14 entries in all (the build of this round holds 12 on page 2 and 2 on page 3). The text of every page from the tracker on equals the text of the page one earlier in that copy, after the `Page N` footer is removed and the white space is normalised: 0 differing pages of 237 in the read-only run. Pixel equality does not apply, because a one-page shift moves each page by a sub-pixel amount (100 to 400 anti-aliasing pixels for each page). The ruling of decision D-S9-14 covers a page whose words are the same and whose text-layer order differs. | A differing page text, or a table of contents with fewer than 14 entries. |
| F2-G8 | The look judge on the rebuilt Quest 6.2, every page, with numbers (the S9-V10 rules). | Findings B1 and B2 are closed. Pages 2 and 3 print 14 of 14 entries with the right start pages. Page 3 and its blank space are a note with numbers. No new blocking finding. | A blocking finding, or a page that is not looked at. |
| F2-G9 | Manifests and delivery. | The manifests of the three books are rewritten at the new head. Each delivery file stays held, with no date. | A manifest at the old head, or a dated line. |
| F2-G10 | The kit commits go to the PM. | The orchestrator sends the commit ids of `chibi-quest-styles.ts` of round 1 (`160dc453`) and of round 2 to the monorepo session. | A missing id. |

Later books. Green B of each of the 8 books that follow runs P1 to P21 and gate F2-G4 is not repeated. If P21 fails on a later book despite the guard, Green B stops and reports `toc_entries` and the lesson that is lost. It does not change the kit. Decision D-S9-12 applies.

```bash
RED_TEST_COMMAND='set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/chibi-quest-toc-fit.test.ts'
GREEN_TEST_COMMAND='set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/chibi-quest-toc-fit.test.ts __tests__/chibi-quest-badge-fit.test.ts __tests__/quest-6.1-project.test.ts __tests__/quest-6.2-project.test.ts __tests__/quest-5-project.test.ts __tests__/chibi-quest-kit.test.ts __tests__/chibi-quest-print-sizes.test.ts __tests__/chibi-quest-print-floor.adversarial.test.ts __tests__/chibi-quest-picture-keep.test.ts __tests__/chibi-quest-page-flow.test.ts'
PROJECT_LINT='set -o pipefail; cd dashboard && npx eslint lib/document-wrapper/chibi-quest-styles.ts __tests__/chibi-quest-toc-fit.test.ts __tests__/helpers/book-project-rows.ts --no-error-on-unmatched-pattern'
PROJECT_CHECKS='set -o pipefail; cd dashboard && npx tsc --noEmit'
PROJECT_TESTS='set -o pipefail; cd dashboard && CI=true npx vitest run --exclude __tests__/storytime-unit2-sound-stage.test.ts'
```

The inner loops may use `npx vitest run --changed <role_base_sha>` (AGENTS.md). The gates keep the full commands. `PROJECT_TESTS` runs with `MEASURE_PHASE_BASE_SHA=d23171ba` for `quest-5-fix-r1.test.ts` (decision D-S9-3). Run the full suite in ONE run.

### Order and ownership

1. The orchestrator captures `fix2_base_sha` right after this commit.
2. One Red role (a family other than the Green family) writes three commits: the helper change (row R25), then the new test file, then its run log. It starts at once. It edits no product file.
3. One Green role edits exactly one product file: `dashboard/lib/document-wrapper/chibi-quest-styles.ts`. Round 1 committed that file at `160dc453`, so the Green role of round 2 starts from the HEAD after the Red commits. It adds a new block and does not touch the badge lines of round 1. It checks that `git status --short dashboard/lib/document-wrapper/chibi-quest-styles.ts` prints nothing before it edits. If another role has an uncommitted edit of that file, Green waits for that commit and then continues from the new HEAD. Green edits no test file and no other kit file.
4. The rebuild role (Green B) edits only files under `measure/runs/primary_v2_look_20261020/`: `proof-s5/checks-s6.py` (check P21), `proof-s5/s6-checks-run.sh`, and `rerun-gates.sh` and `s6-manifest.py` if they name 20. The round 1 rebuild files are committed (`c6a4bd61` and `c6966569`), so Green B starts at once after the Green commit. It uses the env names and the comparison tool of round 1 (`proof-s5/s9-compare-look.py`). It saves the round 1 Chrome PDF of Quest 6.2 first (gate F2-G7).
5. The look judge runs once, on Quest 6.2 after this rebuild. The orchestrator does not start it on the round 1 build (239 pages): round 2 changes pages 2 and 3 and moves every later page by one. The Thai lines page of the book stays as it is.

### Decisions (the PM may reverse each one)

D-S9-8 (the fix now, a second rebuild): the defect is fixed before the next book is built. A later fix would rebuild all ten books. Round 1 already rebuilt Quest 5, 6.1, and 6.2 at `160dc453`, so one combined rebuild is no longer possible. Round 2 plans one more rebuild of the same three books after its Green commit. The kit file changed, so the P8 scope of each book changed, and Quest 6.2 moves by one page. The cost is the pipeline run, because a full layout of a book takes about 8 seconds. The look judge waits for this rebuild.

D-S9-9 (the scope): one product file changes, `chibi-quest-styles.ts`. The helper rows S9-R11 and S9-R15 change once more (row R25). No other kit file, no template, no loader, and no route changes. The classic print stays byte-identical (row R24).

D-S9-10 (the form of the fix): three pins and a 17 mm guard, as above. The guard is a measured calibration and not a proof. The safe window is 14 to 20 mm. Gate P21 on every book detects any residual loss.

D-S9-11 (the look consequence): 9 of the 10 S9 books print the table of contents on two pages. The second page holds 1 to 3 entries. Lesson 1 starts one page later. Quest 6.1 keeps one page. The default is to accept this now. A later and separate option for the PM is a compact table of contents for long lists. It needs a class from the builder, and it changes no existing page.

D-S9-12 (the contingency): if P21 fails on a later book despite the guard, the orchestrator stops that book. The next option is a reserved width for the page number (`min-width: 3ch`). It changes page 2 of Quest 5 and Quest 6.1 and re-opens their look pass, so the PM decides. The default is no.

D-S9-13 (the two weak helper rows): the Review A notes F4 and F5 name the rows S9-R11 and S9-R17 of the test helper. The audited diff holds no unrelated rule, so the rows stay as they are. The remediation of the blocking findings and of the note F6 changes the proof files only. The two notes stay open in the Review A record.

### The Review A of the fix rounds

The Review A of the fix rounds 1 and 2 returned FAIL on 2026-12-13 (route `openai/gpt-6.3-astra#high`). The report `measure/runs/primary_v2_look_20261020/review-a-s9fix2-f80e8c3e.json` holds 3 blocking findings and 4 notes. The 3 blocking findings name the proof tools of this part: F1 the gate F2-G7 tool, F2 the two shell drivers, F3 the lesson set check and the V07 loop. The note F6 names the gate F2-G6 tool. The note F7 names the check count of row S9-V08, which now reads P1 to P21.

The Green B lane fixes F1, F2, F3 and F6 in the six proof files, and it runs the negative fixture of every finding. The brief is `measure/runs/primary_v2_look_20261020/green-b-review-a-remediation-brief.md`. The second Review A pass runs over both rounds after the remediation.

### Intentionally-red aggregate suite

The earlier recorded failures stay as recorded (`__tests__/constants.test.ts` 'includes Adventures 1.0 as a primary workbook option', and `__tests__/origins-thai-support.test.ts` cases origins-2-a0 and origins-3.1-a0). The exclude of `__tests__/storytime-unit2-sound-stage.test.ts` stays. Between the Red commit of the new file and the Green commit, the aggregate holds exactly one intentional red file: `chibi-quest-toc-fit.test.ts`, with 11 failed tests. The helper commit keeps the two per-book project files green. After the Green commit the aggregate holds no red test of this round.

### Fixtures, mocks, and live-behavior proof

- Fixtures: the CSS text of `getChibiQuestStyles()` and of `getPrintStyles()`; the primary template text; 11 sets of 14 package meta fields; the lesson style sheet of the golden record; the 22 renders of R22 and the 4 renders of R23.
- Mocks: none. Chrome, Paged.js, poppler, and the real wrapper run.
- Live-behavior proof: R22 and R23 lay out real pages. The rebuild, P21, the page digests, the text comparison of Quest 6.2, and the look judge read produced bytes. Rows R19, R20, R21, R24, R25, and R26 are artifact tests. Do not record an artifact row as live proof.
- R22 stands in for the books that are not built. It is a prediction with the real CSS and real entry text. The page numbers of the Adventure books are estimates. P21 on each real build is the proof for that book.

### Architecture guardrails and changed-contract risks

- The late style sheet is a standing trap. Any rule of the lesson sheet that sets a size on a front matter page changes that page after its layout. The tracker page and the goal setting page have the same mismatch. They sit far from overflow today. Row R22 does not cover them.
- The pins copy values of the lesson sheet. Rows R19 and R20 read those values from the template, so a change of the template fails the row and forces a new pin.
- The guard sits inside the page area. A table of contents that ends within 17 mm of the area bottom at layout time moves its last entries to a second page. That is the intended trade.
- `chibi-quest-kit.test.ts` scans the whole CSS text, comments included, for banned words. The comment of the block must avoid them.
- The block sits under `.look-chibi-quest`. The classic wrapper never calls `getChibiQuestStyles()`. Rows R24 and R25 guard that.
- The monorepo print kit copies `chibi-quest-styles.ts`. The commit ids go to the PM (gate F2-G10, the S7 note).

### Review gate applicability

- **Review A, correctness: applies, one pass.** It covers rounds 1 and 2 together: the diff of `dashboard/lib/document-wrapper/chibi-quest-styles.ts` since `5604c9b7`, the helper commit, the P21 driver change, and the table of R22. It runs after the Green commit, report-only, on a route outside the Red and Green families. It looks for a table of contents case that the 11 books do not hold.
- **Review B, security: does not apply.** The round adds no input path, route, secret, or user data. The tests read local files only.
- **Review C, route or CLI contract: does not apply.** No route, flag, or option changes.
- **Adversarial testing: does not apply as a separate round.** The mutants M52 to M66 are the adversarial coverage.
- **UX review: the look judge of gate F2-G8.** It reads the two table of contents pages in full.
- **Browser review: does not apply.** The proof is the printed raster and the text layer.

### What is NOT tested

- The 8 Adventure books are not built. R22 predicts them with estimated page numbers. P21 on each build decides.
- A book with a list height from about 205 mm to 225 mm at layout time and a large growth is not covered. The 22 scenarios hold no such book. P21 detects it.
- The look of a second page with 1 to 3 entries is a note for the judge and the PM (D-S9-11). No row measures it.
- The tracker, goal setting, glossary, and answer key pages have the same late sheet mismatch. No row covers them.
- The lesson PDFs hold no table of contents. The classic books are not rebuilt. The Thai text is not checked.
- The screen preview of the table of contents (line height 1.65 against 1.85) is not tested.
- The spend, the print order, and the release of every file stay out of this round.

### Anti-pattern coverage and falsification

A1 and A8 are retired. A2 to A10 are active. A11 is reserved. Every defense names a row or a gate and has a falsification condition.

| Anti-pattern | Defense in fix round 2 | Falsification condition |
|---|---|---|
| A2, consent-blind publish gate | Not applicable. The round publishes nothing and holds every file. Gate F2-G9 checks the held state. | A dated delivery line or a spend record fails F2-G9. |
| A3, digit-only as a labeled count | R22 and P21 compare the set of entry numbers with 1 to 14 and print labeled counts (`toc_entries N of 14`). No bare digit regex stands alone. | A date or a year passes a bare digit regex. The set comparison fails on a wrong list. |
| A4, vacuous-pass on nothing-done | R22 asserts 22 renders, at least 1 table of contents page, and a tracker page before any count. R23 asserts that at least 3 rules were removed. The stub holds the lesson sheet, so it cannot pass at the base. P21 asserts the tracker page, and gate F2-G4 requires FAIL on Quest 6.2. | A check with no lesson sheet passes at the base. An empty render passes the count. The control gate fails it. |
| A5, false-claim text versus test reality | The logs hold the real exit code of every command and gate. The words `all checks pass` stand only when all exit 0. The Red log states 11 failed and 7 passed. | Red exits 0 before Green, or a recorded non-zero exit carries a pass claim. |
| A6, registry-note overstatement | The delivery line stays `held, no date`. The page count of 240 is a prediction, recorded and not pinned. The guard is called a heuristic. | A `resolved` claim while P21 fails on any book. |
| A7, over-broad filter swallowing real hits | R22 reads three English fields and stops on a Thai character. The removal regex of R23 targets `.look-chibi-quest .section-toc` and no classic rule. | A removal that also drops the classic rules makes R24 fail. |
| A9, pre-existing test references archived track paths | The test and this part name live paths only. | A reference to `measure/archive/<id>` fails the static resolve check. |
| A10, generated-facts drift after structural change | R19 and R20 read the pinned values from the template. F2-G6 compares page digests with the stored baseline. F2-G9 rewrites the manifests. | A template change without a new pin fails R19 or R20. A stale manifest fails P8. |

### Handoff to the orchestrator

1. Capture `fix2_base_sha` right after this commit and export `MEASURE_FIX2_BASE_SHA`.
2. Add the plan tasks S9.F2.0 to S9.F2.5 (the log of this run lists them).
3. Assign the Red role (three commits: helper row R25, the test file, the log). Then assign the Green role for `chibi-quest-styles.ts`. Then assign the rebuild role for P21, the control, and the second rebuild. Then assign the look judge on a Claude route, once. Do not start the judge on the round 1 build of Quest 6.2.
4. Ask the PM to read D-S9-11 and D-S9-12. The defaults stand if the PM stays silent.
5. Send the commit ids of `chibi-quest-styles.ts` for rounds 1 and 2 to the monorepo session through the PM. Facts changed: none for the company. The Quest 6.2 page count and its table of contents move from one page to two.

Skip Review B, C, the separate adversarial round, and the browser review, for the reasons above. Do not fix the recorded `PROJECT_TESTS` failures. Do not stage the files of other roles. No push of a role, no amend, no reset.

## Phase S9 fix round 3 (the lone step boxes and the tall step 3 group)

*Added by the strategy role of task S9.F3, after the fix rounds 1 and 2 and after decisions D-S9-19, D-S9-20 and D-S9-21. The role is read-only on the product. Every number below comes from one of three sources: a layout run of the built book HTML in system Chrome with Paged.js (the files `~/Desktop/print-ready/primary-v2-look/s9-<book>/<book>.local.html`), a gate record, or a judge file. The scratch tools and their outputs sit in `~/.cache/s9f3-strategy/`. They are not product files. The run file `measure/runs/primary_v2_look_20261020/strategy-s9-f3.md` holds the same text and the evidence paths.*

### The answer for the PM (the change can stop here)

There are two defects, two causes, and two rules. The rules are independent. The PM can stop rule A-1 and keep rule B-4.

| | Defect B: the tall step 3 group | Defect A: the lone step boxes |
|---|---|---|
| Books that hold it | 1 of 11: Adventure 9.3, lessons 10 and 13 | 7 of 11: Adventure 7.2, 8.1, 8.2, 8.3, 9.1, 9.2, 9.3 |
| Proved cause | Paragraph 1 is too tall. The group is 278.0 mm (lesson 10) and 252.6 mm (lesson 13). The page area is 245 mm. | Paged.js fills each page with the screen rules. The PDF prints with the print rules. The text prints shorter than the layout saw it. |
| Recommended rule | B-4: release the break inside the hero row and its paragraph. The keep container stays whole. | A-1: pin the two print values (body line height, article text type) in the chibi-quest scope. |
| Edit | 2 existing rules in `chibi-quest-styles.ts` | 1 declaration added and 1 rule added in `chibi-quest-styles.ts` |
| Books whose pages change | 1 (Adventure 9.3, 256 to 254 pages). 0 pages change in the 4 other books that were run (Quest 5, 8.3, 9.1, 9.2). | 11 of 11. The 11 books go from 2700 to 2570 pages. |
| Measured gain | P17, P20, V15 pass in 14 of 14 lessons of Adventure 9.3 | Lone step 4 pages 36 to 5. In Adventure 9.2: 9 to 3. |
| Risk with no measured gain | none for the other 10 books | Quest 5, 6.1, 6.2 and Adventure 7.1 hold 0 lone boxes today. Their pages still move (-7, -12, -16, -8 pages). Quest 5 (+3) and Adventure 7.1 (+9) get more pages that end above 185 mm. |
| Cost | 1 rebuild and 1 look judge (Adventure 9.3). The 10 other books need a page-equal rebuild and a manifest refresh, because the kit file sits in their render scope. | 11 rebuilds, 11 look judges, 154 lesson PDFs, 11 manifests, and the held files of all 11 books change. |

Recommendation: do B-4 now. It is the smallest change that fits, it closes task S9.10, and it changes no page of a book that has no problem. Do A-1 as a separate step, and let the PM decide it with these numbers. A-1 closes the cause of the "free space was larger than the box" class (13 pages in 5 books). It does not close the lone step 5 box (13 pages, unchanged). No gate fails today because of defect A. All lone boxes are nonblocking notes in the judge files. If the PM wants no change to a judged book, the PM chooses B-4 only.

### Risk classification

| Step | Work | Risk | Why |
|---|---|---|---|
| F3.0 | Red: two test files, the shared helper (fourth commit), one changed row of the page-flow test | medium | The helper feeds 11 per-book test files. A wrong row hides a kit change. |
| F3.1 | Green: edit `dashboard/lib/document-wrapper/chibi-quest-styles.ts` only | high | One shared kit file. A-1 moves every page of 11 books. |
| F3.2 | Rebuild and look judge of Adventure 9.2 (the first book) | high | It is the proof that A-1 works on the book with the most cases. |
| F3.3 | Rebuild and judge the other books, one at a time | medium | The pipeline is known. A new page flow can still show a new defect. |
| F3.4 | Rebuild and judge Adventure 9.3, close task S9.10 | high | The book fails P17, P20 and V15 today. |
| F3.5 | Kit commit ids to the monorepo card through the PM, plan and memory notes | low | No product change. |

Applicability for each step:

- Security review: does not apply to any step. The round adds no input path, route, secret or user data.
- UX and API review: the UX side applies to F3.2, F3.3 and F3.4 as the look judge (gate S9-V10). The API side does not apply.
- Adversarial testing: no separate round. The mutants M67 to M81 are the adversarial coverage. Each mutant has a named row.
- Browser review: does not apply. The proof is the printed raster and the text layer. The on-screen compile preview of the chibi books also takes the new line height (1.65, was 1.85). No row reviews it.

**phase_base_sha capture point (fix round 3).** The strategy commit has the subject `measure(strategy): phase S9 task S9.F3 the strategy of the kit fix round 3 (track_id: primary_v2_look_20261020)`. Immediately after that commit lands, the orchestrator runs `git rev-parse HEAD` once. The value is `fix3_base_sha`. It is immutable. The orchestrator exports it as `MEASURE_FIX3_BASE_SHA`. The Red role takes it as its `role_base_sha`. The Green role and the rebuild role take the HEAD at their start as `role_base_sha` and name `fix3_base_sha` in their logs. It does not replace `MEASURE_PHASE_BASE_SHA` (`eec618ea`) and it does not replace `d23171ba` (decision D-S9-3). No Red file, no Green change, no build and no gate run starts before the capture. This part embeds no SHA of a later commit.

### The cause of defect A (the lone step boxes): proved in two parts

**Part 1: the section is atomic.** The template gives each step section the class `keep-section`. The rule `.keep-section { break-inside: avoid; page-break-inside: avoid; }` sits in the list at `dashboard/templates/primary_template.html:1466-1488`. That list is after the end of the `@media print` block (line 1396), so Paged.js applies it. The layout probe shows the computed value `avoid` on `section.keep-section`. A step 4 section is the header and the collection box. It needs 116.1 mm at layout and 112.1 mm in print (the section 112.1 and 108.1 mm, plus the 4 mm top margin of the header that collapses out of the section). The lead is true for this part. It explains why the whole section moves.

**Part 2: the layout sees a fuller page than the print has.** The lead alone is not enough, and it is wrong for 11 boxes.

1. `dashboard/lib/print/render.ts:61` runs `PagedPolyfill.preview()` with the screen rules. Line 64 then switches to print media, and line 65 prints the PDF. The lesson sheet is a `<style>` inside each lesson, and its `@media print` rules apply only at print time.
2. Two print rules change the height of the text. `body` goes from `line-height: 1.85` (template line 35) to `font-size: 12pt; line-height: 1.65` (lines 1382-1385). `.article-text` goes from `font-size: 17px; line-height: 2.2` (lines 134-135) to `font-size: 12pt; line-height: 2` (lines 1387-1390).
3. Measured on Adventure 9.2 (252 pages): 267 of 309 sections differ by more than 1 mm between the layout and the print. The worst is 46.9 mm (the step 3 section on page 42). With the two pins of rule A-1, 0 of 294 sections differ (worst 0.0 mm). The same 0.0 mm holds for Quest 5 (279 sections) and Adventure 9.3 (294 sections). A layout run under print media gives the same page counts as the two pins (239 pages in Adventure 9.2, 240 in 9.1).
4. Example: Adventure 9.1 lesson 8. The last text page holds 97.3 mm of free space at layout, and 124.3 mm in print. The step 4 section needs 116.1 mm at layout and 112.1 mm in print. The layout sees no room, and the print has room. The probe files are `~/.cache/s9f3-strategy/probe91-p128.txt` and `probe91-p128-print.txt`. The judge sees 138.1 mm of ink free space on that page.

**The 13 pages of the class "free space is larger than the box".** A lone step 4 page is of this class when the ink free space on the page before is 126.0 mm or more. The threshold is the section height in print (108.1 mm) plus the 4 mm margin plus the 13.9 mm that the page foot spacer and padding take without ink (measured on Adventure 9.1 pages 129, 163 and 179: 13.8, 13.8 and 13.9 mm). The counts, from the blank tables of the look folders:

| Book | Lone step 4 pages (judge files) | Of the class: the box fits in print, not at layout | The box fits in neither |
|---|---|---|---|
| Adventure 7.2 | 1 | 1 | 0 |
| Adventure 8.1 | 2 | 0 | 2 |
| Adventure 8.2 | 3 | 1 | 2 |
| Adventure 8.3 | 3 | 0 | 3 |
| Adventure 9.1 | 13 | 3 | 10 |
| Adventure 9.2 | 9 | 5 | 4 |
| Adventure 9.3 | 7 | 3 | 4 |
| Total | 38 | 13 | 25 |

For Adventure 9.2 the 5 pages are 124, 157, 174, 190 and 206. They are the lessons 8, 10, 11, 12 and 13 of the judge file `look-judge-s9-adventure-9.2-d370dd88.json`. That is the question of decision D-S9-19: the cause of the 127 to 145 mm.

**The 25 pages where the box fits in neither metric** are page arithmetic and not a defect of a rule. The step 4 section is atomic and the page before holds less than its height (31.2 to 107.4 mm in print in Adventure 9.1, 9.2 and 9.3). The step 5 section needs 141.4 mm at layout and 137.9 mm in print (5 notes, Adventure 9.1). Step 4 plus step 5 need 257.5 mm at layout and 250.0 mm in print. The page area is 245 mm (`@page` margin 20 mm at `dashboard/lib/document-wrapper/styles.ts:21`, page 285 mm). So step 5 never joins a step 4 box that starts a page. The box stands alone with 53 to 56 percent blank space under it.

**The lone step 5 box** (13 pages: 9.1 has 2, 9.2 has 7, 9.3 has 4) has a third cause in Adventure 9.1 (pages 130 and 164, lessons 8 and 10). Its step 5 section is 156.7 mm in print, which is 22.8 mm taller than the usual one. Step 6 needs 99.3 mm with its margin. The two and the margin of step 5 sum to 260 mm, so step 6 cannot follow. The other 11 pages were not examined, so their cause is unproven. No safe CSS rule removes this page. See candidate A-3.

**Unproven.** The raster counter finds 3 lone step 4 pages in Adventure 8.2 (106, 138, 200) and 7 in Adventure 9.3 (27, 44, 61, 78, 175, 191, 225). The layout counter finds 2 and 6. The page 175 of Adventure 9.3 holds a 7.9 mm tail of the step 3 section above the box. The tail is the 20 px spacer and the 10 px padding of `.article-text`. The page 138 of Adventure 8.2 was not examined. Whether the tail changes any other page is unknown.

### The cause of defect B (the tall step 3 group): proved

The step 3 group is the header, the QR box, the marking key and the hero row. The kit rule `.look-chibi-quest .chibi-step3-keep { break-inside: avoid }` (`chibi-quest-styles.ts:149`) keeps the group whole. A group taller than the page cannot be kept whole.

| Lesson of Adventure 9.3 (the group includes 1.1 mm between the key and the row) | Header, QR box, key | Hero row | Group plus 4 mm margin | Page area | Over by |
|---|---|---|---|---|---|
| 10 | 44.4 mm (header 10.1, QR 27.0, key 5.1) | 228.6 mm | 278.0 mm | 245.0 mm | 33.0 mm |
| 13 | 44.4 mm | 203.2 mm | 252.6 mm | 245.0 mm | 7.6 mm |
| 9 (passes) | 44.4 mm | 194.7 mm | 244.2 mm | 245.0 mm | fits by 0.8 mm |

- The tall part is paragraph 1 in the right column. The picture column is 94.4 mm (the 84.8 mm picture and its caption). The paragraph column is 79.33 mm wide. Paragraph 1 is 27 lines in lesson 10 and 24 lines in lesson 13. A line is 8.47 mm (12 pt, line height 2). The most that fits is about 23 lines.
- The break falls between the key and the hero row, not inside the key line. In the layout probe, page 155 holds the keep container from 23.99 to 68.36 mm (header, QR box and key). Page 156 holds the hero row from 20 to 248.6 mm. The row is `avoid` and fits one page, so Paged.js breaks at the boundary before it. The key text ends page 155 with "save this sentence". The number badge "1" of paragraph 1 starts page 156. This split of the anchor is the P20 failure.
- The hero row has the print type already (`chibi-quest-styles.ts:133`). Its height is the same at layout and in print (228.6 mm and 203.2 mm in both). Defect B does not depend on defect A. With the layout under print media, lessons 10 and 13 still fail (pages 148 and 149, 195 and 196).
- Defect B is rare. The flow measure of all 154 lessons of the 11 books gives 2 groups over 245 mm. The next largest group is Adventure 9.1 lesson 14 at 218.8 mm (26.2 mm of margin). Adventure 9.3 lesson 9 fits by 0.8 mm.
- The kit comment at `chibi-quest-styles.ts:99-103` names this as residual risk F29: a taller row moves whole and can leave the step 3 header and QR box alone.
- Gates: P17 and V15 fail when step3_page 155 is not hero_page 156 (and 205 and 206). P20 fails because the anchor "save this sentence 1" is split. The records are `measure/runs/primary_v2_look_20261020/s9-adventure-9.3-gates/run-P17.txt`, `run-P20.txt` and `v15.txt`. The other 12 lessons pass.

### The candidate rules for defect A

All paths are in `dashboard/lib/document-wrapper/chibi-quest-styles.ts`, inside the `.look-chibi-quest` scope. Counts are for Adventure 9.2 (base: 252 pages, lone step 4 pages 9, lone step 5 pages 7, 70 pages with content ending above 185.25 mm). The layout column is the Paged.js layout with the candidate CSS injected at the end of the head.

| Id | Rule | Result in Adventure 9.2 | Risk | How a test catches the risk |
|---|---|---|---|---|
| A-1 (recommended) | `body.look-chibi-quest { line-height: 1.65; }` and `.look-chibi-quest .article-text { font-size: 12pt; line-height: 2; }`. The values equal the print block of the template (lines 1382-1390). | 239 pages. Lone step 4: 3. Lone step 5: 7. Blank pages 65. Layout equals print on 294 of 294 sections. Step 3 group: 14 of 14 pass. | Every page of 11 books moves. Back matter pages move too. The screen preview takes line height 1.65. | R29 compares layout and print for real lessons. Gates F3-G5 to F3-G8 rebuild and judge each book. |
| A-2 | Only `.look-chibi-quest .article-text { font-size: 12pt; line-height: 2; }` (no body line height) | 247 pages. Lone step 4: 5. Lone step 5: 7. | Half the mismatch stays. Step 4 and 5 sections still print 4 mm shorter than laid out. | R29 fails on the section height difference. |
| A-3 | Release step 5: `.look-chibi-quest .keep-section:has(> .deep-reading-grid) { break-inside: auto; page-break-inside: auto; }` | 243 pages. Lone step 4: 0. Lone step 5: 0. Blank pages 51. **2 orphan fragments** (pages 26 and 73: the step 5 header and its description alone at a page foot, in 2 of the 13 breaks). Step 5 breaks across two pages in 13 of 14 lessons. | The header orphan is a blocking class. Three glue variants have no effect: `break-after: avoid` on the header and the description, `break-before: avoid` on the grid, and both together. Each leaves the same 2 orphans. Paged.js does not keep them. | A live row that counts fragments with the header and no note. The fix needs a `.keep-together` wrapper in the partial, which is a template change. |
| A-4 | Release the step 4 box: `.keep-section:has(> .collection-box)` and `.collection-box { break-inside: auto }` with header glue | 249 pages. Lone step 4: 0. Lone step 5: 0. Blank pages 63. | The 2 by 2 write-in box splits across two pages. | A live row that finds a split `.collection-box`. |
| A-5 | A-1 plus a compact step 5: `.deep-reading-grid { gap: 6px }`, `.para-note { padding: 8px 10px }` | 237 pages. Lone step 4: 1. Lone step 5: 7. Blank pages 61. | The compaction adds almost nothing. It also changes a look that the PM set. | Compare with A-1: lone step 5 stays 7. |
| A-6 | Lay the pages out under print media: `emulateMedia print` before `PagedPolyfill.preview()` in `dashboard/lib/print/render.ts` | Same as A-1: 239 pages, 3, 7. Same in 9.1 (240 pages). | It is not a kit rule. It changes every book built by `renderPagedPdf`, the classic books too. It does not help the browser compile page. | The classic golden output test and the classic print digest. Not recommended. |
| A-0 | No change | 252 pages, 9 and 7 lone boxes. | Zero risk and zero gain. The class "free space larger than the box" stays unexplained in print. | none |

**Recommended rule A-1.** It removes the cause and not the symptom. It leaves 5 lone step 4 pages in 3 books (all of the kind "the box fits in neither metric"). Reason: the 2 declarations are the smallest edit that makes layout equal print. R29 proves the equality on real lessons. A-3 and A-4 reach 0 lone boxes but add a worse defect (a split write-in box or an orphan header). The tested glue rules do not work in Paged.js.

### The candidate rules for defect B

| Id | Rule | Result in Adventure 9.3 | Risk | How a test catches the risk |
|---|---|---|---|---|
| B-4 (recommended, smallest that fits) | In the existing rule `.look-chibi-quest .chibi-hero-row`: change `break-inside: avoid; page-break-inside: avoid;` to `auto; auto;`. In the existing rule `.look-chibi-quest .chibi-hero-row .paragraph`: add `break-inside: auto; page-break-inside: auto;`. The keep container `.chibi-step3-keep` stays `avoid`. | 254 pages (256 before). Header, hero and paragraph 1 on one page in 14 of 14 lessons. The anchor "save this sentence 1" is on one page. 0 page changes in Quest 5, 8.3, 9.1, 9.2 (run). Only lessons 10 and 13 change. | A split paragraph 1 prints its tail in the left column of the next page. The picture of paragraph 2 sits on the right. A group that fits the page but not the rest of the page still moves whole, because the container stays `avoid`. | R32 for lessons 10 and 13. R33 for the fitting lessons 3, 5, 9 and 11. |
| B-1 | Release the container too: `.chibi-step3-keep { break-inside: auto }`, with the row and the paragraph | 250 pages. Lessons 10 and 13 pass. **Lessons 3, 5, 9 and 11 fail** (header alone before the hero page). | It breaks 4 lessons that pass today. | R33 (M76). |
| B-2 | Release the paragraph only | 256 pages. Lessons 10 and 13 still fail. | No effect. The break stays before the row. | R32 (M75). |
| B-3 | Release the row only | 256 pages. Lessons 10 and 13 still fail. | No effect. The paragraph is atomic and it is the tall item. | R32 (M74b). |
| B-5 | Paragraph 1 at 11 pt: `.look-chibi-quest .chibi-hero-row .paragraph { font-size: 11pt; }` | 254 pages. 14 of 14 pass. Group 235.8 mm (lesson 10) and 220.2 mm (lesson 13). | It changes every hero row of 11 books. It undoes the decision F26 (paragraph 1 has the print type of paragraphs 2 and later). It needs a new PM decision and it breaks `chibi-quest-hero-row-type.test.ts`. | The existing type test and R33. |
| B-6 | Compact QR box: padding 2 px 6 px, QR 16 mm, header margin 2 mm | Group 242.3 mm in lesson 13 (fits) and 267.7 mm in lesson 10 (over by 22.7 mm). | Fixes lesson 13 only. The QR code gets smaller. | R32 on lesson 10 fails. |
| B-7 | Stack the hero row (`display: block`) | Group 237.0 mm in lesson 13 (fits) and 253.9 mm in lesson 10 (over by 8.9 mm). | Fixes lesson 13 only. Needs a class from the partial to apply it to tall rows only. | R32 on lesson 10 fails. |
| B-8 | Shorten paragraph 1 of lessons 10 and 13 (content) | not run | The package text is the text of the app. It is a content change and not a kit rule. | none in this round |

**Recommended rule B-4.** It is the only tested CSS rule that fixes both lessons without a change to any lesson that fits. B-5 also fixes both, but it changes all hero rows. Each of B-6 and B-7 fixes lesson 13 and leaves lesson 10 over the page.

I viewed the B-4 pages 155 and 156 of the scratch PDF (`~/.cache/s9f3-strategy/img/b4-155.png`, `b4-156.png`). Page 155 shows the header, the QR box, the key, the picture and the first lines of paragraph 1. Page 156 shows the tail of paragraph 1 and paragraph 2. The look is a note for the look judge. It is not a blocking class.

### One rule or two

Two rules. A-1 and B-4 edit different rules, they fix different causes, and each has its own rows. B-4 alone changes only Adventure 9.3. A-1 changes all 11 books. They can ship in one Green commit or in two. The recommended order is B-4 first, then A-1 after the PM reads the table above. The combined run (A-1 and B-4 together) was measured on all 11 books and it gives the numbers in the next table.

### Predicted effect on the 11 books (layout run, A-1 and B-4 together)

The base pages equal the delivered page counts (Quest 5: 227, Adventure 9.2: 252, and so on). The layout is deterministic. Round 2 proved it by page digest. "Blank pages" are lesson pages with content ending above 185.25 mm in print metric. It is a proxy of box bottoms. The judge blank table (ink) is the record.

| Book | Pages base to final | Lone step 4 | Lone step 5 | Blank pages | Step 3 group fails |
|---|---|---|---|---|---|
| Quest 5 | 227 to 220 | 0 to 0 | 0 to 0 | 40 to 43 | 0 to 0 |
| Quest 6.1 | 238 to 226 | 0 to 0 | 0 to 0 | 56 to 53 | 0 to 0 |
| Quest 6.2 | 240 to 224 | 0 to 0 | 0 to 0 | 61 to 50 | 0 to 0 |
| Adventure 7.1 | 241 to 233 | 0 to 0 | 0 to 0 | 55 to 64 | 0 to 0 |
| Adventure 7.2 | 242 to 234 | 1 to 0 | 0 to 0 | 59 to 57 | 0 to 0 |
| Adventure 8.1 | 247 to 237 | 2 to 0 | 0 to 0 | 60 to 61 | 0 to 0 |
| Adventure 8.2 | 247 to 235 | 2 to 0 | 0 to 0 | 62 to 56 | 0 to 0 |
| Adventure 8.3 | 249 to 239 | 3 to 0 | 0 to 0 | 63 to 59 | 0 to 0 |
| Adventure 9.1 | 261 to 240 | 13 to 1 | 2 to 2 | 85 to 61 | 0 to 0 |
| Adventure 9.2 | 252 to 239 | 9 to 3 | 7 to 7 | 70 to 65 | 0 to 0 |
| Adventure 9.3 | 256 to 243 | 6 to 1 | 4 to 4 | 74 to 64 | 2 to 0 |
| Total | 2700 to 2570 | 36 to 5 | 13 to 13 | 685 to 633 | 2 to 0 |

The counts of lone step 4 pages here are from the layout counter (rule: the page holds one section). The raster counter of the judge files gives 38 (it also counts page 138 of Adventure 8.2 and page 175 of Adventure 9.3). Three books get more blank pages: Quest 5 (+3), Adventure 7.1 (+9), Adventure 8.1 (+1). B-4 alone gives 254 pages for Adventure 9.3 and no other change. These numbers are predictions from a CSS injection. The rebuild gate F3-G5 checks the page count of Adventure 9.2 against 239.

### The Red rows

The Red role writes two test files. Both read CSS text as `chibi-quest-toc-fit.test.ts` does. A rule counts only when its selector list holds the exact selector. Rows R27, R28, R30, R31 and R34 read text. Rows R27 and R28 also prove the scope, because each looks for its exact scoped selector. Rows R29, R32 and R33 lay out real pages in system Chrome with Paged.js and are live behavior tests. The row text of an artifact test is not live proof.

File 1: `dashboard/__tests__/chibi-quest-layout-parity.test.ts` (defect A).

| ID | Row | State | Falsification condition | Mutant |
|---|---|---|---|---|
| R27 | The chibi-quest CSS holds the rule `body.look-chibi-quest` with a unitless `line-height`. The value equals the `line-height` of the `body` rule in the print block of `dashboard/templates/primary_template.html` (today 1.65). The test reads the value from the template. | RED | The declaration is missing, sits on another selector, or the value differs from the template value. | M67: delete the `line-height`. M68: set `1.85`. M69: in the template print block set the body `line-height` to `1.5`. |
| R28 | The rule `.look-chibi-quest .article-text` declares `font-size` and `line-height` equal to the `.article-text` rule of the print block (today `12pt` and `2`). The test reads both values from the template. | RED | A declaration is missing, the selector is longer (`.paragraph`), or a value differs. | M70: delete the `font-size`. M71: set `line-height: 2.2`. M72: set `font-size: 17px`. M81: put the pin on `.look-chibi-quest .paragraph`. |
| R29 | Layout equals print. For `it.each` of 3 lessons, the test lays out one lesson with Paged.js in system Chrome (screen media). It reads the border-box height of each `section` in the page content. It switches to print media and reads them again. It compares by index. | RED | Fewer than 10 sections compared in a case, or one section differs by more than 0.5 mm, or the page count differs between the two reads. | M67, M68, M70, M71 (each fails the three cases). M78: write the article text pin without the scope (R28 and R29 fail). |
| R30 | The classic print is unchanged. The sha256 of `getPrintStyles` for the Quest 4 book equals a constant that the Red role computes at the Red base. The classic output holds no `look-chibi-quest` text. | PIN | The digest differs, or the classic output names the look. | M73: add `body { line-height: 1.65 }` to the classic `lib/document-wrapper/styles.ts`. |

File 2: `dashboard/__tests__/chibi-quest-step3-group.test.ts` (defect B).

| ID | Row | State | Falsification condition | Mutant |
|---|---|---|---|---|
| R31 | The rule `.look-chibi-quest .chibi-step3-keep` declares `break-inside: avoid` and `page-break-inside: avoid`. The rules `.look-chibi-quest .chibi-hero-row` and `.look-chibi-quest .chibi-hero-row .paragraph` declare `break-inside: auto` and `page-break-inside: auto`. The test reads the winning value, as `chibi-quest-page-flow.test.ts` does. | RED | The container is not `avoid`, the row or the paragraph is not `auto`, or a rule sits outside the scope. | M74: put `avoid` back on the row. M74b: delete the row release and keep the paragraph release. M75: delete the paragraph release. M76: set the container to `auto`. M77: add `break-inside: avoid` to `.look-chibi-quest .article-image-area`. |
| R32 | The tall group stands on one page. For `it.each` of Adventure 9.3 lessons 10 and 13, the test lays out one lesson with Paged.js. The page of the step 3 header, the page of the hero picture and the page of the first fragment of paragraph 1 are equal. The page of the key text "save this sentence" holds the paragraph number "1" after it. | RED | The three pages differ, or the anchor and the number sit on two pages, or fewer than 14 steps are found. | M74, M74b, M75, M76. |
| R33 | The groups that fit do not change. For `it.each` of Adventure 9.3 lessons 3, 5, 9 and 11, the test lays out the lesson twice: with the product CSS, and with the base keep values (the container `avoid`, the row `avoid`, and no `break-inside` on the paragraph rule). It asserts that the two CSS texts differ in at least 2 declarations. It then asserts equal page counts, equal pages of the header, hero and paragraph 1, and equal tops and bottoms of every section. | RED | Fewer than 2 declarations differ (RED at the base), or any geometry differs. | M76: set the container to `auto` (lessons 3, 5, 9 and 11 fail, as in the book run). |
| R34 | The two test files and the Red run log hold 0 Thai characters (U+0E00 to U+0E7F). The test reads 3 files and asserts that 3 were found. | PIN | A Thai character sits in a file, or fewer than 3 files were read. | none. The row reads the files. |

The shared helper and one existing row.

| ID | Row | State | Falsification condition | Mutant |
|---|---|---|---|---|
| R35 (S9-R11 and S9-R15 changed, helper file `dashboard/__tests__/helpers/book-project-rows.ts`) | S9-R11 compares the kit file with the S6 close (`ca3c598b`) by rule and not by line. It parses both CSS texts, lists the selectors whose declarations changed, and asserts that each one is in the allowed list: the badge rules, the table of contents rules, `body.look-chibi-quest`, `.look-chibi-quest .article-text`, `.look-chibi-quest .chibi-hero-row` and `.look-chibi-quest .chibi-hero-row .paragraph`. Every other kit file keeps its bytes. S9-R15 allows at most 4 commits of the helper and no uncommitted edit. A line regex cannot name a removed line such as `break-inside: avoid;`, so the row must compare rules. | PIN | A changed selector is not in the list, another kit file differs, or the helper has 5 commits. | M79: change the `break-inside` of `.look-chibi-quest .inline-img-box`. M80: a fifth helper commit. |
| R36 (changed row, `dashboard/__tests__/chibi-quest-page-flow.test.ts`, lines 192-193) | The test "puts the hero and paragraph 1 in one two-column row (option B)" asserts `break-inside` and `page-break-inside` equal `avoid` on `.look-chibi-quest .chibi-hero-row`. The row now asserts `auto` on the row and `avoid` on `.look-chibi-quest .chibi-step3-keep`. | RED | The row keeps `avoid`, or the container is not `avoid`. | M74. |

The Red role makes the helper commit (R35) and the page-flow change (R36) before it writes the two test files. The per-book project files keep passing after the helper commit. The Red role shows M79 and M80 failing S9-R11 and S9-R15 in two per-book files, and restores them. The rows R35 and R36 change expectations that encode the old decisions D-S9-7 and the F29 comment. The change is deliberate and it is visible in its own commit.

Expected Red at the base (the Red role reports the exact counts and does not adjust a row to fit): the two new files give 12 failed and 2 passed (R27, R28, 3 cases of R29, R31, 2 cases of R32, 4 cases of R33 fail; R30 and R34 pass). The page-flow file gives 1 failed (R36) and the rest pass. Any row that fails for another reason goes to the orchestrator.

**Notes for the Red role of R29, R32 and R33.**

- Fixtures. R29 uses the lessons `content/primary/adventure-9.2/l09.json`, `content/primary/adventure-9.3/l10.json` and `content/primary/quest-5/l01.json`. R32 uses `content/primary/adventure-9.3/l10.json` and `l13.json`. R33 uses `l03.json`, `l05.json`, `l09.json` and `l11.json` of Adventure 9.3. Each case lays out one lesson. A lesson starts on a new page, so one lesson reproduces the page flow of that lesson in the book. The Red role confirms this at the base: in lessons 10 and 13 the step 3 header must stand one page before the hero picture.
- The Thai rule. The packages hold Thai text. The test strips every key `th` and `*_th` and every string with a character from U+0E00 to U+0E7F inside the test code, with no Thai literal. It asserts that the stripped lesson holds 0 Thai characters and fails when a Thai character stays. The Red role runs `measure/runs/primary_v2_look_20261020/proof-s5/thai-filter.py` before it reads any package. If the strip breaks the lesson schema, the role reports it to the orchestrator and does not read the text.
- Pictures. Replace each picture source with a data URI of a 1 by 1 white PNG. The CSS gives it the real width. The book pictures are square, so the hero height stays 84.8 mm. No network call runs.
- Layout. Build the HTML with the real wrapper (`wrapWorkbookDocument`) and the options of the compile route for a Primary book (`look: 'chibi-quest'`, progress tracker on, no preface), as `chibi-quest-toc-fit.test.ts` does. Remove the unpkg script tag. Launch `chromium.launch({ channel: 'chrome' })` once for the file. Set `window.PagedConfig = { auto: false }`, add `dashboard/node_modules/pagedjs/dist/paged.polyfill.js`, and `await PagedPolyfill.preview()`. Read the pages from `.pagedjs_page`. For R29 call `page.emulateMedia({ media: 'print' })` after the first read. Give each case a 900 s timeout. Run under the heavy-run wrapper.
- The R29 base reading (measured on the whole book, so the Red role checks each lesson): 267 of 309 sections differ by more than 1 mm in Adventure 9.2. The step 4 section is 112.1 mm at layout and 108.1 mm in print.
- The R32 base reading: page 155 holds 44.4 mm (header, QR box, key) and page 156 holds the 228.6 mm hero row in lesson 10 of the book.

### The change for Green (one product file)

Green edits exactly one product file: `dashboard/lib/document-wrapper/chibi-quest-styles.ts`. It edits no test file and no other kit file. The target text of the change:

```css
/* In the existing rule body.look-chibi-quest add one declaration: */
  line-height: 1.65;
/* After the rule .look-chibi-quest .chibi-hero-row .paragraph, add one rule and one comment: */
/* The pages are laid out with the screen rules and printed with the print rules. Pin the two print values that change the height of a page, so the layout equals the print. */
.look-chibi-quest .article-text { font-size: 12pt; line-height: 2; }
/* In the existing rule .look-chibi-quest .chibi-hero-row replace the two keep lines by: */
  break-inside: auto;
  page-break-inside: auto;
/* In the existing rule .look-chibi-quest .chibi-hero-row .paragraph add: */
  break-inside: auto; page-break-inside: auto;
```

Green rewrites two comments. The first is above the rule `.inline-img-box` (lines 99-103). It names the keep rule of the row and the residual risk F29. The second is above the rule `.chibi-hero-row` (lines 112-116). It says that the row keeps picture, caption and paragraph 1 together. The new comments say that the container keeps the group whole, and that a group taller than a page splits inside paragraph 1 so the header stays with the picture. `chibi-quest-kit.test.ts` scans the whole CSS text, comments included, for the words gradient, opacity, dotted, dashed, transparent, shadow and for new colors. The comments avoid them. Green checks that `git status --short dashboard/lib/document-wrapper/chibi-quest-styles.ts` prints nothing before it edits.

### The gates

Commands run under the heavy-run wrapper, one wrapper for each command, as in the S9 part. Every command names its book. `TMPDIR` is `/home/daniebo/.cache/tmp`, except Ghostscript steps (`/tmp`).

| ID | Gate | Pass condition | Falsification condition |
|---|---|---|---|
| F3-G1 | Red at the base. | `RED_TEST_COMMAND` exits 1. The counts are as the Red role measured. The 11 per-book project files still pass after the helper commit. | A row that fails for another reason, or a project file that fails. |
| F3-G2 | Green. | `GREEN_TEST_COMMAND` exits 0. `PROJECT_LINT` and `PROJECT_CHECKS` exit 0. `PROJECT_TESTS` fails only the recorded earlier failures. | Any other failure. |
| F3-G3 | Mutants. | M67 to M81 each fail the named row with a recorded exit code. The tree is clean after each restore. | A mutant that passes, or a tree that is not clean. |
| F3-G4 | The lone box counter control. The new script `measure/runs/primary_v2_look_20261020/proof-s5/s9-lone-box-count.py` (Green B writes it, in the style of `s9-blank-table.py`) reads `page-index.json` and `page-blank.tsv` of the look folder. It prints labeled counts: `lone_step4_pages N`, `lone_step5_pages N`, `puzzle_cases N`. A lone step 4 page has `primary_step` 4, no `also_starts`, and `continued_step` 0. A lone step 5 page is the same with step 5. A puzzle case is a lone step 4 page whose previous page holds 126.0 mm or more of ink free space. | On the held look folders it prints: 9.2: 9, 7, 5. 9.1: 13, 2, 3. 9.3: 7, 4, 3. 8.1: 2, 0, 0. 8.2: 3, 0, 1. 8.3: 3, 0, 0. 7.2: 1, 0, 1. | A counter that prints 0 on a held folder passes nothing and fails the gate. |
| F3-G5 | The rebuild of Adventure 9.2 (the first book), with the method of fix round 2: stages html to v07, kit guard, look inputs (with the counter), manifest, the 21 checks, V09, V11, V12, V13, V15. | Every stage exits 0. `checks run 21, failures 0`. The page count equals 239 (the prediction). P21 reads 14 of 14. V09 passes in its new form (decision D-S9-23). | One check fails, or the page count is not 239. A different count means that the injection run differs from the product. The orchestrator stops and finds the difference before any other book. With B-4 only, the counts are 252 for Adventure 9.2 and 254 for Adventure 9.3. |
| F3-G6 | The result of Adventure 9.2: the fix works. | See "What the fix works means" below. | One condition fails. |
| F3-G7 | The look judge of Adventure 9.2, on a Claude route, every page, with numbers (the S9-V10 rules). | 0 blocking findings. The judge reports the lone boxes, the pages 2 and 3, the pages over 35 percent blank, and the back matter with numbers. | A blocking finding, or a page not looked at. |
| F3-G8 | The other books (rule A-1 in force): rebuild, the 21 checks, the counter, and the look judge, one book at a time. | `checks run 21, failures 0`. `puzzle_cases` 0. Lone step 4 pages not above the prediction of the table plus 1. 0 blocking findings. | A check that fails, a puzzle case, or a count above the prediction. |
| F3-G9 | Adventure 9.3 (closes task S9.10). | P17, P20 and V15 pass: 14 of 14 lessons. The anchor "save this sentence 1" is on the hero page in 14 of 14. The look judge returns PASS. | One lesson with `same_page False`, or a blocking finding. |
| F3-G10 | Delivery stays held. Each rebuilt book writes a new manifest. The cross-book digest list of S9-V13 is updated for the rebuilt books (decision D-S9-23). | Every delivery file is held with no date. No print order, spend, deploy or database write. | A dated line, a print order record, or a held file that changed and has no manifest. |
| F3-G11 | The kit commit ids go to the PM, for the monorepo card `primary_print_kit_look_sync_20261127`. | The ids of the Green commit are in the plan line. | A missing id. |

**Gates S9-V01 to S9-V15 for each rebuilt book.** They all apply. These catch a wrong fix:

- S9-V08 (P1 to P21): P17 (step 3 header and hero on one page), P20 (paragraph 1 after the anchor), P21 (the table of contents), P8 (the kit in the render scope) and P16 (type floor).
- S9-V15: 14 of 14 `header_shares_page`.
- S9-V09: the page map. For Adventure 9.2 the proof file `adventure92-l09.pdf` no longer matches after A-1. Decision D-S9-23 moves Adventure 9.2 to the rule set of the other books (13 steps in the S4.1 order in 14 of 14 lessons, P17 to P20 hold, the hero width).
- S9-V06 and S9-V07: the 14 lesson PDFs of each book follow the same kit. The gates run again (28 commands). No row measures them.
- S9-V10: the look judge. It catches an orphan header, a split box, and a new lone box class.
- S9-V13: the digests change for each rebuilt book. The Quest 5 constant `b2f2f26d...` applies only until Quest 5 is rebuilt.

S9-V01 to S9-V05, S9-V11, S9-V12 and S9-V14 run as before. They catch a wrong build and not a wrong rule.

**A new check is needed.** It is the counter of gate F3-G4. It is not one of the 21 checks and it does not change `CHECKS`. It prints counts. Gate F3-G6 holds the pass condition for Adventure 9.2.

#### What "the fix works" means for the first book (Adventure 9.2)

All five hold, or the fix does not work:

1. Red rows pass and the mutants fail (F3-G1 to F3-G3).
2. The rebuild has 239 pages, `checks run 21, failures 0`, and V15 reads 14 of 14.
3. The counter reads `puzzle_cases 0` (base: 5). This is the exact answer to decision D-S9-19: no lone step 4 box stands under a page that has room for it.
4. The counter reads `lone_step4_pages` 4 or fewer (base: 9; the layout run predicts 3, and the allowance of 1 is for a spacer tail as on page 175 of Adventure 9.3) and `lone_step5_pages` 7 or fewer (base: 7). The lone step 5 count is not fixed by this round. It must not grow.
5. The look judge returns PASS with 0 blocking findings. No page shows a split write-in box or an orphan header. If A-1 leaves any condition open, the other books wait.

If the PM chooses B-4 only, the first book is Adventure 9.3. Conditions 1, 2 and 5 apply, with F3-G9. The 9.2 counter then reads as the base, and the 10 other books are rebuilt with the page-equal check of round 1 (`proof-s5/s9-compare-look.py`, `equal N, changed 0`).

### The rebuild order and the judge plan

With A-1 and B-4:

1. Adventure 9.2 first, then its judge (F3-G5 to F3-G7). The other books wait for the PASS.
2. The books with lone boxes, one book at a time: Adventure 9.3 (also closes S9.10), 9.1, 8.3, 8.2, 8.1, 7.2.
3. The books with 0 lone boxes, because their pages move: Adventure 7.1, Quest 6.2, Quest 6.1, Quest 5. The held file of Quest 5 predates the fix rounds 1 to 3 (decision D-S9-21). It needs this rebuild and judge before any print order.
4. Each book is judged. 11 judges in all.

With B-4 only: rebuild Adventure 9.3 and judge it once. Rebuild the 10 other books for the manifests and show `equal N, changed 0` for every page. Those judges keep their result, as in fix round 1.

The tower session and this session split the books as the plan says (D-S9-21). Both sessions use the same kit commit. No book builds before the Green commit lands.

### Commands

```bash
RED_TEST_COMMAND='set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/chibi-quest-layout-parity.test.ts __tests__/chibi-quest-step3-group.test.ts __tests__/chibi-quest-page-flow.test.ts'
GREEN_TEST_COMMAND='set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/chibi-quest-layout-parity.test.ts __tests__/chibi-quest-step3-group.test.ts __tests__/chibi-quest-page-flow.test.ts __tests__/chibi-quest-toc-fit.test.ts __tests__/chibi-quest-badge-fit.test.ts __tests__/chibi-quest-kit.test.ts __tests__/chibi-quest-print-sizes.test.ts __tests__/chibi-quest-print-floor.adversarial.test.ts __tests__/chibi-quest-picture-keep.test.ts __tests__/chibi-quest-picture-keep.adversarial.test.ts __tests__/chibi-quest-hero-row-type.test.ts __tests__/chibi-quest-hero-row.adversarial.test.ts __tests__/quest-5-fix-r1.test.ts project.test.ts'
PROJECT_LINT='set -o pipefail; cd dashboard && npx eslint lib/document-wrapper/chibi-quest-styles.ts __tests__/chibi-quest-layout-parity.test.ts __tests__/chibi-quest-step3-group.test.ts __tests__/helpers/book-project-rows.ts --no-error-on-unmatched-pattern'
PROJECT_CHECKS='set -o pipefail; cd dashboard && npx tsc --noEmit'
PROJECT_TESTS='set -o pipefail; cd dashboard && CI=true npx vitest run --exclude __tests__/storytime-unit2-sound-stage.test.ts'
```

The filter `project.test.ts` selects the 11 per-book files. `quest-5-fix-r1.test.ts` runs with `MEASURE_PHASE_BASE_SHA=d23171ba` (decision D-S9-3). The inner loops may use `npx vitest run --changed <role_base_sha>` (AGENTS.md). The gates keep the full commands. Run the full suite in ONE run.

### Intentionally-red aggregate suite

The recorded earlier failures stay as recorded (`__tests__/constants.test.ts` 'includes Adventures 1.0 as a primary workbook option', and `__tests__/origins-thai-support.test.ts` cases origins-2-a0 and origins-3.1-a0). The exclude of `__tests__/storytime-unit2-sound-stage.test.ts` stays. Between the Red commits and the Green commit the aggregate holds exactly these red tests: 12 tests of the two new files and 1 test of the page-flow file. The helper commit keeps the 11 per-book files green. After the Green commit the aggregate holds no red test of this round.

### Fixtures, mocks, and live-behavior proof

- Fixtures: the CSS text of `getChibiQuestStyles()` and `getPrintStyles()`; the primary template text; 7 package lessons stripped of Thai text; the real wrapper; the Chrome layout of 11 lessons-cases (3 for R29, 2 for R32, 4 for R33 with two layouts each).
- Mocks: none. Chrome, Paged.js and the real wrapper run. The pictures are one data URI.
- Live behavior proof: R29, R32 and R33 lay out real pages. The rebuild of Adventure 9.2, the checks, the counter and the look judge read produced bytes. R27, R28, R30, R31, R34, R35 and R36 are artifact tests. Do not record an artifact row as live proof.
- R29 stands in for the books that are not built. It proves the equality of layout and print for three lessons. The prediction table covers all 154 lessons by injection. It is not a product build.

### Architecture guardrails and changed-contract risks

- The kit file is shared. The monorepo copies it. The commit ids go to the PM (gate F3-G11).
- The block sits under `.look-chibi-quest` and `body.look-chibi-quest`. The classic wrapper never calls `getChibiQuestStyles()`. Rows R30 and R35 guard that. The classic golden output test (`quest-5-fix-r1.test.ts` R22) stays green.
- The keep container stays `avoid`. A change of the container breaks 4 lessons that pass today (B-1). Row R31 and mutant M76 pin it.
- Paged.js does not keep the break pairs between sibling elements. Three glue variants gave the same 2 orphan fragments. Any later rule that relies on `break-after: avoid` or `break-before: avoid` between siblings needs a live row.
- Changed contracts: the helper rows S9-R11 and S9-R15 (R35); the page-flow row of the hero row (R36); the page map baseline of Adventure 9.2 for gate S9-V09 (D-S9-23); the cross-book digests of S9-V13; the table of contents numbers of every rebuilt book (they follow the new page numbers, and P21 checks them).
- `chibi-quest-kit.test.ts` scans the whole CSS text, comments included, for banned words. The comments avoid them.
- The lesson style sheet is still a late sheet (fix round 2). Any print rule of the template that changes a height must have a pin. R29 is the guard. It catches a new print-only height rule in the template.

### Risk list and falsification

| Risk | Falsification test |
|---|---|
| A-1 moves pages in books that have no lone box (Quest 5, 6.1, 6.2, Adventure 7.1) and adds blank pages in Quest 5 and Adventure 7.1. | Gate F3-G8: the page count and the look judge. A blocking finding stops the book. The blank count is a note with numbers. |
| A-1 changes a page that the S5 proofs fixed (Adventure 9.2 lesson 9). | Gate S9-V09 in its new form. The 13 steps must stay in order in 14 of 14 lessons. |
| The injection run is not the product. | Gate F3-G5: the page count of the Adventure 9.2 rebuild equals 239. |
| The release rules in B-4 split a group that fits. | R33 for lessons 3, 5, 9 and 11, and the page counts of the 4 other books (0 pages change). |
| A split paragraph 1 prints badly. | The look judge reads the pages of lessons 10 and 13 (the pages 155 and 156 of the scratch run). The look is a note, not a block. |
| A new orphan header or split write-in box appears under A-1. | The counter does not see it. The judge and P17 to P19 do. R29 does not see it. |
| The kit change hides a classic change. | R30: the classic digest, and `quest-5-fix-r1.test.ts` R22. |
| Hand-checked counters (my layout counter) differ from the raster counter by 2 pages. | Gate F3-G4 holds the raster counter as the record. The control numbers are the held values. |
| The new test reads Thai text. | R34 and the strip in the test. |

### What is NOT tested

- The lone step 5 box (13 pages) stays. No safe CSS rule removes it. Rule A-3 adds an orphan header. A template wrapper (`.keep-together` around the header, the description and the first note of step 5) is a possible later task. It changes the shared partial.
- The look of the split paragraph 1 in 2 lessons. The judge reads it. No row measures it.
- The pages of the back matter (glossary, answer key, spelling practice, certificate) and the lesson PDFs under A-1. They move. Only the gates and the judge read them.
- The 7 books that the Red files do not name. Their numbers are predictions by injection until each build runs.
- The blank counts in print metric. They are a proxy of box bottoms. The judge table (ink) is the record.
- The two pages that the two counters count differently (Adventure 8.2 page 138 and Adventure 9.3 page 175). The cause is unproven for page 138.
- The on-screen compile preview and the classic books. The monorepo copy of the kit.
- Spend, the print order, and the release of every file stay out of this round. Every file stays held with no date.

### Anti-pattern coverage and falsification

A1 and A8 are retired. A2 to A10 are active. A11 is reserved. Every defense names a row or a gate and has a falsification condition.

| Anti-pattern | Defense in fix round 3 | Falsification condition |
|---|---|---|
| A2, consent-blind publish gate | Not applicable. The round publishes nothing. Gate F3-G10 checks the held state. | A dated delivery line or a spend record fails F3-G10. |
| A3, digit-only as a labeled count | R29 prints `sections compared N`. The counter prints `lone_step4_pages N`, `lone_step5_pages N`, `puzzle_cases N`. No bare digit regex stands alone. | A date or a year passes a bare digit regex. The labeled parse fails on a wrong list. |
| A4, vacuous-pass on nothing-done | R29 asserts at least 10 sections for each case. R33 asserts at least 2 replaced pairs, so it is RED at the base. The counter control (F3-G4) needs the held values 9, 7, 5. R34 asserts 3 files read. | An empty layout passes R29. A counter that prints 0 passes the gate. |
| A5, false-claim text versus test reality | The logs hold the real exit code of every command and gate. The Red log states the real failed and passed counts. The words "all checks pass" stand only when all exit 0. | Red exits 0 before Green, or a recorded non-zero exit carries a pass claim. |
| A6, registry-note overstatement | The plan note says "lone step 4 pages 36 to 5 (prediction)" until each book is built. It says that the lone step 5 class stays. It never says "resolved" while the counter reads above the prediction. | A "fixed" claim while the counter reads above 4 for Adventure 9.2. |
| A7, over-broad filter swallowing real hits | The Thai strip uses the class U+0E00 to U+0E7F and the keys `th` and `*_th`. The helper row compares rules by selector, not by an English word. | A strip that drops a line with an English word fails the lesson text count. A regex that matches `badge` in a comment lets a wrong rule pass, so R35 compares selectors. |
| A9, pre-existing test references archived track paths | The tests and this part name live paths. The Red log path names the live run folder. | A reference to `measure/archive/<id>` fails the static resolve check. |
| A10, generated-facts drift after structural change | The manifests of every rebuilt book are rewritten at the new head. R27 and R28 read the pinned values from the template. The page counts are recorded and not pinned. | A template change without a new pin fails R27 or R28. A stale manifest fails P8. |

### Review gate applicability

- **Review A, correctness: applies, one pass.** It covers the diff of `chibi-quest-styles.ts` since the Green base, the helper commit, the page-flow change, the two test files and the counter script. It runs after the Green commit and before the first rebuild, report-only, on a route outside the Red and Green families. It looks for a lesson that the 11 books do not hold.
- **Review B, security: does not apply.** The round adds no input path, route, secret or user data. The tests read local files and the one network call stays out (no pictures are fetched).
- **Review C, route or CLI contract: does not apply.** No route, flag or option changes.
- **Adversarial testing: no separate round.** The mutants M67 to M81 are the coverage.
- **UX review: the look judge of gates F3-G7 to F3-G9.** It reads every page of each rebuilt book, and it reads the pages 155 and 156 type of case (the split paragraph 1) with numbers.
- **Browser review: does not apply.** The proof is the printed raster and the text layer.

### Decisions (proposed; the PM may reverse each one)

D-S9-22 (the two rules): rule A-1 and rule B-4 are separate. The PM can stop A-1 and keep B-4. The default is both, with B-4 first. A-1 starts after the PM reads the table of this part.

D-S9-23 (the proof baseline): after A-1, gate S9-V09 for Adventure 9.2 stops comparing the page map of lesson 9 with `adventure92-l09.pdf`. It uses the rule set of the other books. The cross-book digest list of S9-V13 follows the rebuilt books. Without this decision the gates fail by design.

D-S9-24 (the helper rows): the Red role changes S9-R11 to a comparison by rule, and S9-R15 to 4 commits, in one commit before the new tests. A line regex cannot allow a removed `break-inside` line without allowing any keep change.

D-S9-25 (the open lone step 5 class): the lone step 5 box is not fixed. It stays a note with numbers. A template wrapper is a later task.

D-S9-26 (the class of B-4): the split of paragraph 1 in 2 lessons is a look note. It is not a blocking class. If the judge finds a defect, the PM chooses B-5 (11 pt), or a content change (B-8).

### Handoff to the orchestrator

1. Capture `fix3_base_sha` right after this commit and export `MEASURE_FIX3_BASE_SHA`.
2. Add the plan tasks S9.F3.0 to S9.F3.5: Red; Green; rebuild and judge of Adventure 9.2; the other books; Adventure 9.3 and the close of S9.10; the kit commit ids to the PM.
3. Show the PM the table "The answer for the PM". Ask the PM for D-S9-22. The default stands if the PM stays silent: both rules, B-4 first.
4. Assign the Red role (the helper commit R35, the page-flow change R36, the two test files, the log). Then the Green role for `chibi-quest-styles.ts`. Then Review A. Then the rebuild role for the counter, the control, and Adventure 9.2. Then the look judge on a Claude route.
5. Send the commit ids of `chibi-quest-styles.ts` of rounds 1 and 2 and of this round to the monorepo session through the PM. Facts changed: none for the company. The page counts of 11 books move if A-1 ships.

Skip Review B, C, the separate adversarial round, and the browser review, for the reasons above. Do not fix the recorded `PROJECT_TESTS` failures. Do not stage the files of other roles. No push of a role, no amend, no reset.
