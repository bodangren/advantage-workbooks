# Track: Zhongwen Advantage Book 1, lessons 1 to 14, in English with a script layer and the Thai slots marked

Author model: claude-agent/sonnet#high (run_id 11248). Track setup 2026-12-14. Revised 2026-12-14 (run_id 11252) after the spec review of 5acde944 (run_id 11250). Revised again 2026-12-14 (run_id 11259) after the second spec review of 0c955060 (run_id 11256) and the strategy review of 813eacf9 (run_id 11258). Those three reviews failed. The orchestrator accepted the open findings as risks and ordered the revision of run_id 11259 on the PM rule "decide and continue". No third spec review and no second strategy review run. The sections "Spec review record" and "Strategy review record" give every finding with its disposition. The file `test-strategy.md` is the contract for the gates. Where this file and the strategy differ, this file follows the strategy.

Source: PM order of 2026-12-14 20:10. The card is named `zhongwen_book1_20261214`. The capacity outcome is `zhongwen-book1` of `../advantage-pr/measure/portfolio.json` (F3). All dates in this card are internal.

## Overview

Science P4 Book 1, Math P4 Book 1 and the P3 books are written, printed and checked. They fixed the lesson package, the checker pattern, the print path and the look check method. Zhongwen Advantage has none of these. The strategy gives it one book for P3 and P4, the 13 English steps with a script layer, and the YCT 1 and 2 words with radical edges (F1).

This card writes Zhongwen Advantage Book 1: lessons 1 to 14 in English. Each lesson is one package. A script layer sits on top of the English steps: hanzi, pinyin with tone marks, and a Thai gloss slot. Each lesson passes the package check, compiles to its own PDF/X-1a in the v2 look, and gets one look check over every page.

**What is new against the P4 cards.**

1. **A new lesson shape.** The schema holds the Primary lesson, the Science shape and the Math shape. It holds no Zhongwen shape. A Red round and a Green round add one as its own block, with additions only. The section "The package interface" fixes every field, type and path before any script or test exists.
2. **A package checker and a renderer.** Both are new files under `dashboard/lib/zhongwen/`. They reuse the generic helpers of the Science and Math modules by import, and they change no file of those modules.
3. **A font and print probe before lesson 1.** A CJK font in PDF/X-1a is the one print risk that no earlier book met. The probe decides before lesson 1 whether the print needs a fix, because a renderer change after the lessons forces a full reprint (F16).
4. **A script audit.** It checks hanzi, pinyin and the Thai gloss slot with synthetic controls before any lesson exists.
5. **The Chinese check marks.** Every lesson lists its Chinese lines by id. One hand-off file goes to the contracted Chinese speakers at the end. That check is not a gate of Daniel, and no task waits on it.

**The controlled exception.** The product files stay at the immutable base `track_base_sha`, except for the planned Phase 1 changes. A later blocking print defect opens Phase E, a conditional phase with at most two openings (section "The controlled exception").

The English text is written here. The Thai is not. Every Thai field, and every Thai gloss of the script layer, keeps a `[TH: <hint>]` slot marker. Daniel fills the Thai later through his own gate. The English lessons do not wait for it.

The real packages, the slot lists, the topic list, the word order file, the snapshot, the PDFs and the Chinese check file stay outside the public repository. Nothing is published, and no real data is pushed.

**What this card defers.** The program plan asks for more than this card delivers (F4). This card defers four deliverables: stroke order for character writing, tone audio for every passage, script forms (hanzi, pinyin, Thai) for every text field, and the Chinese check before print. Each is in the section "Out of scope". Deferral is a scope decision of this card. It is not a claim that the deliverable is optional.

## Facts and sources

Paths that start with `../` are read-only sources in another repository. The release folder is immutable by its sha256 list (F6), so a release count is stable. A count of tests, lint problems or checker rows is volatile, so this table holds none. A source that names a probe is a read-only command of 2026-12-14 that printed counts and labels only.

| Id | Fact | Source |
|---|---|---|
| F1 | The strategy row for Zhongwen Advantage: one book for P3 and P4; the 13 English steps with a script layer (hanzi, pinyin, Thai gloss); YCT 1 and 2 words and characters with radical edges, HSK 3.0 bands as metadata; Thai-first instructions with pinyin; demo-ready by the freeze 2027-01-22; print by 2027-04-09. | `../advantage-pr/08-strategy/product-strategy-2026-2027.md:118`; the demo block `:126`; the print dates `:222` |
| F2 | The canonical printed lesson has 13 steps: Before You Read, Key Vocabulary, Read the Article, Collect Vocabulary, Deep Reading Notes, Collect Sentences, Comprehension Check, Guided Response, Vocabulary Practice, Sentence Practice, Guided Writing, Language Questions, Lesson Reflection. The constant `LESSON_SECTION_IDS` lists 15 ids. The first 13 are the canonical steps. The last two are the activity pages `crossword` and `word-search`, which are not steps of this card. | `product-strategy-2026-2027.md:154`; `dashboard/lib/workbook-schema.ts:75-81` |
| F3 | The capacity outcome `zhongwen-book1` is in the portfolio of the PM project, with this card as its one track and the due date 2027-01-22. This card does not edit that file. | `../advantage-pr/measure/portfolio.json:75-82` |
| F4 | The Zhongwen program plan says: the English 13 steps with one change, Vocabulary Practice includes character writing with stroke order; every text field gains `hanzi`, `pinyin` and `thai` forms; one book of 14 leveled texts; tone audio for every passage by the standard pipeline, with one Mandarin voice as a decision (Z5); the contracted Chinese speakers check characters, pinyin, tones and the tone audio before print; Daniel checks the Thai. | `../reading-advantage-monorepo/measure/tracks/zhongwen_advantage_program_20261006/spec.md:37`, `:40-41`; `product-strategy-2026-2027.md:122` |
| F5 | Contracted Chinese speakers check Chinese text, pinyin and tones. Daniel checks all Thai. The contract is due 2026-12-18. The capacity plan sets a stop rule for that date: if the reviewers are not named and contracted, the Zhongwen print moves to the March break. The strategy lists the three December stop rules as OPEN (Q-PR-28), because they do not fit the freeze. This is a print-schedule risk of the program. It is not a gate of this workbook card. This card writes the hand-off file for the speakers and does not wait for them. | `product-strategy-2026-2027.md:110`, `:122`; `../reading-advantage-monorepo/measure/subject-programs-2027-capacity.md:53` |
| F6 | The release is `zhongwen-yct1-2-20261209-r01`. The PM copied it to `~/Desktop/handoff/zhongwen-b1/snapshot/`. The folder holds `MANIFEST.txt`, `id-map.json`, `source-notice.txt` and `zhongwen-yct1-2-knowledge-space.json`. The list `~/Desktop/handoff/zhongwen-b1/snapshot.sha256` pins the four files. The PM order names the Mastery commit `3053eee`. The MANIFEST names the source commit `d2d3fc93`. The two labels differ. The sha256 list is the binding pin, and the pre-flight records both labels. The spec review of 5acde944 confirmed the four hashes and the three manifest hashes. | `~/Desktop/handoff/zhongwen-b1/snapshot.sha256`; `snapshot/MANIFEST.txt`; PM order; `measure/runs/zhongwen_book1_20261214/spec-review-5acde944.json` |
| F7 | Release scope: 153 words in all, level 1 with 83 rows and level 2 with 70 rows. The word rows come from the official vocabulary service. The syllabi print no word list. Radical edges are support relations from Unihan `kRSUnicode`, and they never change readiness. HSK bands are metadata only: a band is never a node and never a readiness input. Deferred in the release: layer L1 (character order), layer L2 (process skills), layer L3 (topic groups). Use: internal until the PM records the license answer. | `snapshot/source-notice.txt` |
| F8 | Release structure (probe of 2026-12-14, labels only). The knowledge space holds the keys `meta`, `nodes` and `edges`. The `nodes` list holds 432 nodes of five kinds: `domain` 1, `standard` 2, `content_group` 2, `skill` 153 and `concept` 274. The 153 `skill` nodes are the words. The 274 `concept` nodes are 185 character nodes and 89 radical nodes (78 plain and 11 variant forms). Every node holds `reviewStatus` `approved`. The `edges` list holds 1022 edges of four types: `contains` 429, `supports` 420, `aligned_to_standard` 153 and `prerequisite_for` 20. An edge holds `sourceId` and `targetId`. The file `id-map.json` holds 431 entries, one for each node except the domain. | probe: a JSON read of the snapshot, 2026-12-14; `spec-review-5acde944.json` (evidence F8-F9) |
| F9 | Word node fields: `level` (1 or 2), `sourceId` (an integer), `word`, `pinyin` (no tone), `pinyinNum` (tone digits, 5 for the neutral tone), `pinyinTone` (tone marks), `translation`, `hsk3Bands`, `yctLevels`, `sourceKey`. Character node fields: `char`, `codePoint`, `strokes` (1 to 16), `radicalKeys`, `sourceKey`. Radical node fields: `number`, `variant`, `sourceKey`. The observed radical numbers run from 1 to 209. The schema bound is 1 to 214, the size of the Kangxi set. 89 radical nodes hold 87 distinct numbers: two numbers belong to a plain node and a variant node. | probe: the key sets of the node metadata, 2026-12-14 |
| F10 | Word shape facts. All 153 words and all 185 characters lie in the block U+4E00 to U+9FFF. A word holds 1, 2 or 3 characters: level 1 holds 52, 30 and 1; level 2 holds 27, 38 and 5. In every word the number of pinyin syllables equals the number of characters. All `pinyinTone` values are in NFC, with precomposed letters, 21 distinct tone-marked letters in all, lower case. 74 words hold a space between syllables. 40 words hold a neutral-tone syllable, which has no mark. 4 words hold only neutral-tone syllables, so their `pinyinTone` is ASCII. There are 151 distinct `pinyinTone` strings in all: 147 hold a tone-marked letter and 4 are ASCII. No two words are equal. The longest `translation` holds 15 words. | probe: counts over the 153 word nodes, 2026-12-14 |
| F11 | Edge facts. A `supports` edge from a character node to a word node holds one character of the word: the characters of a word and its supporting character nodes are equal as sets for all 153 words. A `supports` edge from a radical node to a character node is the radical edge: 194 of them. The raw `radicalKeys` lists hold 195 keys (175 characters with one key, 10 with two). One character lists one key twice, so the distinct keys are 194 and the edge counts are 176 characters with one radical and 9 with two. Both kinds of `supports` edge are derived (`derived` true, weight 0.75, confidence high). The 20 `prerequisite_for` edges run from a level 1 word to a level 2 word. They are derived, with weight 0.5 and confidence low. | probe: the edge list, 2026-12-14; `spec-review-5acde944.json` F4 |
| F12 | The word order rule of section "The 14 lessons and the word order" gives lesson sizes 12, 12, 12, 12, 12, 12, 11, then 10 for each of the lessons 8 to 14: 153 words, no shortfall. A trial script of 2026-12-14 on the snapshot gave 153 words in 14 lessons, each word once, and 0 `prerequisite_for` edges that run against the order. The spec review ran the rule twice and found the same result, with 0 repeats and 0 reversed prerequisites. The pre-flight task runs the rule again and records its labels. | probe: a scratch script on a Claude route, 2026-12-14; `spec-review-5acde944.json` (evidence F12) |
| F13 | The system holds the font family Noto Sans CJK in the SC, TC, JP, HK and KR cuts, as `.ttc` files in `/usr/share/fonts/opentype/noto/`. The SC cut covers all 185 characters and every tone letter that the release needs. Font coverage does not prove embedding or text extraction in a PDF. The Math and Science CSS use Open Sans, Sarabun, Fredoka and Merriweather. The print script `make-pdfx.ts` draws text as outlines when the input holds a Type 3 font, unless `--keep-fonts` is set. An outlined PDF holds no extractable text. | probe: `fc-list`, 2026-12-14; `dashboard/scripts/print/make-pdfx.ts:14-16`, `:149-153`; `dashboard/lib/math/styles.ts:17`, `:30`, `:42`, `:51` |
| F14 | The schema file holds the Primary lesson, then the Science block (from `SCIENCE_STEP_IDS` to `ScienceLesson`), then the Math block (from `MATH_STEP_IDS` to `MathLesson`). The helpers `englishText`, `isThaiSlotOrText` and `BilingualSchema` are in the file. The Math module reuses the release helpers of the Science module by import. The Science release reader keeps nodes only: it holds no edges and no script metadata, and its `checkNodeId` accepts four kinds. This card uses a local graph reader and restricts the kinds to two. | `dashboard/lib/workbook-schema.ts:154-671`; `dashboard/lib/math/release.ts:1-25`; `dashboard/lib/science/release.ts:6`, `:370-383` |
| F15 | The Thai slot marker is the text `[TH: `, a hint of 1 to 80 characters, then `]`. The Thai side of a bilingual field is a slot marker or Thai text. The English side holds no Thai code point. | `dashboard/lib/workbook-schema.ts:148-151`, `:186-207` |
| F16 | Lessons learned of the P3 and P4 cards: a renderer change after the lessons forces a full reprint; check the type contract of the print before lesson 1; scratch folders shared by parallel roles collide; one independent content review per phase, read before the next phase; the writer checks item logic together with the text, the reference, the reason and the hint; a new partials group changes the PR1 pin in the same commit. | `measure/lessons-learned.md`; `measure/archive/math_p4_book1_20261213/spec.md` (F19) |
| F17 | The finished P4 cards hold the gate rows, the audit scripts, the guards and the exception record that this card reuses by name. The audit scripts of Math sit in `~/.cache/math-g4-audit/`. The look rules sit in `measure/archive/science_p3_look_20261205/look-check-rules.md` and name 12 steps and the Science selectors. The Science P4 plan holds the rows `FRESH_VERDICT`, `INDEPENDENT_VERDICT`, `ANSWER_COVERAGE`, `SCRIPT_PINS`, `CONTROL_FIDELITY` and `VERIFY_LABELS`. | `measure/archive/math_p4_book1_20261213/plan.md`; `measure/archive/science_p4_book1_20261213/plan.md:56-66`; `measure/archive/science_p3_look_20261205/look-check-rules.md` |
| F18 | The archive of a track folder does not wait for publication (PM decision of 2026-12-14). The publication question keeps only the books and the real data, which stay outside the repository. | PM order of 2026-12-14; `measure/tracks.md` (the Math P4 entry) |
| F19 | The test `section-order-print-rules.test.ts` row PR1 lists every file under `dashboard/templates/partials` and removes only the folders `science` and `math` before it pins 28 files (13 primary, 13 secondary, 2 shared). A new Zhongwen partials folder raises that count, so the first Zhongwen partial breaks `PROJECT_TESTS`. The rows PR2 and PR3 scan every partial and the two shared partials. | `dashboard/__tests__/section-order-print-rules.test.ts:60-70`; `measure/lessons-learned.md` (row 6 of the Math entry) |
| F20 | The release node ids hold a domain prefix. The node field `domain` holds that prefix for all 432 nodes. The id of the `domain` node is not a prefix of any other id. The ids hold 3, 4 or 5 dot-separated segments, all lower case, digits and hyphens. The domain prefix is itself dotted. | probe: the node list, 2026-12-14; `spec-review-5acde944.json` F3 |
| F21 | The tracked memory files `measure/tech-debt.md` and `measure/lessons-learned.md` each hold 50 lines. The Science P4 and Math P4 cards already share one line in each file, so a merge of those two rows frees no line. | `wc -l` of both files, 2026-12-14; `spec-review-5acde944.json` F22 |
| F22 | The schedule: 39 days remain from 2026-12-14 to the freeze 2027-01-22. The estimate of the strategy review is about 56 role hours with the revision, a critical path of about 8 calendar days at 8 role hours a day, and 28 days at 2 hours a day. The plan section "Schedule" budgets quota waits and reprints apart. | `spec-review-5acde944.json` (evidence, schedule); `strategy-review.json` |
| F23 | Schema evidence. The marker text check does not count English words. A Red test reads a missing export through a namespace lookup and fails on a named assertion, as the Math schema test does. | `dashboard/lib/workbook-schema.ts:148-151`, `:186-207`; `dashboard/__tests__/math-lesson-schema.test.ts:65-83` |
| F24 | The Science release reader allows four node kinds and reads nodes only. Its `checkNodeId` returns a `NodeIdCheck`. The Math checker reads raw rows. The Math check script splits the slot output from the check labels. | `dashboard/lib/science/release.ts:6`, `:57-59`; `dashboard/lib/math/checks.ts:748-809`; `dashboard/scripts/check-math-package.ts:85-91`, `:124-153` |
| F25 | The shared document wrapper adds a remote Paged.js script to the head. The Math print script removes that script, loads the local polyfill from `node_modules`, writes the HTML to a temporary folder and deletes the folder at the end. | `dashboard/lib/workbook-document-wrapper.ts:46`; `dashboard/scripts/print/make-math-lesson-pdf.ts:83-103` |
| F26 | The Science output path check resolves links and `..` segments. The print render waits for fonts. `make-pdfx.ts` selects outlines when the input holds a Type 3 font. Its check mode runs as `npx tsx scripts/print/make-pdfx.ts <file> --check`. No script of this card has an executable bit or a PATH entry. | `dashboard/lib/science/output-path.ts:24-75`; `dashboard/lib/print/render.ts:54-65`; `dashboard/scripts/print/make-pdfx.ts:147-153` |
| F27 | The Math audit scripts select the file prefix `m`, the Math field paths and the Math record layout. The Math guard script needs both bases as arguments and skips the look comparison without an expected list. | `~/.cache/math-g4-audit/guards.py:166-191`, `:318-323`, `:711-751`; `language_audit.py:94-105`, `:162`; `shape_audit.py:191`; `log_copy_scan.py:143-149`, `:304-351` |
| F28 | The opening parent of the card is `c5b873df87d8a6afa43874ea63d088250ac180ba`. Before this revision, seven commits changed nine paths, all under `measure/`. | `measure/runs/zhongwen_book1_20261214/strategy-review.json` |
| F29 | The Measure closeout check needs: `metadata.json` with `status` `done` and a `completed` date; a board entry whose description equals the metadata description; every plan task `[x]` with a commit SHA on its line; a passing `final-acceptance-*.json`; and the file `automation-supervisor-closeout-manifest.json` in the archived folder. | `~/.agents/skills/measure-orchestrator/scripts/measure_interphase_checks.py` (command `closeout`); `measure/archive/math_p4_book1_20261213/` |
| F30 | Release key names (probe, names only). `meta`: `converter`, `label`, `sourceSha256`. Node: `domain`, `id`, `kind`, `metadata`, `reviewStatus`, `sourceRefs`, `title`. Edge: `confidence`, `derived`, `id`, `metadata`, `rationale`, `reviewStatus`, `sourceId`, `sourceRefs`, `targetId`, `type`, `weight`. The id map holds `entries` and `meta`. The pin list holds 4 lines. | probe: key names, 2026-12-14 |

