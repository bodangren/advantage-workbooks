# Track: Zhongwen Advantage Book 1, lessons 1 to 14, in English with a script layer and the Thai slots marked

Author model: claude-agent/sonnet#high (run_id 11248). Track setup 2026-12-14. The file `test-strategy.md` is the contract for the gates. Where this file and the strategy differ, this file follows the strategy after the spec review.

Source: PM order of 2026-12-14 20:10. The card is named `zhongwen_book1_20261214`. The capacity outcome is `zhongwen-book1` of `../advantage-pr/measure/portfolio.json` (F3). All dates in this card are internal.

## Overview

Science P4 Book 1, Math P4 Book 1 and the P3 books are written, printed and checked. They fixed the lesson package, the checker pattern, the print path and the look check method. Zhongwen Advantage has none of these. The strategy gives it one book for P3 and P4, the 13 English steps with a script layer, and the YCT 1 and 2 words with radical edges (F1).

This card writes Zhongwen Advantage Book 1: lessons 1 to 14 in English. Each lesson is one package. A script layer sits on top of the English steps: hanzi, pinyin with tone marks, and a Thai gloss slot. Each lesson passes the package check, compiles to its own PDF/X-1a in the v2 look, and gets one look check over every page.

**What is new against the P4 cards.**

1. **A new lesson shape.** The schema holds the Primary lesson, the Science shape and the Math shape. It holds no Zhongwen shape. A Red round and a Green round add one as its own block, with additions only (section "The lesson shape").
2. **A package checker and a renderer.** Both are new files under `dashboard/lib/zhongwen/`. They reuse the generic helpers of the Science and Math modules by import, and they change no file of those modules.
3. **A font and print probe before lesson 1.** A CJK font in PDF/X-1a is the one print risk that no earlier book met. The probe decides before lesson 1 whether the print needs a fix, because a renderer change after the lessons forces a full reprint (F16).
4. **A script audit.** It checks hanzi, pinyin and the Thai gloss slot with synthetic controls before any lesson exists.
5. **The Chinese check marks.** Every lesson lists its Chinese lines by id. One hand-off file goes to the contracted Chinese speakers at the end. That check is not a gate of Daniel, and no task waits on it.

**The controlled exception.** The product files stay at the immutable base `track_base_sha`, except for the planned Phase 1 changes. A later blocking print defect opens Phase E, a conditional phase with at most two openings (section "The controlled exception").

The English text is written here. The Thai is not. Every Thai field, and every Thai gloss of the script layer, keeps a `[TH: <hint>]` slot marker. Daniel fills the Thai later through his own gate. The English lessons do not wait for it.

The real packages, the slot lists, the topic list, the word order file, the snapshot, the PDFs and the Chinese check file stay outside the public repository. Nothing is published, and no real data is pushed.

## Facts and sources

Paths that start with `../` are read-only sources in another repository. The release folder is immutable by its sha256 list (F6), so a release count is stable. A count of tests, lint problems or checker rows is volatile, so this table holds none. A source that names a probe is a read-only command of 2026-12-14 that printed counts and labels only.

