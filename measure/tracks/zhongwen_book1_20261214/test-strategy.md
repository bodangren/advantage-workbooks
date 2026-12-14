# Test strategy: Zhongwen Advantage Book 1, lessons 1 to 14, in English with a script layer and the Thai slots marked

Track: `zhongwen_book1_20261214`. Written 2026-12-14 by the plan author (Author model: claude-agent/sonnet#high, run_id 11248). Runner: Vitest 5.1 in `dashboard/`.

The PM light gates apply. Phase 1 holds three real Red and Green rounds (schema block, checker, renderer) and a font and print probe. Phases 2 and 3 hold lesson tasks, content reviews and fix rounds. Phase E1 and E2 are conditional exceptions. One dated check runs on its date.

No test count and no check count is pinned here or in `plan.md`. A count is evidence, and the log of the task holds it. Every row has a falsification condition: a mutant, a control, or a scratch scenario. Where this file says "the Red role chooses", the Red log records the choice.

This file quotes no real node id, no hanzi of the release and no real word. Synthetic ids use the grammar `zhongwen.test.<name>` only. Synthetic hanzi come from CJK Extension A (U+3400 to U+4DBF). The leak checks scan this file.

## 1. Track facts, risk and review applicability

### 1.1 Facts

| Item | Value |
|---|---|
| Goal | 14 packages of Zhongwen Advantage Book 1. Each gets its package check, its own PDF/X-1a and one look check over every page. |
| Product code of the card | A new schema block, a new checker, a new renderer and print script, all new files except the schema file (additions only). Conditional exception rounds E1 and E2. |
| New test files | `zhongwen-lesson-schema.test.ts`, `zhongwen-package-checks.test.ts`, `zhongwen-release.test.ts`, `zhongwen-render.test.ts`, `zhongwen-print-script.test.ts` in `dashboard/__tests__/`; the fixture file `dashboard/__tests__/fixtures/zhongwen-fixtures.ts`; `zhongwen-exception-fix-e1.test.ts` and `...-e2.test.ts` (openings). |
| Where real data lives | `~/Desktop/handoff/zhongwen-b1/` (`snapshot/`, `package/`, `slots/`, `topics/`, `pdf/`, `chinese-check/`). No test reads it. |
| Scratch folders | `~/.cache/zhongwen-b1-audit/`, `-probe/`, `-trial/`, `-look/`. Each role takes its own sub-folder. |
| Publication | Option A. No real data is pushed. A commit of labels and counts may be pushed after the leak checks. |
| New npm dependency | None. |
| Thai | 0 code points in every committed file. A test builds Thai from code points in memory (`thaiText` of the fixture module). |
| Hanzi in tracked files | Only synthetic hanzi of CJK Extension A in the Zhongwen test and fixture files. The release characters are all in U+4E00 to U+9FFF, so the two sets are disjoint. |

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
- At each phase closeout, `git diff --stat <phase_base_sha> -- dashboard/package.json dashboard/package-lock.json` lists 0 files.

### 2.1 Routes and the family rule

| Role | Pick | Route rule |
|---|---|---|
| Spec review, strategy review | `review-a`, `review-b` | A family other than the author. Reads card files only (no real data). |
| Base tasks, look rules, audit scripts, Red and Green of the three rounds, E<n> Red, Green, Review A and reconcile, memory | `red`, `green`, `review-a` | Any route. Never opens real data. Synthetic files only. |
| Snapshot pin, order pre-flight, font probe (both parts), lessons, content reviews and fix rounds, E<n> reprint and look checks, dated check, hand-off file, final acceptance, closeout | `green`, `review-b`, `final-acceptance` | Claude route only, with `--not-family` for every non-Claude family. |
| Phase verification tasks | `green` | Claude (Z-D8). They run Claude-only clauses: the handoff Thai count, the real id and hanzi checks, the moved-line control. |
| Review A and Review C | `review-a`, `review-c` | Different families. |

Red and Green of one round use different families. The first line of each role log holds `route:` and `run_id:`. The verification task records `families_differ: yes` for each round. A pick with no route means the step waits.

## 3. Phase 1

### 3.1 Probe facts (labels only, 2026-12-14)

The release holds 153 words, 185 characters and 89 radical nodes (F8 to F11 of `spec.md`). Every word holds as many syllables as hanzi. The release pinyin is NFC with 21 distinct tone-marked letters. 40 words hold a neutral syllable, and 4 hold only neutral syllables (ASCII pinyin). These facts drive the controls ZC3, ZC4 and ZK8.

### 3.2 Decisions

The decisions Z-D1 to Z-D8 are in `plan.md`. The orchestrator can reverse each one before the Red role of its round starts.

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
| ZC14 | An empty package folder | Exit 2 and `packages_empty: yes`, for each script. |
| ZC15 | A script line repeated in two packages | `duplicate_script_lines: 1`. A repeated headword token does not count. |
| ZC16 | A 13-word English sentence next to a 15-token script line | `sentences_over_limit: 1` only. The script line is not words. |
| ZC17 | An 11-word item instruction, a 7-word choice | `imperatives_over_limit: 1` and `choices_over_limit: 1`, each alone. |
| ZC18 | A 3-sentence `forge_brief` with a 13-word sentence | `sentences_over_limit: 1`. |
| ZC19 | A hint of 1 word and a hint of 9 words; a picture with a `file` key; two pictures | `hint_words_out_of_range: 2`, `picture_file_keys: 1`, `pictures_not_three: 1`, each with its own label. |
| ZC20 | Every output | 0 copies of the sentinel word, 0 hanzi and 0 pinyin words of the control packages. Scripts print counts, file names and paths. |
| ZC21 | `token_fill.py` on a synthetic id | Prints the token JSON equal to the synthetic node. An unknown id exits 2. A Thai code point in the snapshot exits 2. |
| ZC22 | `order.py` on a synthetic snapshot of 11 words and one of 14 | The sizes follow the rule. Each word stands once. Two runs give equal sha256. A reversed `prerequisite_for` edge gives `prereq_against_order: 1`. |

**Mutants of the scripts.** A script that skips the script fields in the language audit fails ZC16. A script that counts the hanzi as words fails ZC16. A script that compares the pinyin without the tone fails ZC10. A script that accepts a neutral word that lost a mark fails ZC3. A script that scans only the files of the first root fails ZC8. Each mutant has a recorded exit code in the audit task log.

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
| ZS8 | A token with no node id, a node id outside the grammar, a hanzi outside U+4E00 to U+9FFF, a pinyin with a digit, and an empty token list each fail at their path. | F |
| ZS9 | The Primary, Science and Math fixtures do not parse as a Zhongwen lesson. The Zhongwen lesson parses with none of the three schemas. | F |
| ZS10 | `grade_band` other than `p3-p4` fails. `lesson_shape` other than `zhongwen-13` fails. | F |
| ZS11 | Duplicate picture slot ids fail. A picture with a step that is not a Zhongwen step id fails. | F |
| ZS12 | An extra key (an `audio` key, a `file` key on a picture, an unknown step key) fails: every object is strict. | F |
| ZS13 | `ZhongwenPackageSchema` parses the good package. A bad release sha256, a lesson number below 1 and a missing `meta.book` each fail. The approval block defaults to draft. | F |
| ZS14 | The script line: a closing mark outside the five code points fails. A line with a tag in an English side fails. | F |
| ZS15 | The existing exports of the Primary, Science and Math blocks are still functions or schemas of the same names (a guard that the file still loads them). | P |

**Mutants MZ1 to MZ16.** Each runs in a scratch copy under `~/.cache/zhongwen-b1-trial/red-schema/` against a reference Green change. MZ1 drops one step id. MZ2 swaps two kinds. MZ3 lets a Thai code point pass in `en`. MZ4 accepts any `th` string. MZ5 lets a hanzi pass in `en`. MZ6 accepts any `grade_band`. MZ7 makes the token node optional. MZ8 removes the slot id uniqueness. MZ9 makes one object non-strict. MZ10 lets a Math lesson parse. MZ11 allows 14 steps. MZ12 makes the answer reference of step 7 optional. MZ13 lets the marker hint run to 200 characters. MZ14 accepts a tone digit in pinyin. MZ15 lets a closing mark outside the five pass. MZ16 removes `lesson_shape`. Every mutant must fail its named row.

**Proof protocol.** The Red commit holds the two files. The targeted command exits 1 at the Red base with an assertion class on the missing export, never an import error or "No test files found". A scratch reference change exits 0 with 0 skipped. Each mutant fails its row. `PROJECT_TSC` exits 0 at the Red commit. The byte rule `git diff --stat <red_sha> HEAD -- <Red files>` prints nothing at the Green head, except the append-only rule for the fixture file in later rounds.

### 3.5 Round B: the checker, Red rows

| Row | Assert | Base |
|---|---|---|
| ZR1 | The release reader reads a synthetic snapshot folder and returns the word table (id, level, source id, word, tone pinyin), the character table (id, char, strokes, radical keys), the radical table (id, number, variant) and the edges. | F |
| ZR2 | A changed byte against the sha256 list gives the error kind `bad_pin`. A missing file gives `missing_file`. A label that differs gives `label_mismatch`. | F |
| ZR3 | The reader derives the domain prefix from the domain node. A snapshot with another prefix works. The source of the reader holds no release literal (a source-level row on `release.ts`: it holds no `yct1-2` and no `zhongwen-yct1`). | F |
| ZR4 | A node of kind `standard`, `content_group` or `domain` as a tag fails `unknown-ids`. A `skill` and a `concept` tag pass. | F |
| ZR5 | The reader keeps the radical edges as support relations only. It reads no `weight`, `confidence` or `derived` value for any decision (a spy on the property reads of a frozen fixture). | F |
| ZK1 | The good package: `fails: 0`, `result: pass`, `steps: 13`, `unknown_ids: 0`, `thai_chars: 0`, `slots` equal to the independent count of bilingual objects. | F |
| ZK2 | One row for each id of `spec.md` section (b): a package with exactly one defect fails exactly that row. | F |
| ZK3 | `hanzi-in-snapshot`: a hanzi of the fixture outside the snapshot fails. A hanzi outside a token fails. | F |
| ZK4 | `token-matches-node`: a changed hanzi fails. A pinyin with another tone fails. The check compares character for character. | F |
| ZK5 | `pinyin-form`: a digit, a combining mark (U+0304), U+0251, an upper-case letter, a double space and a tone mark on two vowels of one syllable each fail. A neutral syllable with no mark passes. | F |
| ZK6 | `pinyin-length`: a token and a line with a syllable count unequal to the hanzi count fail. | F |
| ZK7 | `th-slots`: a Thai gloss that is plain English fails. A real Thai character (built in memory) is allowed only where `thai-chars` is not asked and fails `thai-chars` in the checker. | F |
| ZK8 | `script-in-english-field`: a hanzi or a tone-marked letter in `en` fails. The letter ü alone is a tone-marked letter family and fails. | F |
| ZK9 | `radical-note-agrees`: a changed radical number, variant flag or stroke count fails. A character with two radical keys needs two numbers. A missing note for a character fails. | F |
| ZK10 | `no-forward-word` with `--order`: a token of a later lesson fails. A token of an earlier lesson and of the same lesson pass. Without `--order` the row reads `not applicable`. | F |
| ZK11 | `headword-coverage`: a headword missing from the key vocabulary fails. A headword that stands twice in the key vocabulary fails. A headword never used after it fails. | F |
| ZK12 | `headwords-match-order`: a headword set that differs from the order line, in content or in order, fails. | F |
| ZK13 | The labels print as `key: value` lines in ASCII, and an anchored pattern reads each. A FAIL detail names a path and a code, and a node id on a Claude route. It never prints a hanzi or a pinyin string (a row that scans the output). | F |
| ZK14 | `--slots`: one line for each slot, path, tab, hint, tab, English text. The line count equals `slots`. It has no `--out`. A package with a Thai code point exits 1 with an empty output. | F |
| ZK15 | `--order-check` and `--coverage`: a wrong, a repeated and a missing set print `mismatch`, `repeated` and `missing` and exit non-zero. A package whose file number differs from its lesson number exits 2. An empty folder exits 2. | F |
| ZK16 | The four fixed `style-` rows warn and never fail. A package with a 13th reading line warns. | F |

**Mutants MK1 to MK22.** MK1 compares pinyin without tones. MK2 skips hanzi outside tokens. MK3 accepts a neutral syllable with a mark. MK4 lets `th-slots` accept a plain string. MK5 reads `en` for the Thai side. MK6 drops the variant flag from the radical check. MK7 checks the first radical key only. MK8 makes `no-forward-word` compare `<=` as `<`. MK9 lets a repeated headword pass. MK10 skips the sha256 check. MK11 treats `concept` and `skill` alike but accepts `standard`. MK12 prints a pinyin string in a FAIL detail. MK13 counts slots by `th` keys only (missing the gloss slots). MK14 lets `--slots` write a file. MK15 lets `--order-check` ignore a missing file. MK16 accepts a tone digit. MK17 accepts a combining mark. MK18 reads the syllable count by character count. MK19 skips the `release-pin` row. MK20 exits 0 on a FAIL. MK21 reads `weight` as a gate (fails ZR5). MK22 hard-codes a release domain prefix (fails ZR3). Every mutant must fail its named row.

### 3.6 Round C: the renderer and the print script, Red rows

The markup contract (the probe and the tests use it): a token prints as one element with the attribute `data-zh-word`. It holds one `data-zh-cell` for each hanzi, in order. A cell holds a `data-zh-pinyin` element first and a `data-zh-hanzi` element second. The syllables are the pinyin split at the spaces. Every hanzi container carries `lang="zh-Hans"`. A Thai slot marker prints before its English text. A closing mark prints after the last cell, outside any word.

| Row | Assert | Base |
|---|---|---|
| ZP1 | The good lesson renders one `[data-zh-word]` for each token, each with one cell for each hanzi, pinyin first. The cell count equals the hanzi count. | F |
| ZP2 | The pinyin of each cell equals the syllable of the token at that index. A word of 3 syllables gives 3 cells. A neutral syllable prints with no mark. | F |
| ZP3 | Every hanzi container has `lang="zh-Hans"`. No hanzi stands in an element without it. | F |
| ZP4 | The document holds 13 step titles in order, with the numbers 1 to 13. | F |
| ZP5 | The title reads `Zhongwen Advantage Workbook - Lesson N: <title>`. The call to `wrapSingleLessonDocument` (a call-through spy) carries the series level `P3-P4`. | F |
| ZP6 | Every Thai side prints as its marker and before its English text, in bilingual fields and in the gloss of every script line. The count of `[TH:` markers equals the printable slot count of the fixture. | F |
| ZP7 | Answer exclusion: a lesson whose answer fields hold a sentinel prints none of them. No `data-correct`, `aria-checked`, `checked` or answer-key element stands in the student HTML. The `answer_option_id` never prints. | F |
| ZP8 | Radical notes print the radical number and the English name, and the stroke count. A radical glyph prints only when it is in the character table of the fixture snapshot passed in. | F |
| ZP9 | Each picture prints one placeholder box with the label `Picture <slot_id>` and its caption. No `img` element and no `file` path stands in the output. | F |
| ZP10 | Copy boxes print the character with its stroke count and a write line of at least 12 mm height. | F |
| ZP11 | Determinism: two renders of one lesson give equal HTML. | F |
| ZP12 | Hostile input: an English field with `<img src=x onerror=alert(1)>`, a pinyin field with a quote and an ampersand, and a gloss with `<` print escaped. No element is built from the input. | F |
| ZP13 | The renderer registers its helpers in its own environment. The global helper list is equal before and after a render. | F |
| ZC-S1 | `getZhongwenStyles()` holds a rule for `[data-zh-word]` with `white-space: nowrap`, `break-inside: avoid`, `hyphens: none` and an inline flex or inline block display. | F |
| ZC-S2 | `[data-zh-cell]` stacks its two parts in a column and centers them (`flex-direction: column`, `align-items: center`, or the block technique that the Red log names). | F |
| ZC-S3 | Computed sizes by the cascade method of `math-look-title.test.ts`: hanzi in a script line at least 20 pt, hanzi in a copy box at least 28 pt, pinyin at least 14 pt, body and `.bl-en` at least 14 pt, step title 18 pt, step subtitle 15 pt. | F |
| ZC-S4 | The font stacks hold the family names that the probe log chose (the Red role copies them from the log). The pinyin stack lists a family before any generic one. | F |
| ZC-S5 | The write space has a `min-height` above 0. The CSS holds no `transparency`-forcing property that the PDF/X-1a path forbids (no `opacity` below 1, no `mix-blend-mode`, no `filter`). | F |
| ZX1 | Print script: `--out <file>` writes only under that path. A missing package exits 2. The usage text names the options. An output path inside the repository is refused by the containment row of `output-path.ts`. | F |
| ZX2 | The print script holds no Thai and no release literal. It reads the package and the snapshot path only through arguments. | F |
| ZX3 | The renderer and the print script import no shared print file for write access, and they import the document wrapper for read use only. | F |

**Mutants MP1 to MP22.** MP1 prints the hanzi before the pinyin. MP2 drops `lang`. MP3 splits pinyin by character, not by space. MP4 prints the answer of one item. MP5 prints `th` after `en`. MP6 drops one `[TH:` marker. MP7 leaves `<` unescaped. MP8 removes `nowrap`. MP9 sets the pinyin size to 12 pt. MP10 sets the hanzi size to 18 pt. MP11 swaps the order of two steps. MP12 prints `Primary Advantage` in the title. MP13 draws an `img` for a picture. MP14 prints a radical glyph outside the character table. MP15 registers a global helper. MP16 removes the series level argument. MP17 writes the PDF next to the package. MP18 lets a missing package exit 0. MP19 drops the stroke count. MP20 uses a non-deterministic id in the HTML. MP21 removes `hyphens: none`. MP22 adds `opacity: 0.9`. Every mutant must fail its named row.

### 3.7 The font and print probe

The probe is a scratch script and a scratch fixture. It writes labels only.

| Id | Control | Expected |
|---|---|---|
| FP1 | The fixture holds the four tones and the neutral tone on a, e, i, o, u and ü, a word of three syllables, and a line with two slot markers | `tone_letters_total` equals the count of distinct tone-marked letters in the fixture (a fixed number the script computes from the fixture). |
| FP2 | A PDF text with one tone letter dropped | `tone_roundtrip_equal: no`. |
| FP3 | A PDF text with U+FFFD | `missing_glyphs` above 0. |
| FP4 | A page with a code point that no font covers (a private use code point) | `missing_glyphs: 1`. |
| FP5 | A `pdffonts` table with one Type 3 row | `pdfx_type3` above 0, and `probe_decision` is never A. |
| FP6 | A `pdffonts` table with no row (outlines) | `cjk_font_embedded: outlined`. Decision B needs `tone_roundtrip_equal: yes` on the Chrome PDF text. |
| FP7 | An empty fixture | Exit 2. The probe never reads `ok` on nothing. |
| FP8 | A scratch HTML where one pinyin is shifted 8 px | `align_ok: no`. |
| FP9 | A scratch HTML in a narrow column where a word wraps | `word_split_lines: 1`. |
| FP10 | The probe output | 0 copies of the fixture strings and of the sentinel. Labels and counts only. |

The decision rule A, B and C is in `spec.md` section (g). Part 2 repeats the labels on a synthetic package through the real renderer. A change of a label from part 1 is a finding.

### 3.8 The guards, with controls

The guard script copies the Math script and keeps the scenario ids K1 to K22. Each scenario runs in a scratch git repository outside this repository.

| Scenarios | What they prove |
|---|---|
| K1 to K4 | An unrecorded product commit fails. A recorded commit with an extra path fails, also when the record lists the extra path. A wrapper path in a recorded commit fails. The record written before the commit shows the unrecorded commit (the order rule). |
| K5 to K9 | A change in the Math block, in the Science block, or in the rest of the schema file fails, also when a later commit reverts it. A Zhongwen block change in a commit that is not recorded fails. A clean change of the Zhongwen block in a recorded schema round passes. |
| K10 to K12 | A clean sequence of the three rounds, each recorded after its commit, passes every check at each task. |
| K13 to K16 | A short SHA fails. A record with three sections gives `openings_used: 3`. `## E2` without `e1_closed: yes` fails. A reconcile that adds a line fails. |
| K17 to K20 | A commit with the track id on a sibling or shared print file fails. A commit of another track does not. |
| K21, K22 | The subset rule of `LOOK_CONTRACT_GUARD`. An empty record prints nothing and every count is 0. |

`guards.py --selftest` exits 0 only when every scenario gives its expected result. A scenario with a changed expectation exits non-zero.

### 3.9 Anti-pattern coverage of Phase 1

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
| 2 Write the package | `LANGUAGE_AUDIT`, the answer check, `DUPLICATE_AUDIT`, `SHAPE_AUDIT`, `SCRIPT_AUDIT` | All pass labels 0. No non-frame repeat. Tokens are copied from the filler. |
| 3 Tags and order | `INDICATOR_ORDER` | Exit 0. The anchored line `^lesson: N indicator_order: ok$`. A missing line fails the task. |
| 4 Check the package | `PACKAGE_CHECK`, `PACKAGE_PATHS`, `SLOT_LIST`, `CHINESE_MARKS` | Exit 0, `fails: 0`, `result: pass`, `steps: 13`, `unknown_ids: 0`, `thai_chars: 0`, `slots` above 0, `package_tracked: 0`. The slot list line count equals `slots`. |
| 5 Compile | `PRINT_COMPILE`, `PDF_PATHS`, `LOG_COPY_SCAN` | Every label of 4.2. `pdf_tracked: 0`. `log_copy_hits: 0` and `log_copy_whole_hits: 0`. |

A scratch `python3 -I` script counts the bilingual objects of the real JSON and prints `slots_independent`. It equals `slots`. A second scratch script counts the Chinese lines and prints `chinese_lines_independent`. It equals `chinese_check_lines`.

**Audit freshness.** Each audit line carries `package_sha256: <hash>`. The phase verification records `audit_hash_current: yes` for each lesson. A fix round that changes a package and skips an audit shows another hash and fails.

### 4.2 The `PRINT_COMPILE` labels

A scratch script reads `pdfinfo`, `pdffonts`, `pdftotext` and the HTML of the renderer, and prints labels only. It never prints PDF text.

| Label | Expected | Source |
|---|---|---|
| `pages` | An integer above 0. Recorded, not pinned. | `pdfinfo` |
| `page_size_ok` | `yes` (210 mm by 285 mm within 2 pt). | `pdfinfo -box` |
| `chrome_type3`, `pdfx_type3` | 0 | `pdffonts` |
| `pdfx_fonts_embedded` | `yes`, or `outlined` when the probe decided B | `pdffonts` |
| `make_pdfx_check_exit` | 0 | `make-pdfx.ts --check` |
| `title_ok` | `yes`: the `Title:` line holds `Zhongwen Advantage`, and neither `Primary Advantage` nor `Reading Advantage`. | `pdfinfo` |
| `titles_found` | 13, a labeled integer. | The step titles of the package, searched in the PDF text |
| `titles_in_order` | `yes` | The same search |
| `key_heading_count` | 0 | The student book holds no key |
| `thai_chars`, `pdf_node_ids` | 0 | The PDF text |
| `answer_reference_slots`, `printable_slots` | Integers. `printable_slots` equals `slots` less `answer_reference_slots`. | A scratch script over the real JSON |
| `th_markers_equal_printable_slots` | `yes` | The PDF text |
| `tone_roundtrip_equal` | `yes`: each tone-marked letter occurs in the Chrome PDF text as often as in the HTML text of the script cells. No U+FFFD. | The Chrome PDF text and the HTML |
| `hanzi_roundtrip_equal` | `yes`: the hanzi count of the PDF text equals the hanzi count of the package. | The same |
| `missing_glyphs` | 0 | The PDF text and a vision pass |
| `word_split_lines` | 0: the hanzi of one word share one baseline in the Chrome PDF layout (`pdftotext -bbox-layout`). | `pdftotext` |
| `script_cells` | An integer, recorded. Equal to the hanzi count of the HTML. | The HTML |
| `repeat_text_equal`, `repeat_pages_equal` | `yes` | The repeat render |
| `pdf_paths_in_repo` | 0 | `git status --short` |
| `port_3127_closed` | `yes` | `ss -ltn` after the job |
| `page_text_sha_list` | `saved` to `~/.cache/zhongwen-b1-trial/page-sha/lesson-N.txt` | The same script |

The log also holds `pdf_sha256` and the byte size. **Controls for the label script:** a scratch PDF text with one tone letter dropped gives `tone_roundtrip_equal: no`. A scratch layout where a word spans two lines gives `word_split_lines` above 0. A repeat render with one changed page gives `repeat_text_equal: no`.

When the probe decided B (outlines), the font labels read `pdfx_fonts_embedded: outlined` and the text labels read the Chrome PDF. A decision A reads both from the PDF/X-1a file as well.

### 4.3 The `LOOK_CHECK` of the content review role

The content review role of the phase owns the look verdict. The lesson writer never gives it. The reviewer of a reprint is never the fixer.

- Input: `pdftoppm -r 110 -png <pdf-N> ~/.cache/zhongwen-b1-look/lesson-NN/page`. The images stay outside the repository.
- Output: `measure/runs/zhongwen_book1_20261214/look-check-lesson-N.md`. One row for each page. Labels `pages` (copied from the `PRINT_COMPILE` log) and `pages_listed`. The file holds findings by page, step and item number. It holds no lesson text, no hanzi, no pinyin word and no node id.
- Rule 9 (placeholder) reads `not applicable`, never `pass`.
- Each page row holds `script_rules: ok` or the ids ZL1 to ZL6 that fail. The reviewer looks at the hanzi, the pinyin above it, the tone marks and the line breaks of every page.
- Each blocking row holds `cause: content` or `cause: product`. At the end of the phase no row holds `cause: unknown`. A trial render in `~/.cache/zhongwen-b1-trial/` settles an unclear cause.
- After a fix round, the review role reads every page of each changed lesson again. Its result log holds `changed_pages: <n>`, the count of pages whose per-page sha256 differs from `page_text_sha_list`.

### 4.4 The content review

One Claude review role for each content review. It reads the real packages of its phase, the word rows and every page of every PDF of the phase. It writes `review-content-pN.json`, `review-content-pN.log` and one look check file for each lesson.

**Blocking set (`spec.md` section (i)).** A Chinese line whose hanzi, pinyin or tone differs from the snapshot; a Chinese line that is wrong or unnatural; a reading with a forward word; a wrong answer reference; a false statement; a step that pupils cannot do; an unsafe activity; Thai in the file; a tag that does not fit its step; every blocking look finding.

**Major (a debt row):** a finding that changes the level or the meaning but not the truth. **Nit:** spacing, taste, an orphan heading, the 12 mm write space (one debt row for the card).

**The review result lint.** The script reads `review-content-pN.json` and checks: `blocking_findings_found` equals the first-pass rows; no follow-up row removes a first-pass row; `blocking_findings_open` equals the rows without `status: fixed`; each row holds an id, a cause and a status. Three controls must fail: a result where a fix round set `found` to 0, a result with a first-pass row deleted, and a result whose `open` differs from the row count.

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

Phase E opens only for a blocking look finding or a wrong-output finding with `cause: product`, after lesson 1. At most two openings run. A third need stops the card.

| Task | Check | Falsified by |
|---|---|---|
| Base | `e<n>_base_sha`, `finding`, `cause: product`, the paused phase, `schedule_impact_date`, `lessons_written`, `lessons_content_reviewed`, `days_to_freeze_2027_01_22`, `pm_notified`, `openings_used`. Day counts are integers. | A text day count; an E2 base without `e1_closed: yes` (K15). |
| Red | The test file `zhongwen-exception-fix-e<n>.test.ts` is the only product commit. It fails at `e<n>_base_sha` for the stated reason. It uses synthetic fixtures. The log holds a mutant table, one mutant for each row. The log names each file the fix may change, from the product list, and none of the schema block, the package schema, the checker or the release reader. | A Red test that fails on a syntax error; a mutant that survives. |
| Green | Family differs from the Red role. Only the files that the Red log names. The Red file is byte-equal. The Red test, `PROJECT_TSC`, the scoped lint and a fresh full suite. | The byte rule; K1 to K4. |
| Full reprint | `PRINT_COMPILE` and `PDF_PATHS` for every printed lesson. `lessons_reprinted` equals the count of lesson logs. A new `page_text_sha_list` is saved beside the old one. | A reprint of one lesson only. |
| Fresh look checks | A reviewer who is not the Green role and not a writer. `lessons_rechecked` equals `lessons_reprinted`. The result keeps each earlier finding. | The look file lint; the review result lint. |
| Review A | Every commit since `e<n>_base_sha` that touches the product list is in the record. `EXCEPTION_GUARD` passes. The full suite passed at the head. The Primary, Science and Math print tests pass. | K1 to K4. |
| Reconcile | The record and `git log e<n>_base_sha..HEAD -- <product list>` list equal SHAs. `e<n>_closed: yes`. `record_lines_added_in_reconcile: 0`. | K16. |
| Verification | The fresh gates, the guards, the leak checks with controls, the topic check, `SHAPE_AUDIT`, `SCRIPT_AUDIT`, `INDICATOR_ORDER`, the full `LOG_COPY_SCAN`, the schedule impact again, each `carried_finding`. | The scenarios of 3.8. |

Phase E pauses a phase and does not pause the dated check.

## 6. The dated check

One file, `dated-check-2027-01-22.md`. The task runs by its date, in any state of the card. Claude route.

**The count source.** `lessons_written` is the number of `lesson-NN.log` files whose last result block reads a complete status and whose `PACKAGE_CHECK` label reads `result: pass`. `lessons_content_reviewed` is the number of lessons that a `review-content-pN.json` covers with `blocking_findings_open: 0`. The label `date` comes from the system clock at the run.

| Id | Folder | Expected |
|---|---|---|
| DC1 | No lesson log and no review | `card_started: no`, `lessons_written` 0, `freeze_met: no`, the `demo_warning` line present |
| DC2 | Seven logs, seven reviewed | `freeze_met: no`, the warning present, `lessons_written` 7 and `lessons_content_reviewed` 7 as parsed integers |
| DC3 | All 14 written, 7 not reviewed | `freeze_met: no` |
| DC4 | All 14 written and reviewed | `freeze_met: yes`, no `demo_warning` line |
| DC5 | A phase paused by an open Phase E | `phase_e_open: yes`, `paused_phase` set, counts unchanged |
| DC6 | The closeout runs before the date | The file holds the closeout date and `early: yes` |
| DC7 | Any folder | The file holds no node id, no hanzi and no lesson text; `LOG_COPY_SCAN` passes |
| DC8 | Any folder | The `date` label equals the output of `date +%F` at the run |

A script that reads `>=` for `<` at the all-14 boundary fails DC3. A script that never writes the warning fails DC1 to DC3. A script that reads `date` from a typed value fails DC8.

## 7. Evidence each task records

A log holds labels, counts, hashes, lesson numbers, step names, item numbers and file paths. It holds no lesson text, no hanzi, no pinyin word and no node id. The `MEASURE_AGENT_RESULT` block is the last block of the file.

| Task | Labels |
|---|---|
| Phase base | `base_head`, `lint_base_list` (file and rule only), `tsc_base_exit`, `full_run_sha`, `base_failing_files`, `dashboard_files_changed_since_full_run`, `route`, `run_id`. |
| Audit scripts | `sha256` of each source, copy and control file; `p3_audit_tree_unchanged`; the exit code of each control; the stub run result; the sentinel count. |
| Snapshot pin | The labels of `SNAPSHOT_PIN`, `node_ids_loaded`, `chars_loaded`, `pinyin_loaded`. |
| Pre-flight | The labels of `ORDER_PREFLIGHT`. |
| Probe | The labels of `FONT_PROBE`, `probe_decision`, the control results FP1 to FP10. |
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
| (a) Lesson shape | Rows ZS1 to ZS15, mutants MZ1 to MZ16, `SCHEMA_DIFF_GUARD` | Schema round Red and Green |
| (b) Checker | Rows ZR1 to ZR5, ZK1 to ZK16, mutants MK1 to MK22 | Checker round Red and Green |
| (c) Package form | `SHAPE_AUDIT`, `PACKAGE_CHECK` | Each lesson task |
| (d) Words and tags | `ORDER_PREFLIGHT`, `INDICATOR_ORDER`, `HEADWORD_COVERAGE`, `SNAPSHOT_PIN` | Pre-flight, lessons, Phase 3 verification |
| (e) Content | `SCRIPT_AUDIT`, `LANGUAGE_AUDIT`, the content review | Each lesson task, the two reviews |
| (f) Print and script contract | Rows ZP1 to ZP13, ZC-S1 to ZC-S5, ZX1 to ZX3, `PRINT_COMPILE` | Renderer round, each lesson task |
| (g) Font probe | `FONT_PROBE`, controls FP1 to FP10 | Probe part 1 and part 2 |
| (h) Per lesson check | `PACKAGE_CHECK`, `PRINT_COMPILE`, `LOOK_CHECK` | Each lesson, the reviews |
| (i) Content reviews | `REVIEW_RESULT_LINT`, `LOOK_FILE_LINT` | The two reviews and their fix rounds |
| (j) Thai | `THAI_GREP`, `th-slots`, `th_gloss_not_slot` | Every task |
| (k) No publication | `RELEASE_LEAK_CHECK`, `HANZI_LEAK_CHECK`, `LOG_COPY_SCAN` | Every verification, the closeout |
| Chinese check marks | `CHINESE_MARKS`, `CHINESE_HANDOFF` | Each lesson, the hand-off task |
| Dates | `DATED_CHECK`, DC1 to DC8 | The dated check task |
| Exception | `EXCEPTION_GUARD`, K1 to K22 | Phase E, the verifications |

## 9. Order of work

1. Spec review, then strategy review with a card revision for each blocking finding.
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
| R-1 | The CJK font prints as Type 3 or loses a tone mark. | The probe before lesson 1, the decision rule, FP1 to FP10, and the recheck after the renderer. |
| R-2 | A hanzi or pinyin typo in a package. | `token_fill.py` copies tokens, the checker compares each token with its node, `SCRIPT_AUDIT` reads the JSON independently, and the content review reads each Chinese line. |
| R-3 | A real word, hanzi or id leaks into a tracked file. | Synthetic data from CJK Extension A, `RELEASE_LEAK_CHECK`, `HANZI_LEAK_CHECK`, `LOG_COPY_SCAN`, and the Claude-only rule for real data. |
| R-4 | A closed word list makes lesson 1 too poor to read. | Open question 6: fewer reading lines with a logged count. The review reads the result. |
| R-5 | The renderer changes after lessons exist. | The probe and the early Review A before lesson 1, and the controlled exception with two openings. |
| R-6 | The memory files sit at 50 lines. | The memory task merges rows first and stops when it must cut a row of another card. |
| R-7 | The Claude quota stays low. | The first tasks do not need Claude. A Claude-only task waits for a pick with a route. No fallback route. |
| R-8 | The Mastery commit label differs from the MANIFEST label. | The pin is the sha256 list. The pre-flight records both labels (open question 5). |
| R-9 | A schema change breaks the Primary, Science or Math shape. | Additions only, the schema guard commit by commit, the sibling freeze guard, and the existing tests at each gate. |

## 11. Open questions

The open questions with defaults are in `spec.md`. Work goes on with each default.

## 12. Handoff to the orchestrator

- Start with the spec review. Pick the route with `ra-quota pick review-a` and exclude the family of the author.
- Capture `track_base_sha` at the first commit of the card, and the phase base at the start of each phase.
- Put the `run_id` of each pick into the brief of the role.
- Keep the Claude-only tasks (the snapshot pin and everything after the audit scripts that reads real data) waiting until a Claude route exists.
- Report the path of the Chinese check hand-off file to the PM at the closeout. That check is not a gate of Daniel, and no task waits on it.