## The lesson shape

**Decision.** The Zhongwen lesson takes the 13 English steps of the Primary book (F2), and not the 12-step shapes of the P3 and P4 Science and Math books. The reasons:

- The strategy names "the 13 English steps with a script layer" for Zhongwen (F1). The Science shape has 12 steps with three inquiry steps, and it holds a reading step. The Math shape has 12 steps and no reading step. Neither one fits a lesson with a script layer on every step.
- Zhongwen is a reading product (F4). The reading, vocabulary, sentence and writing steps carry the learning, so the English shape fits.
- The script layer is a layer on the steps, not a step. Each step keeps its English fields, and the script fields sit next to them.

The shape is its own block in `dashboard/lib/workbook-schema.ts`, with additions only. The Primary, Science and Math blocks stay byte-unchanged. The block runs from the line `export const ZHONGWEN_STEP_IDS` to the line `export type ZhongwenLesson`, and it stands after the Math block.

### The 13 steps

| No. | Step id | Kind | Script layer in the step | Answer reference |
|---|---|---|---|---|
| 1 | `before-you-read` | `opening` | A prompt, and a preview of 3 headwords as script tokens | none |
| 2 | `key-vocabulary` | `vocabulary` | Every headword of the lesson: a token, a short English gloss, a Thai gloss slot, and one note for each character with its radicals and stroke count | none |
| 3 | `read-the-article` | `reading` | 3 to 6 script lines (4 to 6 by style). Each line holds tokens, an English gloss line and a Thai gloss slot | none |
| 4 | `collect-vocabulary` | `write-in` | A copy box for each headword: the characters, their stroke counts, and a pinyin write line | none |
| 5 | `deep-reading-notes` | `notes` | 3 radical notes about the reading: which radical a character holds | `answer` of each note |
| 6 | `collect-sentences` | `write-in` | Copy boxes for 3 reading lines, named by line id | none |
| 7 | `comprehension-check` | `check` | 6 items with 3 options each. An item may hold script tokens | `answer_option_id` of each item |
| 8 | `short-answer` | `response` | One question, a frame, and a model answer. Printed as Guided Response | `model` answer |
| 9 | `vocabulary-practice` | `practice` | 8 items of 3 types: match a token to its English gloss, match a token to its pinyin, and write a character from its pinyin and gloss | `answer_choice_id` or `strokes` of each item |
| 10 | `sentence-practice` | `practice` | 4 order items and 3 completion items | `answer_order` or `answer_choice_id` of each item |
| 11 | `writing-practice` | `writing` | Write 2 lines from given tokens and a frame. Printed as Guided Writing | `model` lines |
| 12 | `language-questions` | `language` | 3 questions about tones, radicals and word order | `model_answer` of each question |
| 13 | `lesson-reflection` | `reflection` | 3 prompts | none |

The exact field names, types and counts are in the section "The package interface". They are part of this spec. The Red role does not choose them.

### The script layer

- **Token.** One token is one release word. It holds the word node id, the hanzi of the word, and its pinyin. The hanzi equals the `word` of the node. The pinyin equals the `pinyinTone` of the node, character for character (F9).
- **Script line.** A line holds one or more tokens, an optional closing punctuation mark, and a bilingual gloss. The English side of the gloss is the English gloss line. The Thai side is the Thai gloss slot. The closing mark is one of U+3002, U+FF0C, U+FF1F, U+FF01 and U+3001. The line pinyin is the pinyin of its tokens in order, and the line is not stored twice. The line holds no other character.
- **Alignment cell.** A word has as many pinyin syllables as hanzi (F10). The print puts each syllable above its hanzi in one cell. The cells of one word stay together.
- **Thai gloss slot.** The Thai gloss of a headword, of a script line and of any script item is a bilingual `th` field. It holds a slot marker `[TH: <hint>]` only. The hint has 2 to 8 English words. It names the role of the gloss. It holds no hanzi and no pinyin. Its English side is the English gloss.
- **English gloss.** The English gloss of a headword has 1 to 6 words. It is a short gloss for a child. It does not copy the release `translation`, which holds up to 15 words (F10).
- **Radical note.** A radical note holds the radical node id, the radical number, the variant flag and an English name of 1 to 4 words. A character note holds the character node id, the character, the stroke count and one radical note for each distinct radical edge of that character. The numbers, the flags and the stroke count must equal the snapshot (F9, F11). Rule ZI-8 defines the comparison. The print shows the radical number, the word `variant` when the flag is true, and the English name. It prints no radical glyph, because the release holds no verified mapping from a radical to a glyph (rule ZI-6).
- **HSK bands and tone audio.** The package holds no HSK band. A band is metadata only (F7). The package holds no audio key. Tone audio is out of scope (F4).
- **Pinyin form.** Pinyin follows the form of the snapshot: lower case, NFC, precomposed letters, one tone mark on a syllable with a tone, no mark on a neutral syllable, syllables of one word separated by one space. The package holds no tone digit, no combining mark and no U+0251. Tone sandhi is not applied: the printed pinyin is the citation form of the word.
- **Chinese in English fields.** An English field, and the English side of a bilingual field, holds no hanzi and no tone-marked letter. Chinese stands in script fields only. An instruction names a Chinese item by its number or by a script field next to it.

## The package interface

This section fixes the contract of the schema, the package, the release reader, the checker, the renderer and the print script. A Red role writes tests against these names. A Green role writes code to them. A role that needs another name stops and asks the orchestrator. The section holds names, types and paths. It holds no real value.

### ZI-1 Files and exports

| File | Status | Exports |
|---|---|---|
| `dashboard/lib/workbook-schema.ts` (the Zhongwen block) | edited, additions only | `ZHONGWEN_STEP_IDS`, `ZHONGWEN_STEP_KIND`, `ZhongwenStepId`, `ZhongwenStepKind`, `ZhongwenLocalIdSchema`, `ZhongwenNodeIdSchema`, `ZhongwenHanziSchema`, `ZhongwenWordHanziSchema`, `ZhongwenPinyinSchema`, `ZhongwenTokenSchema`, `ZhongwenScriptLineSchema`, `ZhongwenRadicalNoteSchema`, `ZhongwenCharNoteSchema`, `ZhongwenPictureSchema`, `ZhongwenLessonSchema`, `ZhongwenLesson`. The last line of the block is `export type ZhongwenLesson`. |
| `dashboard/lib/zhongwen/package.ts` | new | `ZHONGWEN_APPROVAL_PARTS`, `ZhongwenPackageSchema`, `ZhongwenPackage`, `ZhongwenPackageFileError`, `ZhongwenPackageFileErrorKind`, `readZhongwenPackageFile(file: string): unknown`, `loadZhongwenPackage(file: string): ZhongwenPackage`. The error kinds are `missing_file`, `bad_file`, `bad_json` and `bad_package`, as in the Math module. |
| `dashboard/lib/zhongwen/release.ts` | new | `ZhongwenRelease`, `ZhongwenReleaseError`, `loadZhongwenRelease(snapshotDir: string, shaList: string): ZhongwenRelease` (both arguments are required), `checkZhongwenNodeId(release: ZhongwenRelease, id: string): NodeIdCheck`, `radicalLinksOf(release: ZhongwenRelease, characterId: string): RadicalLink[]`. Rule ZI-14 defines the contract. `NodeIdCheck` is the type of the Science release module, used by import. |
| `dashboard/lib/zhongwen/checks.ts` | new | `ZHONGWEN_CHECK_IDS`, `ZHONGWEN_CODES`, `ZhongwenCheckRow`, `ZhongwenCheckReport`, `ZhongwenOrder`, `ZhongwenSlot`, `parseZhongwenOrder(text: string): ZhongwenOrder`, `runZhongwenChecks(raw: unknown, release: ZhongwenRelease, options?: { order?: ZhongwenOrder }): ZhongwenCheckReport`, `collectZhongwenSlots(raw: unknown): ZhongwenSlot[]`, `encodeZhongwenSlotsTsv(slots: ZhongwenSlot[]): string`, `ZhongwenUnsafeFieldError`. |
| `dashboard/scripts/check-zhongwen-package.ts` | new | The command line of section (b). It runs as `cd dashboard && npx tsx scripts/check-zhongwen-package.ts <arguments>`. It has no executable bit and no PATH entry. |
| `dashboard/lib/zhongwen/render.ts` | new | `ZHONGWEN_PAGE_SIZE` (`210mm 285mm`), `renderZhongwenLesson(lesson: ZhongwenLesson): Promise<string>`, `zhongwenDocumentTitle(pkg: ZhongwenPackage): string`, `renderZhongwenDocument(pkg: ZhongwenPackage): Promise<string>`. The renderer takes no snapshot and prints no radical glyph (rule ZI-6). |
| `dashboard/lib/zhongwen/styles.ts` | new | `getZhongwenStyles(): string` |
| `dashboard/lib/zhongwen/output-path.ts` | new | `checkZhongwenOutputPath(raw: string, repoRoot: string): OutputPathCheck`, `zhongwenRepoRoot(): string`. Both wrap the Science functions by import. |
| `dashboard/templates/partials/zhongwen/` | new folder, 18 files | `<id>.html` for each of the 13 step ids, and `shell.html`, `bilingual.html`, `picture.html`, `token.html`, `script-line.html`. No file ends in `.hbs`. |
| `dashboard/scripts/print/make-zhongwen-lesson-pdf.ts` | new | Exports `parsePrintArgs(argv)`, `sanitizeLessonHtml(html: string): string`, `runPrint(argv: string[], deps?: PrintDeps): Promise<number>` and `PrintDeps` (`{ renderPdf(htmlFile: string, pdfFile: string): Promise<number> }`, default: Chrome with the local Paged.js file). The command line is `make-zhongwen-lesson-pdf <package.json> --out <file.pdf> [--html-out <file.html>] [--dry-run]` and `--help`. It has no `--snapshot` option. Rule ZI-15 defines its behavior. |
| `dashboard/__tests__/section-order-print-rules.test.ts` | edited, one narrow change | The row PR1 also removes the folder `zhongwen` before it counts. Rule ZI-10 defines the change. |

`ZhongwenCheckRow` holds `id`, `status` (`pass`, `fail`, `warn` or `not-applicable`) and `details`, a list of `{ path, code }` items. `ZhongwenCheckReport` holds `rows`, `fails`, `warns`, `steps`, `unknown_ids`, `thai_chars` and `slots`. `ZhongwenOrder` is a map from a lesson number to the list of its headword ids. `ZhongwenSlot` holds `path`, `hint`, `en` and `answerReference` (a boolean). `ZHONGWEN_CODES` is the closed list of lower case codes that a detail may carry (rule ZI-15). A caller passes a validated lesson to the renderer. The print script validates the package with `loadZhongwenPackage` before it renders.

### ZI-2 Common types

- `ZhongwenLocalIdSchema`: a string that matches `^[a-z][a-z0-9-]{0,15}$`. A local id has no dot, so it never matches the node grammar.
- `ZhongwenNodeIdSchema`: a string that matches `^[a-z0-9-]+(\.[a-z0-9-]+)+$`. This is a grammar check only. It does not prove that a node exists (rule ZI-7).
- `ZhongwenHanziSchema`: a string of exactly 1 code point of the script range. The script range is the Unified block from its first to its last code point (the block bounds are 0x4E00 and 0x9FFF), or CJK Extension A (the bounds are 0x3400 and 0x4DBF). `ZhongwenWordHanziSchema` is 1 to 3 code points of the script range. The schema accepts the two ranges so that synthetic tests can use Extension A. The release holds no Extension A character (F10).
- `ZhongwenPinyinSchema`: an NFC string of lower case syllables separated by one space. A syllable holds the letters a to z, the letter u with umlaut, and the 24 precomposed tone letters of a, e, i, o, u and u with umlaut. It holds no digit, no combining mark, no U+0251, no upper case letter, no quote, no ampersand and no angle bracket. It holds at least 1 syllable.
- `ZhongwenTokenSchema`: a strict object `{ node, hanzi, pinyin }` with `node` a node id, `hanzi` a word hanzi string and `pinyin` a pinyin string. The number of syllables equals the number of code points of `hanzi`.
- `ZhongwenRadicalNoteSchema`: strict `{ node, number, variant, name }` with `node` a node id, `number` an integer from 1 to 214, `variant` a boolean and `name` an English text of 1 to 4 words.
- `ZhongwenCharNoteSchema`: strict `{ node, hanzi, strokes, radicals }` with `node` a node id, `hanzi` one script code point, `strokes` an integer from 1 to 16, and `radicals` a list of 1 to 2 radical notes.
- `ZhongwenScriptLineSchema`: strict `{ id, tokens, mark?, gloss }` with `id` a local id, `tokens` a list of 2 to 8 tokens (limits table ZI-12), `mark` one of the five closing marks, and `gloss` a bilingual field.
- `ZhongwenPictureSchema`: strict `{ slot_id, step, caption, forge_brief }` with `slot_id` a local id, `step` a step id, `caption` a bilingual field and `forge_brief` an English text. There is no `file` key.
- Every object is strict, at every depth. An unknown key fails. The order of the keys of an object has no effect on the result.
- **Markup is data.** The schema accepts the characters `<`, `>`, `&` and quotes in an English side, in a title and in a caption. The renderer escapes them (section (f)). The schema rejects them in pinyin and in hanzi, because the grammar of those types has no such character.

### ZI-3 Step fields

Every step holds `id`, `number`, `kind`, `title` (bilingual), `instruction` (bilingual) and `objectives` (a list of 1 or more node ids, never printed), and then the fields below. The checker rows `meta-agree`, `step-reuse` and `choice-sources` read the cross-step rules of ZI-13.

| Step | Fields |
|---|---|
| 1 `before-you-read` | `prompt` (bilingual); `preview` (exactly 3 tokens) |
| 2 `key-vocabulary` | `words`: a list of key words, one for each headword. A key word is `{ token, gloss, characters }` with `gloss` bilingual and `characters` a list of char notes, one for each hanzi of the token, in order. |
| 3 `read-the-article` | `lines`: 3 to 6 script lines |
| 4 `collect-vocabulary` | `boxes`: one copy box for each headword. A copy box is `{ id, token, strokes }` with `id` matching `^c[0-9]+$`, `token` a token and `strokes` a list of integers from 1 to 16, one for each hanzi of the token (the schema checks the length). |
| 5 `deep-reading-notes` | `notes`: exactly 3 reading notes. A note is `{ id, character, radical, question, answer }` with `id` a local id, `character` `{ node, hanzi }`, `radical` a radical note, `question` bilingual and `answer` bilingual. |
| 6 `collect-sentences` | `boxes`: exactly 3 line boxes `{ id, line_id }` with `id` and `line_id` local ids. |
| 7 `comprehension-check` | `items`: exactly 6 items `{ id, question, script?, options, answer_option_id }`. `question` is bilingual. `script` is a list of 1 to 3 tokens. `options` are exactly 3 `{ id, text }` with ids `a`, `b` and `c` and `text` bilingual. `answer_option_id` is one of `a`, `b` and `c`. |
| 8 `short-answer` | `question`, `frame`, `model`: all bilingual |
| 9 `vocabulary-practice` | `items`: exactly 8 items. The type is `match-gloss`, `match-pinyin` or `write-character`. Each item holds `id`, `type` and `token`. A `match-gloss` item holds 3 `choices` `{ id, text }` (text bilingual) and `answer_choice_id`. A `match-pinyin` item holds 3 `choices` `{ id, pinyin }` and `answer_choice_id`. A `write-character` item holds `strokes` (one integer from 1 to 16 for each hanzi of its token; the schema checks the length). Choice ids and `answer_choice_id` are local ids. |
| 10 `sentence-practice` | `order_items`: exactly 4 `{ id, tokens, answer_order }` with `tokens` 2 to 6 tokens in the printed order and `answer_order` a list of integers (the 1-based positions of the printed tokens, in the order of the correct sentence). `completion_items`: exactly 3 `{ id, before, after, choices, answer_choice_id }` with `before` and `after` lists of 0 to 4 tokens (together at least 1) and `choices` exactly 3 `{ id, token }`. |
| 11 `writing-practice` | `tokens` (3 to 6 tokens), `frame` (bilingual), `model` (exactly 2 script lines) |
| 12 `language-questions` | `questions`: exactly 3 `{ id, topic, question, script?, model_answer }` with `id` a local id, `topic` one of `tone`, `radical` and `word-order`, `question` bilingual, `script` a list of 1 to 3 tokens and `model_answer` bilingual. The three topics are all different. |
| 13 `lesson-reflection` | `prompts`: exactly 3 `{ id, prompt }` with `prompt` bilingual |