| Id | Fact | Source |
|---|---|---|
| F1 | The strategy row for Zhongwen Advantage: one book for P3 and P4; the 13 English steps with a script layer (hanzi, pinyin, Thai gloss); YCT 1 and 2 words and characters with radical edges, HSK 3.0 bands as metadata; Thai-first instructions with pinyin; demo-ready by the freeze 2027-01-22; print by 2027-04-09. | `../advantage-pr/08-strategy/product-strategy-2026-2027.md:118`; the demo block `:126`; the print dates `:222` |
| F2 | The canonical printed lesson has 13 steps: Before You Read, Key Vocabulary, Read the Article, Collect Vocabulary, Deep Reading Notes, Collect Sentences, Comprehension Check, Guided Response, Vocabulary Practice, Sentence Practice, Guided Writing, Language Questions, Lesson Reflection. The schema holds the 13 ids in `LESSON_SECTION_IDS`. | `product-strategy-2026-2027.md:154`; `dashboard/lib/workbook-schema.ts:71` |
| F3 | The capacity outcome `zhongwen-book1` is in the portfolio of the PM project, with this card as its one track and the due date 2027-01-22. This card does not edit that file. | `../advantage-pr/measure/portfolio.json:75-82` |
| F4 | The Zhongwen program plan says: the English 13 steps with one change, Vocabulary Practice includes character writing; every text field gains `hanzi`, `pinyin` and `thai` forms; one book of 14 leveled texts; contracted Chinese speakers check characters, pinyin and tones; Daniel checks the Thai; tone audio is a later decision. | `../reading-advantage-monorepo/measure/tracks/zhongwen_advantage_program_20261006/spec.md:17`, `:36-37`, `:40-41` |
| F5 | Contracted Chinese speakers check Chinese text, pinyin and tones. Daniel checks all Thai. The contract is due 2026-12-18. This card writes the hand-off file for them and does not wait for them. | `product-strategy-2026-2027.md:110`, `:122`; `../reading-advantage-monorepo/measure/subject-programs-2027-capacity.md:53` |
| F6 | The release is `zhongwen-yct1-2-20261209-r01`. The PM copied it to `~/Desktop/handoff/zhongwen-b1/snapshot/`. The folder holds `MANIFEST.txt`, `id-map.json`, `source-notice.txt` and `zhongwen-yct1-2-knowledge-space.json`. The list `~/Desktop/handoff/zhongwen-b1/snapshot.sha256` pins the four files. The PM order names the Mastery commit `3053eee`. The MANIFEST names the source commit `d2d3fc93`. The two labels differ. The sha256 list is the binding pin, and the pre-flight records both labels. | `~/Desktop/handoff/zhongwen-b1/snapshot.sha256`; `snapshot/MANIFEST.txt`; PM order |
| F7 | Release scope: 153 words in all, level 1 with 83 rows and level 2 with 70 rows. The word rows come from the official vocabulary service. The syllabi print no word list. Radical edges are support relations from Unihan `kRSUnicode`, and they never change readiness. HSK bands are metadata only: a band is never a node and never a readiness input. Deferred in the release: layer L1 (character order), layer L2 (process skills), layer L3 (topic groups). Use: internal until the PM records the license answer. | `snapshot/source-notice.txt` |
| F8 | Release structure (probe of 2026-12-14, labels only). The knowledge space holds the keys `meta`, `nodes` and `edges`. The `nodes` list holds 432 nodes of five kinds: `domain` 1, `standard` 2, `content_group` 2, `skill` 153 and `concept` 274. The 153 `skill` nodes are the words. The 274 `concept` nodes are 185 character nodes and 89 radical nodes (78 plain and 11 variant forms). Every node holds `reviewStatus` `approved`. The `edges` list holds 1022 edges of four types: `contains` 429, `supports` 420, `aligned_to_standard` 153 and `prerequisite_for` 20. The file `id-map.json` holds 431 entries, one for each node except the domain. | probe: a JSON read of the snapshot, 2026-12-14 |
| F9 | Word node fields: `level` (1 or 2), `sourceId` (an integer), `word`, `pinyin` (no tone), `pinyinNum` (tone digits, 5 for the neutral tone), `pinyinTone` (tone marks), `translation`, `hsk3Bands`, `yctLevels`, `sourceKey`. Character node fields: `char`, `codePoint`, `strokes` (1 to 16), `radicalKeys`, `sourceKey`. Radical node fields: `number` (1 to 214), `variant`, `sourceKey`. | probe: the key sets of the node metadata, 2026-12-14 |
| F10 | Word shape facts. All 153 words and all 185 characters lie in the block U+4E00 to U+9FFF. A word holds 1, 2 or 3 characters: level 1 holds 52, 30 and 1; level 2 holds 27, 38 and 5. In every word the number of pinyin syllables equals the number of characters. All `pinyinTone` values are in NFC, with precomposed letters, 21 distinct tone-marked letters in all, lower case. 74 words hold a space between syllables. 40 words hold a neutral-tone syllable, which has no mark. 4 words hold only neutral-tone syllables, so their `pinyinTone` is ASCII. No two words are equal. | probe: counts over the 153 word nodes, 2026-12-14 |
| F11 | Edge facts. A `supports` edge from a character node to a word node holds one character of the word: the characters of a word and its supporting character nodes are equal as sets for all 153 words. A `supports` edge from a radical node to a character node is the radical edge: 194 of them, and every character holds one or two radical keys (175 and 10). Both kinds of `supports` edge are derived (`derived` true, weight 0.75, confidence high). The 20 `prerequisite_for` edges run from a level 1 word to a level 2 word. They are derived, with weight 0.5 and confidence low. | probe: the edge list, 2026-12-14 |
| F12 | The word order rule of section "The 14 lessons and the word order" gives lesson sizes 12, 12, 12, 12, 12, 12, 11, then 10 for each of the lessons 8 to 14: 153 words, no shortfall. A trial script of 2026-12-14 on the snapshot gave 153 words in 14 lessons, each word once, and 0 `prerequisite_for` edges that run against the order. The pre-flight task runs the rule again and records its labels. | probe: a scratch script on a Claude route, 2026-12-14 |
| F13 | The system holds the font family Noto Sans CJK in the SC, TC, JP, HK and KR cuts, as `.ttc` files in `/usr/share/fonts/opentype/noto/`. The Math and Science CSS use Open Sans, Sarabun, Fredoka and Merriweather. The print script `make-pdfx.ts` draws text as outlines when the input holds a Type 3 font, unless `--keep-fonts` is set. | probe: `fc-list`, 2026-12-14; `dashboard/scripts/print/make-pdfx.ts:14-16`; `dashboard/lib/math/styles.ts:17`, `:30`, `:42`, `:51` |
| F14 | The schema file holds the Primary lesson, then the Science block (from `SCIENCE_STEP_IDS` to `ScienceLesson`), then the Math block (from `MATH_STEP_IDS` to `MathLesson`). The helpers `englishText`, `isThaiSlotOrText` and `BilingualSchema` are in the file. The Math module reuses the release helpers of the Science module by import. | `dashboard/lib/workbook-schema.ts:154-671`; `dashboard/lib/math/release.ts:1-25` |
| F15 | The Thai slot marker is the text `[TH: `, a hint of 1 to 80 characters, then `]`. The Thai side of a bilingual field is a slot marker or Thai text. The English side holds no Thai code point. | `dashboard/lib/workbook-schema.ts:152`, `:190-206` |
| F16 | Lessons learned of the P3 and P4 cards: a renderer change after the lessons forces a full reprint; check the type contract of the print before lesson 1; scratch folders shared by parallel roles collide; one independent content review per phase, read before the next phase; the writer checks item logic together with the text, the reference, the reason and the hint. | `measure/lessons-learned.md`; `measure/archive/math_p4_book1_20261213/spec.md` (F19) |
| F17 | The finished P4 cards hold the gate rows, the audit scripts, the guards and the exception record that this card reuses by name. The audit scripts of Math sit in `~/.cache/math-g4-audit/`. The look rules sit in `measure/archive/science_p3_look_20261205/look-check-rules.md` and name 12 steps and the Science selectors. | `measure/archive/math_p4_book1_20261213/plan.md`; `measure/archive/science_p3_look_20261205/look-check-rules.md` |
| F18 | The archive of a track folder does not wait for publication (PM decision of 2026-12-14). The publication question keeps only the books and the real data, which stay outside the repository. | PM order of 2026-12-14; `measure/tracks.md` (the Math P4 entry) |

