# Test strategy: Zhongwen Advantage Book 1, lessons 1 to 14, in English with a script layer and the Thai slots marked

Track: `zhongwen_book1_20261214`. Written 2026-12-14 by the plan author (Author model: claude-agent/sonnet#high, run_id 11248). Revised 2026-12-14 (run_id 11252) after the spec review of 5acde944, which failed with 14 Blockers, 8 Majors and 1 Nit. The section "Spec review record" of `spec.md` maps each finding to its rows here. Runner: Vitest 5.1 in `dashboard/`.

The PM light gates apply. Phase 1 holds three real Red and Green rounds (schema block, checker, renderer) and a font and print probe. Phases 2 and 3 hold lesson tasks, content reviews and fix rounds. Phase E1 and E2 are conditional exceptions. One dated check runs on its date.

No test count and no check count is pinned here or in `plan.md`. A count is evidence, and the log of the task holds it. Every row has a falsification condition: a mutant, a control, or a scratch scenario. Where this file says "the Red role chooses", the Red log records the choice.

This file quotes no real node id, no hanzi of the release and no real word. Synthetic ids use the grammar `zhongwen.test.<name>` only. Synthetic hanzi come from CJK Extension A (U+3400 to U+4DBF). The leak checks scan this file.

## 1. Track facts, risk and review applicability

### 1.1 Facts

| Item | Value |
|---|---|
| Goal | 14 packages of Zhongwen Advantage Book 1. Each gets its package check, its own PDF/X-1a and one look check over every page. |
| Product code of the card | A new schema block, a new checker, a new renderer and print script, all new files except the schema file (additions only). Conditional exception rounds E1 and E2. |
| New test files | `zhongwen-lesson-schema.test.ts`, `zhongwen-package-checks.test.ts`, `zhongwen-release.test.ts`, `zhongwen-render.test.ts`, `zhongwen-print-script.test.ts` in `dashboard/__tests__/`; the fixture file `dashboard/__tests__/fixtures/zhongwen-fixtures.ts`; `zhongwen-review-fix-p1.test.ts` (a conditional review fix round); `zhongwen-exception-fix-e1.test.ts` and `...-e2.test.ts` (openings). One existing test file gets one narrow edit: `section-order-print-rules.test.ts`, the row PR1 (`spec.md` rule ZI-10). |
| Where real data lives | `~/Desktop/handoff/zhongwen-b1/` (`snapshot/`, `package/`, `slots/`, `topics/`, `pdf/`, `chinese-check/`). No test reads it. |
| Scratch folders | `~/.cache/zhongwen-b1-audit/`, `-probe/`, `-trial/`, `-look/`. Each role takes its own sub-folder. |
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
- A test file that Red wrote does not change between the Red commit and the Green commit. A later Red round may append to the fixture file. The diff of the fixture file then shows added lines only (check: `git diff --numstat` shows 0 deleted lines).
- Every heavy command runs in ONE heavy-run wrapper (the row of `plan.md`). Heavy means any `npx vitest`, `npx tsc`, `npm run lint`, any `tsx` script that starts Chrome, and Ghostscript steps. Git, grep and python audit scripts are light.
- Inner loops of Red and Green run `cd dashboard && npx vitest run --changed <role_base_sha>`. A test that reads a file with `fs` is not tracked by `--changed`. Name that file in the command. A gate runs the full suite once, with no filter.
- Fixtures are synthetic. Every id uses the `zhongwen.test.<name>` grammar. A Thai code point in a fixture is built in memory.
- Every count in a row or a log comes from a labeled line. An anchored pattern such as `^slots: (\d+)$` reads it, and the row compares it as an integer. A pattern that matches any digit is banned.
- Every list in a row is a literal list in the test, compared in order. A bare length check is not enough.
- No `it.skip`, `it.todo`, `it.only`, `it.fails`, `skipIf`, `describe.skip` or `describe.only` in a Red file.
- A Red log of a round, a review fix or an opening holds the line `green_paths:` with the exact paths of its Green commit. `EXCEPTION_GUARD` compares it with the Green commit.
- A negative Thai fixture is built in memory from a code point number (`thaiText`). No test file holds a literal Thai character or a Thai escape sequence.
- At each phase closeout, `git diff --stat <phase_base_sha> -- dashboard/package.json dashboard/package-lock.json` lists 0 files.

### 2.1 Routes and the family rule

| Role | Pick | Route rule |
|---|---|---|
| Spec review, strategy review | `spec-review`, `review-b` | A family other than the author. Reads card files only (no real data). The re-review of the revision of run_id 11252 is round 2 of the spec review. |
| Base tasks, look rules, audit scripts, Red and Green of the three rounds, review fix rounds, E<n> Red, Green, Review A and reconcile, memory | `red`, `green`, `review-a` | Any route. Never opens real data. Synthetic files only. Every `red` pick and every `review-a` pick runs with `--not-family claude`. Every `green` pick of a round runs with `--not-family` for the family of its Red role. |
| Snapshot pin, order pre-flight, font probe (both parts), lessons, content reviews and fix rounds, E<n> reprint and look checks, dated check, hand-off file, final acceptance, closeout | `green`, `review-b`, `final-acceptance` | Claude route only, with `--not-family` for every non-Claude family. |
| Phase verification tasks | `green` | Claude (Z-D8). They run Claude-only clauses: the handoff Thai count, the real id and hanzi checks, the moved-line control. |
| Review A and Review C | `review-a`, `review-c` | Different families. |

Red and Green of one round use different families. The first line of each role log holds `route:` and `run_id:`. The verification task records `families_differ: yes` for each round. A pick with no route means the step waits.

**Claude is reserved for the final acceptance.** An unrestricted Red or Review A pick could select Claude and disqualify the only family that may run the final acceptance (it opens real data). The verification task reads the first line of each role log and records `claude_reserved: yes` when no Red log and no Review A log names a route of the family `claude`. **Control:** a scratch log set with a Claude Red route fails. **Control:** a scratch Green log whose family equals its Red log fails `families_differ`.

**Audit roles make no commit.** The spec review, the strategy review, Review A, Review C, the content reviews and the final acceptance write result files. The orchestrator commits them by explicit path.

## 3. Phase 1

### 3.1 Probe facts (labels only, 2026-12-14)

The release holds 153 words, 185 characters and 89 radical nodes (F8 to F11 of `spec.md`). Every word holds as many syllables as hanzi. The release pinyin is NFC with 21 distinct tone-marked letters. 40 words hold a neutral syllable, and 4 hold only neutral syllables (ASCII pinyin). These facts drive the controls ZC3, ZC4 and ZK8. The release also holds 195 raw radical keys but 194 distinct radical links (one character repeats a key), and 89 radical nodes with 87 distinct numbers (two numbers are each held by a plain node and a variant node). The observed radical numbers run from 1 to 209, and the schema bound is 214. These facts drive ZR6, ZK9, ZK9b and ZS18. The release pinyin has 4 neutral ASCII forms that equal ordinary English letters, so the leak scan does not match them (LK1).

### 3.2 Decisions

The decisions Z-D1 to Z-D10 are in `plan.md`. The orchestrator can reverse each one before the Red role of its round starts.

### 3.3 The audit scripts, the pre-flight and the controls

The scripts live outside the repository in `~/.cache/zhongwen-b1-audit/`. The set has a good package set and one bad input for each label. Each bad input fails with its own label and no other. Each control runs against a stub that always passes. The stub must trip each failing control.

| Id | Control (synthetic) | Expected |
|---|---|---|
| ZC1 | The good set: 3 packages, a synthetic snapshot, a log folder | Every audit passes with every label 0. |
| ZC2 | One token with a hanzi that the snapshot does not hold | `hanzi_not_in_snapshot: 1` only. |
| ZC3 | A token whose pinyin has no tone mark where the node holds one | `pinyin_no_tone_mark: 1` only. |
| ZC3b | A neutral-only word with no mark, equal to its node | Passes. No false positive. |
| ZC4 | A pinyin written with a tone digit (the number form) | `pinyin_tone_digit_form: 1` only. |
| ZC5 | A token with two hanzi and one syllable | `pinyin_length_mismatch: 1` only. |
| ZC6 | A Thai gloss field that holds plain English, not a slot marker | `th_gloss_not_slot: 1` only. |
| ZC7 | A hanzi in an English sentence field; a tone-marked word in an English field | `release_word_in_english_field: 2` only. |
| ZC8 | A node id in a log file under the scan roots | `log_node_id_hits: 1` only. The scan takes `--node-ids <file>`. |
| ZC9 | A token whose hanzi differs from its node | `token_hanzi_mismatch: 1` only. |
| ZC10 | A token whose pinyin shows another tone than its node | `token_pinyin_mismatch: 1` only. |
| ZC11 | A token that names a word of a later lesson | `forward_words: 1` only. |
| ZC12 | A radical note with another radical number or stroke count | `radical_note_mismatch: 1` only. |
| ZC13 | A package with a Thai code point | `thai_chars: 1` in the shape audit; exit 1. |
| ZC14 | An empty package folder | Exit 2 and `packages_empty: yes`, for each audit script. A folder with 0 packages never gives `pass` for a script that needs packages. |
| ZC15 | A script line repeated in two packages | `duplicate_script_lines: 1`. A repeated headword token does not count. |
| ZC16 | A 13-word English sentence next to a 15-token script line | `sentences_over_limit: 1` only. The script line is not words. |
| ZC17 | An 11-word item instruction, a 7-word choice | `imperatives_over_limit: 1` and `choices_over_limit: 1`, each alone. |
| ZC18 | A 3-sentence `forge_brief` with a 13-word sentence | `sentences_over_limit: 1`. |
| ZC19 | A hint of 1 word and a hint of 9 words; a picture with a `file` key; two pictures | `hint_words_out_of_range: 2`, `picture_file_keys: 1`, `pictures_not_three: 1`, each with its own label. |
| ZC20 | Every output of every audit script and of `token_fill.py` (the standard output and the standard error) | 0 copies of the sentinel word, 0 hanzi, 0 pinyin words and 0 Thai characters of the control packages. Scripts print counts, file names and paths. |
| ZC21 | `token_fill.py` on a synthetic id with `--out <file>` | The file holds the token JSON equal to the synthetic node, the character notes (distinct radical links, rule ZI-8) and the stroke counts. The standard output holds labels only, so ZC20 holds for it. An unknown id exits 2 and writes no file. A Thai code point in the snapshot exits 2. |
| ZC22 | `order.py` on a synthetic snapshot of 11 words and one of 14, and on fixtures with `--lessons-per-level 2` | The sizes equal `split(n, k)` of `spec.md`. Each word stands once. Two runs give equal sha256. A reversed `prerequisite_for` edge gives `prereq_against_order: 1`. `split(83, 7)` gives 12 six times and then 11, and `split(70, 7)` gives 10 seven times. Fixtures of 5 and 4 words with `--lessons-per-level 2` give the sizes 3, 2, 2, 2. A snapshot with fewer words than lessons exits 2. |
| ZC23 | A headword gloss of 7 English words next to the good set | `gloss_words_out_of_range: 1` only. The same package passes the real checker (`CONTROL_FIDELITY`), so the audit is not redundant. |
| ZC24 | `SCRIPT_AUDIT` on a good folder, on a folder whose packages hold 0 Chinese lines, and on one package with `--only 2` next to a folder of three | The good folder gives `packages_found` above 0, `chinese_check_lines` above 0 and one `lesson: N chinese_check_lines: <n>` line for each package. The folder with 0 lines fails the positive label. `--only 2` reads one package and prints its own line. A line list written before a fix fails `CHINESE_MARKS`. |
| ZC25 | The order file and topic controls of `order.py` | The order file holds LF line ends, ascending lesson numbers, one TAB and single spaces, and no blank line: a CRLF file and a blank line fail `order_file_format_ok`. A rerun on a topic list with populated topics keeps the columns 4 and 5 byte-equal (`topics_overwritten: 0`). Two topics that differ only in case give `topics_unique: no`. An empty topic cell passes before its lesson task, and fails when `topics_populated_through` is required. |

**Mutants of the scripts.** A script that skips the script fields in the language audit fails ZC16. A script that counts the hanzi as words fails ZC16. A script that compares the pinyin without the tone fails ZC10. A script that accepts a neutral word that lost a mark fails ZC3. A script that scans only the files of the first root fails ZC8. A script that skips the headword gloss limit fails ZC23. A script that reads 0 packages as `pass` fails ZC14 and ZC24. A script that overwrites a populated topic fails ZC25. A script that prints the token JSON on the standard output fails ZC20 and ZC21. Each mutant has a recorded exit code in the audit task log.

### 3.4 Round A: the schema block, Red rows

The Red role writes `zhongwen-lesson-schema.test.ts` and the fixture file. The fixtures build a good lesson (`buildZhongwenLesson`), a good package, and a synthetic snapshot builder that follows F8 to F11 (field names only).

| Row | Assert | Base |
|---|---|---|
| ZS1 | `ZhongwenLessonSchema` parses the good lesson. | F (no export) |
| ZS2 | `it.each` over the 13 step ids: the step at index i has the id, the number and the kind of the table of `spec.md`. `ZHONGWEN_STEP_IDS` equals the literal list. | F |
| ZS3 | Two steps swapped fail at the path `steps`. A step removed fails. A 14th step fails. | F |
| ZS4 | `it.each` over the steps with an answer reference (5, 7, 8, 9, 10, 11, 12): a missing reference fails at its path. | F |
| ZS5 | A Thai code point in an English field fails. The text is built from code points in memory. | F |
| ZS6 | A Thai side that is neither a slot marker nor Thai text fails. A marker with a hint of 81 characters fails. `[TH:x]` with no space fails. A valid marker passes. | F |
| ZS7 | A hanzi in an English side fails. A tone-marked letter in an English side fails. | F |
| ZS8 | A token with no node id, a node id outside the grammar of rule ZI-7 (an upper case letter, no dot), a hanzi outside the script range (a code point of CJK Extension B, a Latin letter), a pinyin with a digit, and an empty token list each fail at their path. A token hanzi of CJK Extension A passes the schema. | F |
| ZS9 | The Primary, Science and Math fixtures do not parse as a Zhongwen lesson. The Zhongwen lesson parses with none of the three schemas. | F |
| ZS10 | `grade_band` other than `p3-p4` fails. `lesson_shape` other than `zhongwen-13` fails. | F |
| ZS11 | Duplicate picture slot ids fail. A picture with a step that is not a Zhongwen step id fails. | F |
| ZS12 | An extra key (an `audio` key, a `file` key on a picture, an unknown step key) fails: every object is strict. | F |
| ZS13 | `ZhongwenPackageSchema` parses the good package. A bad release sha256, a lesson number below 1 and a missing `meta.book` each fail. The approval block defaults to draft. | F |
| ZS14 | The script line: a closing mark outside the five code points fails. A line with a tag in an English side fails. | F |
| ZS15 | The existing exports of the Primary, Science and Math blocks are still functions or schemas of the same names (a guard that the file still loads them). | P |
| ZS16 | Ranges and grammar apart from membership: `ZhongwenHanziSchema` accepts one code point of U+4E00 to U+9FFF and one of U+3400 to U+4DBF, and rejects two code points, an empty string, a code point of U+20000 and a Latin letter. `ZhongwenWordHanziSchema` accepts 1 to 3 code points and rejects 4. `ZhongwenNodeIdSchema` accepts `zhongwen.test.alpha` and a 5-segment id of the same grammar, and rejects an upper case id, an id with no dot and an id with a space. The schema never reads a snapshot. | F |
| ZS17 | Reading length (rule ZI-9): a lesson with 3 reading lines parses; 2 lines fail at `steps.2.lines`; 6 lines parse; 7 fail. A line with 1 token fails, and a line with 9 tokens fails. Step 6 with 3 boxes parses, and with 2 or 4 boxes fails. | F |
| ZS18 | The radical note: `number` 0 and 215 fail, and 1, 209 and 214 pass. `variant` is required and is a boolean. A `name` of 5 words fails. A character note with 0 or 3 radical notes fails, and `strokes` 0 and 17 fail. | F |
| ZS19 | `it.each` over the 13 steps: the key set of each step equals the literal key list of rule ZI-3 (strict objects), and the counts hold (3 preview tokens, 3 notes, 6 check items, 8 practice items, 4 order items and 3 completion items, 2 model lines, 3 questions, 3 prompts). A step with one item fewer fails. | F |
| ZS20 | The package approval parts equal `ZHONGWEN_APPROVAL_PARTS` and default to draft. `lesson_number` 0 and 15 fail. `headwords` of 9 and 13 fail, and 10 and 12 pass. | F |

**Mutants MZ1 to MZ22.** Each runs in a scratch copy under `~/.cache/zhongwen-b1-trial/red-schema/` against a reference Green change. MZ1 drops one step id. MZ2 swaps two kinds. MZ3 lets a Thai code point pass in `en`. MZ4 accepts any `th` string. MZ5 lets a hanzi pass in `en`. MZ6 accepts any `grade_band`. MZ7 makes the token node optional. MZ8 removes the slot id uniqueness. MZ9 makes one object non-strict. MZ10 lets a Math lesson parse. MZ11 allows 14 steps. MZ12 makes the answer reference of step 7 optional. MZ13 lets the marker hint run to 200 characters. MZ14 accepts a tone digit in pinyin. MZ15 lets a closing mark outside the five pass. MZ16 removes `lesson_shape`. MZ17 lets a reading of 2 lines parse. MZ18 lets a reading of 7 lines parse. MZ19 lets a code point of CJK Extension B pass as a hanzi. MZ20 makes `variant` optional. MZ21 lets an upper case node id pass. MZ22 drops `instruction` from one step key set. Every mutant must fail its named row.

**Proof protocol.** The Red commit holds the two files. The targeted command exits 1 at the Red base with an assertion class on the missing export, never an import error or "No test files found". A scratch reference change exits 0 with 0 skipped. Each mutant fails its row. `PROJECT_TSC` exits 0 at the Red commit. The byte rule `git diff --stat <red_sha> HEAD -- <Red files>` prints nothing at the Green head, except the append-only rule for the fixture file in later rounds.

### 3.5 Round B: the checker, Red rows

| Row | Assert | Base |
|---|---|---|
| ZR1 | The release reader reads a synthetic snapshot folder and returns the word table (id, level, source id, word, tone pinyin), the character table (id, char, strokes, radical keys), the radical table (id, number, variant) and the edges. | F |
| ZR2 | A changed byte against the sha256 list gives the error kind `bad_pin`. A missing file gives `missing_file`. A label that differs gives `label_mismatch`. | F |
| ZR3 | The reader derives the domain prefix from the domain node. A snapshot with another prefix works. The source of the reader holds no release literal (a source-level row on `release.ts`: it holds no `yct1-2` and no `zhongwen-yct1`). | F |
| ZR4 | A node of kind `standard`, `content_group` or `domain` as a tag fails `unknown-ids`. A `skill` and a `concept` tag pass. | F |
| ZR5 | The reader keeps the radical edges as support relations only. It reads no `weight`, `confidence` or `derived` value for any decision (a spy on the property reads of a frozen fixture). | F |
| ZR6 | `radicalLinksOf` returns distinct links: a character whose raw key list repeats one key returns one link; a character with two distinct keys returns two; two radical nodes of equal number and different variant flags are two links, identified by the node id and by the pair `(number, variant)`. | F |
| ZK1 | The good package: `fails: 0`, `result: pass`, `steps: 13`, `unknown_ids: 0`, `thai_chars: 0`, `slots` equal to the independent count of bilingual objects. | F |
| ZK2 | One row for each id of `spec.md` section (b). A package with exactly one defect gives the expected failing set as a literal: one row, or the pair of the overlap table. The assertion is equality of the two sets, so an extra failing row fails the test. A style defect gives `fails: 0`, the status `warn` for that row, and `warns` equal to 1. | F |
| ZK3 | `hanzi-in-snapshot`: a hanzi inside the script range and outside the snapshot fails. The same hanzi passes against a synthetic snapshot that holds it (Extension A). A hanzi outside a token or a note field fails. In production the row accepts only the 185 character nodes (rule ZI-7). | F |
| ZK4 | `token-matches-node`: a changed hanzi fails. A pinyin with another tone fails. The check compares character for character. | F |
| ZK5 | `pinyin-form`: a digit, a combining mark (U+0304), U+0251, an upper-case letter, a double space and a tone mark on two vowels of one syllable each fail. A neutral syllable with no mark passes. | F |
| ZK6 | `pinyin-length`: a token and a line with a syllable count unequal to the hanzi count fail. | F |
| ZK7 | `th-slots`: a Thai gloss that is plain English fails. A real Thai character (built in memory) is allowed only where `thai-chars` is not asked and fails `thai-chars` in the checker. | F |
| ZK8 | `script-in-english-field`: a hanzi or a tone-marked letter in `en` fails. The letter ü alone is a tone-marked letter family and fails. | F |
| ZK9 | `radical-note-agrees` (rule ZI-8): the set of `(number, variant)` pairs and the set of node ids of the notes equal those of the distinct links of the character. A changed number, variant flag or stroke count fails. A character with two distinct links needs two notes. A missing note for a character of a headword fails. | F |
| ZK9b | Rule ZI-8 on a synthetic snapshot that holds a duplicated raw key and a pair of radicals with equal numbers and different variants. The correct notes pass. A note set that counts the duplicate twice fails. A note set that merges the equal-number pair fails. | F |
| ZK10 | `no-forward-word` with `--order`: a token of a later lesson fails. A token of an earlier lesson and of the same lesson pass. Without `--order` the row reads `not applicable`. | F |
| ZK11 | `headword-coverage`: a headword missing from the key vocabulary fails. A headword that stands twice in the key vocabulary fails. A headword never used after it fails. | F |
| ZK12 | `headwords-match-order`: a headword set that differs from the order line, in content or in order, fails. | F |
| ZK13 | The labels print as `key: value` lines in ASCII, and an anchored pattern reads each. A FAIL detail names a path and a code, and a node id on a Claude route. It never prints a hanzi or a pinyin string (a row that scans the output). | F |
| ZK14 | `--slots`: one line for each slot, path, tab, hint, tab, English text. The line count equals `slots`. It has no `--out`. A package with a Thai code point exits 1 with an empty output. | F |
| ZK15 | `--order-check` and `--coverage` with `--expected-last N`: a wrong, a repeated and a missing headword set print `mismatch`, `repeated` and `missing` and exit non-zero. A missing last file prints `missing`. An extra file (a 15th file, and a file with another name) prints `extra`. A file whose number differs from its meta lesson number prints `renamed`. A call without `--expected-last` exits 2. An empty folder exits 2. | F |
| ZK16 | The four `style-` rows (`style-key-vocabulary`, `style-reading`, `style-counts`, `style-english`) warn and never fail. One package for each row gives `fails: 0` and one warning of that row. | F |
| ZK17 | `line-refs`: three distinct line ids of step 3 pass. A repeated line id, an unknown line id and 2 boxes fail. | F |
| ZK18 | Raw input: a package that fails the `schema` row still runs every other row, because the rows read the raw JSON. A package that is not a JSON object exits 2. A raw defect that the schema also rejects follows the overlap table. | F |
| ZK19 | A lesson of exactly 3 reading lines passes with `fails: 0`, `style-reading` warns, and `line-refs` passes with the three lines. A lesson of 4 to 6 lines gives no `style-reading` warning. | F |
| ZK20 | `answer-refs`: an `answer_choice_id` that names no choice fails; an `answer_order` that is not a permutation fails; a `write-character` item whose `strokes` length differs from the hanzi count fails. | F |

**Mutants MK1 to MK26.** MK1 compares pinyin without tones. MK2 skips hanzi outside tokens. MK3 accepts a neutral syllable with a mark. MK4 lets `th-slots` accept a plain string. MK5 reads `en` for the Thai side. MK6 drops the variant flag from the radical check. MK7 checks the first radical key only. MK8 makes `no-forward-word` compare `<=` as `<`. MK9 lets a repeated headword pass. MK10 skips the sha256 check. MK11 treats `concept` and `skill` alike but accepts `standard`. MK12 prints a pinyin string in a FAIL detail. MK13 skips the nested gloss fields (`gloss` of a line, the `text` of an option) in the slot count, so `slots` is too low. MK14 makes a `style-` row fail instead of warn. MK15 lets `--order-check` ignore a missing file. MK16 accepts a tone digit. MK17 accepts a combining mark. MK18 reads the syllable count by character count. MK19 skips the `release-pin` row. MK20 exits 0 on a FAIL. MK21 reads `weight` as a gate (fails ZR5). MK22 hard-codes a release domain prefix (fails ZR3). MK23 counts a duplicated raw radical key twice (fails ZK9b and ZR6). MK24 lets `--slots` write a file. MK25 accepts a folder call with no `--expected-last`. MK26 ignores an extra file in the folder. Every mutant must fail its named row.

### 3.6 Round C: the renderer and the print script, Red rows

The markup contract (the probe and the tests use it): a token prints as one element with the attribute `data-zh-word`. It holds one `data-zh-cell` for each hanzi, in order. A cell holds a `data-zh-pinyin` element first and a `data-zh-hanzi` element second. The syllables are the pinyin split at the spaces. Every hanzi container carries `lang="zh-Hans"`. A Thai slot marker prints before its English text. A closing mark prints after the last cell, outside any word.

| Row | Assert | Base |
|---|---|---|
| ZP1 | The good lesson renders one `[data-zh-word]` for each token, each with one cell for each hanzi, pinyin first. Each cell holds `data-zh-kind` equal to `full`, `hanzi-only` or `pinyin-only` by the table of rule ZI-6. The cell count equals the hanzi count. | F |
| ZP2 | The pinyin of each cell equals the syllable of the token at that index. A word of 3 syllables gives 3 cells. A neutral syllable prints with no mark. | F |
| ZP3 | Every hanzi container has `lang="zh-Hans"`. No hanzi stands in an element without it. | F |
| ZP4 | The document holds 13 step titles in order, with the numbers 1 to 13. | F |
| ZP5 | The title reads `Zhongwen Advantage Workbook - Lesson N: <title>`. The call to `wrapSingleLessonDocument` (a call-through spy) carries the series level `P3-P4`. | F |
| ZP6 | Every Thai side prints as its marker and before its English text, in bilingual fields and in the gloss of every script line. The count of `[TH:` markers equals the printable slot count of the fixture. | F |
| ZP7 | Answer exclusion: a lesson whose answer fields hold a sentinel prints none of them. No `data-correct`, `aria-checked`, `checked` or answer-key element stands in the student HTML. The `answer_option_id` never prints. | F |
| ZP8 | Radical notes print the radical number, the English name and the stroke count. A radical glyph prints only when it is in the `characters` set of the render context. A call with an empty set prints no glyph. A call with the set of the fixture snapshot prints the glyph of a note that is in it, and no other. | F |
| ZP9 | Each picture prints one placeholder box with the label `Picture <slot_id>` and its caption. No `img` element and no `file` path stands in the output. | F |
| ZP10 | Copy boxes print the character with its stroke count and a write line of at least 12 mm height. | F |
| ZP11 | Determinism: two renders of one lesson give equal HTML. | F |
| ZP12 | Hostile input: an English field with `<img src=x onerror=alert(1)>`, a pinyin field with a quote and an ampersand, and a gloss with `<` print escaped. No element is built from the input. | F |
| ZP13 | The renderer registers its helpers in its own environment. The global helper list is equal before and after a render. | F |
| ZP14 | The partials: `dashboard/templates/partials/zhongwen/` holds exactly the 18 files of rule ZI-1 (a literal sorted list). None ends in `.hbs`, none holds `<html` or `<body`, and each passes the PR2 print rules (no rgba, no opacity below 1, no shadow, no filter, no gradient). The existing row PR1 passes with the first Zhongwen partial present, and the PR1 edit is narrow (`PR1_NARROW_EDIT`, K23 and K24). | F |
| ZP15 | The visible cell sequence: the helper `visibleCells(lesson)` of the fixture module follows the table of rule ZI-6 and does not call the renderer. The cells of the rendered HTML (kind, syllable, hanzi, in order) equal it for the good lesson. Step 6 repeats the cells of its named lines. A `write-character` token prints `pinyin-only` cells with an empty write box and no hanzi. A `match-pinyin` token prints `hanzi-only` cells. | F |
| ZP16 | A lesson with a reading of exactly 3 lines renders 3 step 6 boxes that name 3 different lines, and the document holds 13 step titles. | F |
| ZC-S1 | `getZhongwenStyles()` holds a rule for `[data-zh-word]` with `white-space: nowrap`, `break-inside: avoid`, `hyphens: none` and an inline flex or inline block display. | F |
| ZC-S2 | `[data-zh-cell]` stacks its two parts in a column and centers them (`flex-direction: column`, `align-items: center`, or the block technique that the Red log names). | F |
| ZC-S3 | Computed sizes by the cascade method of `math-look-title.test.ts`: hanzi in a script line at least 20 pt, hanzi in a copy box at least 28 pt, pinyin at least 14 pt, body and `.bl-en` at least 14 pt, step title 18 pt, step subtitle 15 pt. | F |
| ZC-S4 | The font stacks hold the family names that the probe log chose (the Red role copies them from the log). The pinyin stack lists a family before any generic one. | F |
| ZC-S5 | The write space has a `min-height` above 0. The CSS holds no `transparency`-forcing property that the PDF/X-1a path forbids (no `opacity` below 1, no `mix-blend-mode`, no `filter`). | F |
| ZX1 | Print script: `--out <file>` writes only under that path. A missing package exits 2. A call with no `--snapshot` exits 2. The usage text names the options. An output path inside the repository is refused by the containment row of `output-path.ts`. | F |
| ZX2 | The print script holds no Thai and no release literal. It reads the package and the snapshot path only through arguments, and it loads the characters of the snapshot into the render context that the radical glyph rule of ZP8 uses. | F |
| ZX3 | The renderer and the print script import no shared print file for write access, and they import the document wrapper for read use only. | F |

**Mutants MP1 to MP26.** MP1 prints the hanzi before the pinyin. MP2 drops `lang`. MP3 splits pinyin by character, not by space. MP4 prints the answer of one item. MP5 prints `th` after `en`. MP6 drops one `[TH:` marker. MP7 leaves `<` unescaped. MP8 removes `nowrap`. MP9 sets the pinyin size to 12 pt. MP10 sets the hanzi size to 18 pt. MP11 swaps the order of two steps. MP12 prints `Primary Advantage` in the title. MP13 draws an `img` for a picture. MP14 prints a radical glyph outside the character table. MP15 registers a global helper. MP16 removes the series level argument. MP17 writes the PDF next to the package. MP18 lets a missing package exit 0. MP19 drops the stroke count. MP20 uses a non-deterministic id in the HTML. MP21 removes `hyphens: none`. MP22 adds `opacity: 0.9`. MP23 drops `data-zh-kind`. MP24 ignores the render context and prints every radical glyph. MP25 lets the print script run with no `--snapshot`. MP26 prints a step 6 box with fewer cells than its named line. Every mutant must fail its named row.

### 3.7 The font and print probe and the cell compare

The probe is a scratch script and a scratch fixture. It writes labels only. The acceptance conditions of form A and of form B are in `spec.md` section (g). The two forms never share a label value: form A needs `chrome_type3: 0` and form B needs `chrome_type3` of 1 or more.

| Id | Control | Expected |
|---|---|---|
| FP1 | The fixture holds the four tones and the neutral tone on a, e, i, o, u and the umlaut letter, a word of three syllables, and a line with two slot markers | `tone_letters_total` equals the count of distinct tone-marked letters in the fixture (a fixed number the script computes from the fixture). |
| FP2 | A PDF text with one tone letter dropped | `tone_stream_equal: no`. |
| FP3 | A PDF text with U+FFFD | `missing_glyphs` above 0. |
| FP4 | A page with a code point that no font covers (a private use code point) | `missing_glyphs: 1`. |
| FP5 | A final `pdffonts` table with one Type 3 row | `pdfx_type3` above 0, and `probe_decision` is never A or B. |
| FP6 | A final `pdffonts` table with no row (outlines) | `cjk_font_embedded: outlined`. Decision B needs `chrome_type3` of 1 or more, `hanzi_stream_equal: yes` and `tone_stream_equal: yes` on the Chrome PDF text, `final_text_chars: 0` and `outline_pages_nonblank` equal to `pages`. |
| FP7 | An empty fixture | Exit 2. The probe never reads `ok` on nothing. |
| FP8 | A scratch HTML where one pinyin is shifted 8 px | `align_ok: no`. |
| FP9 | A scratch HTML in a narrow column where a word wraps | `word_split_lines: 1`. |
| FP10 | The probe output | 0 copies of the fixture strings and of the sentinel. Labels and counts only. |
| FP11 | A Chrome PDF with 0 Type 3 fonts and embedded CJK fonts in the final PDF | Decision A with `chrome_type3: 0`. A claim of B on it fails. |
| FP12 | A final PDF with embedded fonts and a Chrome PDF with 2 Type 3 fonts, claimed as B | Fails: B needs `cjk_font_embedded: outlined`. |
| FP13 | A blank page inside the outlined final PDF | `outline_pages_nonblank` below `pages`, and B fails. |
| FP14 | A fixture where a syllable word is moved off its hanzi in the layout | `cells_paired` below the cell count and `syllables_paired_equal: no`. |

| Id | `CELL_COMPARE` control | Expected |
|---|---|---|
| CP1 | Two cells swapped in the PDF text | `hanzi_stream_equal: no`. |
| CP2 | One tone letter replaced by another tone of the same vowel | `tone_stream_equal: no` and the pairing of that cell `no`. |
| CP3 | One cell dropped from the PDF | `hanzi_stream_equal: no`. |
| CP4 | The HTML repeats a step 6 line and the package sequence holds it once | `cell_sequence_html_equal: no`. |
| CP5 | A `pinyin-only` cell with a hanzi printed | `cell_sequence_html_equal: no`. |
| CP6 | A `hanzi-only` cell with a syllable printed | `cell_sequence_html_equal: no`. |
| CP7 | The good lesson | Every label `yes`, `visible_cells` above 0. |
| CP8 | The HTML equals the package, and the PDF holds the hanzi in order but a tone letter moved into the next cell | `syllables_paired_equal: no` while `tone_stream_equal` may read `yes`. The pairing catches what the stream misses. |

The decision rule A, B and C is in `spec.md` section (g). Part 2 repeats the labels on a synthetic package through the real renderer, with `--snapshot`. A change of a label from part 1 is a finding.

### 3.8 The guards, with controls

The guard script copies the Math script and keeps the scenario ids of the Math rows where they still apply and rewrites K10 to K16 for this card. It adds K23 to K25. Each scenario runs in a scratch git repository outside this repository. The permitted paths are the table of `spec.md` section "The controlled exception". `openings_used` counts the sections `## E<n>` only.

| Scenarios | What they prove |
|---|---|
| K1 to K4 | An unrecorded product commit fails. A recorded commit with an extra path fails, also when the record lists the extra path. A wrapper path in a recorded commit fails. The record written before the commit shows the unrecorded commit (the order rule). |
| K5 to K9 | A change in the Math block, in the Science block, or in the rest of the schema file fails, also when a later commit reverts it. A Zhongwen block change in a commit that is not recorded fails. A clean change of the Zhongwen block in a recorded schema round passes. |
| K10 | A clean sequence of the three rounds, each recorded after its commit, passes every check at each task. A Red commit of round B that holds two test files and the fixture file passes. A Red commit of round C that holds the two tests, the fixture and the PR1 file passes. |
| K11 | A fixture change that deletes or alters an earlier line fails (added lines only). |
| K12 | A Green commit with a path that the `green_paths:` line of its Red log does not name fails. A Green commit with a subset of the paths passes. |
| K13 | A short SHA fails. |
| K14 | A record with the sections `## P1`, `## E1` and `## E2` gives `openings_used: 2` and passes. The section `## P1` is not an opening. |
| K15 | A record with a section `## E3` gives `openings_used: 3` and fails. |
| K16 | `## E2` without `e1_closed: yes` fails, and `## E2` after a carried finding of E1 passes. A reconcile that adds a line fails. |
| K17 to K20 | A commit with the track id on a sibling or shared print file fails. A commit of another track does not. |
| K21, K22 | The subset rule of `LOOK_CONTRACT_GUARD`. An empty record prints nothing and every count is 0. |
| K23 | The narrow PR1 edit (one added removal of the folder `zhongwen`, a changed comment) in the Renderer Red commit passes `PR1_NARROW_EDIT`. |
| K24 | A PR1 edit that changes the number 28, 13, 13 or 2, that touches PR2 or PR3, that adds more than 3 lines, or that sits in another commit than the Renderer Red commit fails. |
| K25 | A review fix round (`## P1` with the round name `fix`) with its Red commit, its `green_paths:` line and its Green commit passes. A fix Green commit with an extra path fails. |

`guards.py --selftest` exits 0 only when every scenario gives its expected result. A scenario with a changed expectation exits non-zero.

### 3.9 The leak scan and the memory limit controls

**Leak scan controls (`leak_scan.py`, the token rule ZP-1 of `spec.md`).** The controls use synthetic lists in a scratch folder, except LK9 and LK10 to LK16, which a Claude role runs with the real lists in memory.

| Id | Control | Expected |
|---|---|---|
| LK1 | Ordinary English prose that holds the 4 neutral ASCII forms, as substrings and as whole tokens | 0 distinct hits (the forms are not matched, rule H3). |
| LK2 | One tone-marked release form alone in a file | `pinyin_tone_distinct_hits: 1`. |
| LK3 | Three tone-marked forms, one on each of three lines | 3. |
| LK4 | Three tone-marked forms on one line, separated by commas | 3. |
| LK5 | One release character | `real_hanzi_distinct_hits: 1`. |
| LK6 | One release character written as `\uXXXX`, as `&#xXXXX;` and as `U+XXXX` | `escaped_hits: 3`. |
| LK7 | One Extension A character, literal and escaped | 0 for both counts. |
| LK7b | The block range written as two code points joined by the word "to" (a range of more than 255 code points); the same lower bound written alone as a single `U+` form; a range of fewer than 256 code points whose end point is a release character | 0 for the first (a block bound, not decoded); `escaped_hits: 1` for the second; 1 for the third. |
| LK8 | A two-syllable form with a line break between its syllables; the same two syllables far apart in a sentence | 1 for the first file, 0 for the second. |
| LK9 | The four card files and the board diff, with the real lists | 0 distinct hits under the token rule. The old substring rule gives 4 per file (reported as `old_rule_hits_card_files`, not a gate). |
| LK10 | A real-form node id in a tracked file | `real_id_hits: 1`. |
| LK11 | The same id only in a commit message | 1. |
| LK12 | The same id only in a staged file | 1. |
| LK13 | The same id only in an outgoing commit | 1. |
| LK14 | The same id only in the archive folder | 1. |
| LK15 | An escaped id | `escaped_id_hits: 1`. |
| LK16 | The string `zhongwen.other.x`; the string `zhongwen.test.alpha` and a file name token | `id_shape_outside_grammar: 1` for the first; 0 for the others. |

**Memory limit controls (`memory_limit.py`).**

| Id | Control | Expected |
|---|---|---|
| ML1 | A scratch file of 51 lines | Exit 1, `memory_limit: fail`. |
| ML2 | A scratch file of 50 lines | Exit 0, `memory_room_left: 0`. |
| ML3 | A scratch file with a Thai code point built in memory | `thai_chars` above 0, exit 1. |
| ML4 | A missing file | Exit 2. |

### 3.10 Anti-pattern coverage of Phase 1

| Id | Defense |
|---|---|
| A3 | Every count is a labeled integer read by an anchored pattern. |
| A4 | A Red test fails on a stated assertion, never on an import error. `packages_found` above 0 in every audit. A probe on an empty fixture exits 2. |
| A5 | The Red log records the first failing assertion. A mutant that survives fails the task. |
| A6 | A task becomes `[x]` only with its commit SHA and its log path. |
| A7 | The review filters by step and item number, not by a word list. |
| A9 | The look rules and the audit scripts come from `measure/archive/` and `~/.cache/math-g4-audit/` first, then change under controls. |
| A2 | No push of real data. The PDFs stay in the handoff folder. |

## 4. The lesson phases (Phases 2 and 3; risk: medium)

### 4.1 The per-lesson contract

| Step | Command | Pass |
|---|---|---|
| 1 Find the words | Line N of the order file, the word rows through `token_fill.py`. | `topic_rows: 1`, `headwords: <n>`. The topic list stays outside the repository. |
| 2 Write the package | `LANGUAGE_AUDIT`, the answer check, `DUPLICATE_AUDIT`, `SHAPE_AUDIT`, `SCRIPT_AUDIT` with `--order <order> --only N` | All pass labels 0, `packages_found: 1`, `chinese_check_lines` above 0. No non-frame repeat. Tokens are copied from the filler. |
| 3 Tags and order | `INDICATOR_ORDER` with `--expected-last N` | Exit 0. The anchored line `^lesson: N indicator_order: ok$`. A missing line, a missing file, an extra file or a renamed file fails the task. |
| 4 Check the package | `PACKAGE_CHECK`, `PACKAGE_PATHS`, `SLOT_LIST`, `CHINESE_MARKS` | Exit 0, `fails: 0`, `result: pass`, `steps: 13`, `unknown_ids: 0`, `thai_chars: 0`, `slots` above 0, `package_tracked: 0`. The slot list line count equals `slots`. |
| 5 Compile | `PRINT_COMPILE` (with `CELL_COMPARE`), `PDF_PATHS`, `LOG_COPY_SCAN` | Every label of 4.2. `pdf_tracked: 0`. `log_copy_hits: 0` and `log_copy_whole_hits: 0`. |

A scratch `python3 -I` script counts the bilingual objects of the real JSON and prints `slots_independent`. It equals `slots`. A second scratch script counts the Chinese lines and prints `chinese_lines_independent`. It equals `chinese_check_lines`.

**Audit freshness.** Each audit line carries `package_sha256: <hash>`. The phase verification records `audit_hash_current: yes` for each lesson. A fix round that changes a package and skips an audit shows another hash and fails.

### 4.2 The `PRINT_COMPILE` labels

A scratch script reads `pdfinfo`, `pdffonts`, `pdftotext` and the HTML of the renderer, and prints labels only. It never prints PDF text.

| Label | Expected | Source |
|---|---|---|
| `pages` | An integer above 0. Recorded, not pinned. | `pdfinfo` |
| `page_size_ok` | `yes` (210 mm by 285 mm within 2 pt). | `pdfinfo -box` |
| `chrome_type3` | By the probe form: 0 for form A. 1 or more for form B, where Type 3 in the Chrome PDF is allowed and is the reason for the outlines. A label that does not match the form fails. | `pdffonts` on the Chrome PDF |
| `pdfx_type3` | 0 for both forms | `pdffonts` on the final PDF |
| `pdfx_fonts_embedded` | Form A: `yes` (at least one embedded non-Type-3 font of the chosen CJK family). Form B: `outlined` (no font row). | `pdffonts` |
| `make_pdfx_check_exit` | 0 | `make-pdfx.ts --check` |
| `title_ok` | `yes`: the `Title:` line holds `Zhongwen Advantage`, and neither `Primary Advantage` nor `Reading Advantage`. | `pdfinfo` |
| `titles_found` | 13, a labeled integer. | The step titles of the package, searched in the PDF text |
| `titles_in_order` | `yes` | The same search |
| `key_heading_count` | 0 | The student book holds no key |
| `thai_chars`, `pdf_node_ids` | 0 | The PDF text |
| `answer_reference_slots`, `printable_slots` | Integers. `printable_slots` equals `slots` less `answer_reference_slots`. | A scratch script over the real JSON |
| `th_markers_equal_printable_slots` | `yes` | The PDF text |
| `tone_stream_equal`, `hanzi_stream_equal`, `cell_sequence_html_equal`, `syllables_paired_equal` | `yes`: the ordered streams and the pairing of the applicable PDF equal the cells of the package (rule ZI-6 and `CELL_COMPARE`). The applicable PDF is the final PDF in form A and the Chrome PDF in form B. No U+FFFD. | The applicable PDF, the HTML and the independent cell script |
| `visible_cells`, `cells_paired` | Integers, recorded. `cells_paired` equals the count of `full` cells. | `CELL_COMPARE` |
| `missing_glyphs` | 0 | The PDF text and a vision pass |
| `word_split_lines` | 0: the hanzi of one word share one baseline in the Chrome PDF layout (`pdftotext -bbox-layout`). | `pdftotext` |
| `final_text_chars`, `outline_pages_nonblank` | Form B only: `final_text_chars` is 0 and `outline_pages_nonblank` equals `pages`. Form A: not applicable. | `pdftotext` and `pdftoppm` of the final PDF |
| `repeat_text_equal`, `repeat_pages_equal` | `yes` | The repeat render |
| `pdf_paths_in_repo` | 0 | `git status --short` |
| `port_3127_closed` | `yes` | `ss -ltn` after the job |
| `page_text_sha_list` | `saved` to `~/.cache/zhongwen-b1-trial/page-sha/lesson-N.txt` | The same script |

The log also holds `pdf_sha256` and the byte size. **Controls for the label script:** a scratch PDF text with one tone letter dropped gives `tone_stream_equal: no` and `syllables_paired_equal: no`. A scratch layout where a word spans two lines gives `word_split_lines` above 0. A repeat render with one changed page gives `repeat_text_equal: no`.

When the probe decided B (outlines), the font labels read `pdfx_fonts_embedded: outlined`, `chrome_type3` is 1 or more, and the text and cell labels read the Chrome PDF. The final PDF text is empty by design (`final_text_chars: 0`), and every page is proved non-blank. A decision A reads the font labels and the text labels from the final PDF, with `chrome_type3: 0`. A label that reads the wrong PDF fails the task.

### 4.3 The `LOOK_CHECK` of the content review role

The content review role of the phase owns the look verdict. The lesson writer never gives it. The reviewer of a reprint is never the fixer.

- Input: `pdftoppm -r 110 -png <pdf-N> ~/.cache/zhongwen-b1-look/lesson-NN/page`. The images stay outside the repository.
- Output: `measure/runs/zhongwen_book1_20261214/look-check-lesson-N.md`. One row for each page. Labels `pdf_sha256` (equal to the sha256 of the current PDF, `FRESH_VERDICT`), `reviewer_run_id` and `reviewer_route` (`INDEPENDENT_VERDICT`: the run id differs from the writer run id and from every fix run id of that lesson), `pages` (copied from the `PRINT_COMPILE` log) and `pages_listed`. The file holds findings by page, step and item number. It holds no lesson text, no hanzi, no pinyin word and no node id.
- Rule 9 (placeholder) reads `not applicable`, never `pass`.
- Each page row holds `script_rules: ok` or the ids ZL1 to ZL6 that fail. The reviewer looks at the hanzi, the pinyin above it, the tone marks and the line breaks of every page.
- Each blocking row holds `cause: content` or `cause: product`. At the end of the phase no row holds `cause: unknown`. A trial render in `~/.cache/zhongwen-b1-trial/` settles an unclear cause.
- After a fix round, the review role reads every page of each changed lesson again. Its result log holds `changed_pages: <n>`, the count of pages whose per-page sha256 differs from the previous `page_text_sha_list`. The previous list is kept in `~/.cache/zhongwen-b1-trial/page-sha/prev/`, so the new list never overwrites it.

### 4.4 The content review

One Claude review role for each content review. It reads the real packages of its phase, the word rows and every page of every PDF of the phase. It writes `review-content-pN.json`, `review-content-pN.log` and one look check file for each lesson.

**Blocking set (`spec.md` section (i)).** A Chinese line whose hanzi, pinyin or tone differs from the snapshot; a Chinese line that is wrong or unnatural; a reading with a forward word; a wrong answer reference; a false statement; a step that pupils cannot do; an unsafe activity; Thai in the file; a tag that does not fit its step; every blocking look finding.

**Major (a debt row):** a finding that changes the level or the meaning but not the truth. **Nit:** spacing, taste, an orphan heading, the 12 mm write space (one debt row for the card).

**The review result lint.** The script reads `review-content-pN.json` and checks: `blocking_findings_found` equals the first-pass rows; no follow-up row removes a first-pass row; `blocking_findings_open` equals the rows without `status: fixed`; each row holds an id, a cause and a status; `answers_reviewed` equals `answer_items` for each lesson (`ANSWER_COVERAGE`, the walk of `plan.md`). Four controls must fail: a result where a fix round set `found` to 0, a result with a first-pass row deleted, a result whose `open` differs from the row count, and a result with a lower `answers_reviewed`.

**The fix round rule.** The fix role reruns the audits, `PACKAGE_CHECK`, `SLOT_LIST`, `INDICATOR_ORDER` and `PRINT_COMPILE` for each changed lesson. The review role reads each changed lesson again. A finding of product cause opens the next free opening of Phase E.

### 4.5 Gates of a lesson phase

| Gate | Command | Pass |
|---|---|---|
| Per lesson | `PACKAGE_CHECK` before the content is complete | Not a gate. The first run can fail. The log records the first exit code and each fix. |
| Green per lesson | 4.1 steps 3 to 5 | Every label of 4.1 and 4.2 holds. |
| Content review | 4.4 | `blocking_findings_open: 0` after the fix round. `blocking_findings_found` is not reduced. |
| Closeout (verification task) | `PROJECT_TESTS`, `PROJECT_TSC`, `PROJECT_LINT`, the guards of 3.8, `LOG_COPY_SCAN` over all records with the commit message dump, `SHAPE_AUDIT`, `SCRIPT_AUDIT`, `INDICATOR_ORDER`, the topic check, the look file lint, the review result lint; at Phase 3 also `HEADWORD_COVERAGE` | Each passes. The lint list equals the Phase 1 base list. |

A lesson phase adds no test file. A lesson task that changes a tracked file outside `measure/` fails its phase.

## 5. Phase E: the controlled exception (E1 and E2, conditional)

Phase E opens only for a blocking look finding or a wrong-output finding with `cause: product`, after lesson 1. At most two openings run, counted as the sections `## E<n>`. E2 opens for a new product defect after E1 closed, and for a `carried_finding` of E1. A third need stops the card. Any late change of the renderer, the styles, a partial, the print script or the schema forces a full reprint of every printed lesson, in an opening and outside one.

| Task | Check | Falsified by |
|---|---|---|
| Base | `e<n>_base_sha`, `finding`, `cause: product`, the paused phase, `schedule_impact_date`, `lessons_written`, `lessons_content_reviewed`, `days_to_freeze_2027_01_22`, `pm_notified`, `openings_used`. Day counts are integers. | A text day count; an E2 base without `e1_closed: yes` (K15). |
| Red | The test file `zhongwen-exception-fix-e<n>.test.ts` and the append-only fixture change are the only product files of the Red commit. It fails at `e<n>_base_sha` for the stated reason. It uses synthetic fixtures. The log holds a mutant table, one mutant for each row, and the line `green_paths:` that names each file the fix may change, from the product list, and none of the schema block, the package schema, the checker or the release reader. | A Red test that fails on a syntax error; a mutant that survives; a Green commit with a path outside `green_paths:` (K12). |
| Green | Family differs from the Red role. Only the files that the Red log names. The Red file is byte-equal. The Red test, `PROJECT_TSC`, the scoped lint and a fresh full suite. | The byte rule; K1 to K4. |
| Full reprint | `PRINT_COMPILE` and `PDF_PATHS` for every printed lesson. `lessons_reprinted` equals the count of lesson logs. A new `page_text_sha_list` is saved beside the old one. | A reprint of one lesson only. |
| Fresh look checks | A reviewer who is not the Green role and not a writer. `lessons_rechecked` equals `lessons_reprinted`. The result keeps each earlier finding. A product finding that stays open is recorded as `carried_finding: <id>` and opens E2 (K16). | The look file lint; the review result lint. |
| Review A | Every commit since `e<n>_base_sha` that touches the product list is in the record. `EXCEPTION_GUARD` passes. The full suite passed at the head. The Primary, Science and Math print tests pass. | K1 to K4. |
| Reconcile | The record and `git log e<n>_base_sha..HEAD -- <product list>` list equal SHAs. `e<n>_closed: yes`. `record_lines_added_in_reconcile: 0`. | K16. |
| Verification | The fresh gates, the guards, the leak checks with controls, the topic check, `SHAPE_AUDIT`, `SCRIPT_AUDIT`, `INDICATOR_ORDER`, the full `LOG_COPY_SCAN`, the schedule impact again, each `carried_finding`. | The scenarios of 3.8. |

Phase E pauses a phase and does not pause the dated check.

## 6. The dated check

One file, `dated-check-2027-01-22.md`. The task runs by its date, in any state of the card. Claude route.

**The count source.** `lessons_written` is the number of `lesson-NN.log` files whose last result block reads a complete status and whose `PACKAGE_CHECK` label reads `result: pass`. `lessons_content_reviewed` is the number of lessons that a `review-content-pN.json` covers with `blocking_findings_open: 0`. The label `date` comes from the system clock at the run.

| Id | Folder | Expected |
|---|---|---|
| DC1 | No lesson log and no review | `card_started: no`, `lessons_written` 0, `freeze_met: no`, the `demo_warning` line present. `LOG_COPY_SCAN` gives `not_applicable (no package)`, and this result is accepted for DC1 only. |
| DC2 | Seven logs, seven reviewed | `freeze_met: no`, the warning present, `lessons_written` 7 and `lessons_content_reviewed` 7 as parsed integers |
| DC3 | All 14 written, 7 not reviewed | `freeze_met: no` |
| DC4 | All 14 written and reviewed | `freeze_met: yes`, no `demo_warning` line |
| DC5 | A phase paused by an open Phase E | `phase_e_open: yes`, `paused_phase` set, counts unchanged |
| DC6 | The closeout runs before the date | The file holds the closeout date and `early: yes` |
| DC7 | Any folder with packages | The file holds no node id, no hanzi and no lesson text; `LOG_COPY_SCAN` passes with its counts at 0. |
| DC8 | Any folder | The `date` label equals the output of `date +%F` at the run |
| DC9 | The early dated record task before the final acceptance | The file exists with `early: yes` before the final acceptance starts. The final acceptance reads it. A missing file stops the closeout. |

A script that reads `>=` for `<` at the all-14 boundary fails DC3. A script that never writes the warning fails DC1 to DC3. A script that reads `date` from a typed value fails DC8.

## 7. Evidence each task records

A log holds labels, counts, hashes, lesson numbers, step names, item numbers and file paths. It holds no lesson text, no hanzi, no pinyin word and no node id. The `MEASURE_AGENT_RESULT` block is the last block of the file.

| Task | Labels |
|---|---|
| Phase base | `base_head`, `lint_base_list` (file and rule only), `tsc_base_exit`, `full_run_sha`, `base_failing_files`, `dashboard_files_changed_since_full_run`, `route`, `run_id`. |
| Audit scripts | `sha256` of each source, copy and control file; `p3_audit_tree_unchanged`; the exit code of each control; the stub run result; the sentinel count. |
| Snapshot pin | The labels of `SNAPSHOT_PIN`, `node_ids_loaded`, `chars_loaded`, `pinyin_tone_forms_loaded`. |
| Pre-flight | The labels of `ORDER_PREFLIGHT`. |
| Probe | The labels of `FONT_PROBE`, `probe_decision`, the control results FP1 to FP14, and CP1 to CP8 for the cell compare. |
| Red of a round | The failing row list and class; the mutant table (id, exit, first failing row); `red_sha`; the record commit; the guard labels. |
| Green of a round | The test exit and summary; `PROJECT_TSC`; scoped lint; `PROJECT_TESTS` result against the base set; the guard labels; `green_sha`. |
| Lesson | The labels of 4.1 and 4.2; `package_sha256`; style rows that warn by id and step number; `chinese_check_lines`; `chinese_line_ids`; `earlier_records_rescanned: yes` (lesson 1 only). |
| Content review | `blocking_findings_found`, `blocking_findings_open`, the rows (id, cause, status), `changed_pages`, `pages_listed` for each lesson, the `script_rules` result of each page. |
| Phase verification | The labels of each gate of 4.5 and 3.8, with the control results; `families_differ`; `audit_hash_current`; `record_lines_added_in_reconcile`. |
| Opening | The labels of section 5. |
| Dated check | The labels of section 6. |
| Hand-off file | The labels of `CHINESE_HANDOFF`. |
| Closeout | The note of `plan.md`, `closing_scan: pass`, `commits_touching_product_not_in_record: 0`, `exception_files_equal_record`. |

## 8. Traceability: requirement, check, task

| Requirement (`spec.md`) | Check | Task |
|---|---|---|
| (a) Lesson shape | Rows ZS1 to ZS20, mutants MZ1 to MZ22, `SCHEMA_DIFF_GUARD` | Schema round Red and Green |
| (b) Checker | Rows ZR1 to ZR6, ZK1 to ZK20, mutants MK1 to MK26 | Checker round Red and Green |
| (c) Package form | `SHAPE_AUDIT`, `PACKAGE_CHECK` | Each lesson task |
| (d) Words and tags | `ORDER_PREFLIGHT`, `INDICATOR_ORDER`, `HEADWORD_COVERAGE`, `SNAPSHOT_PIN` | Pre-flight, lessons, Phase 3 verification |
| (e) Content | `SCRIPT_AUDIT`, `LANGUAGE_AUDIT`, the content review | Each lesson task, the two reviews |
| (f) Print and script contract | Rows ZP1 to ZP16, ZC-S1 to ZC-S5, ZX1 to ZX3, `PRINT_COMPILE`, `CELL_COMPARE` (CP1 to CP8), `PR1_NARROW_EDIT` (K23, K24) | Renderer round, each lesson task |
| (g) Font probe | `FONT_PROBE`, controls FP1 to FP14 | Probe part 1 and part 2 |
| (h) Per lesson check | `PACKAGE_CHECK`, `PRINT_COMPILE`, `LOOK_CHECK` | Each lesson, the reviews |
| (i) Content reviews | `REVIEW_RESULT_LINT`, `LOOK_FILE_LINT` | The two reviews and their fix rounds |
| (j) Thai | `THAI_GREP`, `th-slots`, `th_gloss_not_slot` | Every task |
| (k) No publication | `RELEASE_LEAK_CHECK` (LK10 to LK16), `HANZI_LEAK_CHECK` (LK1 to LK9), `LOG_COPY_SCAN`, `PUSH_SCAN` | Every verification, the closeout, the archive |
| Chinese check marks | `CHINESE_MARKS`, `CHINESE_HANDOFF` | Each lesson, the hand-off task |
| Dates | `DATED_CHECK`, DC1 to DC8 | The dated check task |
| Exception | `EXCEPTION_GUARD`, K1 to K25 | Phase E, the review fix tasks, the verifications |
| Routes | `claude_reserved`, `families_differ` | Every verification |
| Audit scripts | `SCRIPT_PINS`, `CONTROL_FIDELITY`, `VERIFY_LABELS`, ZC1 to ZC25 | Phase 1 audit task and verification, every later verification |
| Review evidence | `FRESH_VERDICT`, `INDEPENDENT_VERDICT`, `ANSWER_COVERAGE` | The two content reviews, the verifications |
| Memory | `MEMORY_LIMIT`, ML1 to ML4 | The two memory tasks, the Phase 4 verification |

## 9. Order of work

1. Spec review (round 1 failed), the revision of run_id 11252, the spec re-review (round 2), then the strategy review with a card revision for each blocking finding.
2. Phase 1 base, look rules, audit scripts, snapshot pin, word order, probe part 1.
3. Round A, round B, round C. Each Red commit comes before its Green commit.
4. Probe part 2, the early Review A, the Phase 1 verification.
5. Phase 2: lessons 1 to 7, the content review, its fix round, the verification.
6. Phase 3: lessons 8 to 14, the content review, its fix round, the verification.
7. Phase 4: memory, review pass, fix round, verification, final acceptance, hand-off file, closeout, archive.
8. Phase E at the point of a product finding. The dated check on its date.

## 10. Risks

| Id | Risk | Defense |
|---|---|---|
| R-1 | The CJK font prints as Type 3 or loses a tone mark. | The probe before lesson 1, the decision rule with separate gates for form A and form B, FP1 to FP14, CP1 to CP8, and the recheck after the renderer. |
| R-2 | A hanzi or pinyin typo in a package. | `token_fill.py` copies tokens, the checker compares each token with its node, `SCRIPT_AUDIT` reads the JSON independently, and the content review reads each Chinese line. |
| R-3 | A real word, hanzi or id leaks into a tracked file. | Synthetic data from CJK Extension A, `RELEASE_LEAK_CHECK`, `HANZI_LEAK_CHECK`, `LOG_COPY_SCAN`, and the Claude-only rule for real data. |
| R-4 | A closed word list makes lesson 1 too poor to read. | Open question 6: fewer reading lines with a logged count. The review reads the result. |
| R-5 | The renderer changes after lessons exist. | The probe and the early Review A before lesson 1, and the controlled exception with two openings. |
| R-6 | The memory files sit at 50 lines. | The memory task merges rows first and stops when it must cut a row of another card. |
| R-7 | The Claude quota stays low. | The first tasks do not need Claude. A Claude-only task waits for a pick with a route. No fallback route. |
| R-8 | The Mastery commit label differs from the MANIFEST label. | The pin is the sha256 list. The pre-flight records both labels (open question 5). |
| R-9 | A schema change breaks the Primary, Science or Math shape. | Additions only, the schema guard commit by commit, the sibling freeze guard, and the existing tests at each gate. |
| R-10 | The first Zhongwen partial breaks the PR1 pin and `PROJECT_TESTS`. | The narrow PR1 edit in the Renderer Red commit, `PR1_NARROW_EDIT`, K23 and K24, and the full suite at the Phase 1 verification. |
| R-11 | A Red or Review A pick selects Claude and leaves no family for the final acceptance. | `--not-family claude` on every Red and Review A pick, and `claude_reserved` at each verification. |
| R-12 | The memory files cannot take the review rows. | The two memory tasks, `MEMORY_LIMIT`, and the stop-and-ask rule when room cannot be made without a cut. |
| R-13 | A late renderer fix leaves old PDFs stale. | The reprint rule for any late change, `FRESH_VERDICT` and `PRINT_COMPILE` for every printed lesson. |

## 11. Open questions

The open questions with defaults are in `spec.md`. Work goes on with each default.

## 12. Handoff to the orchestrator

- Start with the spec re-review (round 2). Pick the route with `ra-quota pick spec-review --not-family claude` and exclude the family of the author. The audited head is the revision commit of run_id 11252.
- Capture `track_base_sha` at the first commit of the card, and the phase base at the start of each phase.
- Put the `run_id` of each pick into the brief of the role.
- Keep the Claude-only tasks (the snapshot pin and everything after the audit scripts that reads real data) waiting until a Claude route exists.
- Report the path of the Chinese check hand-off file to the PM at the closeout. That check is not a gate of Daniel, and no task waits on it.