The item ids inside one step are unique local ids. The schema fixes the counts in this table.

### ZI-4 Lesson and package

- The lesson holds `lesson_shape` (`zhongwen-13`), `lesson_number` (an integer from 1 to 14), `lesson_title` (bilingual), `grade_band` (`p3-p4`), `headwords` (10 to 12 node ids, in the order of the order file), `steps` (the 13 steps as a fixed tuple in the order of the table) and `pictures` (exactly 3 pictures with unique slot ids). The schema also checks that step 2 holds one key word for each headword and that step 4 holds one box for each headword. The picture `step` is a step id.
- The package holds `version` (1), `meta`, `release`, `lesson` and `approval`. `meta` holds `book` (`zhongwen-book-1`), `lesson_number`, `title` (English text), `grade_band` and `release_label`. `release` holds `label` and `knowledge_space_sha256` (64 lower case hex characters). `approval` holds the parts `text`, `thai`, `pictures` and `lesson` of `ZHONGWEN_APPROVAL_PARTS`, each a status `draft` or `approved`, with the default `draft`.
- The answer references are: `answer` of a step 5 note, `answer_option_id` of a step 7 item, `model` of steps 8 and 11, `answer_choice_id` and `strokes` of a step 9 item, `answer_order` and `answer_choice_id` of a step 10 item, and `model_answer` of a step 12 question. The step 5 `radical` is a check field of the answer and is never printed. The student book prints none of them (rule ZI-6).
- The pictures hold a slot id, a step id, a bilingual caption and an English `forge_brief` (section (c)). The package holds no audio key and no paid media key.

### ZI-5 Slots

A slot is one bilingual object of the package, at any depth: a title, an instruction, a gloss, a caption, an option text and so on. The checker label `slots` counts every slot in every step and in the pictures. A slot whose path lies under a field named `answer`, `model` or `model_answer` is an answer-reference slot. The student book prints one marker `[TH:` for each slot that is not an answer-reference slot (the printable slots). A repeated print of a gloss in step 9 shows the English side only, so it adds no marker (rule ZI-6).

### ZI-6 Printable fields and the visible cell sequence

The student book prints only the fields of the table below. It prints no other field. It prints no `objectives`, no node id, no `headwords`, no `meta`, no `release`, no `approval`, no `lesson_shape`, no `forge_brief`, no local id except the picture slot id, no step 5 `radical` and no answer reference.

| Step | Printed fields |
|---|---|
| Lesson | `lesson_title`, the `grade_band` label, the 3 pictures (a placeholder box with the label `Picture <slot_id>` and the caption) |
| Every step | `title`, `instruction` |
| 1 | `prompt`, `preview` |
| 2 | each key word: `token`, `gloss`, and for each character note the hanzi, the stroke count, and each radical note as its number, the word `variant` when the flag is true, and its name |
| 3 | each line: `tokens`, `mark`, `gloss` |
| 4 | each box: the token hanzi, the `strokes` values, a write line for the pinyin |
| 5 | each note: `character`, `question` |
| 6 | each box: the tokens of the named line (a repeat of step 3) and write lines |
| 7 | each item: `question`, `script`, the option `text` of each option |
| 8 | `question`, `frame` |
| 9 | `match-gloss`: `token`, the choice `text`. `match-pinyin`: `token`, the choice `pinyin` as text. `write-character`: the token syllables, a write box for each hanzi, and the English side of the key word gloss of the token (no Thai marker) |
| 10 | order item: `tokens` in the listed order. Completion item: `before`, `after`, the choice tokens |
| 11 | `tokens`, `frame` |
| 12 | each question: `question`, `script` |
| 13 | each `prompt` |

The renderer prints no radical glyph. The release holds no verified mapping from a radical to a glyph, so the print shows the radical number, the word `variant` and the English name only.

The visible cell sequence of a package is the ordered list of the script cells that the student book prints. A cell has a kind, a syllable and a hanzi. The order is the step order, then the field order of the table above, then the list order. A token adds one cell for each hanzi, in order. The cell kind depends on the place:

| Place | Cell kind |
|---|---|
| Step 1 `preview`; step 2 key word token; step 3 line tokens; step 6 box (the tokens of the named line, a repeat); step 7 `script`; step 9 `match-gloss` token; step 10 order tokens, `before`, `after` and choice tokens; step 11 tokens; step 12 `script` | `full`: the syllable above the hanzi |
| Step 2 character note hanzi; step 4 box token; step 5 `character`; step 9 `match-pinyin` token | `hanzi-only`: the hanzi, with an empty pinyin line |
| Step 9 `write-character` token | `pinyin-only`: the syllable, with an empty write box in place of the hanzi |

A `match-pinyin` choice prints its pinyin as text and adds no cell. A step 6 box repeats the cells of the line that it names, so the sequence holds those cells twice (once in step 3 and once in step 6). The model lines of step 11 and every answer reference add no cell. An independent script computes the sequence from the package JSON (gate row `CELL_COMPARE`).

### ZI-7 Reference classes and node membership

- **Two classes.** A *local id* names an object inside the package: item ids, option ids, choice ids, box ids, line ids, note ids, question ids, prompt ids, picture slot ids, `line_id`, `answer_option_id` and `answer_choice_id`. A local id matches `ZhongwenLocalIdSchema`. A *release reference* names a node of the snapshot: every `node`, every entry of `objectives` and every entry of `headwords`. A release reference matches `ZhongwenNodeIdSchema` (grammar only) and then the membership row. A local id never takes the node grammar, and a node id never takes the local grammar.
- **Synthetic ids.** A synthetic id is `zhongwen.test.<name>` with `<name>` matching `[a-z0-9-]+`. The synthetic snapshot of a test holds the domain prefix `zhongwen.test`. A test that needs a grammar boundary (a longer id, an id with 5 segments) builds that id in memory from parts. No tracked file holds such an id as a literal.
- **Membership.** The checker row `unknown-ids` proves that each release reference is a node of the snapshot and that its kind is `skill` or `concept`. The release reader derives the domain prefix from the `domain` field of the nodes at run time (F20). The reader never holds a release literal.
- **Hanzi.** The schema accepts the script range of ZI-2. The checker row `hanzi-in-snapshot` accepts only a character node of the snapshot. A test that uses Extension A passes the schema, and passes the checker only with a synthetic snapshot that holds those characters. In production, a hanzi outside the 185 release characters fails the checker, also when the schema accepts it.
- **Test hanzi.** A tracked test file holds Extension A characters only. A test that needs a Unified-block code point builds it in memory from a hexadecimal number with `String.fromCodePoint`. No tracked file holds a Unified-block character as a literal.

### ZI-8 Radical notes against the snapshot

- A character has one radical link for each distinct radical node that reaches it by a `supports` edge. The raw `radicalKeys` list can repeat a key (F11), so the reader keeps distinct links only (`radicalLinksOf`).
- A link is one tuple `(node, number, variant)`. Two nodes can hold the same number with different variant flags (F9). They are two links.
- The row `radical-note-agrees` compares, for each character note, the set of tuples `(node, number, variant)` of its radical notes with the set of tuples of the distinct links of that character. The two sets are equal as sets of whole tuples, and the counts are equal (1 or 2). A comparison of the three components as separate sets does not pass: a swap of the variant flags of two notes keeps every separate set equal and fails the tuple comparison. The stroke count equals the character node. A duplicate raw key gives one note.
- Every character of a headword holds exactly one character note in step 2.
- Step 5: the `radical` of a note equals one tuple of the links of the note `character`. The row `step-reuse` checks it (rule ZI-13).

### ZI-9 Reading length

- A reading holds 3 to 6 lines. The schema fixes the range. The row `style-reading` warns when the reading holds fewer than 4 or more than 6 lines, or when a line holds fewer than 2 or more than 8 tokens.
- The step 6 boxes name 3 different lines of step 3 (row `line-refs`). A reading of exactly 3 lines gives each box one of the 3 lines. A reading of 4 to 6 lines lets the writer choose 3.
- Steps 7, 8 and 10 to 13 do not depend on the reading length. They keep their counts.
- A lesson that writes 3 lines logs `reading_lines: 3` and `reading_short: yes`. The content review reads that lesson with extra care for natural Chinese.
- A lesson that cannot make 3 lines from the words of the lessons 1 to N stops. It logs `reading_blocked: yes`. The orchestrator takes the default: write 3 lines that repeat tokens, log the repeats, and tell the PM in the closeout.

### ZI-10 The partials pin

The row PR1 of `dashboard/__tests__/section-order-print-rules.test.ts` removes the folders `science` and `math` before it pins 28 files (F19). The Red role of the renderer round adds one more removal: the folder `zhongwen`. The edit adds one predicate line, `!file.startsWith(` with the folder name `zhongwen` and the path separator, and it may change the comment above it. It keeps every existing predicate byte-equal. It keeps the numbers 28, 13, 13 and 2. It does not touch the rows PR2 and PR3, so the Zhongwen partials stay in the print rules scan. The edit is in the Red commit of the renderer round, before the first partial exists, and in no earlier commit. The gate row `PR1_NARROW_EDIT` checks it.

### ZI-11 Fields that every package holds

Every package holds the five keys of ZI-4. A lesson holds the keys of ZI-4 and no other key. The Thai side of every bilingual field comes first in the JSON (`th`, then `en`). A package holds no audio key and no paid media key.

### ZI-12 Limits table

One table fixes every list limit. The schema, the checker, the audits and the tests read this table. A role does not state a limit in another place.

| Item | Minimum | Maximum |
|---|---|---|
| Headwords of a lesson | 10 | 12 |
| Reading lines (step 3) | 3 | 6 (style: 4 to 6) |
| Tokens of a script line | 2 | 8 |
| Tokens of a `preview` | 3 | 3 |
| Tokens of an item or question `script` | 1 | 3 |
| Tokens of an order item | 2 | 6 |
| Tokens of `before` and of `after` | 0 | 4 each (together at least 1) |
| Tokens of the writing step | 3 | 6 |
| Model lines of step 11 | 2 | 2 |
| Radical notes of a character | 1 | 2 |
| Strokes of a character | 1 | 16 |
| Radical number | 1 | 214 |
| Hanzi of a word | 1 | 3 |
| Thai marker hint (schema, characters) | 1 | 80 |
| Thai marker hint (shape audit and style, words) | 2 | 8 |
| Key word gloss (words) | 1 | 6 |
| Radical name (words) | 1 | 4 |
| Sentence, instruction, choice (words, style) | 1 | 12, 10 and 6 |
| `forge_brief` | 1 sentence | 3 sentences of 12 words or fewer each |

### ZI-13 Reuse rules across steps

Each rule is a requirement for the writer and a check of the row that it names. A row ignores an item that it cannot read, and the row `schema` reports it (rule S-1 of section (b)).

1. **Preview.** The 3 tokens of step 1 name 3 different headwords (row `step-reuse`).
2. **Key words.** The key word `i` of step 2 names the headword `i` of the lesson. Its character note `j` names the character node `j` of that word in the snapshot, with the same hanzi (rows `step-reuse` and `radical-note-agrees`).
3. **Boxes of step 4.** The box `i` holds the same token as the key word `i` (node, hanzi and pinyin). Its `strokes` equal the strokes of the characters in the snapshot, in order (row `step-reuse`). The schema fixes the length of a `strokes` list: one integer for each hanzi of the token. A list of another length fails the schema, and `step-reuse` ignores it.
4. **Notes of step 5.** The `character` of each note is a character of a token of step 3. The three notes name three different characters. The `radical` of each note is one link tuple of its character (row `step-reuse`).
5. **Boxes of step 6.** The three `line_id` values name three different lines of step 3 (row `line-refs`).
6. **Step 9.** Each item `token` names a headword, and the 8 items name 8 different headwords. In a `match-gloss` item the correct choice `text.en` equals the key word gloss `en` of the token. The other two choices equal the gloss `en` of two other headwords of the lesson. The three texts are different. In a `match-pinyin` item the correct choice `pinyin` equals the token pinyin. The other two equal the pinyin of two other headwords. The three strings are different. The `strokes` of a `write-character` item equal the strokes of the token characters, in order (row `choice-sources` for the choices, row `step-reuse` for the strokes).
7. **Step 10.** Every token is a word of the lessons 1 to N. The three `choices` of a completion item are three different tokens (row `choice-sources`).
8. **Use of the headwords.** Each headword stands once in step 2 and at least once in the use set. The use set is the tokens of step 3, of step 10 (order tokens, `before` and `after`) and of step 11 (tokens and model lines). A copy box (step 4), a repeat box (step 6), a practice item (step 9), a preview and a `script` of step 7 or 12 do not count (row `headword-coverage`).
9. **Gloss source of a write item.** A `write-character` item has no gloss field. The printed gloss is the key word gloss of its token, English side only (rule ZI-6).

### ZI-14 The release reader

- **Pin list.** The file `shaList` holds exactly 4 lines. A line is 64 lower case hex characters, two spaces and a bare file name. The 4 names are the 4 files of the snapshot folder: the one file whose name ends in `-knowledge-space.json`, `id-map.json`, `MANIFEST.txt` and `source-notice.txt`. The reader never holds the full name of the knowledge space file.
- **Pin errors.** A missing list or a missing file gives `missing_file`. A malformed line, a duplicate name, a name that is not a bare name, a folder file that the list omits (incomplete), a listed name with no file, a count other than 4 and a hash that differs each give `bad_pin`. A caller always passes both arguments. The check script and the fixtures take the pin list from `--sha-list <file>`, and the default is the file `snapshot.sha256` next to the snapshot folder.
- **Labels.** The label of the knowledge space (`meta.label`) equals the `label` of the id map `meta` and the text of the line `label:` of the notice. A difference gives `label_mismatch`. A test of this error recomputes the pin list after it changes the label, so that the label is the only difference.
- **Manifest.** `MANIFEST.txt` holds three lines `sha256: <hex>`. Each equals the pinned hash of one of the three other files. A difference gives `bad_pin`.
- **Domain.** The reader reads `domain` from the field `domain` of every node. All nodes must agree, else `bad_data`. The reader never derives the domain from an id.
- **Graph errors (`bad_data`).** A duplicate node id, a node kind outside the five kinds, a node with `reviewStatus` other than `approved`, an edge with an unknown end, a word whose hanzi has no character node, a word whose syllable count differs from its hanzi count, and a `supports` edge set that differs from the characters of the word.
- **Returned tables.** `ZhongwenRelease` holds `label`, `knowledgeSha256`, `domain`, `words` (ascending `sourceId`), `characters`, `radicals`, `radicalLinks`, `prerequisites` and `idMapEntries`. A word holds `id`, `level` (1 or 2), `sourceId`, `hanzi`, `pinyinTone` and `characterIds` (one id for each hanzi of the word, in order). A character holds `id`, `hanzi`, `strokes` and `radicalKeys`. A radical holds `id`, `number`, `variant` and `sourceKey`. A link holds `radical`, `character`, `number` and `variant`, one for each distinct pair. A prerequisite holds `from` and `to`.
- **Ownership.** The reader returns a deep-frozen copy. It keeps no reference to the parsed JSON, and a caller cannot change the release.
- **Advisory data.** The reader and the checker read no `weight`, no `confidence`, no `derived` value, no HSK band and no `reviewStatus` as a decision input, except the `approved` test above. Two snapshots that differ only in those values give equal tables and equal reports.
- **Status words.** A row status is `pass`, `fail`, `warn` or `not-applicable`. A report result is `pass` or `fail`. These spellings are exact.

### ZI-15 Output, files and exit codes of the scripts