## The lesson shape

**Decision.** The Zhongwen lesson takes the 13 English steps of the Primary book (F2), and not the 12-step shapes of the P3 and P4 Science and Math books. The reasons:

- The strategy names "the 13 English steps with a script layer" for Zhongwen (F1). The Science and Math shapes are subject shapes with inquiry and problem steps. They have no reading step.
- Zhongwen is a reading product (F4). The reading, vocabulary, sentence and writing steps carry the learning, so the English shape fits.
- The script layer is a layer on the steps, not a step. Each step keeps its English fields, and the script fields sit next to them.

The shape is its own block in `dashboard/lib/workbook-schema.ts`, with additions only. The Primary, Science and Math blocks stay byte-unchanged. The block runs from the line `export const ZHONGWEN_STEP_IDS` to the line `export type ZhongwenLesson`, and it stands after the Math block.

### The 13 steps

| No. | Step id | Kind | Script layer in the step | Answer reference |
|---|---|---|---|---|
| 1 | `before-you-read` | `opening` | A prompt, and a preview of 3 headwords as script tokens | none |
| 2 | `key-vocabulary` | `vocabulary` | Every headword of the lesson: a token, a short English gloss, a Thai gloss slot, one radical edge note and one stroke count for each character | none |
| 3 | `read-the-article` | `reading` | 4 to 6 script lines. Each line holds tokens, an English gloss line and a Thai gloss slot | none |
| 4 | `collect-vocabulary` | `write-in` | A copy box for each headword: the character, its stroke count, and a pinyin write line | none |
| 5 | `deep-reading-notes` | `notes` | 3 radical notes about the reading: which radical a character holds, and which two characters share one | `answer` of each note |
| 6 | `collect-sentences` | `write-in` | Copy boxes for 3 reading lines, named by line id | none |
| 7 | `comprehension-check` | `check` | 6 items with 3 options each. An item may hold a script field | `answer_option_id` of each item |
| 8 | `short-answer` | `response` | One question, a frame, and a model answer. Printed as Guided Response | `model` answer |
| 9 | `vocabulary-practice` | `practice` | Match a token to its English gloss, match a token to its pinyin, and write a character with its stroke count | `answer` of each item |
| 10 | `sentence-practice` | `practice` | Order tokens into a line, and complete a line | `answer` of each item |
| 11 | `writing-practice` | `writing` | Write 2 lines from given tokens and a frame. Printed as Guided Writing | `model` lines |
| 12 | `language-questions` | `language` | 3 questions about tones, radicals and word order | `model_answer` of each question |
| 13 | `lesson-reflection` | `reflection` | 3 prompts | none |

The exact field names come from the schema Red file. The kinds and the answer references above are the contract.

### The script layer

- **Token.** One token is one release word. It holds the word node id, the hanzi of the word, and its pinyin. The hanzi equals the `word` of the node. The pinyin equals the `pinyinTone` of the node, character for character (F9).
- **Script line.** A line holds one or more tokens, an optional closing punctuation mark, an English gloss line (`en`), and a Thai gloss slot (`th`). The closing mark is one of U+3002, U+FF0C, U+FF1F, U+FF01 and U+3001. The line pinyin is the pinyin of its tokens in order. The line holds no other character.
- **Alignment cell.** A word has as many pinyin syllables as hanzi (F10). The print puts each syllable above its hanzi in one cell. The cells of one word stay together.
- **Thai gloss slot.** The Thai gloss of a headword, of a script line and of any script item is a bilingual `th` field. It holds a slot marker `[TH: <hint>]` only. The hint has 2 to 8 English words. It names the role of the gloss. It holds no hanzi and no pinyin. Its English side is the English gloss.
- **English gloss.** The English gloss of a headword has 1 to 6 words. It is a short gloss for a child. It does not copy the release `translation`, which holds up to 15 words (F10).
- **Radical edge note.** A note holds, for one character of a headword: the radical number or numbers, the variant flag, an English name of the radical (1 to 4 words), and the stroke count. The numbers, the flags and the stroke count must equal the radical edges and the character node of the snapshot (F9, F11). The print shows the radical number and the English name. It shows a radical glyph only when that glyph is a character node of the snapshot.
- **HSK bands and tone audio.** The package holds no HSK band. A band is metadata only (F7). The package holds no audio key. Tone audio is out of scope (F4).
- **Pinyin form.** Pinyin follows the form of the snapshot: lower case, NFC, precomposed letters, one tone mark on a syllable with a tone, no mark on a neutral syllable, syllables of one word separated by one space. The package holds no tone digit, no combining mark and no U+0251. Tone sandhi is not applied: the printed pinyin is the citation form of the word.
- **Chinese in English fields.** An English field, and the English side of a bilingual field, holds no hanzi and no tone-marked letter. Chinese stands in script fields only. An instruction names a Chinese item by its number or by a script field next to it.

### Fields that every step holds

- A step holds `id`, `number`, `kind`, a bilingual `title`, and `objectives`: a list of 1 or more node ids from the snapshot (section "Node tags").
- The lesson holds `lesson_shape` (`zhongwen-13`), `lesson_number`, a bilingual `lesson_title`, `grade_band` (`p3-p4`), `headwords` (the node ids of its words, in the order of the order file), the 13 steps as a fixed tuple, and `pictures`.
- A picture holds a slot id, a step id, a bilingual caption and an English `forge_brief` (section (c)).
- The package holds `version`, `meta` (book `zhongwen-book-1`, lesson number, title, grade band, release label), `release` (label and the sha256 of the knowledge space), the lesson and an `approval` block, as the Math package does.

### Style defaults

Lesson 1 fixes the style of the book. The lesson log lists each style row that warns, by row id and step number, with one note for each.

