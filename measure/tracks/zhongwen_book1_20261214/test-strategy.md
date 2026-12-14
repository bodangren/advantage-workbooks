# Test strategy: Zhongwen Advantage Book 1, lessons 1 to 14, in English with a script layer and the Thai slots marked

Track: `zhongwen_book1_20261214`. Written 2026-12-14 by the plan author (Author model: claude-agent/sonnet#high, run_id 11248). Revised 2026-12-14 (run_id 11252) after the spec review of 5acde944. Revised again 2026-12-14 (run_id 11259) after the second spec review of 0c955060 (run_id 11256) and the strategy review of 813eacf9 (run_id 11258). The section "Spec review record" and the section "Strategy review record" of `spec.md` map each finding to its rows here. Runner: Vitest 5.1 in `dashboard/`.

The PM light gates apply. Phase 1 holds three real Red and Green rounds (schema block, checker, renderer) and a font and print probe. Phases 2 and 3 hold lesson tasks, content reviews and fix rounds. Phase E1 and E2 are conditional exceptions. One dated check runs on its date.

No test count and no check count is pinned here or in `plan.md`. A count is evidence, and the log of the task holds it. A scenario total is read from the control registry (section 3.3), never typed. Every row has a falsification condition: a mutant, a control, or a scratch scenario. Where this file says "the Red role chooses", the Red log records the choice.

This file quotes no real node id, no hanzi of the release and no real word. Synthetic ids use the grammar `zhongwen.test.<name>` only. Synthetic hanzi come from CJK Extension A. A forbidden example (an id of another shape, a Thai character, a real form) is never written here as a literal. The role builds it at run time in a scratch folder. The leak checks scan this file.

## 1. Track facts, risk and review applicability

### 1.1 Facts

| Item | Value |
|---|---|
| Goal | 14 packages of Zhongwen Advantage Book 1. Each gets its package check, its own PDF/X-1a and one look check over every page. |
| Product code of the card | A new schema block, a new checker, a new renderer and print script, all new files except the schema file (additions only). Conditional exception rounds E1 and E2. |
| New test files | `zhongwen-lesson-schema.test.ts`, `zhongwen-package-checks.test.ts`, `zhongwen-release.test.ts`, `zhongwen-render.test.ts`, `zhongwen-print-script.test.ts` in `dashboard/__tests__/`; the fixture file `dashboard/__tests__/fixtures/zhongwen-fixtures.ts`; `zhongwen-review-fix-p1-r1.test.ts` and `zhongwen-review-fix-p1-r2.test.ts` (conditional review fix rounds); `zhongwen-exception-fix-e1.test.ts` and `...-e2.test.ts` (openings). One existing test file gets one narrow edit: `section-order-print-rules.test.ts`, the row PR1 (`spec.md` rule ZI-10). |
| Where real data lives | `~/Desktop/handoff/zhongwen-b1/` (`snapshot/`, `package/`, `slots/`, `topics/`, `pdf/`, `chinese-check/`). No test reads it. |
| Scratch folders | `~/.cache/zhongwen-b1-audit/`, `-probe/`, `-trial/`, `-look/`. Each role takes its own sub-folder, named by its run id. |
| Publication | Option A. No real data is pushed. A commit of labels and counts may be pushed after the leak checks. |
| New npm dependency | None. |
| Thai | 0 code points in every committed file. A test builds Thai from code points in memory (`thaiText` of the fixture module). |
| Hanzi in tracked files | Only synthetic hanzi of CJK Extension A in the Zhongwen test and fixture files. The release characters are all in U+4E00 to U+9FFF, so the two sets are disjoint. The schema accepts both ranges (rule ZI-2), and release membership is a checker row (rule ZI-7). |

### 1.2 Phase map, risk and review applicability

| Phase | Risk | Why | Review A | Independent look verdict |
|---|---|---|---|---|
| 1 audit scripts, snapshot pin, order, base | medium | Scripts outside the repository gate every lesson. A loose control passes a bad lesson. Real data is read on a Claude route. | Not applicable: no product diff. The review pass covers the scripts (Review C). | Not applicable. |
| 1 font probe, parts 1 and 2 | high | A CJK font in PDF/X-1a is a new print risk. A late find forces a full reprint of 14 lessons. | Not applicable: no product diff. | The probe role reads its own synthetic PDF. No lesson verdict. |
| 1 schema round | medium | A new block in a shared schema file. The other three blocks must stay byte-equal. | Applies, in the early Review A. | Not applicable. |
| 1 checker round | high | The checker is the first gate of every lesson. A wrong pinyin or hanzi row passes a wrong Chinese line. | Applies, in the early Review A. | Not applicable. |
| 1 renderer round | high | The print of hanzi and pinyin has no earlier model. The cell contract and the font stack decide every page. | Applies, in the early Review A. Escape of input is part of it. | Not applicable. |
| 2 lessons 1 to 7 | medium | The checker proves the form. Only the content review proves the meaning and the Chinese. Lesson 1 fixes the style. | Not applicable. | Applies: the phase content review role. Never the writer. |
| 3 lessons 8 to 14 | medium | The same as Phase 2. The coverage check closes here. | Not applicable. | Applies. |
| E1, E2 | high | A product change after lessons exist. A full reprint and fresh look checks follow. A third need stops the card. | Applies. | Applies: the reprint reviewer. |
| 4 memory, review pass, hand-off, closeout | high | The memory files leave the session. The hand-off file goes to people outside the team. | Applies: the review pass. | Applies where a fix round changed a lesson. |
| Dated check | low | One file of labels from logs. | Not applicable. | Not applicable. |

No phase has an auth, secret, network or new input channel, so no Review B (security) role exists. The renderer escapes its input (row ZP12), and Review A reads that row. No UX browser review and no API review apply: the card has no UI and no HTTP API.

## 2. Shared rules and routes

- Stage by explicit path. Commit with `git commit -m <msg> -- <explicit paths>`. A product commit message names the round and the role and carries `(track_id: zhongwen_book1_20261214)`.
- A test file that Red wrote does not change between the Red commit and the Green commit. A later Red round may append to the fixture file. The new fixture file equals the old file plus appended bytes: the old bytes are an exact prefix (`EXCEPTION_GUARD` checks the prefix).
- Every heavy command runs in ONE heavy-run wrapper (the row of `plan.md`). A scratch helper never calls the wrapper. The wrapper calls the helper. Heavy means any `npx vitest`, `npx tsc`, `npm run lint`, any `tsx` script that starts Chrome, and Ghostscript steps. Git, grep and python audit scripts are light.
- Inner loops of Red and Green run `cd dashboard && npx vitest run --changed <role_base_sha>` and name the filesystem readers: `__tests__/section-order-print-rules.test.ts` and every `zhongwen-*` test file that reads a file with `fs`. A gate runs the full suite once, with no filter and no exclusion.
- Fixtures are synthetic. Every id uses the `zhongwen.test.<name>` grammar. A Thai code point in a fixture is built in memory. A grammar boundary (a long id, a Unified-block hanzi) is built in memory.
- Every count in a row or a log comes from a labeled line on its own line. An anchored pattern such as `^slots: [0-9]+$` reads it, and the row compares it as an integer. A pattern that matches any digit is banned. A hash goes on its own line (`package_sha256: <hash>`), never at the end of a label line.
- Every list in a row is a literal list in the test, compared in order. A bare length check is not enough. A set of rows is compared as a set, never by its size.
- No `it.skip`, `it.todo`, `it.only`, `it.fails`, `skipIf`, `describe.skip` or `describe.only` in a Red file.
- A Red round declares its Green paths in the record line `green_paths:` (spec "The record"). The Red log copies it.
- A negative Thai fixture is built in memory from a code point number (`thaiText`). No test file holds a literal Thai character or a Thai escape sequence.
- Scratch paths are isolated by run: `~/.cache/zhongwen-b1-<kind>/<run_id>/`. Shared pinned inputs (the snapshot, the order file, the scripts) are read only. Per-run output goes to the run folder.
- At each phase closeout, `git diff --stat <phase_base_sha> -- dashboard/package.json dashboard/package-lock.json` lists 0 files.

### 2.1 Routes and the family rule

The rules RT-1 to RT-10 of `spec.md` are the contract. This table is the summary.

| Role class | Pick | Route rule |
|---|---|---|
| Spec review, strategy review | `spec-review`, `review-b` | A family other than the author, with `--not-family claude`. Reads card files only. |
| Product authors: Red, Green of the three rounds, review fix rounds, E<n> rounds | `red`, `green` | `--not-family claude`. Every Green pick also excludes the family of the Red role of its round. |
| Script authors: base, look rules, audit scripts, memory, reconcile, E<n> base | `green` | `--not-family claude`. They open no real data. |
| Code reviews: early Review A, Review A and Review C of Phase 4, E<n> Review A | `review-a`, `review-c` | `--not-family claude` and `--not-family` for every author family of the role logs. Review C also excludes the family of Review A. |
| Real-data roles: snapshot pin, order pre-flight, probe, lessons, content reviews, content fixes, reprints, verifications, dated check, hand-off, closeout, archive | `green`, `review-b` | Claude only: `--not-family` for every non-Claude family. |
| Final acceptance | `final-acceptance` | Claude only, and its run id differs from every other role of the card. |

The first four lines of each role log are `route:`, `run_id:`, `role:` and `round:`. The gate row `ROUTE_GUARD` reads them (controls RT1 to RT11, section 3.8). A pick with no route means the step waits. There is no fallback route. A Claude verification task records labels and is not an independent acceptance.

**Audit roles make no commit.** The spec review, the strategy review, Review A, Review C, the content reviews and the final acceptance write result files. The orchestrator commits them by explicit path. An audit role writes only its own result `.json` and `.log` in `measure/runs/zhongwen_book1_20261214/`, its authorized sidecars (the look check files of a content review) and scratch under its own run folder. It writes no page image: the writer produces the images (spec section (h)).

### 2.2 Write scopes

| Role | May write |
|---|---|
| Red | Its Red test files and fixture additions (the allowlist of `spec.md`), its scratch run folder, its log, and its record lines. |
| Green | The paths of its `green_paths` line, its scratch run folder, its log, and its record line. |
| Script author | `~/.cache/zhongwen-b1-audit/` and its scratch run folders, and the tracked card files that its task names. It reads synthetic fixtures only. |
| Audit role | Its result files and authorized sidecars (above). |
| Claude real-data role | The handoff folder paths of its task, its scratch run folders, and the tracked labels that its task names. |
| Probe role | `~/.cache/zhongwen-b1-probe/<run_id>/`. It writes real PDFs and images there. |

Synthetic package and snapshot fixtures are allowed for every role: the tracked fixture file, and `~/.cache/zhongwen-b1-audit/controls/<run_id>/`.

## 3. Phase 1

### 3.1 Probe facts (labels only, 2026-12-14)

The release holds 153 words, 185 characters and 89 radical nodes (F8 to F11 of `spec.md`). Every word holds as many syllables as hanzi. The release pinyin is NFC with 21 distinct tone-marked letters. 40 words hold a neutral syllable, and 4 hold only neutral syllables (ASCII pinyin). These facts drive the controls ZC3, ZC4 and ZK8. The release also holds 195 raw radical keys but 194 distinct radical links (one character repeats a key), and 89 radical nodes with 87 distinct numbers (two numbers are each held by a plain node and a variant node). The observed radical numbers run from 1 to 209, and the schema bound is 214. These facts drive ZR6, ZK9, ZK9b and ZS18. The release pinyin has 4 neutral ASCII forms that equal ordinary English letters, so the leak scan does not match them (LK1).

### 3.2 Decisions

The decisions Z-D1 to Z-D10 are in `plan.md`. The orchestrator can reverse each one before the Red role of its round starts.

### 3.3 The audit scripts, the pre-flight and the controls

The scripts live outside the repository in `~/.cache/zhongwen-b1-audit/`. They run on synthetic data in the audit tasks and on real data on a Claude route later. The generator `make_controls.py` builds, in `~/.cache/zhongwen-b1-audit/controls/<run_id>/`, a synthetic snapshot of the grammar `zhongwen.test.<name>` with Extension A characters, a good set of 3 packages `z01.json` to `z03.json`, a synthetic order file, a log folder, and the control registry `registry.json`. The registry lists every control id of this file with its script, its input and its expected labels. Every scenario total of a log is read from the registry. The runner `run_controls.py` reads the registry.

**Port.** The generators and walkers of the Math scripts are ported, not copied. The file prefix is `z` (pattern `^z[0-9]{2}\.json$`), the field paths are the Zhongwen paths of `spec.md`, and the Math record layout is gone. A folder that holds only `m01.json` gives `packages_empty` (ZC33).

**Rules of the runner.**

1. **Known good first.** Before each mutation of a script, the runner runs the good set through that script. The good run must pass with every defect label 0 and every positive label above 0. A control run whose good run failed is invalid.
2. **Own label only.** A bad input fails with its own label and no other. Where one defect gives two script labels by design, the control lists both.
3. **Classes.** A control has one class: P (positive, must pass), R (raw: invalid JSON or a wrong top-level type), F (folder), W (warning only) or S (a schema-valid defect). The runner reports the controls of each class apart.
4. **Two stubs.** The stub `always_pass.py` prints every label at its pass value and exits 0. It must trip every rejecting control (R, F, S, W) and must not trip a P control. The stub `always_fail.py` exits 1. It must trip every P control. The log holds `stub_pass_tripped`, `stub_pass_wrong` (a P control tripped by it: 0 expected), `stub_fail_tripped` and `stub_fail_wrong`.
5. **Duplicate identity.** A duplicate is a normalized English value (lower case, trimmed, runs of spaces collapsed) that stands at two paths of the same kind (sentence, caption, title, choice) in different packages, or at two paths of one package, outside the permitted frames. The permitted frames are the step `title`, the step `instruction`, and the `frame` of steps 8 and 11. A step 6 repeat of a step 3 line is not a duplicate script line. A repeated headword token is not a script line.
6. **Label classes of tokens.** A token pinyin falls in exactly one class, in this precedence: `pinyin_tone_digit_form`, then `pinyin_no_tone_mark`, then `token_pinyin_mismatch`. A token hanzi that differs from its node is `token_hanzi_mismatch` only. `hanzi_not_in_snapshot` counts hanzi of the note fields (`character.hanzi`, char note `hanzi`), not token hanzi.

| Id | Class | Control (synthetic) | Expected script labels | Real checker (rows, `CONTROL_FIDELITY`) |
|---|---|---|---|---|
| ZC1 | P | The good set: 3 packages, a synthetic snapshot, a log folder | Every defect label 0. `packages_found` and `chinese_check_lines` above 0. Exit 0. | `fails: 0`, `warns: 0` |
| ZC2 | S | A step 5 `character.hanzi` that is in the script range and not in the snapshot | `hanzi_not_in_snapshot: 1` only | OV6-like: `hanzi-in-snapshot`, `step-reuse` |
| ZC3 | S | A token pinyin with the tone mark removed where the node holds one (otherwise valid) | `pinyin_no_tone_mark: 1` only | `token-matches-node` |
| ZC3b | P | A neutral-only word with no mark, equal to its node | Passes. No false positive. | `fails: 0` |
| ZC4 | S | A token pinyin written with a tone digit | `pinyin_tone_digit_form: 1` only | OV1 |
| ZC5 | S | A token with two hanzi and one syllable | `pinyin_length_mismatch: 1` only | OV4 |
| ZC6 | S | A Thai gloss field that holds plain English | `th_gloss_not_slot: 1` only | OV15 |
| ZC7 | S | A hanzi in an English sentence field; a tone-marked word in another English field | `release_word_in_english_field: 2` only | OV17 |
| ZC8 | S | A synthetic node id in a log file under the second of two scan roots | `log_node_id_hits: 1` only. The scan takes `--node-ids <file>`. | not applicable |
| ZC9 | S | A token hanzi that differs from its node, the new hanzi is a snapshot character | `token_hanzi_mismatch: 1` only | OV5 |
| ZC10 | S | A token pinyin with another valid tone than its node | `token_pinyin_mismatch: 1` only | OV3 |
| ZC11 | S | A token that names a word of a later lesson | `forward_words: 1` only | OV32 |
| ZC12 | S | A radical note with another number | `radical_note_mismatch: 1` only | OV29 |
| ZC12b | S | A character with two notes whose variant flags are swapped (the set of numbers and the set of flags stay equal) | `radical_note_mismatch: 1` only | OV29 |
| ZC13 | S | A package with a Thai code point on a Thai side (a JSON escape in a scratch file) | `thai_chars: 1` in the shape audit. Exit 1. | OV14 |
| ZC14 | F | An empty package folder | Exit 2 and `packages_empty: yes`, for each audit script. A folder with 0 packages never gives `pass` for a script that needs packages. | not applicable |
| ZC15 | S | A script line repeated in two packages | `duplicate_script_lines: 1`. A repeated headword token and a step 6 repeat do not count. | `fails: 0` |
| ZC16 | S | A 13-word English sentence (step 8 `question.en`) next to a valid script line of 8 tokens | `sentences_over_limit: 1` only | OV28, warn `style-english` |
| ZC16b | S | A valid script line whose nested `gloss.en` holds 13 words, its token text unchanged | `sentences_over_limit: 1` only. The audit skips the token text and reads the gloss. | OV28, warn `style-english` |
| ZC17 | S | An 11-word step `instruction.en`; a 7-word option text of step 7 (`options[].text.en`); a 7-word choice text of step 9 (`choices[].text.en`) | `imperatives_over_limit: 1` and `choices_over_limit: 2`, each alone | OV28, warn `style-english` |
| ZC18 | S | A 3-sentence `forge_brief` with a 13-word sentence | `sentences_over_limit: 1` only | `fails: 0` |
| ZC19 | S | A hint of 1 word and a hint of 9 words; a picture with a `file` key; a lesson with two pictures | `hint_words_out_of_range: 2`, `picture_file_keys: 1`, `pictures_not_three: 1`, each with its own label | `picture_file_keys` is OV12 (`schema`) |
| ZC20 | P | Every output of every audit script and of `token_fill.py` (the standard output and the standard error), on the good set and on every bad control | 0 copies of the sentinel word, 0 hanzi, 0 pinyin words, 0 node ids and 0 Thai characters. Scripts print counts, file names and paths. | not applicable |
| ZC21 | S | `token_fill.py` on a synthetic id with `--out <file>` | The file holds the token JSON equal to the synthetic node, the character notes (distinct radical links, rule ZI-8) and the stroke counts. The standard output holds labels only. An unknown id exits 2 and writes no file. A Thai code point in the snapshot exits 2. | not applicable |
| ZC22 | S | `order.py` on the fixture OF1 (below) and on the split table | Rule of the fixture and the table below | not applicable |
| ZC23 | S | A headword gloss of 7 English words next to the good set | `gloss_words_out_of_range: 1` only. The real checker passes: the audit is not redundant. | `fails: 0`, warn `style-english` |
| ZC24 | P | `SCRIPT_AUDIT` on the good folder; on a folder whose packages hold 0 Chinese lines; on one package with `--only 2` next to a folder of three | The good folder gives `packages_found` above 0, `chinese_check_lines` above 0, one line `lesson: N chinese_check_lines: <n>` for each package, and the ordered key list that equals the literal list of the control. The folder with 0 lines fails the positive label. `--only 2` reads one package and prints its own line. | not applicable |
| ZC25 | S | The order file and the topic list: a CRLF line end; a blank line; a space in place of the TAB; two rows with the same lesson number; a lesson 3 row missing (a gap); a topic row whose columns 1 to 3 differ from the computed values (stale) | Each fails `order_file_format_ok: no` or `topics_stale: yes` with its own message. A rerun on a populated topic list keeps the columns 4 and 5 byte-equal (`topics_overwritten: 0`). Two topics that differ only in case give `topics_unique: no`. An empty topic cell passes before its lesson task and fails when `topics_populated_through` is required. | not applicable |
| ZC26 | S | Two packages with an equal `lesson_title.en` | `duplicate_titles: 1` only | `fails: 0` |
| ZC27 | S | Two packages with an equal picture caption `en` | `duplicate_captions: 1` only | `fails: 0` |
| ZC28 | S | An 8-word run shared by two different English values of two packages | `duplicate_sentence_runs: 1` only | `fails: 0` |
| ZC29 | P | The same step `instruction.en` and the same `frame` in all three packages (permitted frames) | All duplicate labels 0. | `fails: 0` |
| ZC30 | S | Two pictures with the same slot id in one package | `picture_slot_ids_not_unique: 1` only | OV12-like: `schema` |
| ZC31 | F | A file `z03.json` whose meta lesson number is 4 | `file_number_mismatch: 1` only | not applicable |
| ZC32 | R | Invalid JSON in `z02.json`; a JSON array in `z02.json` | Exit 2 and `package_unreadable: yes`, for each script. No other label counts. | exit 2 |
| ZC33 | F | A folder that holds `m01.json` only; a folder that holds the good set and `m01.json` | The first gives `packages_empty`. The second gives `packages_found: 3`. | not applicable |
| ZC34 | S | The good set with one `chinese_line_ids` list taken before a fix and the package changed after it | `CHINESE_MARKS` fails on the ordered list, also when the count is equal (a literal control of the `CHINESE_MARKS` comparison) | not applicable |

**The order fixture OF1.** Words `w1` to `w10`, source ids 1 to 10. Level 1 holds `w1` to `w5`, level 2 holds `w6` to `w10`. Radical sets: `w1` A; `w2` B; `w3` A and C; `w4` C; `w5` B; `w6` D; `w7` E; `w8` D; `w9` F; `w10` G. The option `--lessons-per-level 2` gives sizes 3, 2, 3, 2. A taken word adds its radicals to the lesson set, also in the fallback case. Expected order (literal): lesson 1 `w1 w3 w4`; lesson 2 `w2 w5`; lesson 3 `w6 w8 w7`; lesson 4 `w9 w10`. The control also runs with the node and edge lists shuffled: the output file is equal. A source-only order would give `w1 w2 w3`, `w4 w5`, `w6 w7 w8`, `w9 w10`, so the control rejects it.

**The split table** (`split(n, k)`, no packages needed): (83, 7) gives 12 six times and then 11; (70, 7) gives 10 seven times; (5, 2) gives 3, 2; (7, 3) gives 3, 2, 2; (6, 3) gives 2, 2, 2; (3, 3) gives 1, 1, 1. A snapshot with fewer words in a level than `k` exits 2. A small split test never uses a valid package fixture.

**Order modes.** `order.py --mode generate` writes the order file and the topic list. It exits 2 when the order file exists already, unless `--replace` and a reason are given. `order.py --mode validate` is read only: it recomputes the order, compares it with the file, and exits 1 with `order_matches_rule: no` on a difference. The file bytes are equal before and after a validate run. A rerun of generate never replaces a failed order before a validate run has recorded the failure. An edge from a level 2 word to a level 1 word gives `prereq_against_order: 1`.

**Mutants of the scripts.** Each mutant has a recorded exit code in the audit task log, and it fails the controls named after it.

| Id | Mutant | Fails |
|---|---|---|
| MS1 | The language audit skips every field of a script line | ZC16b |
| MS2 | The language audit counts hanzi as words | ZC16 |
| MS3 | The audit compares the pinyin without the tone | ZC10 |
| MS4 | The audit accepts a neutral word that lost a mark where the node has one | ZC3 |
| MS5 | The log scan reads the first root only | ZC8 |
| MS6 | The audit skips the headword gloss limit | ZC23 |
| MS7 | A script reads 0 packages as `pass` | ZC14, ZC24 |
| MS8 | `order.py` overwrites a populated topic | ZC25 |
| MS9 | A script prints the token JSON on the standard output | ZC20, ZC21 |
| MS10 | `order.py` sorts by source id only | ZC22 (OF1) |
| MS11 | `order.py` compares a word with the seed radicals only | ZC22 (OF1) |
| MS12 | `order.py` takes the last unassigned word in the fallback | ZC22 (OF1) |
| MS13 | `order.py` ignores `--lessons-per-level` | ZC22 (split table) |
| MS14 | The shape audit selects the prefix `m` | ZC33, ZC1 |
| MS15 | The shape audit skips the file number check | ZC31 |
| MS16 | The duplicate audit counts a permitted frame as a duplicate | ZC29 |
| MS17 | The duplicate audit ignores a repeated caption | ZC27 |
| MS18 | The radical audit compares the three components as separate sets | ZC12b |
| MS19 | A script lets invalid JSON exit 0 | ZC32 |
| MS20 | `order.py --mode validate` rewrites the file | ZC22 (read-only byte check) |

### 3.4 Round A: the schema block, Red rows

The Red role writes `zhongwen-lesson-schema.test.ts` and the fixture file. The fixtures build a good lesson (`buildZhongwenLesson`), a good package, and a synthetic snapshot builder that follows F8 to F11 and F30 (field names only). The test reaches the Zhongwen block through a namespace import of the schema file and a lookup helper. It reaches `package.ts` through the guarded loader of section 3.10 (RP-1). The proof protocol of section 3.10 applies. The messages that a base failure may carry in this round are exactly `ZhongwenLessonSchema export is missing` and `ZhongwenPackageSchema export is missing`. Every row calls `lessonSchema()` first, so its first failure at the base is the first message. The rows ZS13 and ZS20 call `packageSchema()` after it.

| Row | Assert | Base |
|---|---|---|
| ZS1 | `ZhongwenLessonSchema` parses the good lesson. | F |
| ZS2 | `it.each` over the 13 step ids: the step at index i has the id, the number and the kind of the table of `spec.md`. `ZHONGWEN_STEP_IDS` and `ZHONGWEN_STEP_KIND` equal the literal lists. | F |
| ZS3 | Two steps swapped fail at the path `steps`. A step removed fails. A 14th step fails. | F |
| ZS4 | `it.each` over a literal table of the 12 answer references (path, step): removing the reference fails at its path. | F |
| ZS5 | A Thai code point in an English field fails. The text is built from code points in memory. | F |
| ZS6 | A Thai side that is neither a slot marker nor Thai text fails. A marker with a hint of 81 characters fails, and one of 80 passes. `[TH:x]` with no space fails. A valid marker passes. | F |
| ZS7 | A hanzi in an English side fails. A tone-marked letter in an English side fails. | F |
| ZS8 | A token with no node, a node outside the node grammar (upper case, no dot), a hanzi that is a Latin letter, a hanzi that is a code point of CJK Extension B (built in memory), a pinyin with a digit, a token whose syllable count differs from its hanzi count, and an empty token list each fail at their path. A token hanzi of CJK Extension A passes. | F |
| ZS9 | The Primary, Science and Math fixtures do not parse as a Zhongwen lesson. The Zhongwen lesson parses with none of the three schemas. | F |
| ZS10 | `grade_band` other than `p3-p4` fails. `lesson_shape` other than `zhongwen-13` fails. | F |
| ZS11 | Duplicate picture slot ids fail. A picture with a step that is not a Zhongwen step id fails. A slot id outside the local grammar fails. | F |
| ZS12 | Strict objects at every depth: `it.each` over a literal table of the nested object paths (token, script line, char note, radical note, copy box, line box, check item, option, choice of both kinds, order item, completion item, choice token, question, prompt, picture, bilingual field, meta, release, approval): an unknown key at that path fails at that path. An unknown key at the top of the lesson and of the package fails. | F |
| ZS13 | `ZhongwenPackageSchema` parses the good package. A bad release sha256, a lesson number below 1 and a missing `meta.book` each fail. The approval block defaults to draft. | F |
| ZS14 | The script line: a closing mark outside the five code points fails. Text with `<`, `>`, `&` and quotes in an English side, in `meta.title` and in a picture caption **passes**. The same characters in a pinyin string fail. | F |
| ZS15 | The existing exports of the Primary, Science and Math blocks are still functions or schemas of the same names. | P |
| ZS16 | Ranges and grammar apart from membership. Code points are built in memory from hexadecimal numbers. `ZhongwenHanziSchema` accepts one code point at each bound of the Unified block and of Extension A, and rejects two code points, an empty string, a code point above Extension B's start and a Latin letter. `ZhongwenWordHanziSchema` accepts 1 to 3 code points and rejects 4. `ZhongwenNodeIdSchema` accepts `zhongwen.test.alpha` and an id built in memory with 5 segments, and rejects an upper case id, an id with no dot and an id with a space. `ZhongwenLocalIdSchema` accepts `a`, `c12` and an id of 16 characters, and rejects 17 characters, an upper case letter, a dot, a leading digit and an empty string. The schema never reads a snapshot. | F |
| ZS17 | Reading length (rule ZI-9) and the 2 to 8 token rule (ZI-12): 3 reading lines parse; 2 fail at `steps.2.lines`; 6 parse; 7 fail. A script line of 1 token fails; 2 and 8 pass; 9 fail. Step 6 with 3 boxes parses, and with 2 or 4 boxes fails. | F |
| ZS18 | The radical note: `number` 0 and 215 fail, and 1, 209 and 214 pass. `variant` is required and is a boolean. A `name` of 5 words fails. A character note with 0 or 3 radical notes fails, and `strokes` 0 and 17 fail. | F |
| ZS19 | Limits (ZI-12): `it.each` over a literal copy of every limit that the schema owns (path, minimum, maximum). The list at the minimum and at the maximum passes. The list one below the minimum and one above the maximum fails. For each variable list, removing one item below its minimum fails at that list's path (headwords 9, preview 2, `script` 0, order tokens 1, writing tokens 2, model lines 1, radical notes 0). The counts fixed by ZI-3 hold (3 notes, 6 check items, 8 practice items, 4 order items, 3 completion items, 3 questions, 3 prompts), and one item fewer fails. | F |
| ZS20 | The package approval parts equal `ZHONGWEN_APPROVAL_PARTS` and default to draft. `lesson_number` 0 and 15 fail. `headwords` of 9 and 13 fail, and 10 and 12 pass. | F |
| ZS21 | Required keys: `it.each` over the 13 steps and the literal list of required keys of each step (ZI-3): removing each key fails at its path. | F |
| ZS22 | Uniqueness: duplicate ids inside one step fail for each list-bearing step (a literal list of the paths). Duplicate choice ids and a repeated option id fail. Step 7 options are `a`, `b`, `c` in order. Step 12 with two equal topics fails. | F |
| ZS23 | Raw key order: a copy of the good lesson with the keys of every object in reverse order parses, and the parsed value equals the parsed good lesson after key sorting. The list order of the steps still matters (ZS3). | F |
| ZS24 | English text: an empty string and a whitespace-only string fail. A `forge_brief` that is empty fails. A marker `[TH: ]` fails. | F |
| ZS25 | Counts tied to the headwords: removing the last key word from step 2 fails at `steps.1.words`. Adding a box to step 4 fails at `steps.3.boxes`. A `strokes` list of another length than its token fails at its path, in step 4 and in step 9. | F |
| ZS26 | Answer fields: `answer_option_id` outside `a`, `b`, `c` fails. `answer_order` that holds a non-integer fails. `answer_order` that is not a permutation passes the schema (the checker owns it, row OV21). | F |

**Mutants MZ1 to MZ34.** Each runs in a scratch copy under `~/.cache/zhongwen-b1-trial/<run_id>/red-schema/` against the reference. The column names the rows that the mutant fails. A loosening mutant fails exactly those rows. A tightening mutant, marked (T), fails those rows and may also fail the rows that assert acceptance of a valid input (ZS1 and the accept parts of the other rows). Rule RP-6 of section 3.10 checks the full failing set that the Red log records.

| Mutant | Change | Fails |
|---|---|---|
| MZ1 | (T) Drops one step id | ZS2, ZS3 |
| MZ2 | (T) Swaps two kinds | ZS2 |
| MZ3 | Lets a Thai code point pass in `en` | ZS5 |
| MZ4 | Accepts any `th` string | ZS6 |
| MZ5 | Lets a hanzi pass in `en` | ZS7 |
| MZ6 | Accepts any `grade_band` | ZS10 |
| MZ7 | Makes the token node optional | ZS8 |
| MZ8 | Removes the slot id uniqueness | ZS11 |
| MZ9 | Makes one nested object non-strict (the choice of step 9) | ZS12 |
| MZ10 | Lets a Math lesson parse | ZS9 |
| MZ11 | Allows 14 steps | ZS3 |
| MZ12 | Makes the answer reference of step 7 optional | ZS4, ZS21 |
| MZ13 | Lets the marker hint run to 200 characters | ZS6 |
| MZ14 | Accepts a tone digit in pinyin | ZS8 |
| MZ15 | Lets a closing mark outside the five pass | ZS14 |
| MZ16 | (T) Removes `lesson_shape` | ZS10 |
| MZ17 | Lets a reading of 2 lines parse | ZS17, ZS19 |
| MZ18 | Lets a reading of 7 lines parse | ZS17, ZS19 |
| MZ19 | Lets a code point of CJK Extension B pass as a hanzi | ZS8, ZS16 |
| MZ20 | Makes `variant` optional | ZS18, ZS21 |
| MZ21 | Lets an upper case node id pass | ZS8, ZS16 |
| MZ22 | Drops `instruction` from one step key set | ZS21 |
| MZ23 | Lets a script line hold 9 tokens | ZS17, ZS19 |
| MZ24 | Lets a script line hold 1 token | ZS17, ZS19 |
| MZ25 | Makes step 5 accept 4 notes | ZS19 |
| MZ26 | (T) Lets the schema reject `<` in an English side | ZS14 |
| MZ27 | Lets two radical notes pass as 3 | ZS18 |
| MZ28 | Accepts a local id with a dot | ZS16 |
| MZ29 | Accepts a duplicate item id in step 9 | ZS22 |
| MZ30 | Makes the schema depend on the key order | ZS23 |
| MZ31 | Accepts a `headwords` list of 9 | ZS19, ZS20 |
| MZ32 | Accepts a step 4 box count unequal to the headwords | ZS25 |
| MZ33 | Accepts a `strokes` list of the wrong length | ZS25 |
| MZ34 | Accepts a `forge_brief` that is an empty string | ZS24 |

### 3.5 Round B: the checker, Red rows

The Red role writes `zhongwen-package-checks.test.ts` and `zhongwen-release.test.ts` and appends to the fixture file. The fixtures include `buildSyntheticSnapshot(parent)`, which writes the folder `parent/snapshot/` with the four files and the pin list `parent/snapshot.sha256`, and returns both paths. It includes `recomputePins(snapshot, shaList)`, which rewrites the pin list after a test changes a file, so that a label test changes the label only. The proof protocol of section 3.10 applies. The messages that a base failure may carry in this round are exactly `loadZhongwenRelease export is missing`, `runZhongwenChecks export is missing` and `check script is missing`. The release rows call `releaseModule()` first, the checker rows call `checksModule()` first, and the script rows test that the script file exists first.

| Row | Assert | Base |
|---|---|---|
| ZR1 | The release reader reads a synthetic snapshot and returns the tables of rule ZI-14 as literals: the word table (id, level, source id, hanzi, tone pinyin, character ids in word order, ascending source id), the characters, the radicals, the links, the prerequisites, `idMapEntries`, the label, the digest and the domain. | F |
| ZR2 | Pins. Each case gives its error kind: a changed byte, a malformed line (a short hash, one space instead of two), a duplicate name, a name with a path separator, a 3-line list, a 5-line list, a hash of `MANIFEST.txt` that differs from the file it names: `bad_pin`. A missing list, a missing snapshot file: `missing_file`. The label of the knowledge space that differs from the id map, and from the notice, each after `recomputePins`: `label_mismatch`. A good pin list passes. | F |
| ZR3 | The domain comes from the field `domain` of the nodes. A snapshot whose domain value is built in memory from other parts works. Nodes that disagree on `domain` give `bad_data`. A snapshot whose ids hold one prefix and whose field holds another gives the field value. The source of `release.ts` holds none of the forbidden patterns. The test builds the patterns at run time from parts, so the test file holds no release literal. | F |
| ZR4 | A node of kind `standard`, `content_group` or `domain` as a tag fails `unknown-ids`. A `skill` and a `concept` tag pass. | F |
| ZR5 | Advisory data. Two paired snapshots are equal except in `weight`, `confidence`, `derived`, `hsk3Bands` and `yctLevels`. The reader gives deep-equal tables. The checker gives deep-equal reports for the good package and for a package with a radical note defect. | F |
| ZR6 | `radicalLinksOf` returns distinct links as tuples `(node, number, variant)`: a character whose raw key list repeats one key returns one link; two distinct keys return two; two radical nodes of equal number and different variant flags are two links. | F |
| ZR7 | Graph errors, each `bad_data`: a duplicate node id, a kind outside the five kinds, a node with `reviewStatus` other than `approved`, an edge with an unknown end, a word hanzi with no character node, a word whose syllable count differs from its hanzi count, a `supports` set that differs from the characters of the word. | F |
| ZR8 | Ownership and reads. A call-through spy on `fs.readFileSync` sees each of the four files read once from disk. The returned release is deep-frozen. A rewrite of the files after the load does not change the returned release. | F |
| ZR9 | Error exits of the script: a `ZhongwenReleaseError` of any kind, a package that is not a JSON object and a missing package file each exit 2 and print `error: <code>` only. | F |
| ZK1 | The good package: `fails: 0`, `result: pass`, `steps: 13`, `unknown_ids: 0`, `thai_chars: 0`, `slots` equal to the independent count of bilingual objects, `warns: 0`. | F |
| ZK2 | `it.each` over a literal table of the defects OV1 to OV43 of `spec.md` section (b): the mutation of the good package, the expected failing set and the expected warning set, both as literals. The assertion is equality of both sets, so a defect that fails or warns in an extra row fails the test. | F |
| ZK3 | `hanzi-in-snapshot`: a hanzi inside the script range and outside the snapshot fails. The same hanzi passes against a synthetic snapshot that holds it (Extension A). A hanzi in an English field fails `script-in-english-field` and `schema`, and not this row. | F |
| ZK4 | `token-matches-node`: a changed hanzi fails. A pinyin with another tone fails. A pinyin that lost its mark where the node holds one fails. A marked syllable where the node is neutral fails. The check compares character for character. | F |
| ZK5 | `pinyin-form`: a digit, a combining mark (U+0304), U+0251, an upper-case letter, a double space and a tone mark on two vowels of one syllable each fail, in a token and in a `match-pinyin` choice. A neutral syllable with no mark passes. | F |
| ZK6 | `pinyin-length`: a token with a syllable count unequal to the hanzi count fails. A double space does not change the count. | F |
| ZK7 | `th-slots`: a Thai gloss that is plain English fails. Thai text (built in memory) on a Thai side fails `th-slots` and `thai-chars`. A marker with a hint of 81 characters fails. | F |
| ZK8 | `script-in-english-field`: a hanzi or a tone-marked letter in `en` fails. The letter u with umlaut alone is in the tone letter family and fails. | F |
| ZK9 | `radical-note-agrees` (rule ZI-8): the set of tuples of the notes equals the set of tuples of the distinct links. A changed number, variant flag, node or stroke count fails. A character with two distinct links needs two notes. A missing note for a character of a headword fails. | F |
| ZK9b | A synthetic snapshot with a duplicated raw key and a pair of radicals with equal numbers and different variant flags. The correct notes pass. A note set that counts the duplicate twice fails. A note set that merges the equal-number pair fails. | F |
| ZK9c | A character with two radicals (numbers 9 and 12, flags false and true). The notes with the flags swapped keep the set of numbers, the set of flags and the set of node ids equal, and fail the tuple comparison. | F |
| ZK10 | `no-forward-word` with `--order`: a token of a later lesson fails. A token of an earlier lesson and of the same lesson pass. Without `--order` the row reads `not-applicable`. | F |
| ZK11 | `headword-coverage` (rule ZI-13 item 8): a headword missing from step 2 fails. A headword twice in step 2 fails. A headword that stands only in a step 4 box, a step 6 box or a step 9 item fails. A headword in a step 3 line, a step 10 token or a step 11 token passes. | F |
| ZK12 | `headwords-match-order`: a headword set that differs from the order line, in content or in order, fails. | F |
| ZK13 | Output hygiene, on the standard output and on the standard error, on a pass and on every failing exit: labels in the form `key: value` on their own lines. No line holds a node id, a hanzi, a pinyin string or a field value. A package whose `meta.title` holds a sentinel word and which fails gives 0 copies of the sentinel. The FAIL details are `{ path, code }` with a safe path code and a code of `ZHONGWEN_CODES`. The output is the same on every route. | F |
| ZK14 | `--slots --slots-out <file>`: without `--slots-out` the script exits 2 and writes nothing. With it, the file equals the expected TSV literal, the standard output holds only `slots: <n>` and `slots_file_sha256: <hex>` (equal to the sha256 of the file), and no temporary file is left. A TAB, LF, CR and backslash in an English text are encoded and decode to the original. An English text that starts with `=`, `+`, `-` or `@` exits 1 with `unsafe_field` and writes no file. A Thai code point exits 1 and writes no file. A stale destination keeps its bytes after a failing run (equal sha256). An unwritable folder exits 2 and leaves no temporary file. A destination inside the repository exits 2. | F |
| ZK15 | `--order-check` and `--coverage` with `--expected-last N`: a wrong, a repeated and a missing headword set print `mismatch`, `repeated` and `missing` and exit non-zero. A missing last file prints `missing`. An extra file (a 15th file, and a file with another name) prints `extra`. A file whose number differs from its meta lesson number prints `renamed`. A call without `--expected-last` exits 2. An empty folder exits 2. | F |
| ZK16 | The four `style-` rows warn and never fail. One package for each row gives `fails: 0` and one warning of that row. | F |
| ZK17 | `line-refs`: three distinct line ids of step 3 pass. A repeated line id, an unknown line id and 2 or 4 boxes fail as OV22 and OV23 say. | F |
| ZK18 | Suppression (rule S-1): a package that fails the `schema` row still runs every other row on the raw JSON. A malformed token (a missing key) fails `schema` only. A package that is not a JSON object exits 2. | F |
| ZK19 | A lesson of exactly 3 reading lines passes with `fails: 0`, `style-reading` warns, and `line-refs` passes with the three lines. A lesson of 4 to 6 lines gives no `style-reading` warning. A lesson of 7 lines gives the warning and `fails: 1` (`schema`). | F |
| ZK20 | `answer-refs`: an `answer_choice_id` that names no choice fails; an `answer_order` that is not a permutation fails; a missing answer reference fails with `schema`. | F |
| ZK21 | `step-reuse` (rule ZI-13 items 1 to 4 and 6): a preview token that is no headword fails; a key word out of position fails; a box token that differs from its key word fails; a box or a `write-character` stroke value that differs from the snapshot fails; a note whose character is not in the reading fails; a note whose `radical` is no link of its character fails. | F |
| ZK22 | `choice-sources` (rule ZI-13 items 6 and 7): a `match-gloss` correct choice that differs from the key word gloss fails; two equal choice texts fail; a distractor that is no gloss of another headword fails; a `match-pinyin` distractor that is no pinyin of another headword fails; three equal completion tokens fail. | F |
| ZK23 | `release-pin`: a wrong `release.label`, a wrong `meta.release_label` and a wrong digest each fail. The three right values pass. | F |
| ZK24 | `--coverage` compares the union of the headwords with the snapshot. A synthetic snapshot of 3 lessons has an order file and 3 packages that all omit the same word. `--order-check` passes (folder and order agree) and `--coverage` fails with `words_missing: 1`. A word in two packages gives `words_in_two_packages: 1`. Full coverage passes. | F |
| ZK25 | `--sha-list`: the default is the file `snapshot.sha256` next to the snapshot folder. An explicit path works. A missing list exits 2 with `error: missing_file`. | F |
| ZK26 | Exit classes: a FAIL row exits 1, a release or usage error exits 2, a pass exits 0. A FAIL never exits 0. | F |

**Mutants MK1 to MK42.** Each runs in a scratch copy under `~/.cache/zhongwen-b1-trial/<run_id>/red-check/`. A loosening mutant fails exactly the rows named. A tightening mutant, marked (T), fails the rows named and may fail the rows that assert acceptance (ZK1, ZK23 and the accept parts). Rule RP-6 checks the full failing set.

| Mutant | Change | Fails |
|---|---|---|
| MK1 | Compares pinyin without tones | ZK4, ZK2 |
| MK2 | Skips hanzi outside tokens | ZK3 |
| MK3 | Accepts a marked syllable where the node is neutral | ZK4 |
| MK4 | Lets `th-slots` accept a plain string | ZK7, ZK2 |
| MK5 | Reads `en` for the Thai side | ZK7 |
| MK6 | Drops the variant flag from the radical check | ZK9, ZK9b |
| MK7 | Checks the first radical key only | ZK9 |
| MK8 | Makes `no-forward-word` compare `<=` as `<` | ZK10 |
| MK9 | Lets a repeated headword pass | ZK11 |
| MK10 | Skips the sha256 check | ZR2 |
| MK11 | Accepts the kind `standard` | ZR4, ZK2 |
| MK12 | Prints a pinyin string in a FAIL detail | ZK13 |
| MK13 | Skips the nested gloss fields in the slot count | ZK1, ZK14 |
| MK14 | Makes a `style-` row fail instead of warn | ZK16, ZK19 |
| MK15 | Lets `--order-check` ignore a missing file | ZK15 |
| MK16 | Accepts a tone digit | ZK5, ZK2 |
| MK17 | Accepts a combining mark | ZK5 |
| MK18 | Reads the syllable count by character count | ZK6 |
| MK19 | Skips the `release-pin` row | ZK23, ZK2 |
| MK20 | Exits 0 on a FAIL | ZK26 |
| MK21 | Reads `weight` as a gate | ZR5 |
| MK22 | Hard-codes a release domain prefix | ZR3 |
| MK23 | Counts a duplicated raw radical key twice | ZK9b, ZR6 |
| MK24 | Lets `--slots` print to the standard output with no `--slots-out` | ZK14 |
| MK25 | Accepts a folder call with no `--expected-last` | ZK15 |
| MK26 | Ignores an extra file in the folder | ZK15 |
| MK27 | Prints a node id in a FAIL detail | ZK13 |
| MK28 | Writes the slot file in place, so a failing run changes the old file | ZK14 |
| MK29 | Leaves a TAB raw in the slot file | ZK14 |
| MK30 | Accepts a field that starts with `=` | ZK14 |
| MK31 | Reads the label from the knowledge space only | ZR2 |
| MK32 | Accepts a duplicate pin line | ZR2 |
| MK33 | Derives the domain from the first id | ZR3 |
| MK34 | Returns an unfrozen release | ZR8 |
| MK35 | `step-reuse` skips the preview | ZK21 |
| MK36 | `choice-sources` accepts equal choices | ZK22 |
| MK37 | `headword-coverage` counts a step 4 box as use | ZK11 |
| MK38 | `--coverage` compares the union with the order file | ZK24 |
| MK39 | `radical-note-agrees` compares the numbers, the flags and the ids as separate sets | ZK9c |
| MK40 | A malformed token makes other rows fail too (no suppression) | ZK18 |
| MK41 | Skips the permutation check of `answer_order` | ZK20 |
| MK42 | The reader accepts a `supports` set that differs from the word | ZR7 |

### 3.6 Round C: the renderer and the print script, Red rows

The markup contract (the probe and the tests use it): a token prints as one element with the attribute `data-zh-word`. It holds one `data-zh-cell` for each hanzi, in order. A cell holds a `data-zh-pinyin` element first and a `data-zh-hanzi` element second. Every hanzi container carries `lang="zh-Hans"`. A Thai slot marker prints before its English text. A closing mark prints after the last cell, outside any word.

The Red role never starts Chrome and never writes a PDF. The print script tests use the injected `PrintDeps` stub and `--dry-run`. The real PDF write, the write scope of the script and the network behavior are proved by the Claude probe (section 3.7, `print_write_scope`). The proof protocol of section 3.10 applies. The messages that a base failure may carry in this round are exactly `renderZhongwenDocument export is missing`, `getZhongwenStyles export is missing`, `checkZhongwenOutputPath export is missing`, `print script is missing` and `partials folder is missing`.

| Row | Assert | Base |
|---|---|---|
| ZP1 | The good lesson renders one `[data-zh-word]` for each token, each with one cell for each hanzi, pinyin first. Each cell holds `data-zh-kind` equal to `full`, `hanzi-only` or `pinyin-only` by the table of rule ZI-6. | F |
| ZP2 | The pinyin of a `full` and of a `pinyin-only` cell equals the syllable of the token at that index. The pinyin element of a `hanzi-only` cell is empty. A word of 3 syllables gives 3 cells. A neutral syllable prints with no mark. | F |
| ZP3 | Every hanzi container has `lang="zh-Hans"`. No hanzi stands in an element without it. | F |
| ZP4 | The document holds 13 step titles in order, with the numbers 1 to 13. | F |
| ZP5 | The title reads `Zhongwen Advantage Workbook - Lesson N: <title>`. The call to `wrapSingleLessonDocument` (a call-through spy) carries the series level `P3-P4`. The lesson prints its grade band label. | F |
| ZP6 | The printable slots only (rule ZI-5). Each printable Thai side prints as its marker, before its English text, in bilingual fields and in the gloss of every script line. The count of `[TH:` markers equals the printable slot count of the fixture. No marker of an answer-reference slot prints. The gloss that a `write-character` item prints shows its English side only. | F |
| ZP7 | Answer exclusion with valid values. The lesson holds valid references: `answer_option_id` `b`, an `answer_choice_id` that names the second choice, an `answer_order` that is a permutation, valid strokes. The `answer.en`, `model.en` and `model_answer.en` texts each hold a unique nonce word (schema-valid English). The HTML holds 0 copies of each nonce. No `data-correct`, `aria-checked` or `checked` attribute stands in the HTML. The three option elements of each step 7 item carry the same attribute names and values, so none marks the answer. The tokens of an order item print in the listed order. | F |
| ZP8 | Radical notes print the number, the word `variant` when the flag is true, the English name and the stroke count. They print no radical glyph: the elements of a radical note hold 0 code points of the script ranges. | F |
| ZP9 | Each picture prints one placeholder box with the label `Picture <slot_id>` and its caption. No `img` element and no `file` path stands in the output. | F |
| ZP10 | Copy boxes print the character with its stroke count and a write line of at least 12 mm height. | F |
| ZP11 | Determinism: two renders of one lesson give equal HTML. | F |
| ZP12 | Hostile input that the schema accepts: the text `<img src=x onerror=alert(1)>` in `meta.title`, in a picture caption `en`, in a key word `gloss.en` and in a line `gloss.en`, and `<`, `&` and quotes in other English fields, print escaped. The parsed document holds 0 `img` elements and 0 `onerror` attributes. No element is built from the input. | F |
| ZP13 | The renderer registers its helpers in its own environment. The global helper list is equal before and after a render. | F |
| ZP14 | The partials: `dashboard/templates/partials/zhongwen/` exists (else the message `partials folder is missing`) and holds exactly the 18 files of rule ZI-1 (a literal sorted list). None ends in `.hbs`, none holds `<html` or `<body`, and each passes the PR2 print rules (no rgba, no opacity below 1, no shadow, no filter, no gradient). The existing row PR1 passes with the first Zhongwen partial present, and the PR1 edit is narrow (`PR1_NARROW_EDIT`, K23 and K24). | F |
| ZP15 | The visible cell sequence: the helper `visibleCells(lesson)` of the fixture module follows the table of rule ZI-6 and does not call the renderer. The cells of the rendered HTML (kind, syllable, hanzi, in order) equal it for the good lesson. Step 2 character notes are `hanzi-only` cells. Step 6 repeats the cells of its named lines. A `write-character` token prints `pinyin-only` cells with an empty write box and no hanzi. A `match-pinyin` token prints `hanzi-only` cells. | F |
| ZP16 | A lesson with a reading of exactly 3 lines renders 3 step 6 boxes that name 3 different lines, and the document holds 13 step titles. | F |
| ZP17 | Printed fields (rule ZI-6). A lesson whose non-printed fields each hold a unique nonce (`forge_brief`, `meta.title` apart from the title line, `release.label`) prints none of them. No node id (`zhongwen.test.` text) stands in the HTML, so `objectives` and the headwords do not print. Each printed field holds a unique nonce and prints once. | F |
| ZC-S1 | `getZhongwenStyles()` holds a rule for `[data-zh-word]` with `white-space: nowrap`, `break-inside: avoid`, `hyphens: none` and an inline flex or inline block display. | F |
| ZC-S2 | `[data-zh-cell]` stacks its two parts in a column and centers them (`flex-direction: column`, `align-items: center`, or the block technique that the Red log names). | F |
| ZC-S3 | Computed sizes by the cascade method of `math-look-title.test.ts`: hanzi in a script line at least 20 pt, hanzi in a copy box at least 28 pt, pinyin at least 14 pt, body and `.bl-en` at least 14 pt, step title 18 pt, step subtitle 15 pt. | F |
| ZC-S4 | The font stacks hold the family names that the probe log chose (the Red role copies them from the log). The pinyin stack lists a family before any generic one. | F |
| ZC-S5 | The write space has a `min-height` above 0. The CSS holds no `opacity` below 1, no `mix-blend-mode` and no `filter`. | F |
| ZX1 | Arguments: `--help` exits 0 and the usage names the options. A missing package, a missing `--out`, an unknown option and the option `--snapshot` each exit 2. | F |
| ZX2 | Paths. An `--out` and an `--html-out` inside the repository, through a symbolic link into the repository, with `..` segments that climb into it, or naming a folder each exit 2. The package file, `--out` and `--html-out` that resolve to one file (any two of the three) exit 2. | F |
| ZX3 | Package loading: a package whose pinyin holds a quote or an ampersand exits 2 with `bad_package`. A missing file and invalid JSON exit 2. | F |
| ZX4 | `sanitizeLessonHtml` removes the remote script that the shared wrapper adds. Its output holds no `http:` or `https:` URL and no protocol-relative URL in a script, a link, an `@import` or a `url()`. | F |
| ZX5 | `--dry-run` exits 0, prints `result: dry-run`, writes no `--out` and no `--html-out`, never calls `renderPdf`, and creates no temporary folder. | F |
| ZX6 | Success with the stub: `renderPdf` receives the HTML file and the PDF path. The `--out` file exists. The `--html-out` bytes equal the bytes that the stub read, and `html_sha256` equals their sha256. The temporary folder is gone. The sha256 of the package file is equal before and after. No file appears next to the package or next to the PDF except the two named outputs. | F |
| ZX7 | Render failure: the stub throws. The script exits 1, leaves no `--out`, no `--html-out` and no temporary folder. | F |
| ZX8 | The print script and the renderer hold no Thai code point and none of the forbidden release patterns (built at run time). They import the wrapper and `renderPagedPdf` for use only, and import no shared print file for write access. | F |

**Mutants MP1 to MP40.** Each runs in a scratch copy under `~/.cache/zhongwen-b1-trial/<run_id>/red-render/`. A loosening mutant fails exactly the rows named. A tightening mutant, marked (T), fails the rows named and may fail the accept rows (ZP1, ZX6). Rule RP-6 checks the full failing set.

| Mutant | Change | Fails |
|---|---|---|
| MP1 | Prints the hanzi before the pinyin | ZP1 |
| MP2 | Drops `lang` | ZP3 |
| MP3 | Splits pinyin by character, not by space | ZP2 |
| MP4 | Prints the answer of one item (a valid reference) | ZP7 |
| MP5 | Prints `th` after `en` | ZP6 |
| MP6 | Drops one `[TH:` marker | ZP6 |
| MP7 | Leaves `<` unescaped | ZP12 |
| MP8 | Removes `nowrap` | ZC-S1 |
| MP9 | Sets the pinyin size to 12 pt | ZC-S3 |
| MP10 | Sets the hanzi size to 18 pt | ZC-S3 |
| MP11 | Swaps the order of two steps | ZP4 |
| MP12 | Prints `Primary Advantage` in the title | ZP5 |
| MP13 | Draws an `img` for a picture | ZP9 |
| MP14 | Prints a radical glyph in a note | ZP8 |
| MP15 | Registers a global helper | ZP13 |
| MP16 | Removes the series level argument | ZP5 |
| MP17 | Writes a retained HTML next to the PDF when `--html-out` is absent | ZX6 |
| MP18 | Lets a missing package exit 0 | ZX3 |
| MP19 | Drops the stroke count | ZP10 |
| MP20 | Uses a non-deterministic id in the HTML | ZP11 |
| MP21 | Removes `hyphens: none` | ZC-S1 |
| MP22 | Adds `opacity: 0.9` | ZC-S5, ZP14 |
| MP23 | Drops `data-zh-kind` | ZP1, ZP15 |
| MP24 | Prints a step 6 box with fewer cells than its named line | ZP15 |
| MP25 | (T) Requires a `--snapshot` option | ZX1 |
| MP26 | `sanitizeLessonHtml` leaves the remote script | ZX4 |
| MP27 | `sanitizeLessonHtml` leaves a remote `@import` | ZX4 |
| MP28 | `--dry-run` writes the HTML | ZX5 |
| MP29 | A render failure leaves the temporary folder | ZX7 |
| MP30 | A render failure leaves a partial `--out` | ZX7 |
| MP31 | `--html-out` is written before the render | ZX7 |
| MP32 | The `--html-out` bytes come from a second render, not from the file that Chrome read | ZX6 |
| MP33 | Accepts `--out` equal to the package path | ZX2 |
| MP34 | Follows a symbolic link into the repository | ZX2 |
| MP35 | Prints the marker of an answer-reference slot | ZP6 |
| MP36 | Prints the `objectives` ids | ZP17 |
| MP37 | Prints the `forge_brief` | ZP17 |
| MP38 | The `write-character` gloss prints a Thai marker | ZP6 |
| MP39 | Leaves a caption unescaped | ZP12 |
| MP40 | Writes the package file back | ZX6 |

### 3.7 The font and print probe, the cell compare and the print labels

The probe is a scratch script and a scratch fixture. It writes labels only. The acceptance conditions of form A and of form B are in `spec.md` section (g). The two forms never share a label value: form A needs `chrome_type3: 0` and form B needs `chrome_type3` of 1 or more. The Claude probe role runs the controls that need a real PDF (FP, CPR). The audit script tasks run the controls on synthetic records (CP, PL).

A *layout record* is a text file in the form of `pdftotext -bbox-layout` output (words with boxes). A *text record* is the `pdftotext` output of a PDF, page by page. A synthetic record is written by hand in ASCII with JSON escapes decoded by the generator. The scripts `cell_compare.py` and `print_labels.py` read records, so their controls need no PDF.

| Id | Control (executed by) | Expected |
|---|---|---|
| FP1 | The fixture holds the four tones and the neutral tone on a, e, i, o, u and the umlaut letter, a word of three syllables, and a line with two slot markers (Claude probe) | `tone_letters_total` equals the count of distinct tone letters of the decoded fixture spec. The count is above 0 and equals 24. |
| FP2 | A text record with one tone letter dropped (script task) | `tone_stream_equal: no`. |
| FP3 | A text record with U+FFFD (script task) | `missing_glyphs` above 0. |
| FP4 | A page with a code point that no installed font covers (Claude probe) | `missing_glyphs: 1`. The probe first proves non-coverage: `fc-list` with a charset filter for that code point prints nothing, and the label `noncoverage_verified: yes` is recorded. When a font covers the code point, the probe takes the next code point of a fixed list of unassigned private use code points. |
| FP5 | A final `pdffonts` record with one Type 3 row (script task) | `pdfx_type3` above 0, and `probe_decision` is never A or B. |
| FP6 | A final `pdffonts` record with no row (outlines) (script task) | `cjk_font_embedded: outlined`. Decision B needs `chrome_type3` of 1 or more, `hanzi_stream_equal: yes` and `tone_stream_equal: yes` on the Chrome text, `final_text_chars: 0` and `outline_pages_nonblank` equal to `pages`. |
| FP7 | An empty fixture (script task) | Exit 2. The probe never reads `ok` on nothing. |
| FP8 | A layout record where one syllable is shifted 2 pt from its centre (script task) | `align_ok: no`. A shift of 1 pt gives `align_ok: yes`. |
| FP9 | A layout record where a word wraps onto two lines (script task) | `word_split_lines: 1`. |
| FP10 | The probe output (all) | 0 copies of the fixture strings and of the sentinel. Labels and counts only. |
| FP11 | A Chrome record with 0 Type 3 fonts and a final record with embedded CJK fonts (script task) | Decision A with `chrome_type3: 0`. A claim of B on it fails. |
| FP12 | A final record with embedded fonts and a Chrome record with 2 Type 3 fonts, claimed as B (script task) | Fails: B needs `cjk_font_embedded: outlined`. |
| FP13 | A blank page inside the outlined final PDF (Claude probe) | `outline_pages_nonblank` below `pages`, and B fails. |
| FP14 | A layout record where a syllable word is moved off its hanzi (script task) | `cells_paired` below the cell count and `syllables_paired_equal: no`. |
| FP15 | The fixture generator on an ASCII spec with escapes (script task) | The written HTML holds the decoded characters (a code point count equal to the decoded spec) and holds no backslash-u text. A generator that writes the raw escapes fails. |
| FP16 | Part 2 on a form A and on a form B fixture, with the part 1 labels of the same form (Claude probe) | The invariants of the form hold. A part 2 run on a different input with other page and letter counts still passes. A part 2 run whose `chrome_type3` class differs from part 1 fails. |

| Id | `CELL_COMPARE` control (executed by) | Expected |
|---|---|---|
| CP1 | Two cells with different hanzi and different syllables swapped in the layout record (script task) | `hanzi_stream_equal: no`. |
| CP2 | One tone letter replaced by another tone of the same vowel (script task) | `tone_stream_equal: no` and the pairing of that cell `no`. |
| CP3 | One cell dropped from the layout record (script task) | `hanzi_stream_equal: no`. |
| CP4 | The HTML omits the step 6 repeat of a line (the package sequence holds the line twice), and a second HTML holds an extra third copy (script task) | `cell_sequence_html_equal: no` for each. |
| CP5 | A `pinyin-only` cell with a hanzi printed (script task) | `cell_sequence_html_equal: no`. |
| CP6 | A `hanzi-only` cell with a syllable printed above it (script task) | `cell_sequence_html_equal: no` and the layout check `hanzi_only_clean: no`. |
| CP7 | The good lesson (script task) | Every label `yes`, `visible_cells` above 0. |
| CP8 | The HTML equals the package, and the layout record holds the hanzi in order but a tone letter moved into the next cell (script task) | `syllables_paired_equal: no` while `tone_stream_equal` may read `yes`. The pairing catches what the stream misses. |
| CP9 | A neutral syllable replaced by another neutral syllable in a `pinyin-only` cell, and in a `full` cell (script task) | `single_pinyin_equal: no` and `syllables_paired_equal: no`. The hanzi stream and the tone stream stay equal. |
| CP10 | A `match-pinyin` choice text changed in the layout record (script task) | `choice_text_equal: no`. |
| CPR1 | A real twin of the fixture with two cells swapped, rendered by Chrome (Claude probe) | `cell_compare.py` fails: `hanzi_stream_equal: no`. |
| CPR2 | A real twin with one tone changed, rendered by Chrome (Claude probe) | `tone_stream_equal: no`. |

| Id | `PRINT_COMPILE` label control (script task, synthetic records) | Expected |
|---|---|---|
| PL1 | A `pdfinfo` record with a page size 6 pt off | `page_size_ok: no`. A size within 2 pt gives `yes`. |
| PL2 | A `Title:` line that holds `Primary Advantage` | `title_ok: no`. |
| PL3 | A text record with two step titles swapped | `titles_in_order: no`. |
| PL4 | A text record that holds a heading of an answer key | `key_heading_count: 1`. |
| PL5 | A text record with one `[TH:` marker fewer than the printable count | `th_markers_equal_printable_slots: no`. |
| PL6 | A text record that holds a string of the node id shape | `pdf_node_ids: 1`. |
| PL7 | A text record that holds U+FFFD | `missing_glyphs` above 0. |
| PL8 | A form B run whose text labels read the final PDF record | The task fails (a label read the wrong PDF). |
| PL9 | A repeat text record with one changed page | `repeat_pages_equal: no`. |
| PL10 | A conversion record with `make_pdfx_check_exit: 1` | The task fails. |
| PL11 | A box height record with a hanzi word 18 pt high | `min_hanzi_box_pt` below 20 and the task fails. |
| PL12 | A retained HTML with one hanzi container without `lang="zh-Hans"` | `lang_missing: 1`. |
| PL13 | A retained HTML with an `https:` URL in a link | `html_external_refs: 1`. |

The decision rule A, B and C is in `spec.md` section (g). Part 2 repeats the invariants of the form on a synthetic package through the real renderer. A change of an invariant from part 1 is a finding. A different page count or letter count is not.

### 3.8 The guards and the route guard, with controls

The guard script `guards.py` is a port of the Math script. It keeps the scenario ids of the Math rows where they still apply and rewrites K10 to K16. It takes both bases as arguments (`--track-base`, `--phase-base`) and derives the expected look-contract set from the record. It holds the allowlist of `spec.md` as its own constant. It has the modes `--selftest`, `--repo <path>` and `--routes <runs folder>`. Each scenario runs in a scratch git repository outside this repository. `openings_used` counts the sections `## E<n>` only. The selftest total is the count of the K and RT ids of the control registry.

| Scenarios | What they prove |
|---|---|
| K1 to K4 | An unrecorded product commit fails. A recorded commit with an extra path fails, also when the record lists the extra path. A wrapper path in a recorded commit fails. A commit that exists before its record line fails until the line is written (the order rule). |
| K5 to K9 | A change in the Math block, in the Science block, or in the rest of the schema file fails, also when a later commit reverts it. A Zhongwen block change in a commit that is not recorded fails. A clean change of the Zhongwen block in a recorded schema round passes. |
| K10 | A clean sequence of the three rounds, each recorded after its commit, passes every check at each task. A Red commit of round B that holds two test files and the fixture file passes. A Red commit of round C that holds the two tests, the fixture and the PR1 file passes. |
| K11 | A fixture change that deletes or alters an earlier line fails. |
| K12 | A Green commit with a path that the `green_paths` line of its round does not name fails. A Green commit with a subset of the paths passes. |
| K13 | A short SHA fails. |
| K14 | A record with the sections `## P1`, `## E1` and `## E2` gives `openings_used: 2` and passes. The section `## P1` is not an opening. |
| K15 | A record with a section `## E3` gives `openings_used: 3` and fails. |
| K16 | `## E2` without `e1_closed: yes` fails, and `## E2` after a carried finding of E1 passes. A reconcile that adds a line fails. |
| K17 to K20 | A commit with the track id on a sibling or shared print file fails. A commit of another track does not. |
| K21 to K22 | The subset rule of `LOOK_CONTRACT_GUARD` with the expected set derived from the record and both bases supplied. An empty record prints nothing and every count is 0. A guard call without `--phase-base` exits 2. |
| K23 | The narrow PR1 edit (one added predicate line, a changed comment) in the Renderer Red commit passes `PR1_NARROW_EDIT`. |
| K24 | A PR1 edit fails when it changes the number 28, 13, 13 or 2; touches PR2 or PR3; adds more than 3 lines; sits in another commit than the Renderer Red commit; or modifies an existing predicate. |
| K25 | A review fix round (`## P1`, round `fix1`) with its Red commit, its `green_paths` line and its Green commit passes. A fix Green commit with an extra path fails. A fix Green commit that changes the Zhongwen block of the schema passes only when its `green_paths` line names the schema file, and fails when the line does not name it. |
| K26 | The Red order. A Red commit whose record line and `green_paths` line are committed before the guard runs passes. A record with no `green_paths` line for a Red round fails. The guard never reads a log. |
| K27 | The independent allowlist. A checker Red round whose `green_paths` line names the schema file, with a Green commit that changes it, fails, although the list and the commit match. |
| K28 | An E<n> Green commit that changes a renderer file passes. An E<n> Green commit that changes the checker, the release reader, the package schema or the schema file fails. |
| K29 | Record grammar. A round `e1` under `## P1`, a duplicate SHA, a second Red line for one round, a Green line with no earlier Red line, 4 Green lines for one round and a record line of an unknown round each fail. |
| K30 | Fixture siblings. A changed `dashboard/__tests__/fixtures/zhongwen-extra.ts` fails, also when it is recorded. |
| K31 | Fixture bytes. An appended fixture passes. A fixture with an inserted block before an old line and 0 deleted lines fails. A first creation passes. |
| K32 | Fix rounds. `fix1` and `fix2` pass. A `fix3` fails. |
| K33 | A PR1 edit in the schema Red or the checker Red commit fails. |

`guards.py --selftest` exits 0 only when every scenario gives its expected result. A scenario with a changed expectation exits non-zero.

**Route guard (`guards.py --routes`).** It reads the first four lines of every role log of a scratch runs folder and applies rules RT-3 to RT-9 of `spec.md`. A family is the provider part of the route (`claude-agent` and `anthropic` read as `claude`).

| Id | Scenario | Expected |
|---|---|---|
| RT1 | A valid history: Red by family F1 and Green by F2 in each of the three rounds, Review A by F3, Review C by F4, a Claude content review, and a Claude final acceptance with its own run id | `route_history_ok: yes` |
| RT1b | A valid history with an early fix round and an E1 opening that reuse F1 and F2 | `route_history_ok: yes` |
| RT2 | A Red log with a Claude route | Fails. |
| RT3 | A product Green log with a Claude route | Fails. |
| RT4 | A Green log whose family equals the family of the Red log of its round | Fails. |
| RT5 | A Review A log whose family equals a product author family | Fails. |
| RT6 | A Review A log and a Review C log with the same family | Fails. |
| RT7 | A Review C log whose family equals an author family | Fails. |
| RT8 | A final acceptance log with a non-Claude route | Fails. |
| RT9 | A final acceptance log whose `run_id` equals the run id of a lesson writer or a content reviewer | Fails. |
| RT10 | A role log with no `route:` line; a role log with two different `route:` lines | Each fails. |
| RT11 | A script author log (audit scripts) with a Claude route | Fails. |

### 3.9 The leak scan, the Thai scan, the push scan and the memory limit controls

**Leak scan controls (`leak_scan.py`, the token rule ZP-1 of `spec.md`).** The script task runs LK1 to LK20 with synthetic lists in scratch folders, written at run time. A Claude role runs LKR1 to LKR4 with the real lists in memory after the snapshot pin task.

| Id | Control | Expected |
|---|---|---|
| LK1 | Ordinary English prose that holds the 4 neutral ASCII forms (synthetic stand-ins), as substrings and as whole tokens | 0 distinct hits (rule H3). |
| LK1b | A line that holds only the neutral forms and commas (a list of at least 2 forms) | `neutral_list_distinct_hits` equal to the count of distinct forms in the list. |
| LK2 | One tone-marked form alone in a file | `pinyin_tone_distinct_hits: 1`. |
| LK3 | Three tone-marked forms, one on each of three lines | 3. |
| LK4 | Three tone-marked forms on one line, separated by commas | 3. |
| LK5 | One release character | `real_hanzi_distinct_hits: 1`. |
| LK6 | One release character written as `\uXXXX`, as `&#xXXXX;` and as `U+XXXX` | `escaped_hits: 3`. |
| LK7 | One Extension A character, literal and escaped | 0 for both counts. |
| LK7b | The block range written as two code points joined by the word "to" (a range of more than 255 code points); the same lower bound written alone as a single `U+` form; a range of fewer than 256 code points whose end point is a release character | 0 for the first (a block bound, not decoded); `escaped_hits: 1` for the second; 1 for the third. |
| LK8 | A two-syllable form with a line break between its syllables; the same two syllables far apart in a sentence | 1 for the first file, 0 for the second. |
| LK9 | The four card files and the board diff, with the synthetic list | 0 distinct hits. The old substring rule gives hits (`old_rule_hits_card_files`, not a gate). |
| LK10 | A synthetic node id (grammar `zhongwen.test.<name>`, listed in a synthetic id file) in a tracked file of a scratch repository | `real_id_hits: 1`. |
| LK11 | The same id only in a commit message | 1. |
| LK12 | The same id only in a staged file | 1. |
| LK13 | The same id only in an outgoing commit | 1. |
| LK14 | The same id only in the archive folder | 1. |
| LK15 | An escaped id | `escaped_id_hits: 1`. |
| LK16 | A string of the shape of a release id whose second segment is not `test`, built at run time from parts in the scratch repository; the string `zhongwen.test.alpha` and a file name token | `id_shape_outside_grammar: 1` for the first; 0 for the others. No tracked file holds the first string as a literal. |
| LK17 | Historical provenance. A scratch repository whose first commit adds a line that the test lists as a known entry (its commit, path and line hash), and then a second commit that adds the same line text in another path, and a third that adds it again in the same path | `historical_known_matches: 1` for the first. A hit each for the second and the third. |
| LK18 | Empty lists: an empty character list, an empty form list, an empty id file | Exit 2 with `lists_empty`. Never `pass` and never `not applicable`. |
| LK19 | A hit added in commit 1 and removed in commit 2 of a range | The scan fails: it reads each commit, not the net diff. |
| LK20 | A file renamed to the name of a prohibited asset (a package name, a PDF name, a snapshot file name) in the last commit; a prohibited name added in a middle commit and renamed away in the last | `prohibited_assets: 1` for each. |
| LKC1 | The copied English: a 2-word package title copied into a card file | `log_copy_whole_hits: 1`. |
| LKC2 | A run of 6 words copied from a package; a run of 5 words | `log_copy_hits: 1` for the first; 0 for the second. |
| LKC3 | A short field value (a one-word gloss) copied into a card file | The scan exits 3 with `needs_clearance`. A recorded clearance clears it. |
| LKC4 | The board file and the archived folder after the move, each with a copied title | The scan finds both: `log_copy_whole_hits: 2`. |
| LKR1 | The real lists load (Claude route, after the pin) | `chars_loaded` equals the count of character nodes, `pinyin_tone_forms_loaded` equals the count of tone-marked forms, `node_ids_loaded` above 0. |
| LKR2 | A scratch repository built at run time with one real character, one real tone-marked form, one real node id and one escaped real character, each in its own file, deleted after the run | One hit for each of the four counts. |
| LKR3 | The four card files, the board diff and the run folder, with the real lists | 0 distinct hits under the token rule (the old substring rule is not a gate). |
| LKR4 | The history of the card with the real lists | `historical_known_matches: 2` and `id_shape_outside_grammar: 0` for the working tree. |

**Thai scan controls (`THAI_GREP`).** All run in a scratch git repository on any route. The scratch Thai code point is built at run time. No control reads `dashboard/templates/primary_template.html`.

| Id | Control | Expected |
|---|---|---|
| TG1 | A file with one Thai code point | A count of 1 or more. |
| TG2 | An added line with an escaped Thai code point (a JSON escape) | 1. |
| TG3 | An old unchanged line that holds an escaped Thai range expression, like the schema file, and an added clean line | 0. The existing expression is preserved. |
| TG4 | A new test file with an escape | 1. |
| TG5 | A Thai code point only in a commit message; a Thai code point added in a middle commit and removed in the last | 1 for each. |

**Push scan controls (`PUSH_SCAN`).** All run in scratch repositories with a scratch remote.

| Id | Control | Expected |
|---|---|---|
| PS1 | A clean outgoing range | `push_scan: pass`, `outgoing_shas_scanned` equal to the commit count, `scanned_head` equal to `HEAD`. |
| PS2 | An id in an outgoing commit message | Fails. |
| PS3 | A hit only in an intermediate commit | Fails. |
| PS4 | A rebase after the scan changes `HEAD` | The push gate fails on the stale `scanned_head`. A rescan passes. |
| PS5 | An ambiguous match | Exit 3. The push stays blocked until the clearance line is recorded. |
| PS6 | An empty list | Exit 2. The push stays blocked. |
| PS7 | A push log with `lists_loaded: no` for a commit that holds a package-derived label | Fails (rule PG-6). |
| PS8 | A prohibited asset path in an outgoing commit | Fails. |

**Memory limit controls (`memory_limit.py`).**

| Id | Control | Expected |
|---|---|---|
| ML1 | A scratch file of 51 lines | Exit 1, `memory_limit: fail`. |
| ML2 | A scratch file of 50 lines | Exit 0, `memory_room_left: 0`. |
| ML3 | A scratch file with a Thai code point built in memory | `thai_chars` above 0, exit 1. |
| ML4 | A missing file | Exit 2. |

### 3.10 The Red proof protocol (rules RP-1 to RP-12)

The script `red_proof.py` reads the JSON report of a Vitest run and checks a round against the rules below. It runs in the Red tasks of the rounds A, B and C, of a review fix and of an opening.

1. **RP-1 Guarded loads.** A test reaches a new module only through the fixture helper `loadModule(name)`. The helper builds the module specifier at run time, calls `import()` with `/* @vite-ignore */`, converts the not-found error of exactly that module into `expect.fail('<message>')` with a message of the round list (3.4, 3.5, 3.6), and lets every other error propagate. Round A reads the schema file through a namespace import and a lookup helper, as `math-lesson-schema.test.ts` does. No test file holds a static import of a file that does not exist at the Red commit.
2. **RP-2 Base run.** The Red role runs `CI=true npx vitest run <files> --maxWorkers=1 --reporter=json --outputFile=<scratch run folder>/base.json` at the Red commit. The check: the exit code is 1; every test file reports at least one assertion result (a file that failed with no assertion result is a collection, import, syntax or discovery error and is rejected); the first failure line of every failed assertion equals a message of the round list; 0 pending, 0 todo and 0 skipped; the discovered test names include every row id of the round; each row fails, except the rows that the section marks `P` (they pass at the base).
3. **RP-3 Reference ownership.** The Red role writes its reference implementation in `~/.cache/zhongwen-b1-trial/<run_id>/red-<round>/ref/`, as an overlay on a scratch copy of the changed files. The role owns it, never commits it, never gives it to the Green role, and deletes it at the end of the task. The log records the sha256 of the overlay tree before the deletion.
4. **RP-4 Compilation.** `npx tsc --noEmit` exits 0 at the Red commit and in the reference overlay with the Red files present.
5. **RP-5 Positive pass.** The reference run exits 0 with 0 failed, 0 pending, 0 todo and 0 skipped. The test count equals the count of the base run.
6. **RP-6 Mutants.** A mutant is a patch of the reference. The Red log records for each mutant: the id, the sha256 of the patch, the kind (`loosen` or `tighten`), the exit code and the literal set of failing rows. The proof needs: the set contains every row that the section names for the mutant; a loosening mutant fails exactly those rows; a tightening mutant may also fail rows that assert acceptance of a valid input. A mutant that exits 0 survives and fails the proof.
7. **RP-7 No skips.** A scan of the Red files finds 0 uses of the banned constructs of section 2.
8. **RP-8 Byte checks.** At the Green head, `git diff --stat <red_sha> HEAD -- <Red files>` prints nothing. The fixture file keeps the exact bytes of its parent as a prefix (rule of section 2).
9. **RP-9 Failure protocol.** When the base run shows an import, syntax, discovery or unrelated error, the Red role corrects the test files and runs the proof again before the commit. A Red commit that fails RP-2 is rejected. The task does not close.
10. **RP-10 Row inventory.** Each `it` name starts with its row id. The set of row ids of the report equals the set of row ids of the round in this file.
11. **RP-11 Fix and opening rounds.** The base failure message of a fix Red or an opening Red starts with `FINDING <id>:`, where the id is the finding id of the round. The test fails on the old output for that stated reason only.
12. **RP-12 Round proof order.** The Red task runs RP-2 to RP-8 before the Red commit and records them in the Red log after the record commit.

### 3.11 The project gate comparators

The script `baseline_compare.py` reads the reports of `PROJECT_TESTS`, `PROJECT_TSC` and `PROJECT_LINT` and the base file of the Phase 1 base task. The base file holds the failing test ids (file and full test name), the number of test files and tests discovered, the lint problem list by file, rule and count, the sha256 of the lint configuration, and the `tsc` exit code. The Green tasks run the suite on the committed tree (the commit first, then the run) and record `tested_sha`, equal to the Green SHA, and `product_tree_clean: yes`.

| Id | Control (synthetic reports) | Expected |
|---|---|---|
| BC1 | A report equal to the base | Pass. |
| BC2 | A new failing test inside a file that fails at the base | Fail: an individual regression. |
| BC3 | A suite with status failed and no assertion result (a collection error) | Fail. |
| BC4 | An aborted run: no JSON report, or a report that is not complete | Fail with `run_incomplete`. |
| BC5 | Fewer test files or tests discovered than the base, with no failure listed | Fail with `discovery_lost`. |
| BC6 | A base failure that now passes | Pass with `base_failures_fixed` counted. |
| BC7 | The lint configuration hash differs from the base | Fail with `lint_config_changed`. |
| BC8 | A new lint problem at a (file, rule) pair that the base lacks, and a higher count at a pair that the base holds | Fail for each. An equal list passes. |
| BC9 | `tsc` with exit 2 (a type error); `tsc` with exit 0 | Fail; pass. |
| BC10 | A `tested_sha` that differs from the Green SHA; a `tested_sha` that is not an ancestor of `HEAD`; a reuse after `git diff --name-only <tested_sha> HEAD -- dashboard` prints a file | Fail for each (stale reuse). |
| BC11 | A run on a tree whose product list is not clean | Fail with `product_tree_dirty`. |

### 3.12 Anti-pattern coverage of Phase 1

| Id | Defense |
|---|---|
| A3 | Every count is a labeled integer on its own line, read by an anchored pattern. |
| A4 | A Red test fails on a stated assertion, never on an import error (RP-2). `packages_found` above 0 in every audit. A probe on an empty fixture exits 2. |
| A5 | The Red log records the first failing assertion and the mutant table. A mutant that survives fails the task. |
| A6 | A task becomes `[x]` only with its commit SHA and its log path. |
| A7 | The review filters by step and item number, not by a word list. |
| A9 | The look rules and the audit scripts come from `measure/archive/` and `~/.cache/math-g4-audit/` first, then change under controls. |
| A2 | No push of real data. The PDFs stay in the handoff folder. |

## 4. The lesson phases (Phases 2 and 3; risk: medium)

### 4.1 The per-lesson contract

| Step | Command | Pass |
|---|---|---|
| 1 Find the words | Line N of the order file, the word rows through `token_fill.py`. | `topic_rows: 1`, `headwords: <n>`. The topic list stays outside the repository. |
| 2 Write the package | `LANGUAGE_AUDIT`, the answer check, `DUPLICATE_AUDIT`, `SHAPE_AUDIT`, `SCRIPT_AUDIT` with `--order <order> --only N` | All defect labels 0, `packages_found: 1`, `chinese_check_lines` above 0. No non-frame repeat. Tokens are copied from the filler. |
| 3 Tags and order | `INDICATOR_ORDER` with `--expected-last N` | Exit 0. The anchored line `^lesson: N indicator_order: ok$`. A missing line, a missing file, an extra file or a renamed file fails the task. |
| 4 Check the package | `PACKAGE_CHECK`, `PACKAGE_PATHS`, `SLOT_LIST`, `CHINESE_MARKS` | Exit 0, `fails: 0`, `result: pass`, `steps: 13`, `unknown_ids: 0`, `thai_chars: 0`, `slots` above 0 and equal to `slots_independent`, `package_tracked: 0`. The slot file equals the independent slot list row by row. |
| 5 Compile | `PRINT_COMPILE` (with `CELL_COMPARE`), `PDF_PATHS`, the page images, `LOG_COPY_SCAN` | Every label of 4.2. `pdf_tracked: 0`. `log_copy_hits: 0` and `log_copy_whole_hits: 0`. |

A scratch `python3 -I` script counts the bilingual objects of the real JSON and prints `slots_independent`. It equals `slots`. A second scratch script counts the Chinese lines and prints `chinese_lines_independent`. It equals `chinese_check_lines`. Different lessons hold different slot counts, so no gate pins a slot count. The gates compare the count with its independent value.

**Audit blocks.** Each audit and check writes one block to the lesson log. A block holds, each on its own line: `block: <GATE>`, `lesson: <N>`, `phase: <P>`, `run_id: <n>`, its labels, and `package_sha256: <hash>`. The hash never ends a label line, so an anchored pattern such as `^slots: [0-9]+$` still reads the label. A run holds at most one block for each gate and lesson. A second block of one gate in one run fails as a duplicate. The required gates of a lesson are `LANGUAGE_AUDIT`, `DUPLICATE_AUDIT`, `SHAPE_AUDIT`, `SCRIPT_AUDIT`, `INDICATOR_ORDER`, `PACKAGE_CHECK` and `PRINT_COMPILE`.

**Audit freshness (`AUDIT_FRESHNESS`).** For each lesson and each required gate, the latest block must carry the current package hash. A fresh last block of another gate does not cover a skipped gate. After any change of a package, all seven gates run again, the language audit and the duplicate audit included. Controls: a stale early block; a block with a wrong label value; a duplicate block in one run; a lesson with a missing gate; a lesson with no block at all.

**Required values (`VERIFY_LABELS`).** A verification checks values, statuses and endpoints, not presence. `PACKAGE_CHECK`: `steps: 13`, `unknown_ids: 0`, `thai_chars: 0`, `fails: 0`, `result: pass`, and `slots` equal to `slots_independent`. `SHAPE_AUDIT`, `LANGUAGE_AUDIT`, `DUPLICATE_AUDIT`: every defect label 0. `SCRIPT_AUDIT`: every defect label 0, `packages_found: 1` with `--only`, `chinese_check_lines` equal to its independent count. `INDICATOR_ORDER`: `lesson: N indicator_order: ok` and `indicator_order_result: pass` with `folder_files` equal to `files_expected` (the current endpoint, `spec.md` section "Endpoint, printed subset and interrupted lesson").

### 4.2 The `PRINT_COMPILE` labels

The compile runs in ONE heavy-run job. The wrapper calls a scratch helper with `set -e`. The helper never calls the wrapper. The helper runs these commands in order, each with `cd dashboard`:

1. If a final PDF exists already: copy it to `pdf/prev/<run_id>/` and save its per-page text hashes (the applicable PDF, `FRESH_VERDICT`).
2. `npx tsx scripts/print/make-zhongwen-lesson-pdf.ts <package-NN> --out <chrome-pdf> --html-out <run html path>`.
3. `npx tsx scripts/print/make-pdfx.ts <chrome-pdf> --out <final-pdf>`.
4. `npx tsx scripts/print/make-pdfx.ts <final-pdf> --check`.
5. `python3 -I ~/.cache/zhongwen-b1-audit/print_labels.py ...` and `cell_compare.py`, which read the retained HTML, the `pdfinfo`, `pdffonts`, `pdftotext` and `pdftotext -bbox-layout` records of the applicable PDF.
6. The repeat render into the separate repeat paths under `~/.cache/zhongwen-b1-trial/<run_id>/repeat/` (HTML, Chrome PDF and final PDF), compared with the first render source by source: HTML with HTML, and the applicable PDF text with the same kind of text.
7. The page images (the writer step) with `manifest.txt`.
8. Delete the retained HTML and the repeat files after their labels are recorded.

A scratch script reads the records and prints labels only. It never prints PDF text.

| Label | Expected | Source |
|---|---|---|
| `pages` | An integer above 0. Recorded, not pinned. | `pdfinfo` |
| `page_size_ok` | `yes` (210 mm by 285 mm within 2 pt). | `pdfinfo -box` |
| `chrome_type3` | By the probe form: 0 for form A. 1 or more for form B. A label that does not match the form fails. | `pdffonts` on the Chrome PDF |
| `pdfx_type3` | 0 for both forms | `pdffonts` on the final PDF |
| `pdfx_fonts_embedded` | Form A: `yes`. Form B: `outlined` (no font row). | `pdffonts` |
| `make_pdfx_check_exit` | 0 | `make-pdfx.ts --check` |
| `title_ok` | `yes`: the `Title:` line holds `Zhongwen Advantage`, and neither `Primary Advantage` nor `Reading Advantage`. | `pdfinfo` |
| `titles_found` | 13, a labeled integer. | The step titles of the package, searched in the applicable text |
| `titles_in_order` | `yes` | The same search |
| `key_heading_count` | 0 | The student book holds no key |
| `thai_chars`, `pdf_node_ids` | 0 | The applicable text |
| `answer_reference_slots`, `printable_slots` | Integers. `printable_slots` equals `slots` less `answer_reference_slots`. | A scratch script over the real JSON |
| `th_markers_equal_printable_slots` | `yes` | The applicable text |
| `tone_stream_equal`, `hanzi_stream_equal`, `single_pinyin_equal`, `choice_text_equal`, `cell_sequence_html_equal`, `syllables_paired_equal`, `hanzi_only_clean` | `yes` (rule ZI-6 and `CELL_COMPARE`). No U+FFFD. | The applicable PDF, the retained HTML and the independent cell script |
| `visible_cells`, `cells_paired` | Integers, recorded. `cells_paired` equals the count of `full` cells. | `CELL_COMPARE` |
| `missing_glyphs` | 0 | The text and a vision pass |
| `word_split_lines` | 0 | `pdftotext -bbox-layout` of the Chrome PDF |
| `align_ok` | `yes` (tolerance 1.5 pt) | The layout record |
| `min_hanzi_box_pt`, `min_pinyin_box_pt` | At least 20 and at least 14 | The layout record |
| `lang_missing`, `html_external_refs` | 0 and 0 | The retained HTML |
| `final_text_chars`, `outline_pages_nonblank` | Form B only: `final_text_chars` is 0 and `outline_pages_nonblank` equals `pages`. Form A: not applicable. | `pdftotext` and `pdftoppm` of the final PDF |
| `repeat_html_equal`, `repeat_text_equal`, `repeat_pages_equal` | `yes` | The repeat render, like source with like source |
| `html_sha256`, `pdf_sha256` | Recorded hashes | The job |
| `pdf_paths_in_repo` | 0 | `git status --short` |
| `port_3127_closed` | `yes` | `ss -ltn` after the job |
| `page_text_sha_list` | `saved` to `~/.cache/zhongwen-b1-trial/page-sha/lesson-N.txt`, from the applicable PDF (the Chrome PDF text in form B) | The same script |

The log also holds the byte size of the final PDF. **Controls for the label script:** the controls PL1 to PL13 of section 3.7 on synthetic records, plus CP1 to CP10. The label script uses records, so the controls need no repeated conversion.

When the probe decided B (outlines), the font labels read `pdfx_fonts_embedded: outlined`, `chrome_type3` is 1 or more, and the text and cell labels read the Chrome PDF. The final PDF text is empty by design (`final_text_chars: 0`), and every page is proved non-blank. A decision A reads the font labels and the text labels from the final PDF, with `chrome_type3: 0`. A label that reads the wrong PDF fails the task (PL8).

**Reuse of evidence.** A compile result is reusable only for an unchanged lesson: the package hash, the script pins and the renderer files are equal to those of the run (rule LC-1 forces a reprint after any change of the renderer). No other gate reuses evidence, except `PROJECT_TESTS` by its tested SHA (3.11), `SNAPSHOT_PIN` by the file hashes and `SCRIPT_PINS` by the script hashes.

### 4.3 The `LOOK_CHECK` of the content review role

The content review role of the phase owns the look verdict. The lesson writer never gives it. The reviewer of a reprint is never the fixer.

- Input: the page images of the writer step (spec section (h)) in `~/.cache/zhongwen-b1-look/<run_id>/lesson-NN/` with `manifest.txt`. The reviewer checks `pdf_sha256` and `pages` of the manifest against the current PDF. The reviewer writes no image. The images stay outside the repository.
- Output: `measure/runs/zhongwen_book1_20261214/look-check-lesson-N.md`. One row for each page. Labels `pdf_sha256` (equal to the sha256 of the current PDF, `FRESH_VERDICT`), `reviewer_run_id` and `reviewer_route` (`INDEPENDENT_VERDICT`: the run id differs from the writer run id and from every fix run id of that lesson), `pages` (copied from the `PRINT_COMPILE` log) and `pages_listed`. The file holds findings by page, step and item number. It holds no lesson text, no hanzi, no pinyin word and no node id.
- The set of page numbers in the rows equals the integers 1 to `pages`, each once. A duplicate row never replaces a missing row (`LOOK_FILE_LINT`).
- Rule 9 (placeholder) reads `not applicable`, never `pass`.
- Each page row holds `script_rules: ok` or the ids ZL1 to ZL6 that fail. A page row with no `script_rules` label fails the lint. The reviewer looks at the hanzi, the pinyin above it, the tone marks and the line breaks of every page.
- Each blocking row holds `cause: content` or `cause: product`. A mixed cause is two rows. At the end of the phase no row holds `cause: unknown`. A trial render in `~/.cache/zhongwen-b1-trial/<run_id>/` settles an unclear cause.
- After a fix round, the review role reads every page of each changed lesson again. Its result log holds `changed_pages: <n>`, the count of pages whose per-page hash of the applicable text differs from the list that the producer saved before the replacement (`FRESH_VERDICT`). In form B the text is the Chrome PDF text. The reviewer never overwrites the saved list.

**Look file lint controls (script task, synthetic files):** a removed page row; a duplicate page row that keeps the count; a rule 9 that reads `pass`; a blocking row with no cause; a page with no script label; a stale PDF hash; a reviewer run id equal to a writer or fixer run id (a fixer verdict). Each fails with its own message.

### 4.4 The content review

One Claude review role for each content review. It reads the real packages of its phase, the word rows and every page of every PDF of the phase. It writes `review-content-pN.json`, `review-content-pN.log` and one look check file for each lesson.

**Blocking set (`spec.md` section (i)).** A Chinese line whose hanzi, pinyin or tone differs from the snapshot; a Chinese line that is wrong or unnatural; a reading with a forward word; a wrong answer reference; a false statement; a step that pupils cannot do; an unsafe activity; Thai in the file; a tag that does not fit its step; every blocking look finding.

**Major (a debt row):** a finding that changes the level or the meaning but not the truth. **Nit:** spacing, taste, an orphan heading, the 12 mm write space (one debt row for the card).

**Answer coverage (`ANSWER_COVERAGE`).** The result lists `answer_paths` for each lesson: the JSON paths of the answer references that the reviewer read. An independent scratch walk of the real package prints the list of answer paths. The two lists are equal as sets, and neither holds a duplicate. The walk yields the same count for each lesson under the rule of ZI-4 (the current rule gives 29). A duplicate path that replaces a missing one fails, although the counts are equal.

**The review result lint (`REVIEW_RESULT_LINT`).** The script reads `review-content-pN.json` and the committed first version of it (`git show <review_commit>:<file>`). It checks: the lesson set equals the phase lesson set, each lesson once; each lesson names `package_sha256` and `pdf_sha256` equal to the current files, and `reviewer_run_id`; the first-pass rows are byte-equal to those of the committed version, so a deleted row fails even when the totals are adjusted; `blocking_findings_found` equals the first-pass rows; `blocking_findings_open` equals the rows without `status: fixed`; each row holds an id, a cause and a status; each `fixed` row holds `fix_run_id`, `fix_log` (an existing path), `recheck_run_id` and `recheck_pdf_sha256` equal to the current PDF hash; `answer_paths` is equal to the independent list. Controls (script task): a result where a fix round set `found` to 0; a result with a first-pass row deleted and the totals adjusted; a result whose `open` differs from the row count; a result with a duplicate lesson row in place of a missing lesson; a result with an answer path list that has a duplicate in place of a missing path; a `fixed` row with no closure evidence; a result with a stale PDF hash.

**The fix round rule.** The fix role reruns the audits (all seven gates), `PACKAGE_CHECK`, `SLOT_LIST`, `INDICATOR_ORDER` and `PRINT_COMPILE` for each changed lesson. The review role reads each changed lesson again, writes the closure facts of each row and updates the result file. The fix role writes only its log. A finding of product cause opens the next free opening of Phase E.

### 4.5 Gates of a lesson phase

| Gate | Command | Pass |
|---|---|---|
| Per lesson | `PACKAGE_CHECK` before the content is complete | Not a gate. The first run can fail. The log records the first exit code and each fix. |
| Green per lesson | 4.1 steps 3 to 5 | Every label of 4.1 and 4.2 holds. |
| Content review | 4.4 | `blocking_findings_open: 0` after the fix round. `blocking_findings_found` is not reduced. |
| Closeout (verification task) | `PROJECT_TESTS`, `PROJECT_TSC`, `PROJECT_LINT` (3.11), the guards of 3.8, `LOG_COPY_SCAN` over all records with the commit message dump, all seven audit gates for each lesson, the topic check, the look file lint, the review result lint; at Phase 3 also `HEADWORD_COVERAGE` | Each passes. The lint list equals the Phase 1 base list. |

A lesson phase adds no test file. A lesson task that changes a tracked file outside `measure/` fails its phase.

## 5. Phase E: the controlled exception (E1 and E2, conditional)

Phase E opens only for a blocking look finding or a wrong-output finding with `cause: product`, after lesson 1. At most two openings run, counted as the sections `## E<n>`. E2 opens for a new product defect after E1 closed, and for a `carried_finding` of E1. A third need stops the card. Rule LC-1 of `spec.md` governs every late change, in an opening and outside one. An opening changes renderer files only (the E<n> Green allowlist).

| Task | Check | Falsified by |
|---|---|---|
| Base | `e<n>_base_sha`, `finding`, `cause: product`, the paused phase, `schedule_impact_date`, `lessons_written`, `lessons_content_reviewed`, `days_to_freeze_2027_01_22`, `pm_notified`, `openings_used`, `folder_endpoint`, `printed_subset_size`, `interrupted_lesson` (a number or `none`). Day counts are integers. | A text day count; an E2 base without `e1_closed: yes` (K16). |
| Red | The test file `zhongwen-exception-fix-e<n>.test.ts` and the append-only fixture change are the only product files of the Red commit. It fails at `e<n>_base_sha` with a message that starts `FINDING <id>:` (RP-11). It uses synthetic fixtures. The log holds the mutant table and the proof of 3.10. The record line holds `green_paths` from the renderer set only. | A Red test that fails on a syntax error; a mutant that survives; a Green commit with a path outside `green_paths` (K12) or outside the renderer set (K28). |
| Green | Family differs from the Red role. Only the files of `green_paths`. The Red file is byte-equal. The Red test, `PROJECT_TSC`, the scoped lint, and a full suite on the committed tree with `tested_sha` equal to the Green SHA. | The byte rule; K1 to K4; BC10. |
| Full reprint | `PRINT_COMPILE` and `PDF_PATHS` for every lesson of the printed subset. `lessons_reprinted` equals the size of the subset. The producer saves the old PDFs and per-page hashes before the replacement. | A reprint of one lesson only. |
| Fresh look checks | A reviewer who is not the Green role and not a writer. `lessons_rechecked` equals `lessons_reprinted`. The result keeps each earlier finding. A product finding that stays open is recorded as `carried_finding: <id>` and opens E2 (K16). The reviewer writes `answers_reviewed` for the reprinted lessons that a content review covers, and `later_content_review` for the others. | The look file lint; the review result lint. |
| Review A | Every commit since `e<n>_base_sha` that touches the product list is in the record. `EXCEPTION_GUARD` passes. The full suite passed at the head. The Primary, Science and Math print tests pass. | K1 to K4. |
| Reconcile | The record and `git log e<n>_base_sha..HEAD -- <product list>` list equal SHAs. `e<n>_closed: yes`. `record_lines_added_in_reconcile: 0`. | K16. |
| Verification | The fresh gates, the guards, the leak checks with controls, the topic check, all seven audit gates over the folder endpoint, the full `LOG_COPY_SCAN`, the schedule impact again, each `carried_finding`. The folder endpoint is the current endpoint, not 14. | The scenarios of 3.8. |

Phase E pauses a phase and does not pause the dated check.

## 6. The dated check

One file, `dated-check-2027-01-22.md`. The task runs by its date, in any state of the card. Claude route. The rules DC-1 to DC-7 of `spec.md` define the counts, the deadline and the record date. The script is `dated_check.py` of the audit tree. It is pinned and has the controls below.

| Id | Folder | Expected |
|---|---|---|
| DC1 | No lesson log and no review | `card_started: yes`, `lesson_1_started: no`, `lessons_written` 0, `freeze_met: no`, the `demo_warning` line present. `LOG_COPY_SCAN` gives `not_applicable (no package)` (accepted for DC1 only), and `leak_scan_mode: fallback` when the scan scripts do not exist. |
| DC2 | Seven logs, seven reviewed | `freeze_met: no`, the warning present, `lessons_written` 7 and `lessons_content_reviewed` 7 as parsed integers |
| DC3 | All 14 written, 7 reviewed | `freeze_met: no` |
| DC4 | All 14 written and reviewed, hashes current | `freeze_met: yes`, no `demo_warning` line |
| DC5 | A phase paused by an open Phase E | `phase_e_open: yes`, `paused_phase` set, counts unchanged |
| DC6 | The early record task runs before the date, and the closeout runs later | The file holds the record date and `early: yes`. It never holds the later closeout date. |
| DC7 | Any folder with packages | The file holds no node id, no hanzi and no lesson text; `LOG_COPY_SCAN` passes with its counts at 0. |
| DC8 | Any folder | The `date` label equals the output of `date +%F` at the run |
| DC9 | The early dated record task before the Phase 4 verification | The file exists with `early: yes` before the verification and the final acceptance start. A missing file stops the closeout. |
| DC10 | 13 of 14 lessons written | `lessons_written` 13, `freeze_met: no` |
| DC11 | Two review results that both cover lesson 7, and lesson 8 covered by none | `lessons_content_reviewed` counts each lesson once (13 of 14 when the rest are covered), never 14 |
| DC12 | A review result whose `pdf_sha256` differs from the current PDF; a lesson log whose `package_sha256` differs from the current package | The lesson does not count in the first case or the second |
| DC13 | A lesson log whose last block is not a final result block | The lesson does not count |
| DC14 | Lesson 14 finished by a commit dated after 2027-01-22 23:59:59 +07:00, the record written later | `missed_date: yes`, `completed_after_deadline: 1`, `freeze_met: no`, the warning present |
| DC15 | A section `## E1` with no `e1_closed: yes` at the deadline | `exception_open_at_deadline: yes` and `risk_item: open exception` |

A script that reads `>=` for `<` at the all-14 boundary fails DC3 and DC10. A script that never writes the warning fails DC1 to DC3. A script that reads `date` from a typed value fails DC8. A script that counts a lesson twice fails DC11. A script that ignores the hashes fails DC12. A script that ignores the commit date fails DC14.

## 7. Evidence each task records

A log holds labels, counts, hashes, lesson numbers, step names, item numbers and file paths. It holds no lesson text, no hanzi, no pinyin word and no node id. The `MEASURE_AGENT_RESULT` block is the last block of the file. The first four lines hold `route:`, `run_id:`, `role:` and `round:`.

| Task | Labels |
|---|---|
| Phase base | `base_head`, `lint_base_list` (file, rule and count), `lint_config_sha256`, `tsc_base_exit`, `base_failing_tests` (file and test name), `base_files_discovered`, `base_tests_discovered`, `full_run_sha`, `dashboard_files_changed_since_full_run`, `route`, `run_id`. |
| Audit scripts | `sha256` of each source, copy and control file (`script_pins`, recorded at the commit of the script); `math_audit_tree_unchanged`; the exit code of each control; both stub results; the sentinel count; `controls_registry_total` and `controls_run`. |
| Snapshot pin | The labels of `SNAPSHOT_PIN`, `node_ids_loaded`, `chars_loaded`, `pinyin_tone_forms_loaded`, `lists_loaded`, the real-list controls LKR1 to LKR4. |
| Pre-flight | The labels of `ORDER_PREFLIGHT`. |
| Probe | The labels of `FONT_PROBE`, `probe_decision`, the control results FP1 to FP16, CPR1, CPR2 and `print_write_scope`. |
| Red of a round | The failing row list and class; the mutant table (id, kind, patch hash, exit, failing rows); `red_sha`; the record commit; the guard labels; the `red_proof` labels. |
| Green of a round | The test exit and summary; `PROJECT_TSC`; scoped lint; `PROJECT_TESTS` against the base (3.11) with `tested_sha` and `product_tree_clean`; the guard labels; `green_sha`. |
| Lesson | The audit blocks of 4.1 and the labels of 4.2; `package_sha256`; style rows that warn by id and step number; `chinese_check_lines`; `chinese_line_ids`; `earlier_records_rescanned: yes` (lesson 1 only). |
| Content review | `blocking_findings_found`, `blocking_findings_open`, the rows (id, cause, status, closure facts), `changed_pages`, `pages_listed` for each lesson, the `script_rules` result of each page, `answer_paths`. |
| Phase verification | The labels of each gate of 4.5 and 3.8, with the control results; `route_history_ok`; `audit_hash_current`; `record_lines_added_in_reconcile`. |
| Opening | The labels of section 5. |
| Dated check | The labels of section 6. |
| Hand-off file | The labels of `CHINESE_HANDOFF`. |
| Closeout | The note and the manifest of `plan.md`, `closing_scan: pass`, `commits_touching_product_not_in_record: 0`, `exception_files_equal_record`, `coverage_words_total`, `closeout_manifest: written`. |
| Archive | The labels of `ARCHIVE_CHECK`. |

## 8. Traceability: requirement, gate, task

### 8.1 Requirement to check

| Requirement (`spec.md`) | Check | Task |
|---|---|---|
| (a) Lesson shape | Rows ZS1 to ZS26, mutants MZ1 to MZ34, `RED_PROOF`, `SCHEMA_DIFF_GUARD` | Schema round Red and Green |
| (b) Checker | Rows ZR1 to ZR9, ZK1 to ZK26 (with ZK9b and ZK9c), mutants MK1 to MK42, the failing sets OV1 to OV43 | Checker round Red and Green |
| (c) Package form | `SHAPE_AUDIT`, `PACKAGE_CHECK` | Each lesson task |
| (d) Words and tags | `ORDER_PREFLIGHT`, `INDICATOR_ORDER`, `HEADWORD_COVERAGE`, `SNAPSHOT_PIN` | Pre-flight, lessons, Phase 3 verification |
| (e) Content | `SCRIPT_AUDIT`, `LANGUAGE_AUDIT`, `DUPLICATE_AUDIT`, the content review | Each lesson task, the two reviews |
| (f) Print and script contract | Rows ZP1 to ZP17, ZC-S1 to ZC-S5, ZX1 to ZX8, mutants MP1 to MP40, `PRINT_COMPILE`, `CELL_COMPARE` (CP1 to CP10, CPR1, CPR2), `PR1_NARROW_EDIT` (K23, K24, K33) | Renderer round, each lesson task |
| (g) Font probe | `FONT_PROBE`, controls FP1 to FP16 | Probe part 1 and part 2 |
| (h) Per lesson check | `PACKAGE_CHECK`, `PRINT_COMPILE`, `LOOK_CHECK`, `PL1` to `PL13` | Each lesson, the reviews |
| (i) Content reviews | `REVIEW_RESULT_LINT`, `LOOK_FILE_LINT`, `ANSWER_COVERAGE` | The two reviews and their fix rounds |
| (j) Thai | `THAI_GREP` (TG1 to TG5), `th-slots`, `th_gloss_not_slot` | Every task |
| (k) No publication | `RELEASE_LEAK_CHECK` (LK10 to LK20, LKR2 to LKR4), `HANZI_LEAK_CHECK` (LK1 to LK9 with LK1b and LK7b, LKR1), `LOG_COPY_SCAN` (LKC1 to LKC4), `PUSH_SCAN` (PS1 to PS8) | Every verification, the closeout, the archive |
| Chinese check marks | `CHINESE_MARKS`, `CHINESE_HANDOFF`, ZC24, ZC34 | Each lesson, the hand-off task |
| Dates | `DATED_CHECK`, DC1 to DC15 (DC9 included) | The dated check task, the early record |
| Exception | `EXCEPTION_GUARD`, `EXCEPTION_RECORD`, K1 to K33 | Phase E, the review fix tasks, the verifications |
| Routes | `ROUTE_GUARD`, RT1 to RT11 (with RT1b) | Every verification, the final acceptance |
| Audit scripts | `SCRIPT_PINS`, `CONTROL_FIDELITY`, `CONTROL_REGISTRY`, `VERIFY_LABELS`, ZC1 to ZC34 (with ZC3b, ZC12b and ZC16b), MS1 to MS20 | The two audit script tasks, the Phase 1 verification, every later verification |
| Review evidence | `FRESH_VERDICT`, `INDEPENDENT_VERDICT`, `ANSWER_COVERAGE` | The two content reviews, the verifications |
| Memory | `MEMORY_LIMIT`, ML1 to ML4 | The two memory tasks, the Phase 4 verification |
| Project gates | `PROJECT_TESTS`, `PROJECT_TSC`, `PROJECT_LINT` with BC1 to BC11 | Every Green task, every verification |
| Closeout and archive | `CLOSEOUT_PRE`, `ARCHIVE_CHECK` | The closeout task, the archive task |

### 8.2 The gate table

Every gate name of `plan.md` stands in the table. The owner is the role class of `spec.md` rule RT-2. "Runs at" names the execution points. Every control id is a row of the control registry.

| Gate | Owner | Inputs | Path or command | Exact labels | Negative controls | Runs at |
|---|---|---|---|---|---|---|
| `SCHEMA_TEST_COMMAND` | Product author | Red and Green test files | `plan.md` row | exit, `test_files`, `tests`, `skipped: 0` | MZ1 to MZ34 | Round A Red, Green |
| `CHECK_TEST_COMMAND` | Product author | Red and Green test files | `plan.md` row | the same | MK1 to MK42 | Round B Red, Green |
| `RENDER_TEST_COMMAND` | Product author | Red and Green test files | `plan.md` row | the same | MP1 to MP40 | Round C Red, Green |
| `RED_PROOF` | Product author (Red) | The vitest JSON of the base run and of the reference run | `red_proof.py` | `red_base_exit`, `red_messages_allowed: yes`, `red_collection_errors: 0`, `red_rows_equal: yes`, `reference_exit: 0`, `mutants_survived: 0` | RP-2 cases: an import error, a syntax error, a file with no assertion result, an unrelated message | Each Red task |
| `PROJECT_TESTS` | Product author, verifier | The vitest JSON, the base file | `plan.md` row, `baseline_compare.py` | `tests_exit_class`, `base_regressions: 0`, `discovery_ok: yes`, `tested_sha`, `product_tree_clean: yes` | BC1 to BC6, BC10, BC11 | Each Green, each verification |
| `PROJECT_TSC` | Product author, verifier | The tree | `cd dashboard && npx tsc --noEmit` | `tsc_exit: 0` | BC9 | Each Green, each verification |
| `PROJECT_LINT` | Product author, verifier | The base list | `cd dashboard && npm run lint` | `lint_new_problems: 0`, `lint_config_unchanged: yes` | BC7, BC8 | Each Green, each verification |
| `THAI_GREP` | Any role | Added lines, staged, outgoing, archive | `plan.md` row | `thai_hits: 0`, `thai_escape_hits: 0` | TG1 to TG5 | Each commit, each phase end, the archive |
| `RELEASE_LEAK_CHECK` | Claude role (real ids); any role (grammar) | The id file, the commit range | `leak_scan.py --mode ids` | `scopes_scanned`, `node_ids_loaded`, `real_id_hits: 0`, `id_shape_outside_grammar: 0`, `escaped_id_hits: 0`, `historical_known_matches: 2` | LK10 to LK20, LKR2 to LKR4 | Each phase end, each push, the archive |
| `HANZI_LEAK_CHECK` | Claude role (real lists) | The snapshot lists in memory | `leak_scan.py --mode hanzi` | `files_scanned`, `chars_loaded`, `real_hanzi_distinct_hits: 0`, `pinyin_tone_distinct_hits: 0`, `neutral_list_distinct_hits: 0`, `escaped_hits: 0` | LK1 to LK9 (LK1b and LK7b included), LKR1 | The same |
| `SCHEMA_DIFF_GUARD` | Verifier | The schema history | `guards.py --repo` | `schema_rest_changed: 0`, `schema_science_changed: 0`, `schema_math_changed: 0`, `schema_zhongwen_changed_commits` | K5 to K9, K25 | Each Green, each verification |
| `LOOK_CONTRACT_GUARD` | Verifier | The record, both bases | `guards.py --repo` | `look_contract_files_not_in_record: 0` | K21, K22 | Each verification |
| `EXCEPTION_GUARD` | Verifier | The record | `guards.py --repo` | `commits_touching_product_not_in_record: 0`, `recorded_commits_with_extra_paths: 0`, `green_paths_in_allowlist: yes`, `openings_used` | K1 to K4, K10 to K16, K25 to K33 | Each Red record, each Green record, each verification |
| `EXCEPTION_RECORD` | Product author | The commit | `exception-record.md` | grammar of `spec.md` "The record" | K13, K29 | Each round |
| `SIBLING_FREEZE_GUARD` | Verifier | The commit list | `guards.py --repo` | `zhongwen_commits_touching_siblings: 0` | K17 to K20 | Each Green, each verification |
| `SHARED_PRINT_GUARD` | Verifier | The commit list | `guards.py --repo` | `zhongwen_track_commits_touching_shared: 0` | K17 to K20 | The same |
| `GUARD_SCRIPT` | Script author | The script | `guards.py --selftest` | `guards_selftest: <passed> of <total>` with passed equal to total, total from the registry | K1 to K33, RT1 to RT11 | The script task, each verification |
| `PR1_NARROW_EDIT` | Verifier | The PR1 file history | `guards.py --repo` | `pr1_lines_added`, `pr1_lines_deleted`, `pr1_numbers_equal: yes`, `pr2_pr3_equal: yes`, `pr1_edit_commit_is_render_red: yes` | K23, K24, K33 | Renderer Red, Phase 1 and Phase 4 verification |
| `ROUTE_GUARD` | Verifier | The role logs | `guards.py --routes` | `route_history_ok: yes` | RT1 to RT11 | Each verification, the final acceptance |
| `CONTROL_REGISTRY` | Script author | `registry.json` | `run_controls.py` | `controls_registry_total`, `controls_run`, `controls_ok`, `stub_pass_wrong: 0`, `stub_fail_wrong: 0` | Both stubs | The script tasks, the Phase 1 verification |
| `CELL_COMPARE` | Claude role | The package, the retained HTML, the PDF records | `visible_cells.py`, `cell_compare.py` | the labels of 4.2 | CP1 to CP10, CPR1, CPR2 | Each compile, the probe |
| `AUDIT_FRESHNESS` | Verifier | The lesson logs | scratch comparator | `audit_hash_current: yes` for each lesson | the five controls of 4.1 | Each verification |
| `FRESH_VERDICT` | Content review role | The look file, the saved previous list | `plan.md` row | `look_pdf_sha_current: yes`, `changed_pages` | the stale-hash control of 4.3 | Each review, each reprint |
| `INDEPENDENT_VERDICT` | Content review role | The look file, the logs | `plan.md` row | `reviewer_independent: yes` | the fixer-verdict control of 4.3 | The same |
| `ANSWER_COVERAGE` | Content review role | `answer_paths`, the independent walk | scratch walk | `answer_paths_equal: yes` | the two substitution controls of 4.4 | Each review |
| `SCRIPT_PINS` | Verifier | The script hashes | `sha256sum` of the pinned list | `script_pins_equal: yes` | a changed byte | Each verification, the final acceptance |
| `CONTROL_FIDELITY` | Verifier | The controls, a synthetic snapshot | `plan.md` row | `control_fidelity: ok`, `checker_exit` for each control | a control in the wrong class | The Phase 1 verification |
| `VERIFY_LABELS` | Verifier | The verification log | scratch parser | `verify_labels_complete: yes` | a removed label, a repeated label, a wrong value | Each verification |
| `PUSH_SCAN` | Claude role | The staged blobs, the outgoing range | `leak_scan.py` with `log_copy_scan.py` | `push_scan: pass`, `outgoing_shas_scanned`, `scanned_head`, `push_by_claude_role: yes` | PS1 to PS8 | Before each push |
| `MEMORY_LIMIT` | Script author | The two files | `memory_limit.py` | `lines`, `memory_room_left`, `thai_chars: 0` | ML1 to ML4 | The two memory tasks, the Phase 4 verification |
| `LOOK_FILE_LINT` | Verifier | The look files | scratch lint | `look_files_ok: yes` | the seven controls of 4.3 | Each verification |
| `REVIEW_RESULT_LINT` | Verifier | The result and its committed version | scratch lint | `review_result_ok: yes` | the seven controls of 4.4 | Each verification |
| `SNAPSHOT_PIN` | Claude role | The snapshot, the pin list | `plan.md` row | `snapshot_pin: ok`, `nodes`, `edges`, `skills`, `commit_labels_recorded` | a changed byte | The pin task, Phase 1 and Phase 4 |
| `ORDER_PREFLIGHT` | Claude role | The snapshot | `order.py` | the labels of the row | ZC22, ZC25, MS8, MS10 to MS13, MS20 | The pre-flight task, each verification (validate mode) |
| `INDICATOR_ORDER` | Lesson writer, verifier | The folder, the order | the check script | `lesson: N indicator_order: ok` | ZK15 and the folder controls | Each lesson, each verification |
| `HEADWORD_COVERAGE` | Claude role | The folder, the snapshot | the check script `--coverage` | `words_total`, `words_covered`, `words_in_two_packages: 0`, `words_missing: 0` | ZK24 | Lesson 14, Phase 3 and 4 verification, the final acceptance, the closeout |
| `PACKAGE_CHECK` | Lesson writer | A package | the check script | `steps: 13`, `unknown_ids: 0`, `thai_chars: 0`, `slots`, `fails: 0`, `result: pass` | ZK1 to ZK26 (ZK9b and ZK9c included) | Each lesson |
| `SLOT_LIST` | Lesson writer | A package | the check script `--slots --slots-out` | `slots`, `slots_file_sha256`, `slot_rows_equal: yes` | ZK14 | Each lesson |
| `SCRIPT_AUDIT` | Lesson writer, verifier | The packages | `script_audit.py` | the labels of the row | ZC1 to ZC15, ZC24, ZC34 | Each lesson, each verification |
| `LANGUAGE_AUDIT` | Lesson writer | The packages | `language_audit.py` | the labels of the row | ZC16, ZC16b, ZC17, ZC18, ZC23 | Each lesson |
| `DUPLICATE_AUDIT` | Lesson writer | The packages | `duplicate_audit.py` | `duplicate_*` labels at 0 | ZC15, ZC26 to ZC29 | Each lesson, Phase 3 review |
| `SHAPE_AUDIT` | Lesson writer | The packages | `shape_audit.py` | the labels of the row | ZC13, ZC19, ZC30 to ZC33 | Each lesson |
| `LOG_COPY_SCAN` | Claude role | The packages, the roots | `log_copy_scan.py` | `log_copy_hits: 0`, `log_copy_whole_hits: 0`, `log_node_id_hits: 0` | ZC8, LKC1 to LKC4 | Each lesson, each verification |
| `FONT_PROBE` | Probe role | A synthetic fixture | the probe scripts | the labels of the row | FP1 to FP16 | Probe part 1, part 2 |
| `PRINT_COMPILE` | Lesson writer | A package | the compile helper | the labels of 4.2 | PL1 to PL13, CP1 to CP10 | Each lesson, each reprint |
| `LOOK_CHECK` | Content review role | The page images, the manifest | the look rules | `pages_listed`, `blocking_found`, `blocking_open`, `reviewer_run_id` | the controls of 4.3 | Each review |
| `PACKAGE_PATHS` | Lesson writer | The paths | `plan.md` row | `package_tracked: 0` | the board metadata path | Each lesson |
| `PDF_PATHS` | Lesson writer | The paths | `plan.md` row | `pdf_tracked: 0` | the board metadata path | Each lesson |
| `CHINESE_MARKS` | Lesson writer | The package, the audit output | `script_audit.py` | `chinese_check_lines`, `chinese_line_ids` equal to the audit list | ZC24, ZC34 | Each lesson, after each fix |
| `CHINESE_HANDOFF` | Claude role | The 14 packages | `script_audit.py --handoff-out` | `lines_written`, `handoff_rows_equal_independent: yes`, `sha256` | a Thai code point, a stale list | The hand-off task, the final acceptance |
| `DATED_CHECK` | Claude role | The logs, the results | `dated_check.py` | the labels of section 6 | DC1 to DC15 | The early record, the dated task |
| `CLOSEOUT_PRE` | Claude role | The final acceptance, the dated record | `plan.md` row | `closing_scan: pass`, `coverage_words_total`, `closeout_manifest: written` | a missing file | The closeout task |
| `ARCHIVE_CHECK` | Claude role | The archived folder, the board, the metadata | `plan.md` row | `archive_files_equal: yes`, `metadata_done: yes`, `board_description_equal: yes`, `board_link_current: yes` | AR1 to AR6 | The archive task |

**Archive controls.** They run on a scratch copy of the archived folder, the board file and the metadata.

| Id | Control | Expected |
|---|---|---|
| AR1 | A missing closeout note | `ARCHIVE_CHECK` fails. |
| AR2 | A `status` other than `done` | Fails. |
| AR3 | A board link that still names `tracks/` | Fails. |
| AR4 | A board description that differs from the metadata | Fails. |
| AR5 | A missing file of the six | Fails. |
| AR6 | An extra file in the archived folder | Fails. |

### 8.3 Label names

One name stands for one meaning in every gate. `package_tracked` and `pdf_tracked` (never `tracked`). `slots` with `slots_independent`. `chinese_check_lines` with `chinese_lines_independent`. `control_fidelity` (never `controls_checker_clean`). `script_pins_equal`. `guards_selftest: <passed> of <total>`. `route_history_ok` (it replaces `families_differ` and `claude_reserved`, which stay as sub-labels). `math_audit_tree_unchanged` (the Math audit tree, not P3).

## 9. Order of work

1. The spec reviews (rounds 1 and 2) and the strategy review failed. The orchestrator accepted the open findings. The card revision of run 11259 answers all of them. No further review of the card runs.
2. Phase 1: base, look rules, audit scripts part 1 (the ported audits) and part 2 (the new scripts), snapshot pin and real-list controls, word order, probe part 1.
3. Round A, round B, round C. Each Red commit comes before its Green commit.
4. Probe part 2, the early Review A, the Phase 1 verification.
5. Phase 2: lessons 1 to 7, the content review, its fix round, the verification.
6. Phase 3: lessons 8 to 14, the content review, its fix round, the verification.
7. Phase 4: base, memory room, review pass, fix round, memory rows, the hand-off file, the early dated record, the verification, the final acceptance, the closeout, the archive. The hand-off file and the early dated record come before the verification and the acceptance.
8. Phase E at the point of a product finding. The dated check on its date.

## 10. Risks

| Id | Risk | Defense |
|---|---|---|
| R-1 | The CJK font prints as Type 3 or loses a tone mark. | The probe before lesson 1, the decision rule with separate gates for form A and form B, FP1 to FP16, CP1 to CP10, CPR1, CPR2, and the recheck after the renderer. |
| R-2 | A hanzi or pinyin typo in a package. | `token_fill.py` copies tokens, the checker compares each token with its node, `SCRIPT_AUDIT` reads the JSON independently, and the content review reads each Chinese line. |
| R-3 | A real word, hanzi or id leaks into a tracked file. | Synthetic data from CJK Extension A, `RELEASE_LEAK_CHECK`, `HANZI_LEAK_CHECK`, `LOG_COPY_SCAN`, `PUSH_SCAN` on every outgoing commit, and the Claude-only rule for real data. |
| R-4 | A closed word list makes lesson 1 too poor to read. | Open question 6: fewer reading lines with a logged count. The review reads the result. |
| R-5 | The renderer changes after lessons exist. | The probe and the early Review A before lesson 1, rule LC-1, and the controlled exception with two openings. |
| R-6 | The memory files sit at 50 lines. | The memory task merges rows first and stops when it must cut a row of another card. |
| R-7 | The Claude quota stays low. | The first tasks do not need Claude. A Claude-only task waits for a pick with a route. No fallback route. The schedule budgets the wait. |
| R-8 | The Mastery commit label differs from the MANIFEST label. | The pin is the sha256 list. The pre-flight records both labels (open question 5). |
| R-9 | A schema change breaks the Primary, Science or Math shape. | Additions only, the schema guard commit by commit, the sibling freeze guard, and the existing tests at each gate. |
| R-10 | The first Zhongwen partial breaks the PR1 pin and `PROJECT_TESTS`. | The narrow PR1 edit in the Renderer Red commit, `PR1_NARROW_EDIT`, K23, K24 and K33, and the full suite at the Phase 1 verification. |
| R-11 | A Claude author leaves no independent family for the final acceptance, or a family reviews its own code. | `ROUTE_GUARD`, RT1 to RT11, and the pick rules RT-3 to RT-5. |
| R-12 | The memory files cannot take the review rows. | The two memory tasks, `MEMORY_LIMIT`, and the stop-and-ask rule when room cannot be made without a cut. |
| R-13 | A late renderer fix leaves old PDFs stale. | Rule LC-1, `FRESH_VERDICT` and `PRINT_COMPILE` for every printed lesson. |
| R-14 | Too few non-Claude families have quota for Red, Green, Review A and Review C. | The same two families author every round, so two families stay free for the reviews. A pick with no route waits. |
| R-15 | The schedule slips through quota waits or reprints. | The plan section "Schedule" budgets quota waits and reprints apart. |

## 11. Open questions

The open questions with defaults are in `spec.md`. Work goes on with each default.

## 12. Handoff to the orchestrator

- The spec reviews and the strategy review are done. The orchestrator accepted the open findings on the PM rule "decide and continue". The revision of run 11259 answers all 39 findings. Start with the Phase 1 base task.
- The immutable `track_base_sha` is the opening parent `c5b873df87d8a6afa43874ea63d088250ac180ba`. Capture the phase base at the start of each phase.
- Put the `run_id` of each pick into the brief of the role. Use the pick rules of `spec.md` RT-1 to RT-10.
- Keep the Claude-only tasks (the snapshot pin and everything after it that reads real data) waiting until a Claude route exists.
- Report the path of the Chinese check hand-off file to the PM at the closeout. That check is not a gate of Daniel, and no task waits on it.