- **Safe output.** Every line that the check script writes to the standard output and the standard error holds labels, counts, base file names, safe path codes and codes of `ZHONGWEN_CODES`. A safe path code is the dotted path of keys and list indexes (for example `steps.2.lines.1.tokens.0.pinyin`). It holds no id value and no text. No line holds a node id, a hanzi, a pinyin string, a Thai character or a field value. This holds on every route. An error line is `error: <code>`.
- **Slot file.** The mode `--slots` needs `--slots-out <file>`. Without it the script exits 2 and prints only an `error:` line. It writes the file itself and prints only `slots: <n>` and `slots_file_sha256: <hex>`. No role redirects the output of the script into a file. The file is private and stays outside the repository (`checkZhongwenOutputPath`).
- **Slot file form.** One line for each slot: path, TAB, hint, TAB, English text, LF. The encoder replaces backslash, TAB, LF and CR in a field by `\\`, `\t`, `\n` and `\r`. This is reversible. A field that starts with `=`, `+`, `-` or `@` after the encoding makes the encoder throw `ZhongwenUnsafeFieldError`. The script then exits 1 with the code `unsafe_field` and writes no file. A package with a Thai code point exits 1 and writes no file.
- **Atomic write.** The script writes a temporary file in the folder of the destination and renames it. On any failure it removes the temporary file and leaves an existing destination unchanged. An unwritable folder exits 2.
- **Exit codes.** The check script exits 0 on a pass, 1 when a row fails or a field is unsafe, and 2 on a usage error, a missing or bad file, a JSON value that is not an object, or any `ZhongwenReleaseError`. The print script exits 0 on success, 1 on a render failure and 2 on a usage, file, package or path error.
- **Print script behavior.** (1) It loads the package with `loadZhongwenPackage`. (2) `--out` and `--html-out` pass `checkZhongwenOutputPath`: outside the repository, resolved through links and `..`, not a folder. (3) The package file, `--out` and `--html-out` resolve to three different files, else exit 2. (4) `--dry-run` runs steps 1 to 3, prints `result: dry-run` and writes nothing. (5) It builds the HTML with `sanitizeLessonHtml(await renderZhongwenDocument(pkg))` and writes it to a private temporary folder. It never launches a browser in a dry run. (6) It renders with the local Paged.js file from `node_modules`. The sanitized HTML holds no external script, link, import or URL. (7) After a successful render it copies the exact HTML bytes to `--html-out` when that option is set, and prints `html_sha256: <hex>`. (8) It removes the temporary folder in every case. On a render failure it exits 1 and leaves no partial `--out` and no `--html-out`. (9) It never changes the package file or any input. (10) `--help` prints the usage and exits 0.

### Style defaults

Lesson 1 fixes the style of the book. The lesson log lists each style row that warns, by row id and step number, with one note for each. The four style rows are `style-key-vocabulary`, `style-reading`, `style-counts` and `style-english`.

- `style-key-vocabulary`: exactly the headwords of the lesson, 10 to 12.
- `style-reading`: 4 to 6 script lines of 2 to 8 tokens (rule ZI-9).
- `style-counts`: 8 vocabulary items split 3, 3 and 2 by type. The schema fixes the other counts (ZI-3). This row warns on the type split only.
- `style-english`: English limits at P3 level (ZI-12). A sentence has 12 words or fewer, an instruction 10 words or fewer, a choice 6 words or fewer, a headword gloss 1 to 6 words, a hint 2 to 8 words. The text uses the present simple, no passive and no idiom. Script fields are not words for these limits.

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
- A real node id never enters a tracked file. Synthetic ids use the grammar `zhongwen.test.<name>` only (rule ZI-7). The code reads the domain prefix from the snapshot at run time, so no tracked file holds the release domain prefix.

## The 14 lessons and the word order

The order is derived by script from the snapshot. No role orders the words by hand.

1. **Words and levels.** The words are the 153 `skill` nodes. Level 1 holds 83 and level 2 holds 70 (F7). All level 1 words come before all level 2 words.
2. **Split rule.** Level 1 fills lessons 1 to 7. Level 2 fills lessons 8 to 14. The size of each lesson comes from the function `split(n, k)`: `n` words go to `k` lessons, the first `n mod k` lessons hold `floor(n / k) + 1` words, and the others hold `floor(n / k)`. The function needs `n` of `k` or more, else the script exits 2. For the release, `split(83, 7)` gives 12, 12, 12, 12, 12, 12, 11 and `split(70, 7)` gives 10 for each lesson. The sum is 72 + 11 + 70 = 153. The level boundary falls between lessons 7 and 8, which is also the boundary of the two content reviews.
3. **Radical edges, first-come.** The radical set of a word is the set of radical nodes that reach it through its character nodes (radical, then character, then word; F11). Inside a level, the words are taken in ascending `sourceId`, which is the release order. A lesson is built in turn:
   1. The seed is the first unassigned word.
   2. Repeat until the lesson is full: take the first unassigned word, in ascending `sourceId`, whose radical set meets the radical set of the lesson so far. Add it, and add its radicals to the lesson set.
   3. When no unassigned word meets the lesson set, take the first unassigned word, and add its radicals to the lesson set in the same way.
4. **Exactly once.** Every word appears in exactly one lesson as a headword. No word stands in two lessons. The sum of the lesson sizes is 153. The shortfall is 0.
5. **Prerequisite edges.** The `prerequisite_for` edges are advisory (F11). The order rule does not read them. The pre-flight records the count of edges that run against the order, and the count must be 0.
6. **Determinism.** Two runs of the rule on the same snapshot give the same file. The pre-flight compares the sha256 of the two outputs.
7. **The order file.** The file is `~/Desktop/handoff/zhongwen-b1/topics/word-order.txt`. It holds one line for each lesson, in ascending lesson number, with LF line ends and no blank line. A line is the lesson number, one TAB, and the headword ids separated by one space. The file is ASCII and stays outside the repository.
8. **The topic list.** The file is `~/Desktop/handoff/zhongwen-b1/topics/lessons-1-14.tsv`. It holds a header line `lesson`, `size`, `radicals`, `topic`, `reading_idea` (TAB separated) and one row for each lesson. The pre-flight writes the columns 1 to 3 and leaves the columns 4 and 5 empty. The pre-flight has two modes. The mode `generate` runs once and writes the order file and the topic list. It refuses to replace an existing order file unless `--replace` and a reason are given. The mode `validate` is read only. It recomputes the order, compares it with the file, checks the columns 1 to 3 against the computed values (a stale row fails), and leaves the columns 4 and 5 byte-equal. No run overwrites a populated topic, and a new generate never replaces a failed order before a validate run recorded the failure. Each lesson task fills the columns 4 and 5 of its own row only. The topic check passes when the populated topics are unique (compared in lower case), when no populated topic is empty text, and, at a phase verification, when every lesson up to the phase end holds a topic.
9. **Reading words.** A token of a reading, a sentence or a writing item may name a word of the lessons 1 to N only, where N is the lesson number. A word of a later lesson fails the check `no-forward-word`. Rule ZI-9 handles a reading that is too short.
10. **The folder check.** The check `INDICATOR_ORDER` takes `--expected-last N`. The package folder must hold exactly the files `z01.json` to `zNN.json`, with no missing file, no extra file and no other name. The lesson number in the meta of each file equals the number in its file name. A lesson task uses N equal to its lesson number. The verification of Phase 2 uses 7, and Phase 3, Phase 4 and the final acceptance use 14. In an opening of Phase E, N is the current folder endpoint (section "Endpoint, printed subset and interrupted lesson").

## The publication rule

Option A is in force, as in the P4 cards.

- **Public and tracked:** code, schema, checker, renderer, print scripts, tests and synthetic fixtures. Fixtures use the grammar `zhongwen.test.<name>` for ids. Fixture hanzi come from the block of CJK Extension A, which holds no release character (F10). No tracked file holds a real word, a real node id or a lesson text.
- **Internal and never tracked:** the packages, the slot lists, the topic list, the word order file, the snapshot, the PDFs, the page images, the retained HTML and the Chinese check file. They live in `~/Desktop/handoff/zhongwen-b1/` with the sub-folders `package/`, `slots/`, `topics/`, `pdf/` and `chinese-check/`. The PM keeps `snapshot/` there. Scratch files live in `~/.cache/zhongwen-b1-<kind>/<run_id>/`.
- **Prohibited tracked assets.** No tracked path matches a package file (`z` and two digits, `.json`), a PDF, a page image, the order file, the topic list, the slot list, the Chinese check file or a file of the snapshot. `PUSH_SCAN` checks the path list of every outgoing commit.
- **Logs** hold labels, counts, hashes, lesson numbers, step names, item numbers and file paths. They hold no lesson text, no hanzi, no pinyin word and no node id.

### Push rules (PG)

- **PG-1.** A role on a non-Claude route never pushes. Its commits wait for a Claude role.
- **PG-2.** Before each push, a Claude role runs `PUSH_SCAN`. The scan covers the staged blobs and every outgoing commit one by one: the added lines, the paths (a renamed path included) and the message. A clean net diff does not pass a hit in an intermediate commit.
- **PG-3.** The scan applies: the token rule ZP-1 (H1 to H4 and the neutral list rule H3b); the node ids and their escaped forms; the Thai code points and the Thai escapes of the added lines; the copied English from the real packages (a run of 6 or more words, and a whole value of any length: a title, a caption, a short field, a hanzi string, a pinyin string, a gloss); and the prohibited tracked assets.
- **PG-4.** The scan roots are the product list, the card folder, the run folder, the memory files, the board file and, after the move, the archived folder. All roots are scanned again after the archive move.
- **PG-5.** A match that the role cannot classify is ambiguous. The scan exits 3 with `needs_clearance`. The Claude role reads the place, writes `clearance: <path>:<line>` with its reason in the log, and decides. An open ambiguity blocks the push.
- **PG-6.** The first push of a card commit that holds a package-derived label happens only after the snapshot pin task loaded the real lists (`lists_loaded: yes`, every count above 0). An empty list gives exit 2 and never `pass`. The commits of the card setup (the review result commits and the two revision commits) were scanned with the real lists in memory by the Build role of run 11259 before its pushes.
- **PG-7.** After a rebase or a rejected push, the role scans the new outgoing range again. The push log holds `scanned_head`, equal to `git rev-parse HEAD` at the time of the push, and `outgoing_shas_scanned`. A stale `scanned_head` fails the gate.
- **PG-8.** On a rejected push, the role runs `git pull --rebase`, applies PG-7 and pushes again. It never uses a force push, an amend or a reset.

### The token rule for release forms (rule ZP-1)

A substring search finds false matches. A short pinyin string such as a one-syllable neutral word equals a part of ordinary English. The spec review found four such false matches in all four card files. The leak scan uses these rules instead:

1. **Text.** The scan reads the text of a file in NFC. It reads each commit message and each staged or outgoing diff in the same way.
2. **Hanzi (H1).** The release characters are the 185 character nodes. A file holds a hit when it holds one of those code points. The scan counts distinct code points for each file. The pass value is 0.
3. **Pinyin with a tone mark (H2).** A token is a maximal run of letters and combining marks. A release form of this class is a `pinyinTone` string that holds a tone-marked letter (147 forms). A file holds a hit when 1 to 3 consecutive tokens, joined by one space or a line break, equal a form. The match is on whole tokens and in lower case. The scan counts distinct forms for each file. The pass value is 0.
4. **Neutral ASCII forms (H3).** A release form with no tone-marked letter (4 forms) equals ordinary English letters. The scan does not match one such form in tracked files. **Neutral list (H3b):** a line, or a segment between commas, in which every token is one of the 4 forms and at least 2 tokens stand, is a list. The scan counts one hit for each distinct form in a list. The package scans of `LOG_COPY_SCAN` and `SCRIPT_AUDIT` cover the neutral forms by whole value.
5. **Escaped forms (H4).** The scan decodes the forms `\uXXXX`, `\u{X...}`, `&#xXXXX;`, `&#NNNN;` and `U+XXXX` before it applies H1. An escaped release character is a hit. An escaped Extension A character is not. One exemption: a `U+` form that is an end point of a stated range of at least 256 code points (`U+X to U+Y`) names a block bound and is not decoded. A single `U+` form outside such a range is decoded.
6. **Counts.** The log holds `real_hanzi_distinct_hits`, `pinyin_tone_distinct_hits`, `neutral_list_distinct_hits`, `escaped_hits` and `neutral_forms_not_matched`. Each hit count is 0.
7. **No phrase list.** The scan does not search for a word list as such. A list of release forms gives one hit for each distinct form.
8. **No self-trigger.** A gate row, a control or a test names a forbidden example by its class, never by its literal. The role builds the example at run time in a scratch folder outside the repository, from parts, and deletes it. A tracked file never holds a literal that its own scan flags.
9. **Historical provenance.** Two literals of the shape `zhongwen.<segment>.<segment>` with a first segment other than `test` entered the history in the commit 0c9550603ce52e24148ecccc60f1d36cb0ef2f98, one in `plan.md` and one in `test-strategy.md`. The leak scan accepts a hit only when its commit, its path and the sha256 of its line equal one of the two entries of the plan row `RELEASE_LEAK_CHECK`. It reports them as `historical_known_matches: 2`, apart from the pass count. A new literal in any later commit, or the same line text in another commit or path, is a hit.

## The Thai rule

- A role that opens the snapshot, a package, a slot list, a PDF, a page image, a retained HTML file or the Chinese check file runs on a Claude route.
- A non-Claude role never opens those files. A non-Claude role that opens a week file or a Thai-bearing file runs its Thai filter first. A non-Claude role never opens `dashboard/templates/primary_template.html` or a Primary lesson.
- Every file that this card writes holds 0 Thai code points. This includes test fixtures and control files in the repository.
- **Negative Thai fixtures.** A test that needs a Thai code point builds it in memory from a code point number (a hexadecimal number in the range of the Thai block, passed to `String.fromCodePoint`) in the fixture helper `thaiText`. A control file outside the repository may hold a Thai code point as a JSON unicode escape, which is ASCII. No tracked file holds a literal Thai character or a Thai escape sequence that a role added.
- **Escapes.** `THAI_GREP` scans the added lines of each commit and every new test file for the escape forms of ZP-1 item 5 applied to the Thai block. It does not scan unchanged lines, so the existing expression of the schema file stays. An escaped negative control proves the scan (test-strategy section 3.9).
- **Output of the helper scripts.** The audit scripts print labels, counts, file names and line numbers on the standard output and the standard error. They never print a hanzi, a pinyin word, a node id or a Thai character. The token filler writes its token JSON to the file named by `--out` (a scratch path outside the repository) and prints labels only.
- **Real lists.** Only a Claude role loads the real hanzi, pinyin and id lists. A non-Claude role runs the leak scans with a synthetic list and records `real_lists: not_run (non-Claude route)`.
- No role writes Thai text. The Thai field of every package holds a slot marker. The Thai fill is Daniel's own later task. It is not a gate of this card.

## Routes and independence

- **RT-1 Picks.** The orchestrator takes the exact route that `ra-quota pick <role>` prints. It never names a route by hand. It puts the `run_id` of the pick into the brief of the role. A pick with no route means that the step waits. No task uses a fallback route. The picks are: `red` for Red; `green` for a product Green role and for every other writing or recording task; `review-a` and `review-c` for the code reviews; `review-b` for the strategy review, the content reviews and the look checks of a reprint; `spec-review`; `final-acceptance`.
- **RT-2 Role classes.** A *product author* writes a tracked product file: a Red or Green role of a round, a review fix or an opening. A *script author* writes a tracked card file or a scratch script of the card: the base, look rules, audit script, memory and reconcile tasks. A *real-data role* opens real data: the snapshot pin, order, probe, lesson, content review, content fix, reprint, verification, dated check, hand-off, final acceptance, closeout and archive tasks. An *audit role* writes a result file only: the spec review, the strategy review, Review A, Review C, the content reviews and the final acceptance.
- **RT-3 Claude is excluded from authors.** Every pick for a product author or a script author runs with `--not-family claude`. A Green pick also runs with `--not-family` for the family of the Red role of its round (the `route:` line of the Red log).
- **RT-4 Code reviews.** A Review A pick and a Review C pick run with `--not-family claude` and with `--not-family` for the family of every product author and script author that the role logs name. The Review C pick also excludes the family of Review A, so Review A and Review C differ. Review A also differs from the Claude content reviews, because its pick excludes Claude. No role reviews code that its own family wrote.
- **RT-5 Final acceptance.** It runs on a Claude route because it opens real data. Its family differs from every product author, script author, Review A and Review C family. This holds by RT-3 and RT-4, because those roles exclude Claude. Its run id differs from the run id of every other role of the card: no writer, no fixer, no content reviewer and no verifier. A Claude verification task records labels. It is not an independent acceptance. It never replaces a content review or the final acceptance.
- **RT-6 Real data.** A real-data role runs on a Claude route: the pick runs with `--not-family` for every non-Claude family.
- **RT-7 Quota.** The Claude 7-day quota is near its limit until 2026-12-15 15:00. Tasks that open no real data take another family and run first. A Claude-only task waits for a route. The schedule budgets those waits apart (plan section "Schedule").
- **RT-8 Role logs.** The first four lines of each role log are `route: <provider/model#effort>`, `run_id: <n>`, `role: <class>` and `round: <name or none>`. The family of a route is its provider part, with `claude-agent` and `anthropic` both read as `claude`.
- **RT-9 Check.** The gate row `ROUTE_GUARD` reads those lines of every role log and records `route_history_ok: yes`. It fails on a missing line, on two different values of one line, on a Claude product author or script author, on a Green family equal to its Red family, on a Review A family equal to an author family, on a Review A family equal to the Review C family, and on a final acceptance family or run id equal to another role. Controls RT1 to RT11 of the test strategy prove it.
- **RT-10 Spec review and strategy review.** They run on a family other than the author of the card (`ra-quota pick spec-review` and `ra-quota pick review-b`, each with `--not-family claude`). They read the card files only.