- Key vocabulary: exactly the headwords of the lesson, 10 to 12.
- Reading: 4 to 6 script lines of 2 to 8 tokens.
- Comprehension check: 6 items with 3 options each. Vocabulary practice: 8 items. Sentence practice: 4 order items and 3 completion items. Language questions: 3. Reflection prompts: 3. Pictures: exactly 3.
- English limits (P3 level): a sentence of 12 words or fewer, an instruction of 10 words or fewer, a choice of 6 words or fewer. The text uses the present simple, no passive and no idiom. Script fields are not words for these limits.

## The data source

**What the release may be used for.**

- The word, its pinyin with tone marks, its level, its characters, the strokes of each character and the radicals of each character.
- The order of the words (section "The 14 lessons and the word order").
- The node tags of the steps.

**What the release may not be used for.**

- The release is internal until the PM records the license answer (F7). The card keeps every real word, every real node id and every real node label out of the public repository.
- An HSK band is never a node, a tag or a readiness input. The package holds no band.
- A radical edge never changes readiness. The card reads no `weight`, no `confidence` and no `derived` value as a gate.
- The deferred layers (character order, process skills, topic groups) are out of scope. The card invents no link of those layers.
- The card does not copy the release into the repository, not even in part.

## Node tags

- Node tags come only from the snapshot in `~/Desktop/handoff/zhongwen-b1/snapshot/`. A tag that is not in the snapshot fails the package check.
- A tag may name a `skill` node (a word) or a `concept` node (a character or a radical). It may not name a `standard`, `content_group` or `domain` node.
- Each step holds at least 1 tag. The headword ids of a lesson stand in the lesson and in the key vocabulary step. A token names its word node.
- A real node id never enters a tracked file. Synthetic ids use the grammar `zhongwen.test.<name>` only. The code reads the domain prefix from the snapshot at run time, so no tracked file holds the release domain prefix.

## The 14 lessons and the word order

The order is derived by script from the snapshot. No role orders the words by hand.

1. **Words and levels.** The words are the 153 `skill` nodes. Level 1 holds 83 and level 2 holds 70 (F7). All level 1 words come before all level 2 words.
2. **Split rule.** Level 1 fills lessons 1 to 7: lessons 1 to 6 hold 12 words each and lesson 7 holds 11. Level 2 fills lessons 8 to 14: 10 words each. The sum is 72 + 11 + 70 = 153. The mean is about 11 words for a lesson. The level boundary falls between lessons 7 and 8, which is also the boundary of the two content reviews.
3. **Radical edges, first-come.** The radical set of a word is the set of radical nodes that reach it through its character nodes (radical, then character, then word; F11). Inside a level, the words are taken in ascending `sourceId`, which is the release order. A lesson is built in turn:
   1. The seed is the first unassigned word.
   2. Repeat until the lesson is full: take the first unassigned word, in ascending `sourceId`, whose radical set meets the radical set of the lesson so far. Add it, and add its radicals to the lesson set.
   3. When no unassigned word meets the lesson set, take the first unassigned word.
4. **Exactly once.** Every word appears in exactly one lesson as a headword. No word stands in two lessons. The sum of the lesson sizes is 153. The shortfall is 0.
5. **Prerequisite edges.** The `prerequisite_for` edges are advisory (F11). The order rule does not read them. The pre-flight records the count of edges that run against the order, and the count must be 0.
6. **Determinism.** Two runs of the rule on the same snapshot give the same file. The pre-flight compares the sha256 of the two outputs.
7. **The files.** The order file `~/Desktop/handoff/zhongwen-b1/topics/word-order.txt` holds one line for each lesson: the lesson number and the headword ids in order. The topic list `~/Desktop/handoff/zhongwen-b1/topics/lessons-1-14.tsv` holds, for each lesson, the lesson number, the size, the number of radicals in the lesson set and a short English topic. Both files stay outside the repository and in ASCII. Each lesson task adds the topic and the key reading idea.
8. **Reading words.** A token of a reading, a sentence or a writing item may name a word of the lessons 1 to N only, where N is the lesson number. A word of a later lesson fails the check `no-forward-word`. A lesson that cannot make 4 reading lines from its own words and the earlier words writes a shorter reading and logs the count (open question 6).

## The publication rule

Option A is in force, as in the P4 cards.

- **Public and tracked:** code, schema, checker, renderer, print scripts, tests and synthetic fixtures. Fixtures use the grammar `zhongwen.test.<name>` for ids. Fixture hanzi come from the block U+3400 to U+4DBF (CJK Extension A), which holds no release character (F10). No tracked file holds a real word, a real node id or a lesson text.
- **Internal and never tracked:** the packages, the slot lists, the topic list, the word order file, the snapshot, the PDFs and the Chinese check file. They live in `~/Desktop/handoff/zhongwen-b1/` with the sub-folders `package/`, `slots/`, `topics/`, `pdf/` and `chinese-check/`. The PM keeps `snapshot/` there.
- **Logs** hold labels, counts, hashes, lesson numbers, step names, item numbers and file paths. They hold no lesson text, no hanzi, no pinyin word and no node id.
- **No push of real data.** The real data is outside the repository, so no push can carry it. The role that makes a commit of tracked labels and counts may push it, after the leak checks pass for its staged paths. On a rejected push, the role runs `git pull --rebase` and pushes again. It never uses a force push, an amend or a reset.

## The Thai rule

- A role that opens the snapshot, a package, a slot list, a PDF, a page image or the Chinese check file runs on a Claude route.
- A non-Claude role never opens those files. A non-Claude role that opens a week file or a Thai-bearing file runs its Thai filter first.
- Every file that this card writes holds 0 Thai code points.
- No role writes Thai text. The Thai field of every package holds a slot marker.
- The Thai fill is Daniel's own later task. It is not a gate of this card.
- **Routes.** Every role takes the exact route that `ra-quota pick <role>` prints for its role name. The pick names no route by hand. A task that needs a Claude route runs the pick with `--not-family` for every non-Claude family. A pick with no route means that the task waits. The Claude 7-day quota is near its limit until 2026-12-15 15:00, so the first tasks take the route that the pick gives, and the Claude-only tasks wait for a Claude route.