## The Chinese check marks

- The Chinese check is a check by the contracted Chinese speakers of the hanzi, the pinyin and the tones (F5). It is not a gate of Daniel, and no task of this card waits on it.
- **Chinese line units.** A Chinese line is one unit of the table below. The audit script `script_audit.py` selects the units from the package JSON in package order (step order, then field order, then list order). A unit with no token is not a line.

| Unit | Local key | Hanzi and pinyin | Gloss source |
|---|---|---|---|
| Step 1 `preview` | `before-you-read:preview` | the 3 tokens | none |
| Step 2 key word | `key-vocabulary:w<NN>` (the word position, 2 digits) | the token | the key word gloss `en` |
| Step 3 line | `read-the-article:<line id>` | the tokens and the mark | the line gloss `en` |
| Step 4 box | `collect-vocabulary:<box id>` | the token | the key word gloss of the same headword |
| Step 5 note | `deep-reading-notes:<note id>` | the `character` | the note `question.en` |
| Step 7 item with `script` | `comprehension-check:<item id>` | the `script` tokens | the item `question.en` |
| Step 9 item | `vocabulary-practice:<item id>` | the `token` | the key word gloss of the token |
| Step 10 order item | `sentence-practice:<item id>` | the tokens in the order of `answer_order` | none |
| Step 10 completion item | `sentence-practice:<item id>` | `before`, the correct choice token, `after` | none |
| Step 11 tokens | `writing-practice:tokens` | the tokens | none |
| Step 11 model line | `writing-practice:<line id>` | the tokens and the mark | the line gloss `en` |
| Step 12 question with `script` | `language-questions:<question id>` | the `script` tokens | the question `en` |

- **The two lists.** Each lesson log holds `chinese_check_lines: <n>` and `chinese_line_ids: <list>`. The list holds the local keys of the table in package order. A local key is never a node id. The count equals the length of the list. After each fix, the audit runs again and the log holds the count and the list from the current package, with `package_sha256: <hash>` on its own line. The gate row `CHINESE_MARKS` compares the ordered list with the list of the independent audit run on the current package hash. A list from an older package fails, also when the count is equal.
- **The hand-off file.** At the end, one file is written outside the repository: `~/Desktop/handoff/zhongwen-b1/chinese-check/zhongwen-book1-chinese-lines.tsv`. It holds a header line `lesson`, `step`, `line`, `hanzi`, `pinyin`, `gloss` (TAB separated) and one row for each Chinese line, in lesson order and then package order. The hanzi column joins the token hanzi with no separator and adds the closing mark. The pinyin column joins the token pinyin with one space. The gloss column holds the English gloss of the table, or `-` when the unit has no gloss source. The encoding is the one of ZI-15 (TAB, LF, CR and backslash escaped). The file holds no Thai and no node id. The closeout reports its path to the PM.
- **Exact check.** The final acceptance recomputes every row from the 14 packages with its own scratch script. It compares the rows one by one and the sha256 of the file. The row count of the file equals the sum of the last `chinese_check_lines` of the 14 lesson logs, and each of those equals the audit line of its lesson.

## Functional requirements

### (a) The lesson shape in the schema

- The schema holds the Zhongwen block of the sections "The lesson shape" and "The package interface". Primary, Science and Math lessons do not parse as a Zhongwen lesson, and a Zhongwen lesson parses as none of them.
- The lesson holds exactly 13 steps in the fixed order, the kinds of the table, and 1 or more tags in each step.
- A Zhongwen lesson with a wrong step order, a missing step, a missing answer reference, a Thai character in an English field, a Thai side that is neither a slot marker nor Thai text, a hanzi in an English field, a token with no node id, a hanzi outside the script range, a list below its minimum or above its maximum (the limits table ZI-12), an unknown key at any depth, or a reading of fewer than 3 or more than 6 lines fails the schema.
- The schema changes no line outside the Zhongwen block (`SCHEMA_DIFF_GUARD`).

### (b) The package checker

The checker is `dashboard/scripts/check-zhongwen-package.ts` with the library `dashboard/lib/zhongwen/checks.ts`. It has one fixed list of row ids, `ZHONGWEN_CHECK_IDS`. Every row reads the raw JSON, not the parsed value. The rows before the `style-` rows can fail. The `style-` rows only warn.

| Row | What it checks |
|---|---|
| `schema` | The package parses with the package schema. |
| `meta-agree` | `lesson_number`, `grade_band` and the title of the meta equal those of the lesson. |
| `release-pin` | `release.label`, `meta.release_label` and `release.knowledge_space_sha256` equal the label and the digest of the snapshot. |
| `unknown-ids` | Every release reference of the package is a node of the snapshot, and its kind is `skill` or `concept` (rule ZI-7). |
| `headwords-match-order` | With `--order <file>`: the headwords of the lesson equal its line of the order file, in order. |
| `thai-chars` | The package holds 0 Thai code points. |
| `th-slots` | Every Thai side is a slot marker `[TH: <hint>]` with a hint of 1 to 80 characters. |
| `hanzi-in-snapshot` | Every hanzi of a token and of a note field (`character.hanzi`, the char note `hanzi`) is a character node of the snapshot. A hanzi in another field is left to `schema` and `script-in-english-field`. |
| `token-matches-node` | The hanzi of a token equals the `word` of its node. The pinyin of a token equals the `pinyinTone` of its node, character for character. A token whose node is not a `skill` node of the snapshot is left to `unknown-ids`. |
| `pinyin-form` | Every pinyin string (a token and a `match-pinyin` choice) is NFC, lower case, with one tone mark at most for each syllable, no digit, no combining mark, and one space between syllables. |
| `pinyin-length` | In every token, the number of syllables equals the number of hanzi. A syllable is a maximal run of non-space characters. |
| `script-in-english-field` | No English field and no English side holds a hanzi or a tone-marked letter. |
| `radical-note-agrees` | Rule ZI-8. |
| `no-forward-word` | With `--order`: every token names a word of the lessons 1 to N only. |
| `headword-coverage` | Rule ZI-13 item 8: every headword stands once in step 2 and at least once in the use set. |
| `line-refs` | The three `line_id` values of step 6 name three different lines of step 3. |
| `answer-refs` | Every graded item holds its answer reference. `answer_choice_id` names a choice of its item. `answer_order` is a permutation of 1 to the token count. |
| `step-reuse` | Rule ZI-13 items 1 to 4 and the stroke values of items 3 and 6. |
| `choice-sources` | Rule ZI-13 items 6 and 7 for the choices. |
| `style-key-vocabulary`, `style-reading`, `style-counts`, `style-english` | The style defaults of the section "Style defaults". They warn. |

**Rules for the failing sets.**

- **S-1 Unreadable items.** A row ignores an item that lacks a field that the row reads, or holds a wrong primitive type there. The row `schema` reports that item. A malformed item therefore fails `schema` only, except where the table below lists more rows. A row that counts items (`headword-coverage`, `line-refs`) skips an unreadable item and counts the readable ones. The fixture of a control for a malformed item keeps every counted fact true in other readable items, so that only `schema` fails.
- **S-2 Style rows.** A style row reads the raw JSON and warns for any item that it can read, also when `schema` fails.
- **S-3 One owner.** A row compares only the fields that it owns. The count of a list is owned by `schema`. The values of a list are owned by the checker row of the rule.
- **S-4 Exact sets.** A control for a defect lists the failing rows and the warning rows as two literal sets. The test asserts equality of both sets, so a control that fails or warns in an extra row fails the test.
- **S-5 Script labels.** The labels of `SCRIPT_AUDIT` (`hanzi_not_in_snapshot` and so on) are not checker rows. Test-strategy section 3.3 maps each script label to the checker rows that the real checker gives for the same control (`CONTROL_FIDELITY`).

**The failing sets.** The table is the complete list of single raw defects that the controls and the mutants use. A defect that is not in the table fails exactly the row that owns it. Each defect starts from the good package. A token defect sits in a token of step 3 unless the row names another place. The fixture keeps every other rule true.

| Id | Single raw defect (all else valid) | Failing rows | Warning rows |
|---|---|---|---|
| OV1 | A digit, a combining mark, U+0251, an upper case letter or a double space in a token pinyin | `schema`, `pinyin-form`, `token-matches-node` | none |
| OV2 | The same defects in a `match-pinyin` distractor pinyin | `schema`, `pinyin-form`, `choice-sources` | none |
| OV3 | A token pinyin with another valid tone, equal syllable count | `token-matches-node` | none |
| OV4 | A token pinyin with one syllable fewer | `schema`, `pinyin-length`, `token-matches-node` | none |
| OV5 | A token hanzi that differs from its node, the new hanzi is a snapshot character | `token-matches-node` | none |
| OV6 | The same, the new hanzi is in the script range and not in the snapshot | `token-matches-node`, `hanzi-in-snapshot` | none |
| OV7 | A token hanzi that is a Latin letter | `schema`, `token-matches-node` | none |
| OV8 | A node id outside the node grammar (an upper case letter) | `schema`, `unknown-ids` | none |
| OV9 | A grammar-valid node id that the snapshot does not hold | `unknown-ids` | none |
| OV10 | A node id of a snapshot node of kind `standard` | `unknown-ids` | none |
| OV11 | A token that lacks `node`, `hanzi` or `pinyin` | `schema` | none |
| OV12 | An unknown key in any object | `schema` | none |
| OV13 | A Thai code point in an English side | `schema`, `thai-chars` | none |
| OV14 | Thai text (built in memory) on a Thai side | `th-slots`, `thai-chars` | none |
| OV15 | A Thai side of plain English | `schema`, `th-slots` | none |
| OV16 | A marker with a hint of 81 characters | `schema`, `th-slots` | none |
| OV17 | A hanzi or a tone-marked letter in an English side | `schema`, `script-in-english-field` | none |
| OV18 | A bilingual object that lacks `th` or `en` | `schema` | none |
| OV19 | A missing answer reference key | `schema`, `answer-refs` | none |
| OV20 | An `answer_choice_id` that is a local id and names no choice | `answer-refs` | none |
| OV21 | An `answer_order` that is not a permutation | `answer-refs` | none |
| OV22 | Step 6 with 2 boxes or with 4 boxes | `schema`, `line-refs` | none |
| OV23 | Step 6 with 3 boxes, a repeated or unknown `line_id` | `line-refs` | none |
| OV24 | A reading of exactly 3 lines | none | `style-reading` |
| OV25 | A reading of 2 lines | `schema`, `line-refs` | `style-reading` |
| OV26 | A reading of 7 lines | `schema` | `style-reading` |
| OV27 | A script line of 1 token, or of 9 tokens | `schema` | `style-reading` |
| OV28 | A style defect only: a 13-word sentence, a 7-word gloss, a 4, 2, 2 type split | none | the style row of the defect |
| OV29 | A radical note with another number, variant flag, node or stroke count, in range | `radical-note-agrees` | none |
| OV30 | A character with 3 radical notes, or with 0 | `schema`, `radical-note-agrees` | none |
| OV31 | A step 5 note whose `radical` is not a link of its `character` | `step-reuse` | none |
| OV32 | A token of a later lesson, with `--order` | `no-forward-word` | none |
| OV33 | The last key word removed from step 2, so a headword has no key word and its characters have no notes | `schema`, `headword-coverage`, `radical-note-agrees` | none |
| OV34 | A headword that stands in step 2 and only in a copy box, never in the use set | `headword-coverage` | none |
| OV35 | A key word that names another headword than its position, or a preview token that is no headword | `step-reuse` | none |
| OV36 | A step 4 box token that differs from its key word token | `step-reuse` | none |
| OV37 | A step 4 box `strokes` value that differs from the snapshot, equal length | `step-reuse` | none |
| OV38 | A `strokes` list of another length than its token | `schema` | none |
| OV39 | A `match-gloss` correct choice that differs from the key word gloss, or two equal choice texts | `choice-sources` | none |
| OV40 | A `meta.lesson_number` that differs from the lesson number | `meta-agree` | none |
| OV41 | A wrong release label or digest | `release-pin` | none |
| OV42 | A headword set that differs from the order line, with `--order` | `headwords-match-order` | none |
| OV43 | Step 12 with two equal topics | `schema` | none |

**Codes.** `ZHONGWEN_CODES` is this closed list: `missing_key`, `bad_type`, `unknown_key`, `out_of_range`, `bad_grammar`, `not_in_snapshot`, `kind_not_allowed`, `mismatch`, `forward_word`, `not_marker`, `thai_char`, `script_in_english`, `bad_pinyin_form`, `length_mismatch`, `bad_reference`, `not_permutation`, `repeated`, `missing`, `extra`, `renamed`, `unsafe_field`, `too_few`, `too_many` and `style`. A detail holds a safe path code and one code (rule ZI-15).

**Modes.** The check call is `<package> --snapshot <dir> [--sha-list <file>] [--order <file>]`. The slots call is `<package> --slots --slots-out <file>` (rule ZI-15). The two folder modes are `--order-check` and `--coverage`. Both take `--packages <dir> --order <file> --snapshot <dir> [--sha-list <file>] --expected-last N`. A folder call without `--expected-last` exits 2.

**Folder modes.** `--order-check` follows rule 10 of the section "The 14 lessons and the word order". `--coverage` compares the union of the headwords of all packages directly with the set of `skill` nodes of the snapshot. It never trusts the order file for the word set. It prints `words_total` (from the snapshot), `words_covered`, `words_in_two_packages` and `words_missing`. A word that no package holds fails, also when the order file omits it too.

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
- **Fonts.** The hanzi font is a CJK sans font in the SC cut, set with `lang="zh-Hans"`. The pinyin font has every tone-marked letter of F10 and the letter u with umlaut family. The probe chooses both families.
- **Sizes.** Hanzi in a script line are at least 20 pt. Pinyin above a hanzi is at least 14 pt. Hanzi in a copy box are at least 28 pt. Evidence of size: the CSS test of the renderer (cascade method) and, in the compile, the box heights of the words in the `pdftotext -bbox-layout` record (a hanzi word box is at least 20 pt high and a pinyin word box at least 14 pt high). Evidence of language: every hanzi container of the retained HTML holds `lang="zh-Hans"`, and the document root holds a language attribute.
- **PDF/X-1a.** The final file holds no Type 3 font. Section (g) defines two accepted forms. In form A, the final file holds embedded non-Type-3 fonts, and the text of the final PDF is the proof. In form B, the Chrome PDF holds Type 3 fonts, the final file holds no font because `make-pdfx.ts` drew the text as outlines, and the Chrome PDF text is the proof.
- **Print commands.** The conversion is `cd dashboard && npx tsx scripts/print/make-pdfx.ts <chrome.pdf> --out <final.pdf>`. The check is `cd dashboard && npx tsx scripts/print/make-pdfx.ts <final.pdf> --check`. No script of this card runs as a bare path.
- **Local pagination.** The lesson page makes no external request. The print script removes the remote Paged.js script that the shared wrapper adds, and it loads the polyfill from `node_modules`. The sanitized HTML holds no `http:` or `https:` URL in a script, a link, an import or a `url()`, and no protocol-relative URL (`sanitizeLessonHtml`, row ZX4).
- **Retained HTML.** The print script writes the exact sanitized HTML that Chrome reads to a private temporary folder and, with `--html-out`, copies those bytes to a scratch path under the role run folder `~/.cache/zhongwen-b1-trial/<run_id>/html/`. The producer is the print script of the compile job. The lifetime is the compile job: the job records `html_sha256` and deletes the file after `CELL_COMPARE` and the repeat comparison. The repeat render writes its own HTML to a separate repeat path.
- **Cell contract.** The renderer prints each token as one `[data-zh-word]` element. It holds one `[data-zh-cell]` for each hanzi, with the attribute `data-zh-kind` set to `full`, `hanzi-only` or `pinyin-only` (rule ZI-6).
- **Cells compared in order.** The check `CELL_COMPARE` compares ordered cells and separate streams. The cells of the package, computed by an independent script (rule ZI-6), equal the cells of the retained HTML. On the applicable PDF: (1) the hanzi stream equals the hanzi of the `full` and `hanzi-only` cells, in order; (2) the pairing is checked for `full` cells only: each hanzi takes the syllable above it, and that syllable equals the syllable of its cell; (3) a `hanzi-only` cell has no syllable above its hanzi; (4) the syllable stream of the `pinyin-only` cells equals the stream of those cells, checked alone; (5) the text of the `match-pinyin` choices equals the choices of the package, checked alone; (6) the tone letters of the PDF, in order, equal the tone letters of the cells and of the choices; (7) the syllable strings, not only the tone letters, are compared, so a changed neutral syllable fails. A swapped tone, two swapped cells or a changed neutral syllable fails. A count alone does not pass. The applicable PDF is the final PDF in form A and the Chrome PDF in form B.
- **Pinyin exact.** The tone marks of the PDF text equal those of the HTML text, letter by letter. The PDF text holds no U+FFFD and no missing-glyph box.
- **Alignment.** One syllable stands above one hanzi, centered, in one cell. The tolerance is 1.5 pt between the centre of the syllable and the centre of its hanzi. The box of a hanzi word is divided into equal slots, one for each hanzi, and the syllable `i` must have its centre in slot `i`.
- **Line breaks.** A line breaks between words and never inside a word. A pinyin syllable never splits. The cell has `white-space: nowrap` and no hyphenation.
- **Student book.** It prints only the fields of rule ZI-6. It holds no answer key, no answer text and no answer reference value. It prints one `[TH:` marker for each printable slot. The printable count equals the `slots` label less the answer-reference slots (rule ZI-5).
- **Hostile text.** Text with markup in a title, a caption or a gloss prints as escaped text, and no element is built from it (the schema accepts such text, rule ZI-2).
- **Pictures.** Each picture prints one labelled placeholder box with the slot id and the caption. It holds no image file.
- A look defect that comes from the renderer goes to `measure/tech-debt.md`, unless it is a blocking look finding or a wrong output. A blocking print defect opens Phase E.