## The Chinese check marks

- The Chinese check is a check by the contracted Chinese speakers of the hanzi, the pinyin and the tones (F5). It is not a gate of Daniel, and no task of this card waits on it.
- Each lesson log holds the label `chinese_check_lines: <n>` and the list `chinese_line_ids:`. An id is a step id and an item id, for example a reading line. An id is never a node id. The list names every Chinese line of the lesson: the headwords, the reading lines and every script item.
- At the end, one hand-off file is written outside the repository: `~/Desktop/handoff/zhongwen-b1/chinese-check/zhongwen-book1-chinese-lines.tsv`. It holds, for each Chinese line: the lesson number, the step id, the line id, the hanzi, the pinyin with tone marks, and the English gloss. It holds no Thai and no node id. The closeout reports its path to the PM.

## Functional requirements

### (a) The lesson shape in the schema

- The schema holds the Zhongwen block of the section "The lesson shape". Primary, Science and Math lessons do not parse as a Zhongwen lesson, and a Zhongwen lesson parses as none of them.
- The lesson holds exactly 13 steps in the fixed order, the kinds of the table, and 1 or more tags in each step.
- A Zhongwen lesson with a wrong step order, a missing step, a missing answer reference, a Thai character in an English field, a Thai side that is neither a slot marker nor Thai text, a hanzi in an English field, or a token with no node id fails the schema.
- The schema changes no line outside the Zhongwen block (`SCHEMA_DIFF_GUARD`).

### (b) The package checker

The checker is `dashboard/scripts/check-zhongwen-package.ts` with the library `dashboard/lib/zhongwen/checks.ts`. It reads the snapshot folder and the sha256 list. It has one fixed list of row ids. The rows before the `style-` rows can fail. The `style-` rows only warn.

| Row | What it checks |
|---|---|
| `schema` | The package parses with the package schema. |
| `meta-agree` | `lesson_number`, `grade_band` and the title of the meta equal those of the lesson. |
| `release-pin` | The release label and the knowledge space sha256 of the package equal the snapshot. |
| `unknown-ids` | Every node id of the package is in the snapshot, and its kind is `skill` or `concept`. |
| `headwords-match-order` | With `--order <file>`: the headwords of the lesson equal its line of the order file, in order. |
| `thai-chars` | The package holds 0 Thai code points. |
| `th-slots` | Every Thai side is a slot marker `[TH: <hint>]`, with the hint of 1 to 80 characters. The Thai gloss of every script field is a slot marker too. |
| `hanzi-in-snapshot` | Every hanzi of the package is a character node of the snapshot, and every hanzi stands inside a token. |
| `token-matches-node` | The hanzi of a token equals the `word` of its node. The pinyin of a token equals the `pinyinTone` of its node, character for character. |
| `pinyin-form` | Every pinyin string is NFC, lower case, with one tone mark at most for each syllable, no digit, no combining mark, and one space between syllables. |
| `pinyin-length` | In every token and in every script line, the number of syllables equals the number of hanzi. |
| `script-in-english-field` | No English field and no English side holds a hanzi or a tone-marked letter. |
| `radical-note-agrees` | The radical numbers, the variant flags and the stroke count of every note equal the snapshot. Every character of a headword holds one note. |
| `no-forward-word` | With `--order`: every token names a word of the lessons 1 to N only. |
| `headword-coverage` | Every headword stands once in the key vocabulary step, and at least once in a script step after it. |
| `answer-refs` | Every graded item holds its answer reference, and `answer_option_id` names an option of its item. |
| `style-*` | The style defaults of the section "Style defaults". They warn. |

The checker has a second mode, `--slots`. It prints one line for each slot: the path, a tab, the hint, a tab and the English text. It has no `--out`. It exits 1 with an empty output when the package holds a Thai code point. A hanzi line prints in the slot list only through its English gloss.

### (c) Each lesson is a package in the Zhongwen shape

- One package file for each lesson: `z01.json` to `z14.json`.
- The Thai field of every bilingual field comes first, and every Thai side holds a slot marker. The hint has 2 to 8 English words. It names the role of the Thai line. It is not a translation.
- Every graded item holds its answer reference.
- Each lesson holds exactly three placeholder pictures with unique slot ids. Each picture holds a slot id, a step, a bilingual caption and an English `forge_brief` of 1 to 3 sentences. No sentence of a brief has more than 12 words. No picture holds a `file` key. No lesson holds an audio key or a paid media key.

### (d) Each lesson takes its words and tags from the snapshot

- Lesson N takes line N of the order file. Its headwords are exactly the words of that line.
- Tags come only from the snapshot. The headword ids and the character and radical ids of the lesson are valid tags.
- Every word of the release is a headword in exactly one package (`HEADWORD_COVERAGE`, run at the Phase 3 verification and at the final acceptance).

### (e) The content stays inside the release

- The Chinese of a lesson uses release words only. Hanzi and pinyin come from the snapshot by script, never from the memory of the writer. The writer fills tokens with the helper `token_fill.py` of the audit scripts.
- The reading and the sentences are natural short Chinese for a P3 or P4 learner of Thai nationality. The content review reads them as a careful non-speaker can: the check of the Chinese speakers follows later and is not a gate.
- A statement about a character or a radical stays inside the snapshot facts: the radical number, the variant flag and the stroke count.
- The English is at the P3 limits (section "Style defaults").
- The writer checks every graded answer by hand and every clue item for one answer.

### (f) The print follows the v2 look and the script contract

- The renderer prints the v2 look: body 14 pt, step title 18 pt, step subtitle 15 pt, write space 12 mm (as the Math and Science CSS do).
- **Fonts.** The hanzi font is a CJK sans font in the SC cut, set with `lang="zh-Hans"`. The pinyin font has every tone-marked letter of F10 and the letter ü family. The probe chooses both families.
- **Sizes.** Hanzi in a script line are at least 20 pt. Pinyin above a hanzi is at least 14 pt. Hanzi in a copy box are at least 28 pt.
- **PDF/X-1a.** The file holds no Type 3 font. A CJK font is embedded, or the text is drawn as outlines by the existing default of `make-pdfx.ts` (section (g) holds the probe rule).
- **Pinyin exact.** The tone marks of the PDF text equal those of the HTML text, letter by letter. The PDF text holds no U+FFFD and no missing-glyph box.
- **Alignment.** One syllable stands above one hanzi, centered, in one cell.
- **Line breaks.** A line breaks between words and never inside a word. A pinyin syllable never splits. The cell has `white-space: nowrap` and no hyphenation.
- **Student book.** It holds no answer key, no answer text and no answer reference value. It prints one `[TH:` marker for each printable slot. The printable count equals the `slots` label less the answer-reference slots.
- **Pictures.** Each picture prints one labelled placeholder box with the slot id and the caption. It holds no image file.
- A look defect that comes from the renderer goes to `measure/tech-debt.md`, unless it is a blocking look finding or a wrong output. A blocking print defect opens Phase E.

### (g) The font and print probe, before lesson 1

The probe has two parts. The first part runs before the renderer exists. The second runs after it.

- **Part 1, the fixture.** A scratch HTML fixture holds synthetic content: hanzi from CJK Extension A and Unified block characters that no release word holds, pinyin with the four tones and the neutral tone on every vowel and on ü, one multi-syllable word, a mixed line with `[TH: hint]` markers, and the cell styles of section (f). It goes through the same Chrome print and `make-pdfx.ts` path as a lesson. The probe records `chrome_type3`, `pdfx_type3`, `cjk_font_embedded` (`yes`, `no` or `outlined`), `tone_letters_ok` (every tone-marked letter prints with a glyph), `tone_roundtrip_equal`, `missing_glyphs: 0`, `align_ok` and `word_split_lines: 0`. A vision pass reads every page of the fixture PDF.
- **Decision rule.**
  - **A:** an embedded non-Type-3 CJK font and exact tone marks. No fix is needed. The renderer round fixes the font stack and the cell CSS.
  - **B:** Type 3 for the CJK font, with the outline default of `make-pdfx.ts` giving a PDF/X-1a file with no fonts. The text round trip is then proved on the Chrome PDF before the conversion, and the look check reads the pages. B needs no code change. The probe log records it.
  - **C:** neither A nor B reaches exact tone marks or a clean glyph set. The fix lives in the Zhongwen files (the font stack, the CSS) when it can. A fix that needs a shared print file, the document wrapper or a new font file in the repository is outside this card. The task stops, and the orchestrator asks the PM. The default is B.
- **Part 2, the recheck.** After the renderer Green round, a synthetic package goes through the real renderer and the same compile path. The labels of part 1 hold again, and `fix_needed` reads `no`.
- The probe holds no real data. It never reads the snapshot or a package.

### (h) Each lesson passes its package check, compiles to its own PDF, and gets one look check

- `PACKAGE_CHECK` on the package of the lesson exits 0 with 0 FAIL.
- The lesson compiles to its own PDF/X-1a file in `~/Desktop/handoff/zhongwen-b1/pdf/`. The name is `Zhongwen-Advantage-Book-1-Lesson-N_PDFX-1a.pdf`, with no leading zero. The compile writes only under `--out`.
- `make-pdfx.ts --check` exits 0 on that file.
- The lesson gets one look check pass over every page. The rules file of this card is `measure/runs/zhongwen_book1_20261214/look-check-rules.md`. It derives from the archived rules of F17 with 13 steps and the Zhongwen selectors, and it adds the script rules ZL1 to ZL6: a missing glyph; a missing, wrong or detached tone mark; hanzi and pinyin out of line or overlapping; a word or a syllable split across lines; script under the size minimum; a wrong glyph form (the page lacks the `zh-Hans` language).
- The look verdict belongs to the content review role of the phase. The lesson writer never gives it.
- A blocking look finding goes by its cause. A content cause goes to the content fix round of the phase. A product cause goes to Phase E. After each fix, the lesson compiles again, and the review role looks again at every page of each changed lesson.

### (i) The content reviews

- One content review runs after lesson 7, and one after lesson 14. The review role reads the real packages, the word rows and every page of every PDF of its phase. It writes the look check files of the phase.
- **The blocking set** holds: a Chinese line whose hanzi, pinyin or tone differs from the snapshot; a Chinese line that is wrong or unnatural; a reading with a forward word; an answer reference that is wrong; a statement that is false; a step that pupils cannot do; an unsafe activity; Thai in the file; a tag that does not fit its step; and every blocking look finding of section (h). Every other finding goes to `measure/tech-debt.md`.
- **One routing rule.** The review sends every blocking finding to the fix task of its cause. It never sends one to the debt file.
- **One criterion.** `blocking_findings_found` is the count of the original findings and never goes down. After the fixes and the fresh look checks, `blocking_findings_open` is 0.
- The next phase starts after the review is read.

### (j) The Thai text is not written here

- The Thai slots stay marked in every lesson, and the Thai gloss of the script layer is a slot too.
- The slot list of a lesson is written after its package check passes. It stays outside the repository.

### (k) Nothing is published

- No real data is pushed. The `RELEASE_LEAK_CHECK` and the `HANZI_LEAK_CHECK` pass at the end of every phase and at the verification of each opening of Phase E.
- A Claude role runs the closing scan on all records up to the closeout.