### (g) The font and print probe, before lesson 1

The probe has two parts. The first part runs before the renderer exists. The second runs after it. The Claude probe role runs both parts, because it opens PDFs and page images.

- **Part 1, the fixture.** A generator script reads an ASCII fixture spec (hanzi and tone letters as JSON escapes), decodes the escapes, and writes `fixture.html` as UTF-8 text with real characters. The fixture holds synthetic content: hanzi from CJK Extension A and Unified block characters that no release word holds, pinyin with the four tones and the neutral tone on every vowel and on the umlaut letter, one multi-syllable word, a mixed line with `[TH: hint]` markers, and the cell styles of section (f). The tone inventory comes from the decoded spec, independent of the PDF, and must be non-empty and hold all 24 tone letters. It goes through the same Chrome print and `make-pdfx.ts` path as a lesson. The probe records `chrome_type3`, `pdfx_type3`, `cjk_font_embedded` (`yes`, `no` or `outlined`), `tone_letters_total`, `tone_letters_ok`, `hanzi_stream_equal`, `tone_stream_equal`, `cells_paired`, `final_text_chars`, `outline_pages_nonblank`, `missing_glyphs: 0`, `align_ok` and `word_split_lines: 0`. A vision pass reads every page of the fixture PDF.
- **Decision rule.** Each form has its own acceptance conditions. The two forms never share a label value.
  - **A, fonts kept.** All of these hold. `chrome_type3` is 0. `pdfx_type3` is 0. `cjk_font_embedded` is `yes`: the final PDF lists at least one embedded non-Type-3 font of the chosen CJK family. `make-pdfx.ts --check` exits 0. The hanzi stream, the pairing and the tone stream of the final PDF text equal the cells of the fixture. `missing_glyphs` is 0. The final PDF text is the proof of text.
  - **B, outlines.** All of these hold. `chrome_type3` is 1 or more, and this is allowed for B only. `make-pdfx.ts` draws the text as outlines by its default, so `pdfx_type3` is 0 and `cjk_font_embedded` is `outlined` (the final `pdffonts` table is empty). `make-pdfx.ts --check` exits 0 on the final file. The hanzi stream, the pairing and the tone stream of the Chrome PDF text equal the cells of the fixture. The final PDF text holds 0 script characters (`final_text_chars: 0`). Every page of the final PDF is non-blank (`outline_pages_nonblank` equals the page count), and the vision pass reads the glyphs. B needs no code change. The probe log records it.
  - **C.** Neither A nor B holds. The fix lives in the Zhongwen files (the font stack, the CSS) when it can. A fix that needs a shared print file, the document wrapper or a new font file in the repository is outside this card. The task stops, and the orchestrator takes the default B and tells the PM.
- **Part 2, the recheck.** After the renderer Green round, a synthetic package goes through the real renderer and the same compile path. Part 2 compares the invariants of the chosen form with part 1: the class of `chrome_type3` (0, or 1 or more), `pdfx_type3` equal to 0, the value of `cjk_font_embedded`, the class of `final_text_chars` (0 or above 0), and every boolean label `yes`. It never compares page counts, letter counts or cell counts between the two inputs, because the inputs differ. `fix_needed` reads `no`.
- **Real PDF controls.** Part 1 also builds a twin of the fixture with one swapped cell and a twin with one changed tone, renders both through Chrome, and runs `cell_compare.py` on them. Both twins must fail (controls CPR1 and CPR2). Part 2 also runs the real print script with a scratch `--out` and lists the files that the run created: only the `--out` file and its temporary folder appear, and the temporary folder is gone after the run (`print_write_scope: ok`).
- **Rerun.** A fix after the early Review A that touches the renderer, the styles, a partial or the print script makes the probe role rerun part 2 and the part 1 fixture that the fix affects (rule LC-1).
- The probe holds no real data. It never reads the snapshot or a package.

### (h) Each lesson passes its package check, compiles to its own PDF, and gets one look check

- `PACKAGE_CHECK` on the package of the lesson exits 0 with 0 FAIL.
- The lesson compiles to its own PDF/X-1a file in `~/Desktop/handoff/zhongwen-b1/pdf/`. The name is `Zhongwen-Advantage-Book-1-Lesson-N_PDFX-1a.pdf`, with no leading zero. The compile writes only under its own paths.
- `make-pdfx.ts --check` exits 0 on that file.
- **Before a replacement.** When a final PDF exists already, the compile role copies it to `pdf/prev/<run_id>/` and saves its per-page text hashes before it writes the new file (gate row `FRESH_VERDICT`).
- **Page images.** The writer role produces the page images in its compile step: `pdftoppm -r 110 -png <pdf-N> ~/.cache/zhongwen-b1-look/<run_id>/lesson-NN/page`, with a `manifest.txt` that holds `pdf_sha256` and `pages`. The reviewer writes no image. It checks that the manifest hash equals the hash of the current PDF.
- The lesson gets one look check pass over every page. The rules file of this card is `measure/runs/zhongwen_book1_20261214/look-check-rules.md`. It derives from the archived rules of F17 with 13 steps and the Zhongwen selectors, and it adds the script rules ZL1 to ZL6: a missing glyph; a missing, wrong or detached tone mark; hanzi and pinyin out of line or overlapping; a word or a syllable split across lines; script under the size minimum; a wrong glyph form (the page lacks the `zh-Hans` language).
- The look verdict belongs to the content review role of the phase. The lesson writer never gives it. The look file names the hash of the PDF that the reviewer read (`FRESH_VERDICT`) and the run id of the reviewer (`INDEPENDENT_VERDICT`).
- A blocking look finding goes by its cause. A content cause goes to the content fix round of the phase. A product cause goes to Phase E. A finding with both causes is split into two rows, one for each cause. After each fix, the lesson compiles again, and the review role looks again at every page of each changed lesson.

### (i) The content reviews

- One content review runs after lesson 7, and one after lesson 14. The review role reads the real packages, the word rows and every page of every PDF of its phase. It writes the look check files of the phase and its result file. It reads every answer reference (`ANSWER_COVERAGE`).
- **The blocking set** holds: a Chinese line whose hanzi, pinyin or tone differs from the snapshot; a Chinese line that is wrong or unnatural; a reading with a forward word; an answer reference that is wrong; a statement that is false; a step that pupils cannot do; an unsafe activity; Thai in the file; a tag that does not fit its step; and every blocking look finding of section (h). Every other finding goes to `measure/tech-debt.md`.
- **One routing rule.** The review sends every blocking finding to the fix task of its cause. It never sends one to the debt file.
- **One criterion.** `blocking_findings_found` is the count of the original findings and never goes down. After the fixes and the fresh look checks, `blocking_findings_open` is 0.
- **Binding.** The result names, for each lesson of its phase, `package_sha256`, `pdf_sha256`, `reviewer_run_id` and the list `answer_paths` of the answer references that it read. The lesson set equals the phase set, and each lesson appears once.
- **Immutable first pass.** The orchestrator commits the result file right after the review. The first-pass finding rows of that commit stay byte-equal in every later version of the file. A later version may add rows and change the `status` of a row only.
- **Closure.** A row closes with `status: fixed` and three facts: `fix_run_id`, `fix_log` (the path of the log of the fix task) and `recheck_run_id` with `recheck_pdf_sha256` equal to the current PDF hash. The review role writes the closure after its own recheck. The fix role writes only its log.
- The next phase starts after the review is read.

### (j) The Thai text is not written here

- The Thai slots stay marked in every lesson, and the Thai gloss of the script layer is a slot too.
- The slot list of a lesson is written after its package check passes, through `--slots-out`. It stays outside the repository.

### (k) Nothing is published

- No real data is pushed. The push rules PG-1 to PG-8 apply to every push. The `RELEASE_LEAK_CHECK` and the `HANZI_LEAK_CHECK` pass at the end of every phase and at the verification of each opening of Phase E, over every root of rule PG-4.
- A Claude role runs the closing scan on all records up to the closeout, and before each push (`PUSH_SCAN`).

## Non-functional requirements

- **Frozen product files, one controlled exception.** The net product diff against `track_base_sha` is a subset of the union of the recorded commits. Each recorded commit holds only the paths of its round and role (the allowlist of the section "The controlled exception"). The schema is checked commit by commit: only the Zhongwen block changes.
- **Sibling freeze.** No commit of this card touches a Primary, Science or Math product file or the Science and Math blocks of the schema (`SIBLING_FREEZE_GUARD`). The one existing test file that a commit of this card edits is the PR1 file, and only by rule ZI-10.
- **Determinism:** the same package gives the same PDF text and the same page count. `PRINT_COMPILE` renders twice and compares them.
- **No new npm dependency.**
- **No Thai in a committed file.** `THAI_GREP` has a control.
- **No release data in the public repository.** The leak checks prove it.
- **TypeScript strict:** `npx tsc --noEmit` shows no error.
- **Logs hold no lesson text, no hanzi, no pinyin word and no node id.** `LOG_COPY_SCAN` proves it.
- **Independent verdicts.** The writer of a lesson never gives its look verdict. The reviewer of a reprint is never the fixer.
- **Audit roles make no commit.** The spec review, the strategy review, Review A, Review C, the content reviews and the final acceptance write result files. The orchestrator commits those files by explicit path.

## The controlled exception

The product files stay frozen at `track_base_sha`, the opening parent of the card (fact F28). Two kinds of change exist. The plan records each commit in a run file right after it is made.

- **Planned changes (Phase 1).** Three rounds: the schema block, the checker and the renderer with its print script. Each round holds one Red commit and one or more Green commits (at most 3). Red and Green of a round use different model families (rule RT-3). A wrong-output finding of the early Review A may add up to two review fix rounds, named `fix1` and `fix2`, each with its own Red file and its own Red and Green commits, recorded in the section `## P1`.
- **The late exception (Phase E).** It runs only if a blocking print defect or a spec finding needs a product fix after lesson 1. A blocking print defect is a blocking look finding whose cause is the renderer, a template, the CSS or a print script. A content problem does not open Phase E.
- **Two openings.** E1 opens at the first such defect. E2 opens in one of two cases: a new product defect appears after E1 closed, or E1 closed with a `carried_finding`. A third need stops the card, and the orchestrator tells the PM. Each opening has its own base SHA, its own Red test file (`zhongwen-exception-fix-e1.test.ts`, `zhongwen-exception-fix-e2.test.ts`) and its own section of the record. The count of openings is the count of `## E<n>` sections. The section `## P1` is not an opening.
- **What an opening holds.** A Red task, a Green task by another family, a full reprint of every printed lesson, a fresh look check of every reprinted page by a role other than the Green role, a Review A, a reconcile task and a verification task. The base task and the verification task record the schedule impact.
- **A carried finding.** A product finding that stays open after the fresh look checks of E1 is recorded as `carried_finding: <id>`. It opens E2 and is closed there. A carried finding of E2 is a third need.
- **The product files** are `dashboard/lib/zhongwen/`, `dashboard/templates/partials/zhongwen/`, `dashboard/scripts/check-zhongwen-package.ts`, `dashboard/scripts/print/make-zhongwen-lesson-pdf.ts`, the tests and fixtures with a Zhongwen name, the Zhongwen block of `dashboard/lib/workbook-schema.ts`, and the one narrow edit of `dashboard/__tests__/section-order-print-rules.test.ts` (rule ZI-10).

### The record

The record is `measure/runs/zhongwen_book1_20261214/exception-record.md`. A missing file is an empty record. Its grammar is strict. The guard parses the section, the round, the role, the SHA and each list separately.

- A section line is `## P1`, `## E1` or `## E2`. An opening section also holds `e<n>_base_sha: <40 hex>` and, when closed, `e<n>_closed: yes`.
- A commit line is `recorded_commit: <40 hex> kind: <planned or exception> round: <round> role: <red or green> files: <paths separated by one space>`. The rounds are `schema`, `check`, `render`, `fix1` and `fix2` in `## P1` with kind `planned`, and `e1` in `## E1` and `e2` in `## E2` with kind `exception`. A line in the wrong section fails.
- A Red round also holds one line `green_paths: <round> <paths separated by one space>`. The role writes that line in the same record commit as its Red line, before the guard runs. It is the only place that declares the Green paths. The Red log copies the line after the guard, and the guard does not read the log.
- A SHA stands once. A round holds one Red line, one `green_paths` line and 1 to 3 Green lines. A Green line needs an earlier Red line of its round. A duplicate, an extra line or a line with a short SHA fails.
- The role that makes a product commit writes its line right after the commit in the same task and commits the record alone. A role never writes a SHA that a later task makes. A product file that differs from the base without a recorded commit is a blocking finding.

### The allowlist

The guard script holds the allowlist below as its own constant. The guard compares the actual paths of each recorded commit with the record line (equal as sets) and with the allowlist (a subset). It compares each `green_paths` line with the allowlist of its round, and each Green commit with its `green_paths` line. A matching Red list and Green commit do not authorize a path outside the allowlist.

| Commit | Allowlist |
|---|---|
| Schema Red | `dashboard/__tests__/zhongwen-lesson-schema.test.ts`, `dashboard/__tests__/fixtures/zhongwen-fixtures.ts` |
| Schema Green | `dashboard/lib/workbook-schema.ts` (the Zhongwen block only), `dashboard/lib/zhongwen/package.ts` |
| Checker Red | `dashboard/__tests__/zhongwen-package-checks.test.ts`, `dashboard/__tests__/zhongwen-release.test.ts`, the fixture file (appended lines only) |
| Checker Green | `dashboard/lib/zhongwen/release.ts`, `dashboard/lib/zhongwen/checks.ts`, `dashboard/scripts/check-zhongwen-package.ts` |
| Renderer Red | `dashboard/__tests__/zhongwen-render.test.ts`, `dashboard/__tests__/zhongwen-print-script.test.ts`, the fixture file (appended lines only), `dashboard/__tests__/section-order-print-rules.test.ts` (rule ZI-10 only) |
| Renderer Green | `dashboard/lib/zhongwen/render.ts`, `styles.ts`, `output-path.ts`, `dashboard/templates/partials/zhongwen/*.html`, `dashboard/scripts/print/make-zhongwen-lesson-pdf.ts` |
| Fix `k` Red (early, `k` is 1 or 2) | `dashboard/__tests__/zhongwen-review-fix-p1-r<k>.test.ts`, the fixture file (appended lines only) |
| Fix `k` Green (early) | The paths of its `green_paths` line, from the union of the three planned Green sets. Never a test file. |
| E<n> Red | `dashboard/__tests__/zhongwen-exception-fix-e<n>.test.ts`, the fixture file (appended lines only) |
| E<n> Green | The paths of its `green_paths` line, from the Renderer Green set only: the renderer, the styles, the output path, the partials and the print script. Never the schema block, the package schema, the checker or the release reader. |

- **Fixtures.** The fixture file is the single file `dashboard/__tests__/fixtures/zhongwen-fixtures.ts`. Any other path under `dashboard/__tests__/fixtures/` with the prefix `zhongwen-` is outside the allowlist. A commit that changes the fixture file holds the exact bytes of the parent file as its prefix. An insertion before an old line, an alteration and a deletion each fail.
- **PR1.** The change to `section-order-print-rules.test.ts` is allowed in the Renderer Red commit only. It adds one predicate line and may change the comment above it. A change to an existing predicate, to a number, to the rows PR2 and PR3, or in any other commit fails. Before the Renderer Red commit, the file equals the base.
- **The limit.** Phase E does not change the schema block, the package schema, the checker or the release reader. A fix that needs one of them, or a shared file, is outside this exception. The role stops, and the orchestrator asks the PM.
- **The schema.** A commit changes the Zhongwen block only when it is a recorded schema-round commit, or a recorded `fix<k>` Green commit whose `green_paths` line names the schema file. Every other block of the file stays byte-equal in every commit.
- **No exception, no change.** When Phase E does not run, the product diff holds the planned changes only, and the plan marks Phase E as not run with the review results as evidence.

### Rule LC-1: late change

One rule governs a change after lesson 1 started or after any lesson was printed. It holds for an opening of Phase E, for a fix round and for any other commit.

| Change | Rerun |
|---|---|
| The renderer, the styles, a partial, the print script or the schema block | A full reprint of every printed lesson. A fresh look check of every reprinted page by a role that is not the fixer and not a writer. `PACKAGE_CHECK` and the audits over every written lesson. |
| The checker or the release reader | `PACKAGE_CHECK`, `SCRIPT_AUDIT` and `INDICATOR_ORDER` over every written lesson. A reprint only when the PDF content changes. |
| A shared print file, the document wrapper or a file of another subject | Not allowed. A blocking finding. |

Before lesson 1 (a fix after the early Review A), the role reruns the probe part 2 and the part 1 fixture that the change affects (the renderer, styles, partials or print script), or the `CONTROL_FIDELITY` run (the checker or the reader), and then the Review A recheck. A fix chain has at most two rounds (`fix1`, `fix2`). After a failed recheck of `fix2` the task stops. A wrong-output finding stops lesson 1, and the orchestrator asks the PM. Any other finding is recorded as `risk_item` and the card continues.

### Endpoint, printed subset and interrupted lesson

- **Folder endpoint.** The current endpoint `E` is the highest lesson number whose lesson log holds a final result block and a `PACKAGE_CHECK` result `pass`. The folder `package/` holds exactly `z01.json` to `zEE.json`. A check between lesson tasks uses `--expected-last E`. A lesson task uses its own number. The Phase 2 verification uses 7. The Phase 3 verification and later checks use 14.
- **Interrupted lesson.** When an opening pauses a lesson task before its `PACKAGE_CHECK` passes, the role moves the package of that lesson to `~/Desktop/handoff/zhongwen-b1/package-wip/` and moves it back when the task resumes. The folder `package/` then holds complete lessons only.
- **Printed subset.** The printed subset is the set of lessons that have a final PDF in `pdf/` when the opening starts. The full reprint covers exactly that subset, and `lessons_reprinted` equals its size. The interrupted lesson is outside the subset.
- **Answer coverage at an opening.** The reprint reviewer writes `answers_reviewed` for the reprinted lessons that a content review already covers. For a lesson without a content review the label reads `later_content_review`, and the content review of its phase closes it.

## Dates

| Date | What | Source |
|---|---|---|
| 2026-12-14 | Card opened at `[~]`. | PM order |
| 2026-12-18 | The Chinese speakers' contract is due. Not a gate of this card. A print-schedule risk of the program (F5). | F5 |
| 2027-01-22 | Demo-ready, the freeze: all 14 lessons written and content reviewed. The dated check records the progress and the warning. | F1 |
| 2027-04-09 | Print order by this date. It is outside this card. | F1 |

All dates are internal. The card holds one dated check task, for the freeze. The rules DC-1 to DC-7 define it.

- **DC-1 Deadline.** The deadline is 2027-01-22 23:59:59 in the time zone +07:00. The dated check counts evidence as of that instant.
- **DC-2 Written lessons.** `lessons_written` is the count of different lesson numbers from 1 to 14 for which all of these hold: `lesson-NN.log` ends with a final result block; its `PACKAGE_CHECK` block reads `result: pass`; its `package_sha256` equals the sha256 of the current package file; the commit of the log is dated at or before the deadline. A lesson that two logs cover counts once.
- **DC-3 Reviewed lessons.** `lessons_content_reviewed` is the count of different lesson numbers from 1 to 14 that a committed review result covers with `blocking_findings_open: 0`, with `package_sha256` and `pdf_sha256` equal to the current hashes, and committed at or before the deadline. A lesson that two results cover counts once. A stale hash does not count.
- **DC-4 Start.** `card_started` is `yes` when the card base commit exists. `lesson_1_started` is `yes` when `lesson-01.log` exists. The two labels differ.
- **DC-5 Freeze and exception.** `freeze_met` is `yes` only when both counts are 14. `phase_e_open` is `yes` when a section `## E<n>` has no `e<n>_closed: yes`. `exception_open_at_deadline` is `yes` when such a section was open at the deadline. Then the file holds `risk_item: open exception`.
- **DC-6 Missed date and late work.** A record written after the deadline holds `missed_date: yes`. The counts stay as of the deadline. A lesson that a later commit completes does not count, and the label `completed_after_deadline` holds how many lessons that is. The demo warning applies when `freeze_met` reads `no`.
- **DC-7 Record date and fallback.** `date` comes from the system clock at the time of the record (`date +%F`), never from a typed value and never from the date of the closeout. An early record holds `early: yes` and its own date. When `leak_scan.py` or `log_copy_scan.py` does not exist yet, the dated check runs the count-only scan `scan_basic` (Thai block, Han blocks and the id shape) and records `leak_scan_mode: fallback`.

## Out of scope

- The Thai text of any slot, and the work of applying Thai to the slots.
- Paid generation of any kind: images, speech, tone audio, music or text.
- Tone audio for the passages (F4). The program plans it for every passage with one Mandarin voice. This card defers it.
- Stroke order diagrams: the release holds stroke counts and no stroke order (open question 7). The program plan names stroke order in Vocabulary Practice (F4). This card defers it.
- Script forms (hanzi, pinyin, Thai) for every text field of the lesson. This card scripts the fields of the section "The package interface" only.
- The Forge Zhongwen assets and the guide character.
- The teacher book, a cover, a book wrapper and a digital twin.
- The app import, the injector, the tags export and the Tutor Advantage import.
- The deferred layers of the release: character order, process skills and topic groups.
- The check of the Chinese speakers before print (a later task outside this card; this card only writes the hand-off file).
- The publication of the release, of any real node tag, of any word list or of any lesson package.
- P3 and P4 Book 2 and every other subject, and Zhongwen P1, P2 and P5 to P9.

## Acceptance criteria

Each item has a command or a test in `plan.md`. No count is pinned here. A count in a log is evidence. The criteria hold in two groups. The group "Before the final acceptance" needs no archive. The group "After the move" belongs to the archive task and is never an input of the final acceptance.

### One set for each lesson, for lessons 1 to 14

- [ ] The package file `zNN.json` is in `~/Desktop/handoff/zhongwen-b1/package/`, and no tracked file holds it (`package_tracked: 0`).
- [ ] The package holds the 13 steps in the order of the table, with the kinds of the table.
- [ ] `PACKAGE_CHECK` exits 0 with 0 FAIL. Its labels hold the step count 13, `unknown_ids: 0`, `thai_chars: 0` and a `slots` count above 0 that equals `slots_independent`.
- [ ] Every Thai side of the package, the Thai gloss of the script layer included, holds a slot marker, and the count of Thai characters is 0.
- [ ] Every graded item holds its answer reference.
- [ ] Every node id of the package is in the snapshot. The headwords equal the line of the lesson in the order file.
- [ ] Every token equals its node: hanzi and pinyin. Every hanzi is a character of the snapshot. No English field holds a hanzi or a tone mark (`SCRIPT_AUDIT`).
- [ ] The package holds exactly three placeholder pictures with unique slot ids, each with an English `forge_brief` and no `file` key. Every hint holds 2 to 8 English words (`SHAPE_AUDIT`).
- [ ] `INDICATOR_ORDER` prints `ok` for the lesson, with `--expected-last` equal to the lesson number. No token names a word of a later lesson.
- [ ] The language audit and the duplicate audit pass before the first compile and again after each content change.
- [ ] The lesson compiles to its own PDF/X-1a file, and `make-pdfx.ts --check` exits 0 on it. The final PDF holds no Type 3 font. The cells of the applicable PDF equal the cells of the package in order (`CELL_COMPARE`).
- [ ] The student book prints one `[TH:` marker for each printable slot.
- [ ] The look check file of the lesson lists every page exactly once, and `pages_listed` equals the page count. It names the current PDF hash and an independent reviewer. It holds no open blocking finding. Rule 9 reads `not applicable`.
- [ ] The lesson log holds `chinese_check_lines` and `chinese_line_ids`, rewritten after each fix from the current package hash.
- [ ] The slot list of the lesson is written after the package check through `--slots-out`, it equals the independent slot list, and it stays outside the repository.
- [ ] The content review of the phase lists every blocking finding with its id, its cause and its status. `blocking_findings_open` is 0, the first-pass rows are byte-equal to the committed result, and `answer_paths` equals the independent answer path list for each lesson.

### Before the final acceptance

- [ ] The audit scripts pass their synthetic controls before any task that needs them: the known good package passes before each mutation, each bad package fails with its own label, and the two stubs trip the controls of their class (`CONTROL_REGISTRY`).
- [ ] The controls pass through the real checker after the checker Green round (`CONTROL_FIDELITY`), and the script pins stay equal at every gate (`SCRIPT_PINS`).
- [ ] The snapshot pin passes: the four files equal the sha256 list, and the labels agree. The real-list controls pass.
- [ ] The order pre-flight records 153 words, the lesson sizes, `shortfall: 0`, every word in exactly one lesson, and 0 prerequisite edges against the order. The generation ran once and the validation is read-only.
- [ ] The font and print probe records its decision (A, B or C) before lesson 1, and the recheck after the renderer holds `fix_needed: no` with the invariants of its form.
- [ ] Each Red file of the three rounds fails at its Red base only on the named missing-export assertions and passes at its Green head (`RED_PROOF`). The task that makes each commit records it right after.
- [ ] The route history is valid (`ROUTE_GUARD`): no Claude product author or script author, Red and Green families differ, Review A and Review C differ from each other and from every author, and the final acceptance family and run id differ from every other role.
- [ ] The PR1 edit is narrow (`PR1_NARROW_EDIT`) and `PROJECT_TESTS` stays at the base set after the first Zhongwen partial.
- [ ] The schema history holds the Zhongwen block and nothing else, commit by commit.
- [ ] The net product diff against `track_base_sha` is a subset of the union of the recorded commits. A phase without a recorded commit holds an empty product diff.
- [ ] `PROJECT_TESTS`, `PROJECT_TSC` and `PROJECT_LINT` pass at the end of every phase, against the base of the Phase 1 base task, with the tested SHA bound to the commit.
- [ ] `THAI_GREP`, `RELEASE_LEAK_CHECK` and `HANZI_LEAK_CHECK` are clean, each with its control, at the end of every phase and at the closing scan, over the roots of rule PG-4 and over every outgoing commit.
- [ ] `HEADWORD_COVERAGE` holds: 153 words, each in exactly one package, compared with the snapshot directly.
- [ ] The review pass gives no wrong-output finding.
- [ ] Phase E ran, or the plan marks it not run with the review results as evidence.
- [ ] The early dated record exists before the Phase 4 verification, with `early: yes` and its own date. The dated line of the plan closes against it before the archive.
- [ ] The Chinese check hand-off file exists outside the repository before the final acceptance, with 0 Thai code points, with rows equal to the independent rows, and the closeout reports its path to the PM.
- [ ] `measure/tech-debt.md` and `measure/lessons-learned.md` hold 50 lines or fewer and 0 Thai characters, checked after the last review row (`MEMORY_LIMIT`).
- [ ] The final acceptance result `final-acceptance-<head8>.json` and its log exist and pass, where `<head8>` is the first 8 characters of the audited head.
- [ ] The closeout note and the closeout manifest exist before the archive (`CLOSEOUT_PRE`).

### After the move (the archive task)

- [ ] `metadata.json` holds `status` `done`, `completed`, `completed_at`, `actual_tasks` and `closeout_note`. The board entry sits in the archived section with `[x]` and its completion date, its link points to `./archive/zhongwen_book1_20261214/`, and its description equals the metadata description (`ARCHIVE_CHECK`).
- [ ] The archived folder holds exactly six files: the four card files, `index.md` and `automation-supervisor-closeout-manifest.json`. No file is missing and none is extra. The folder `measure/tracks/zhongwen_book1_20261214` is gone.
- [ ] Every plan task of the archived plan is `[x]` with a commit SHA on its line, and the Measure `closeout` command passes.
- [ ] `THAI_GREP`, `RELEASE_LEAK_CHECK` and `HANZI_LEAK_CHECK` pass over the archived folder, the memory files and the board file. The archive does not wait for publication.

## Open questions for the PM (each has a default)

1. **The lesson shape.** Default: the 13 English steps with a script layer, as its own schema block (the section "The lesson shape"). The alternative is a 12-step shape of the Science or Math kind. It does not fit a reading product.
2. **The split.** Default: level 1 in lessons 1 to 7 (12, 12, 12, 12, 12, 12, 11 words) and level 2 in lessons 8 to 14 (10 words each). The alternative is a flat split of 13 lessons with 11 words and one with 10. It mixes the two levels in lesson 8.
3. **The order inside a level.** Default: radical edges first-come, by the rule of the section "The 14 lessons and the word order". The alternative is the release order alone.
4. **The font probe outcome.** Default: B when A is not reachable. A fix that needs a shared print file or a new font file in the repository stops the task and asks the PM.
5. **The commit labels.** The PM order names the Mastery commit `3053eee`. The MANIFEST names the source commit `d2d3fc93`. Default: record both labels, and use the sha256 list as the pin.
6. **The closed word list and the reading length.** Default: a reading uses words of the lessons 1 to N only. A reading holds 3 to 6 lines (rule ZI-9). A lesson that cannot make 3 lines stops, takes the default of 3 lines that repeat tokens, logs the repeats, and the closeout tells the PM. The alternative is to allow a counted number of forward words.
7. **Stroke order.** Default: stroke counts and radical notes only, because the release holds no stroke order. A stroke order diagram needs a source outside the release. The program plan names stroke order, so this is a deferral, not a removal.
8. **The Thai gloss of the script layer.** Default: a bilingual `th` field with a slot marker for every headword and every script line. The Daniel fill follows later.
9. **The hand-off file form.** Default: one TSV file in `~/Desktop/handoff/zhongwen-b1/chinese-check/`.
10. **The dated checks.** Default: one dated check, for the freeze 2027-01-22. The print date 2027-04-09 is outside the card.
11. **The memory files.** Both sit at 50 lines, and the P4 rows already share one line (F21). Default: a task before the review pass makes room for two lines in each file by condensing rows of this card and the older rows in place, without a loss of fact. A second task adds the review rows and checks both limits. When room cannot be made without a cut in a row of another card, the task stops and the orchestrator asks the PM.
12. **The exception rule and the number of openings.** Default: the controlled exception with two openings. A third need stops the card.
13. **The product commit tag.** Default: `(track_id: zhongwen_book1_20261214)` in every product commit subject.
14. **The Chinese speakers' contract.** The contract is due 2026-12-18, and the capacity plan sets a print stop rule for that date. The strategy lists that stop rule as OPEN. Default: this card goes on and does not wait. The orchestrator tells the PM if the freeze is at risk.
15. **The radical glyph.** Default: the print shows the radical number, the word `variant` and the English name, and no glyph, because the release holds no verified mapping. A glyph needs a mapping source outside the release.
16. **The model families.** Default: the same two non-Claude families author every round, so two other non-Claude families stay free for Review A and Review C. A pick with no route waits. Claude does only the roles that read real data, and the final acceptance.

## Spec review record

Round 1 reviewed head 5acde944 (run_id 11250, route `openai/gpt-6.3-astra#high`). The result file is `measure/runs/zhongwen_book1_20261214/spec-review-5acde944.json`, with its log. It failed with 14 Blockers (F1 to F14), 8 Majors (F15 to F22) and 1 Nit (F23). The orchestrator committed those files (the audit role makes no commit). This revision (run_id 11252, author `claude-agent/sonnet#high`) answers every finding in the card files. The disposition form is the one of `contracts.md` (FIX, CONTEST, ESCALATE or DECLINE).

The line for the result block of this revision:

`dispositions: F1=FIX; F2=FIX; F3=FIX; F4=FIX; F5=FIX; F6=FIX; F7=FIX; F8=FIX; F9=FIX; F10=FIX; F11=FIX; F12=FIX; F13=FIX; F14=FIX; F15=FIX; F16=FIX; F17=FIX; F18=FIX; F19=FIX; F20=FIX; F21=FIX; F22=FIX; F23=FIX`

No finding is contested, escalated or declined. The table gives each finding, its severity, its disposition and the place where the card answers it. The place names a section of this file, a row or task of `plan.md`, and a row of `test-strategy.md` (written `S` plus its section number).