## Non-functional requirements

- **Frozen product files, one controlled exception.** The net product diff against `track_base_sha` is a subset of the union of the recorded commits. Each recorded commit holds only the paths of its round and role. The schema is checked commit by commit: only the Zhongwen block changes.
- **Sibling freeze.** No commit of this card touches a Primary, Science or Math product file or the Science and Math blocks of the schema (`SIBLING_FREEZE_GUARD`).
- **Determinism:** the same package gives the same PDF text and the same page count. `PRINT_COMPILE` renders twice and compares them.
- **No new npm dependency.**
- **No Thai in a committed file.** `THAI_GREP` has a control.
- **No release data in the public repository.** The leak checks prove it.
- **TypeScript strict:** `npx tsc --noEmit` shows no error.
- **Logs hold no lesson text, no hanzi, no pinyin word and no node id.** `LOG_COPY_SCAN` proves it.
- **Independent verdicts.** The writer of a lesson never gives its look verdict. The reviewer of a reprint is never the fixer.

## The controlled exception

The product files stay frozen at `track_base_sha`, the parent of the first commit of this card. Two kinds of change exist. The plan records each commit in a run file right after it is made.

- **Planned changes (Phase 1).** Three rounds: the schema block, the checker and the renderer with its print script. Each round holds one Red commit and one Green commit. Red and Green of a round use different model families.
- **The late exception (Phase E).** It runs only if a blocking print defect or a spec finding needs a product fix after lesson 1. A blocking print defect is a blocking look finding whose cause is the renderer, a template, the CSS or a print script. A content problem does not open Phase E.
- **Two openings.** E1 opens at the first such defect. E2 opens only if a new product defect appears after E1 closed. A third need stops the card, and the orchestrator tells the PM. Each opening has its own base SHA, its own Red test file (`zhongwen-exception-fix-e1.test.ts`, `zhongwen-exception-fix-e2.test.ts`) and its own section of the record.
- **What an opening holds.** A Red task, a Green task by another family, a full reprint of every lesson already printed, a fresh look check of every reprinted page by a role other than the Green role, a Review A, a reconcile task and a verification task. The base task and the verification task record the schedule impact.
- **The product files** are `dashboard/lib/zhongwen/`, `dashboard/templates/partials/zhongwen/`, `dashboard/scripts/check-zhongwen-package.ts`, `dashboard/scripts/print/make-zhongwen-lesson-pdf.ts`, the tests and fixtures with a Zhongwen name, and the Zhongwen block of `dashboard/lib/workbook-schema.ts`.
- **The record** is `measure/runs/zhongwen_book1_20261214/exception-record.md`. Every commit that touches a product file is a recorded commit. The role that makes it writes its full 40-character SHA and its file list into the record in the same task, and commits the record alone. A product file that differs from the base without a recorded commit is a blocking finding.
- **The permitted paths.** Each recorded commit holds the paths of its round and role only. A Red commit holds its test file (and, for the schema round, the fixture file). A Green commit holds the files that the Red log names. A shared print file, the document wrapper or a Primary, Science or Math file in a recorded commit is a blocking finding.
- **The limit.** Phase E does not change the schema block, the package schema, the checker or the release reader. A fix that needs one of them, or a shared file, is outside this exception. The role stops, and the orchestrator asks the PM.
- **No exception, no change.** When Phase E does not run, the product diff holds the planned changes only, and the plan marks Phase E as not run with the review results as evidence.

## Dates

| Date | What | Source |
|---|---|---|
| 2026-12-14 | Card opened at `[~]`. | PM order |
| 2026-12-18 | The Chinese speakers' contract is due. Not a gate of this card. | F5 |
| 2027-01-22 | Demo-ready, the freeze: all 14 lessons written and content reviewed. The dated check records the progress and the warning. | F1 |
| 2027-04-09 | Print order by this date. It is outside this card. | F1 |

All dates are internal. The card holds one dated check task, for the freeze. An opening of Phase E records its schedule impact (the days left to the freeze) when it opens and before the paused phase resumes. When the freeze is at risk, the orchestrator tells the PM at once. The card does not decide the demo scope. When the closeout runs before the date, the closeout writes the dated check with its own date and `early: yes`.

## Out of scope

- The Thai text of any slot, and the work of applying Thai to the slots.
- Paid generation of any kind: images, speech, tone audio, music or text.
- The Forge Zhongwen assets and the guide character.
- Stroke order diagrams: the release holds stroke counts and no stroke order (open question 7).
- The teacher book, a cover, a book wrapper and a digital twin.
- The app import, the injector, the tags export and the Tutor Advantage import.
- The deferred layers of the release: character order, process skills and topic groups.
- The check of the Chinese speakers (a later task outside this card; this card only writes the hand-off file).
- The publication of the release, of any real node tag, of any word list or of any lesson package.
- P3 and P4 Book 2 and every other subject, and Zhongwen P1, P2 and P5 to P9.

## Acceptance criteria

Each item has a command or a test in `plan.md`. No count is pinned here. A count in a log is evidence.

### One set for each lesson, for lessons 1 to 14