| Id | Severity | Disposition | Where the card answers it |
|---|---|---|---|
| F1 | Blocker | FIX | Spec: ZI-10, the allowlist table (Renderer Red). Plan: Z-D1, row `PR1_NARROW_EDIT`, the renderer Red task, the product list. Strategy: rows ZP14 and K23 to K24. |
| F2 | Blocker | FIX | Spec: the section "The package interface" (ZI-1 to ZI-15). Plan: the Phase 1 audit script tasks read these names. Strategy: rows ZS1 to ZS26. |
| F3 | Blocker | FIX | Spec: ZI-2 (script range), ZI-7 (grammar apart from membership). Plan: Z-D3. Strategy: rows ZS8, ZS16 and ZK3. |
| F4 | Blocker | FIX | Spec: F11, ZI-8, check row `radical-note-agrees`. Strategy: rows ZK9, ZK9b, ZR6 and mutants MK6, MK7, MK23. |
| F5 | Blocker | FIX | Plan: rows `SCRIPT_AUDIT` and `CHINESE_MARKS`. Strategy: control ZC14 and ZC24. |
| F6 | Blocker | FIX | Spec: section (b), the overlap table, the four style row ids. Strategy: rows ZK2, ZK16, ZK18 and mutants MK13 to MK14. |
| F7 | Blocker | FIX | Spec: rules 7, 8 and 10 of the section "The 14 lessons and the word order". Plan: rows `ORDER_PREFLIGHT` and `INDICATOR_ORDER`. Strategy: controls ZC22, ZC25 and row ZK15. |
| F8 | Blocker | FIX | Spec: rule ZP-1. Plan: row `HANZI_LEAK_CHECK`. Strategy: controls LK1 to LK9. |
| F9 | Blocker | FIX | Spec: sections (f) and (g), decision rule A and B. Plan: row `PRINT_COMPILE` and `FONT_PROBE`. Strategy: controls FP5 to FP14 and section 4.2. |
| F10 | Blocker | FIX | Spec: ZI-6, section (f) cell contract and cells compared in order. Plan: rows `CELL_COMPARE`, `PRINT_COMPILE`. Strategy: rows ZP1, ZP8, ZP15 and ZX2. |
| F11 | Blocker | FIX | Spec: "Routes and independence". Plan: the section "Routes and write scopes". Strategy: section 2.1. |
| F12 | Blocker | FIX | Spec: the controlled exception, the allowlist table. Plan: Z-D1, rows `EXCEPTION_GUARD` and `EXCEPTION_RECORD`. Strategy: section 3.8, scenarios K1 to K33. |
| F13 | Blocker | FIX | Plan: the order of Phase 4, the early dated record task, the row `DATED_CHECK`, the archive task. Strategy: controls DC1 to DC15. |
| F14 | Blocker | FIX | Spec: ZI-9, open question 6. Strategy: rows ZS17, ZK19 and ZP16. |
| F15 | Major | FIX | Spec: facts F4 and F5, the section "Overview" (what this card defers), "Out of scope", open question 14. |
| F16 | Major | FIX | Plan: rows `FRESH_VERDICT`, `INDEPENDENT_VERDICT`, `ANSWER_COVERAGE`, `LOOK_FILE_LINT`, `REVIEW_RESULT_LINT`. Strategy: sections 4.3 and 4.4. |
| F17 | Major | FIX | Plan: rows `SCRIPT_PINS`, `CONTROL_FIDELITY`, `VERIFY_LABELS`. Strategy: control ZC23 and section 3.3. |
| F18 | Major | FIX | Plan: rows `RELEASE_LEAK_CHECK`, `PUSH_SCAN`, `LOG_COPY_SCAN`, `THAI_GREP`. Spec: rule ZP-1 item 5, section (k). Strategy: controls LK5 to LK9. |
| F19 | Major | FIX | Spec: the Thai rule. Plan: the row `HANZI_LEAK_CHECK`, the audit script task. Strategy: controls ZC20 and ZC21. |
| F20 | Major | FIX | Spec: the controlled exception (reprint, carried finding). Plan: the Light gates, the early Review A fix tasks, Phase E2. Strategy: section 5. |
| F21 | Major | FIX | Spec: this section. Plan: the spec review task, the audit commit rule. Strategy: section 2.1. |
| F22 | Major | FIX | Spec: F21, open question 11. Plan: the two memory tasks, row `MEMORY_LIMIT`. Strategy: control ML1 to ML4. |
| F23 | Nit | FIX | Spec: facts F2, F9, F14 and the section "The lesson shape". Plan: the spec review task names the head-specific files. |

**Rules after round 2.**

- Round 2 failed. The orchestrator accepted the open findings as risks on the PM rule "decide and continue". The revision of run_id 11259 answers them. No third spec review runs.
- The orchestrator commits the result files of every review. An audit role makes no commit.
- A revision of `spec.md` or `plan.md` lists each changed requirement with its finding id in the revision commit message, so that the risk decision of the user can read it. The revision commit of run_id 11259 does so.
- The Phase 1 tasks (the audit scripts, the Red rounds, the early Review A and the Phase 1 verification) check the revised design with controls.

### Round 2 (the second spec review of 0c955060)

Round 2 reviewed head 0c955060 (run_id 11256, route `openai/gpt-6.3-astra#high`). The result file is `measure/runs/zhongwen_book1_20261214/spec-review-0c955060.json`, with its log. It failed: 12 Blockers, 3 Majors and 1 Minor. It closed 17 of the 23 findings of round 1 and kept 6 (F2, F4, F5, F6, F10, F13). It added 10 findings, named here R2-F1 to R2-F10 (audit ids F24 to F33). The orchestrator committed those files at 5d95f7b5. The revision of run_id 11259 gives every finding a disposition.

`dispositions: R2-F1=FIX; R2-F2=FIX; R2-F3=FIX; R2-F4=FIX; R2-F5=FIX; R2-F6=FIX; R2-F7=FIX; R2-F8=FIX; R2-F9=FIX; R2-F10=FIX`

| Id | Audit id | Severity | Disposition | Where the card answers it |
|---|---|---|---|---|
| R2-F1 | F24 | Blocker | FIX | Spec: rule ZP-1 items 8 and 9. Plan: row `RELEASE_LEAK_CHECK` (the history file with its two exact entries; no literal in a tracked file). Strategy: LK16, LK17. |
| R2-F2 | F25 | Blocker | FIX | Plan: the three audit script tasks (synthetic controls first), the snapshot pin task (LKR1 to LKR4 with real lists after the pin). Strategy: section 3.9. |
| R2-F3 | F26 | Blocker | FIX | Strategy: ZC16 (a valid 8-token line), ZC16b (a long nested gloss), MS1. Plan: row `LANGUAGE_AUDIT`. |
| R2-F4 | F27 | Blocker | FIX | Spec: ZI-1 (no context, no `--snapshot`), ZI-6 (no radical glyph). Plan: decision Z-D11. Strategy: ZP8, MP14, ZX1. |
| R2-F5 | F28 | Blocker | FIX | Spec: section "The allowlist" (the schema fix path). Plan: row `SCHEMA_DIFF_GUARD` item (4). Strategy: K25. |
| R2-F6 | F29 | Blocker | FIX | Spec: section "Endpoint, printed subset and interrupted lesson". Plan: row `INDICATOR_ORDER`, the label table column E. Strategy: section 5. |
| R2-F7 | F30 | Major | FIX | Spec: the Thai rule (escapes). Plan: row `THAI_GREP`. Strategy: TG1 to TG5. |
| R2-F8 | F31 | Major | FIX | Spec: section (h) "Before a replacement". Plan: row `FRESH_VERDICT` (the producer saves the old state; Chrome text for form B). Strategy: section 4.3. |
| R2-F9 | F32 | Major | FIX | Spec: section (b) "Folder modes". Plan: row `HEADWORD_COVERAGE`. Strategy: ZK24, MK38. |
| R2-F10 | F33 | Minor | FIX | Plan: the Phase E2 heading. Strategy: section 5 (K16 for the E1 closure). |

### Strategy review record

The strategy review audited head 813eacf9 (run_id 11258, route `openai/gpt-6.3-astra#high`). The result file is `measure/runs/zhongwen_book1_20261214/strategy-review.json`, with its log (commit 8380390b). It failed. It added 18 Blockers (SR-1 to SR-18), 4 Majors (SR-19 to SR-22) and 1 Minor (SR-23). All 16 carried spec findings stayed open (F2, F4, F5, F6, F10, F13 and R2-F1 to R2-F10). The consolidated list holds 30 Blockers, 7 Majors and 2 Minors. The freeze is reachable (estimated critical path 8 calendar days; 39 days remain). The revision of run_id 11259 answers all 39 findings. The place names a section of this file, a row or task of `plan.md` and a section of `test-strategy.md` (`S`).

`dispositions: SR-1=FIX; SR-2=FIX; SR-3=FIX; SR-4=FIX; SR-5=FIX; SR-6=FIX; SR-7=FIX; SR-8=FIX; SR-9=FIX; SR-10=FIX; SR-11=FIX; SR-12=FIX; SR-13=FIX; SR-14=FIX; SR-15=FIX; SR-16=FIX; SR-17=FIX; SR-18=FIX; SR-19=FIX; SR-20=FIX; SR-21=FIX; SR-22=FIX; SR-23=FIX; F2=FIX; F4=FIX; F5=FIX; F6=FIX; F10=FIX; F13=FIX; R2-F1=FIX; R2-F2=FIX; R2-F3=FIX; R2-F4=FIX; R2-F5=FIX; R2-F6=FIX; R2-F7=FIX; R2-F8=FIX; R2-F9=FIX; R2-F10=FIX` (the R2 rows stand in the section "Round 2")

| Id | Severity | Disposition | Where the card answers it |
|---|---|---|---|
| SR-1 | Blocker | FIX | Spec: "Routes and independence" (RT-1 to RT-10). Plan: "Routes and write scopes", row `ROUTE_GUARD`, the Route line of every task. Strategy: 2.1, 3.8 (RT1 to RT11). |
| SR-2 | Blocker | FIX | Spec: RT-2, section (g) "Real PDF controls", section (h) "Page images". Plan: "Routes and write scopes", rows `LOOK_CHECK`, `FONT_PROBE`, `THAI_GREP`. Strategy: 2.2, 3.6 (no Chrome in Red), 3.7 (CP and PL on records, FP and CPR on the Claude probe), TG1 to TG5. |
| SR-3 | Blocker | FIX | Plan: row `RED_PROOF`, the three Red tasks. Strategy: 3.10 (RP-1 to RP-12), the base messages of 3.4 to 3.6. |
| SR-4 | Blocker | FIX | Spec: ZI-2 (local ids, markup is data), ZI-7 (test hanzi), ZI-12. Strategy: ZS8, ZS12, ZS14, ZS16, ZS19, ZS21 to ZS26, MZ1 to MZ34. |
| SR-5 | Blocker | FIX | Spec: ZI-6, ZI-13, section (b) rows `step-reuse`, `choice-sources`, `headword-coverage`. Strategy: ZK11, ZK21, ZK22, ZP6, ZP7, ZP17, MK35 to MK37, MP35 to MP38. |
| SR-6 | Blocker | FIX | Spec: ZI-14, ZI-15. Plan: rows `PACKAGE_CHECK`, `INDICATOR_ORDER` (`--sha-list`). Strategy: ZR1 to ZR9, ZK23, ZK25, MK31 to MK34. |
| SR-7 | Blocker | FIX | Spec: rules 3, 8 and 10 of "The 14 lessons and the word order". Plan: row `ORDER_PREFLIGHT` (generate and validate). Strategy: ZC22 with the fixture OF1 and the split table, ZC25, MS8, MS10 to MS13, MS20. |
| SR-8 | Blocker | FIX | Plan: audit scripts part 1, rows `LANGUAGE_AUDIT`, `DUPLICATE_AUDIT`, `SHAPE_AUDIT`. Strategy: 3.3 (the port, rules 1 to 6, ZC8 in a second root, ZC16b, ZC17, ZC26 to ZC33, the two stubs, MS14 to MS19). |
| SR-9 | Blocker | FIX | Spec: PG-1 to PG-8, ZP-1 items 4, 8 and 9. Plan: rows `PUSH_SCAN`, `RELEASE_LEAK_CHECK`, `HANZI_LEAK_CHECK`, `LOG_COPY_SCAN`, the snapshot pin task (the first push). Strategy: 3.9 (LK1b, LK17 to LK20, LKC1 to LKC4, PS1 to PS8). |
| SR-10 | Blocker | FIX | Spec: ZI-15, section (b) codes. Plan: rows `PACKAGE_CHECK`, `SLOT_LIST`, `CHINESE_HANDOFF`. Strategy: ZK13, ZK14, MK27 to MK30. |
| SR-11 | Blocker | FIX | Spec: "The record", "The allowlist". Plan: rows `EXCEPTION_GUARD`, `EXCEPTION_RECORD`, `PR1_NARROW_EDIT`, decision Z-D12, the Red tasks. Strategy: K26 to K33. |
| SR-12 | Blocker | FIX | Spec: section (f) "Print commands" and "Retained HTML", section (g). Plan: rows `PRINT_COMPILE`, `CELL_COMPARE`, `FONT_PROBE`. Strategy: 3.7 (FP15, FP16, CP4), 4.2. |
| SR-13 | Blocker | FIX | Spec: ZI-2 (markup is data), ZI-15 (print script behavior), section (f) "Local pagination". Plan: the renderer tasks. Strategy: ZP12, ZX1 to ZX8, MP25 to MP40, PL13. |
| SR-14 | Blocker | FIX | Spec: section (i) "Binding", "Immutable first pass", "Closure". Plan: rows `LOOK_FILE_LINT`, `REVIEW_RESULT_LINT`, `ANSWER_COVERAGE`. Strategy: 4.3, 4.4. |
| SR-15 | Blocker | FIX | Plan: rows `AUDIT_FRESHNESS`, `VERIFY_LABELS`, `SCRIPT_PINS`, the lesson task template. Strategy: 4.1 (audit blocks, required values). |
| SR-16 | Blocker | FIX | Spec: Acceptance criteria (two groups). Plan: the Phase 4 tasks, rows `CLOSEOUT_PRE`, `ARCHIVE_CHECK`, `DATED_CHECK`. Strategy: 8.2, AR1 to AR6, section 9. |
| SR-17 | Blocker | FIX | Plan: rows `PROJECT_TESTS`, `PROJECT_TSC`, `PROJECT_LINT`, the Green tasks. Strategy: 3.11 (BC1 to BC11). |
| SR-18 | Blocker | FIX | Spec: Dates (DC-1 to DC-7). Plan: row `DATED_CHECK`. Strategy: section 6 (DC1 to DC15). |
| SR-19 | Major | FIX | Spec: section (f) (tolerance, evidence of size and language). Strategy: 3.7 (FP4, FP8, FP9, CP1, CP4, PL1 to PL13). |
| SR-20 | Major | FIX | Spec: rule LC-1, the fix rounds `fix1` and `fix2`. Plan: decision Z-D10, the early fix tasks, the review pass fix task. Strategy: 4.4 (the fix round rule). |
| SR-21 | Major | FIX | Plan: rows `CONTROL_REGISTRY`, `CLOSEOUT_PRE`. Strategy: 8.2 (the gate table), 8.3 (label names). |
| SR-22 | Major | FIX | Plan: "Gate commands" (one wrapper, scratch isolation), rows `GUARD_SCRIPT`, `LOOK_CONTRACT_GUARD`, the section "Schedule". Strategy: 2 (shared rules), 4.2 (reuse of evidence). |
| SR-23 | Minor | FIX | Plan: "Start rule", the line `track_base_sha`. Strategy: sections 7 and 12 (`math_audit_tree_unchanged`, the handoff). Metadata: the task count. |
| F2 | Blocker | FIX | Spec: ZI-2 and ZI-3 (the picture key and the step 12 fields typed), ZI-6 (printable fields, no objectives), ZI-7 (local and release references). Strategy: ZS11, ZS12, ZS22. |
| F4 | Blocker | FIX | Spec: ZI-8 (whole tuples), ZI-13 item 4. Strategy: ZK9, ZK9b, ZK9c, ZC12b, MK39. |
| F5 | Blocker | FIX | Spec: "The Chinese check marks" (units, local keys, gloss sources, the ordered list). Plan: rows `SCRIPT_AUDIT`, `CHINESE_MARKS`. Strategy: ZC1, ZC24, ZC34. |
| F6 | Blocker | FIX | Spec: section (b) rules S-1 to S-5 and the failing sets OV1 to OV43. Strategy: ZK2, ZK18, the column "Real checker" of 3.3. |
| F10 | Blocker | FIX | Spec: ZI-6 (cell kinds), section (f) "Cells compared in order". Plan: row `CELL_COMPARE`. Strategy: ZP2, CP6, CP9, CP10. |
| F13 | Blocker | FIX | Spec: Dates DC-7 (the record date). Plan: the Phase 4 task order and note. Strategy: DC6, DC9, section 9 item 7. |