- [ ] The package file `zNN.json` is in `~/Desktop/handoff/zhongwen-b1/package/`, and no tracked file holds it.
- [ ] The package holds the 13 steps in the order of the table, with the kinds of the table.
- [ ] `PACKAGE_CHECK` exits 0 with 0 FAIL. Its labels hold the step count 13, `unknown_ids: 0`, `thai_chars: 0` and a `slots` count above 0.
- [ ] Every Thai side of the package, the Thai gloss of the script layer included, holds a slot marker, and the count of Thai characters is 0.
- [ ] Every graded item holds its answer reference.
- [ ] Every node id of the package is in the snapshot. The headwords equal the line of the lesson in the order file.
- [ ] Every token equals its node: hanzi and pinyin. Every hanzi is a character of the snapshot. No English field holds a hanzi or a tone mark (`SCRIPT_AUDIT`).
- [ ] The package holds exactly three placeholder pictures with unique slot ids, each with an English `forge_brief` and no `file` key. Every hint holds 2 to 8 English words (`SHAPE_AUDIT`).
- [ ] `INDICATOR_ORDER` prints `ok` for the lesson. No token names a word of a later lesson.
- [ ] The language audit passes before the first compile. The duplicate audit holds no repeat that needs a rewrite. Both run again after each content fix round.
- [ ] The lesson compiles to its own PDF/X-1a file, and `make-pdfx.ts --check` exits 0 on it. The PDF holds no Type 3 font. The tone marks of the PDF text equal those of the HTML text.
- [ ] The student book prints one `[TH:` marker for each printable slot.
- [ ] The look check file of the lesson lists every page, and `pages_listed` equals the page count. It holds no open blocking finding. Rule 9 reads `not applicable`.
- [ ] The lesson log holds `chinese_check_lines` and `chinese_line_ids`.
- [ ] The slot list of the lesson is written after the package check, and it stays outside the repository.
- [ ] The content review of the phase lists every blocking finding with its id, its cause and its status. `blocking_findings_open` is 0, and `blocking_findings_found` keeps the original count.

### The set for the card

- [ ] The audit scripts pass their synthetic controls before any task that needs them: the good package passes, and each bad package fails with its own label. The controls include hanzi that the snapshot does not hold, pinyin with no tone mark, a wrong tone number form, a hanzi and pinyin length mismatch, a Thai gloss that is not a slot marker, a release word in an English field, and a node id in a log.
- [ ] The snapshot pin passes: the four files equal the sha256 list, and the labels agree.
- [ ] The order pre-flight records 153 words, the lesson sizes, `shortfall: 0`, every word in exactly one lesson, and 0 prerequisite edges against the order.
- [ ] The font and print probe records its decision (A, B or C) before lesson 1, and the recheck after the renderer holds `fix_needed: no`.
- [ ] Each Red file of the three rounds fails at its Red base and passes at its Green head. The task that makes each commit records it right after.
- [ ] The schema history holds the Zhongwen block and nothing else, commit by commit.
- [ ] The net product diff against `track_base_sha` is a subset of the union of the recorded commits. A phase without a recorded commit holds an empty product diff.
- [ ] `PROJECT_TESTS`, `PROJECT_TSC` and `PROJECT_LINT` pass at the end of every phase, against the base set of the Phase 1 base task.
- [ ] `THAI_GREP`, `RELEASE_LEAK_CHECK` and `HANZI_LEAK_CHECK` are clean, each with its control, at the end of every phase and at the closeout.
- [ ] `HEADWORD_COVERAGE` holds: 153 words, each in exactly one package.
- [ ] The review pass gives no wrong-output finding.
- [ ] Phase E ran, or the plan marks it not run with the review results as evidence.
- [ ] The dated check of 2027-01-22 records the progress and the warning.
- [ ] The Chinese check hand-off file exists outside the repository with 0 Thai code points, and the closeout reports its path to the PM.
- [ ] `measure/tech-debt.md` and `measure/lessons-learned.md` hold 50 lines or fewer and 0 Thai characters.
- [ ] The track folder is archived at the closeout. The archive does not wait for publication. The publication question keeps only the books and the real data, which stay outside the repository.

## Open questions for the PM (each has a default)

1. **The lesson shape.** Default: the 13 English steps with a script layer, as its own schema block (the section "The lesson shape"). The alternative is a 12-step shape of the Science or Math kind. It does not fit a reading product.
2. **The split.** Default: level 1 in lessons 1 to 7 (12, 12, 12, 12, 12, 12, 11 words) and level 2 in lessons 8 to 14 (10 words each). The alternative is a flat split of 13 lessons with 11 words and one with 10. It mixes the two levels in lesson 8.
3. **The order inside a level.** Default: radical edges first-come, by the rule of the section "The 14 lessons and the word order". The alternative is the release order alone.
4. **The font probe outcome.** Default: B when A is not reachable. A fix that needs a shared print file or a new font file in the repository stops the task and asks the PM.
5. **The commit labels.** The PM order names the Mastery commit `3053eee`. The MANIFEST names the source commit `d2d3fc93`. Default: record both labels, and use the sha256 list as the pin.
6. **The closed word list.** Default: a reading uses words of the lessons 1 to N only. A lesson that cannot make 4 lines writes fewer lines and logs the count. The alternative is to allow a counted number of forward words.
7. **Stroke order.** Default: stroke counts and radical notes only, because the release holds no stroke order. A stroke order diagram needs a source outside the release.
8. **The Thai gloss of the script layer.** Default: a bilingual `th` field with a slot marker for every headword and every script line. The Daniel fill follows later.
9. **The hand-off file form.** Default: one TSV file in `~/Desktop/handoff/zhongwen-b1/chinese-check/`.
10. **The dated checks.** Default: one dated check, for the freeze 2027-01-22. The print date 2027-04-09 is outside the card.
11. **The memory files.** Both sit at 50 lines. Default: the memory task merges existing rows first, then adds the rows of this card.
12. **The exception rule and the number of openings.** Default: the controlled exception with two openings. A third need stops the card.
13. **The product commit tag.** Default: `(track_id: zhongwen_book1_20261214)` in every product commit subject.

## Spec review record

- Round 1 is a task of Phase 1 (the first task of `plan.md`). The review runs once, by a model family other than the author. No second round runs.
- The orchestrator accepts the residual risk under its default rule. This card does not claim that a finding is closed beyond the changes in the spec and the plan.
