# Track: Zhongwen Advantage Book 1, lessons 1 to 14, in English with a script layer and the Thai slots marked

Author model: claude-agent/sonnet#high (run_id 11248). Track setup 2026-12-14. Revised 2026-12-14 (run_id 11252) after the spec review of 5acde944 (run_id 11250), which failed with 14 Blockers, 8 Majors and 1 Nit. Every finding has a disposition in the section "Spec review record". The file `test-strategy.md` is the contract for the gates. Where this file and the strategy differ, this file follows the strategy after the spec review.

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
| F22 | The schedule: 39 days remain from 2026-12-14 to the freeze 2027-01-22. | `spec-review-5acde944.json` (evidence, schedule) |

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
- **Radical note.** A radical note holds the radical node id, the radical number, the variant flag and an English name of 1 to 4 words. A character note holds the character node id, the character, the stroke count and one radical note for each distinct radical edge of that character. The numbers, the flags and the stroke count must equal the snapshot (F9, F11). Rule ZI-8 defines the comparison. The print shows the radical number and the English name. It shows a radical glyph only when that glyph is a character node of the snapshot.
- **HSK bands and tone audio.** The package holds no HSK band. A band is metadata only (F7). The package holds no audio key. Tone audio is out of scope (F4).
- **Pinyin form.** Pinyin follows the form of the snapshot: lower case, NFC, precomposed letters, one tone mark on a syllable with a tone, no mark on a neutral syllable, syllables of one word separated by one space. The package holds no tone digit, no combining mark and no U+0251. Tone sandhi is not applied: the printed pinyin is the citation form of the word.
- **Chinese in English fields.** An English field, and the English side of a bilingual field, holds no hanzi and no tone-marked letter. Chinese stands in script fields only. An instruction names a Chinese item by its number or by a script field next to it.

## The package interface

This section fixes the contract of the schema, the package, the release reader, the checker, the renderer and the print script. A Red role writes tests against these names. A Green role writes code to them. A role that needs another name stops and asks the orchestrator. The section holds names, types and paths. It holds no real value.

### ZI-1 Files and exports

| File | Status | Exports |
|---|---|---|
| `dashboard/lib/workbook-schema.ts` (the Zhongwen block) | edited, additions only | `ZHONGWEN_STEP_IDS`, `ZHONGWEN_STEP_KIND`, `ZhongwenStepId`, `ZhongwenStepKind`, `ZhongwenNodeIdSchema`, `ZhongwenHanziSchema`, `ZhongwenWordHanziSchema`, `ZhongwenPinyinSchema`, `ZhongwenTokenSchema`, `ZhongwenScriptLineSchema`, `ZhongwenRadicalNoteSchema`, `ZhongwenCharNoteSchema`, `ZhongwenPictureSchema`, `ZhongwenLessonSchema`, `ZhongwenLesson`. The last line of the block is `export type ZhongwenLesson`. |
| `dashboard/lib/zhongwen/package.ts` | new | `ZHONGWEN_APPROVAL_PARTS`, `ZhongwenPackageSchema`, `ZhongwenPackage`, `ZhongwenPackageFileError`, `ZhongwenPackageFileErrorKind`, `readZhongwenPackageFile(file: string): unknown`, `loadZhongwenPackage(file: string): ZhongwenPackage`. The error kinds are `missing_file`, `bad_file`, `bad_json` and `bad_package`, as in the Math module. |
| `dashboard/lib/zhongwen/release.ts` | new | `ZhongwenRelease`, `ZhongwenReleaseError`, `loadZhongwenRelease(snapshotDir: string, shaList: string): ZhongwenRelease`, `checkZhongwenNodeId(release: ZhongwenRelease, id: string): NodeIdCheck`, `radicalLinksOf(release: ZhongwenRelease, characterId: string): RadicalLink[]`. The error kinds are `missing_file`, `bad_pin`, `label_mismatch` and `bad_data`. `NodeIdCheck` is the type of the Science release module, used by import. |
| `dashboard/lib/zhongwen/checks.ts` | new | `ZHONGWEN_CHECK_IDS`, `ZhongwenCheckRow`, `ZhongwenCheckReport`, `ZhongwenOrder`, `parseZhongwenOrder(text: string): ZhongwenOrder`, `runZhongwenChecks(raw: unknown, release: ZhongwenRelease, options?: { order?: ZhongwenOrder }): ZhongwenCheckReport`, `collectZhongwenSlots(raw: unknown): ZhongwenSlot[]` |
| `dashboard/scripts/check-zhongwen-package.ts` | new | The command line of section (b). |
| `dashboard/lib/zhongwen/render.ts` | new | `ZHONGWEN_PAGE_SIZE` (`210mm 285mm`), `ZhongwenRenderContext`, `renderZhongwenLesson(lesson: ZhongwenLesson, context: ZhongwenRenderContext): Promise<string>`, `zhongwenDocumentTitle(pkg: ZhongwenPackage): string`, `renderZhongwenDocument(pkg: ZhongwenPackage, context: ZhongwenRenderContext): Promise<string>` |
| `dashboard/lib/zhongwen/styles.ts` | new | `getZhongwenStyles(): string` |
| `dashboard/lib/zhongwen/output-path.ts` | new | `checkZhongwenOutputPath(raw: string, repoRoot: string): OutputPathCheck`, `zhongwenRepoRoot(): string`. Both wrap the Science functions by import. |
| `dashboard/templates/partials/zhongwen/` | new folder, 18 files | `<id>.html` for each of the 13 step ids, and `shell.html`, `bilingual.html`, `picture.html`, `token.html`, `script-line.html`. No file ends in `.hbs`. |
| `dashboard/scripts/print/make-zhongwen-lesson-pdf.ts` | new | `make-zhongwen-lesson-pdf <package.json> --out <file.pdf> --snapshot <dir> [--dry-run]` and `--help`. Exit 0 on success, 1 on a render failure, 2 on a usage, file, snapshot or output path error. |
| `dashboard/__tests__/section-order-print-rules.test.ts` | edited, one narrow change | The row PR1 also removes the folder `zhongwen` before it counts. Rule ZI-10 defines the change. |

`ZhongwenRelease` holds `label`, `knowledgeSha256`, `domain`, `words`, `characters`, `radicals`, `radicalLinks`, `prerequisites` and `idMapEntries`. A word holds `id`, `level` (1 or 2), `sourceId`, `hanzi`, `pinyinTone` and `characterIds`. A character holds `id`, `hanzi`, `strokes` and `radicalKeys`. A radical holds `id`, `number`, `variant` and `sourceKey`. A radical link holds the radical id and the character id. `RadicalLink` holds `radical` (the radical node id), `character` (the character node id), `number` and `variant`. `ZhongwenOrder` is a map from a lesson number to the list of its headword ids. `ZhongwenCheckRow` holds `id`, `status` (`pass`, `fail`, `warn` or `not-applicable`) and `details`, a list of `{ path, code }` items. `ZhongwenCheckReport` holds `rows`, `fails`, `warns`, `steps`, `unknown_ids`, `thai_chars` and `slots`. `ZhongwenSlot` holds `path`, `hint`, `en` and `answerReference` (a boolean). `ZhongwenRenderContext` holds `characters: ReadonlySet<string>`, the hanzi of the character nodes of the snapshot. The renderer uses it for the radical glyph rule of section (f). A caller with no snapshot passes an empty set, and the renderer then prints no radical glyph.

### ZI-2 Common types

- `ZhongwenNodeIdSchema`: a string that matches `^[a-z0-9-]+(\.[a-z0-9-]+)+$`. This is a grammar check only. It does not prove that a node exists (rule ZI-7).
- `ZhongwenHanziSchema`: a string of exactly 1 code point of the script range. The script range is U+4E00 to U+9FFF, or U+3400 to U+4DBF (CJK Extension A). `ZhongwenWordHanziSchema` is 1 to 3 code points of the script range. The schema accepts the two ranges so that synthetic tests can use Extension A. The release holds no Extension A character (F10).
- `ZhongwenPinyinSchema`: an NFC string of lower case syllables separated by one space. A syllable holds the letters a to z, the letter u with umlaut, and the 24 precomposed tone letters of a, e, i, o, u and u with umlaut. It holds no digit, no combining mark, no U+0251 and no upper case letter. It holds at least 1 syllable.
- `ZhongwenTokenSchema`: a strict object `{ node, hanzi, pinyin }` with `node` a node id, `hanzi` a word hanzi string and `pinyin` a pinyin string. The number of syllables equals the number of code points of `hanzi`.
- `ZhongwenRadicalNoteSchema`: `{ node, number, variant, name }` with `number` an integer from 1 to 214, `variant` a boolean and `name` an English text of 1 to 4 words.
- `ZhongwenCharNoteSchema`: `{ node, hanzi, strokes, radicals }` with `hanzi` one script code point, `strokes` an integer from 1 to 16, and `radicals` a list of 1 to 2 radical notes.
- `ZhongwenScriptLineSchema`: `{ id, tokens, mark?, gloss }` with `id` matching `^[a-z][a-z0-9-]{0,15}$`, `tokens` a list of 2 to 8 tokens, `mark` one of the five closing marks, and `gloss` a bilingual field.
- `ZhongwenPictureSchema`: `{ slot_id, step, caption, forge_brief }` with `step` a step id, `caption` a bilingual field and `forge_brief` an English text. There is no `file` key.
- Every object is strict. An unknown key fails.

### ZI-3 Step fields

Every step holds `id`, `number`, `kind`, `title` (bilingual), `instruction` (bilingual) and `objectives` (a list of 1 or more node ids), and then the fields below.

| Step | Fields |
|---|---|
| 1 `before-you-read` | `prompt` (bilingual); `preview` (exactly 3 tokens, each a headword) |
| 2 `key-vocabulary` | `words`: a list of key words. A key word is `{ token, gloss, characters }` with `gloss` bilingual and `characters` a list of char notes, one for each hanzi of the token, in order. |
| 3 `read-the-article` | `lines`: 3 to 6 script lines |
| 4 `collect-vocabulary` | `boxes`: a list of copy boxes, one for each headword, in headword order. A copy box is `{ id, token, strokes }` with `strokes` a list of integers from 1 to 16, one for each hanzi. The box id matches `^c[0-9]+$`. |
| 5 `deep-reading-notes` | `notes`: exactly 3 reading notes. A note is `{ id, character, radical, question, answer }` with `character` `{ node, hanzi }`, `radical` a radical note, `question` bilingual and `answer` bilingual. |
| 6 `collect-sentences` | `boxes`: exactly 3 line boxes `{ id, line_id }`. Each `line_id` names a different line of step 3. |
| 7 `comprehension-check` | `items`: exactly 6 items `{ id, question, script?, options, answer_option_id }`. `script` is a list of 1 to 3 tokens. `options` are exactly 3 `{ id, text }` with ids `a`, `b` and `c` and `text` bilingual. `answer_option_id` names one option. |
| 8 `short-answer` | `question`, `frame`, `model`: all bilingual |
| 9 `vocabulary-practice` | `items`: exactly 8 items. The type is `match-gloss`, `match-pinyin` or `write-character`. Each item holds `id`, `type` and `token`. A `match-gloss` item holds 3 `choices` `{ id, text }` (text bilingual) and `answer_choice_id`. A `match-pinyin` item holds 3 `choices` `{ id, pinyin }` and `answer_choice_id`. A `write-character` item holds `strokes` (one integer for each hanzi). |
| 10 `sentence-practice` | `order_items`: exactly 4 `{ id, tokens, answer_order }` with `tokens` 2 to 6 tokens in the printed order and `answer_order` a permutation of 1 to the token count. `completion_items`: exactly 3 `{ id, before, after, choices, answer_choice_id }` with `before` and `after` lists of 0 to 4 tokens (together at least 1) and `choices` exactly 3 `{ id, token }`. |
| 11 `writing-practice` | `tokens` (3 to 6 tokens), `frame` (bilingual), `model` (exactly 2 script lines) |
| 12 `language-questions` | `questions`: exactly 3 `{ id, topic, question, script?, model_answer }` with `topic` one of `tone`, `radical` and `word-order`, and `model_answer` bilingual |
| 13 `lesson-reflection` | `prompts`: exactly 3 `{ id, prompt }` with `prompt` bilingual |

The item ids inside one step are unique and match `^[a-z][a-z0-9-]{0,15}$`, except the copy box ids of ZI-3 step 4.

### ZI-4 Lesson and package

- The lesson holds `lesson_shape` (`zhongwen-13`), `lesson_number` (an integer from 1 to 14), `lesson_title` (bilingual), `grade_band` (`p3-p4`), `headwords` (10 to 12 node ids, in the order of the order file), `steps` (the 13 steps as a fixed tuple in the order of the table) and `pictures` (exactly 3 pictures with unique slot ids).
- The package holds `version` (1), `meta`, `release`, `lesson` and `approval`. `meta` holds `book` (`zhongwen-book-1`), `lesson_number`, `title` (English text), `grade_band` and `release_label`. `release` holds `label` and `knowledge_space_sha256` (64 lower case hex characters). `approval` holds the parts `text`, `thai`, `pictures` and `lesson` of `ZHONGWEN_APPROVAL_PARTS`, each a status `draft` or `approved`, with the default `draft`.
- Step 7 holds `answer_option_id`, step 9 holds `answer_choice_id` or `strokes`, step 10 holds `answer_order` or `answer_choice_id`, step 5 holds `answer`, steps 8 and 11 hold `model`, and step 12 holds `model_answer`. These are the answer references. The student book prints none of them (rule ZI-6).

### ZI-5 Slots

A slot is one bilingual object of the package. The checker label `slots` counts every slot at any depth, in every step and in the pictures. A slot under an answer reference is an answer-reference slot. The student book prints one marker `[TH:` for each slot that is not an answer-reference slot (section (f)).

### ZI-6 Printable fields and the visible cell sequence

The student book prints every field of a step except the answer references of ZI-4. The visible cell sequence of a package is the ordered list of the script cells that the student book prints. A cell has a kind, a syllable and a hanzi. The order is the step order, then the field order of ZI-3, then the list order. A token adds one cell for each hanzi, in order. The cell kind depends on the place:

| Place | Cell kind |
|---|---|
| Step 1 `preview`; step 2 token; step 3 line tokens; step 6 box (the tokens of the named line, a repeated reference); step 7 `script`; step 9 `match-gloss` token; step 10 tokens, `before`, `after` and choice tokens; step 11 tokens; step 12 `script` | `full`: the syllable above the hanzi |
| Step 4 box token; step 5 `character`; step 9 `match-pinyin` token | `hanzi-only`: the hanzi, with an empty pinyin line |
| Step 9 `write-character` token | `pinyin-only`: the syllable, with an empty write box in place of the hanzi |

A `match-pinyin` choice prints its pinyin as text and adds no cell. A step 6 box repeats the cells of the line that it names, so the sequence holds those cells twice (once in step 3, once in step 6). The model lines of step 11 and every answer reference add no cell. An independent script computes the sequence from the package JSON (gate row `CELL_COMPARE`).

### ZI-7 The identifier grammar and node membership

- **Grammar.** A node id matches the pattern of `ZhongwenNodeIdSchema`. The grammar is the same for real and synthetic ids. The schema checks it for every id of the package.
- **Synthetic ids.** A synthetic id is `zhongwen.test.<name>` with `<name>` matching `[a-z0-9-]+`. The synthetic snapshot of a test holds the domain prefix `zhongwen.test`.
- **Membership.** The checker row `unknown-ids` proves that each id is a node of the snapshot and that its kind is `skill` or `concept`. The release reader derives the domain prefix from the `domain` field of the nodes at run time (F20). The reader never holds a release literal.
- **Hanzi.** The schema accepts the script range of ZI-2. The checker row `hanzi-in-snapshot` accepts only a character node of the snapshot. A test that uses Extension A therefore passes the schema, and passes the checker only with a synthetic snapshot that holds those characters. In production, a hanzi outside the 185 release characters fails the checker, also when the schema accepts it.

### ZI-8 Radical notes against the snapshot

- A character has one radical link for each distinct radical node that reaches it by a `supports` edge. The raw `radicalKeys` list can repeat a key (F11), so the reader keeps distinct keys only (`radicalLinksOf`).
- A radical is identified by its node. Two nodes can hold the same number with different variant flags (F9). A note is identified by the pair `(number, variant)`, and also by its node id.
- The row `radical-note-agrees` compares, for each character note, the set of pairs `(number, variant)` and the set of node ids of its radical notes with those of the distinct radical links of that character. The two sets are equal. The count of radical notes equals the count of distinct links (1 or 2). The stroke count equals the character node. A duplicate raw key gives one note. Two links with the same number and different variants give two notes.
- Every character of a headword holds exactly one character note in step 2.

### ZI-9 Reading length

- A reading holds 3 to 6 lines. The schema fixes the range. The row `style-reading` warns when the reading holds fewer than 4 lines or when a line holds fewer than 2 or more than 8 tokens.
- The step 6 boxes name 3 different lines of step 3 (row `line-refs`). A reading of exactly 3 lines gives each box one of the 3 lines. A reading of 4 to 6 lines lets the writer choose 3.
- Steps 7, 8 and 10 to 13 do not depend on the reading length. They keep their counts.
- A lesson that writes 3 lines logs `reading_lines: 3` and `reading_short: yes`. The content review reads that lesson with extra care for natural Chinese.
- A lesson that cannot make 3 lines from the words of the lessons 1 to N stops. It logs `reading_blocked: yes`. The orchestrator asks the PM. The default of the PM question is to write 3 lines that repeat tokens, and to log the repeats.

### ZI-10 The partials pin

The row PR1 of `dashboard/__tests__/section-order-print-rules.test.ts` removes the folders `science` and `math` before it pins 28 files (F19). The Red role of the renderer round adds one more removal: the folder `zhongwen`. The edit changes only the filter condition and its comment. It keeps the numbers 28, 13, 13 and 2. It does not touch the rows PR2 and PR3, so the Zhongwen partials stay in the print rules scan. The edit is in the Red commit of the renderer round, before the first partial exists. The gate row `PR1_NARROW_EDIT` checks it.

### ZI-11 Fields that every package holds

The pictures hold a slot id, a step id, a bilingual caption and an English `forge_brief` (section (c)). The package holds no audio key and no paid media key.

### Style defaults

Lesson 1 fixes the style of the book. The lesson log lists each style row that warns, by row id and step number, with one note for each. The four style rows are `style-key-vocabulary`, `style-reading`, `style-counts` and `style-english`.

- `style-key-vocabulary`: exactly the headwords of the lesson, 10 to 12.
- `style-reading`: 4 to 6 script lines of 2 to 8 tokens (rule ZI-9).
- `style-counts`: 6 check items, 8 vocabulary items split 3, 3 and 2 by type, 4 order and 3 completion items, 3 language questions, 3 reflection prompts, 3 reading notes. The schema fixes the counts that it names in ZI-3. This row warns on the type split only.
- `style-english`: English limits at P3 level. A sentence has 12 words or fewer, an instruction 10 words or fewer, a choice 6 words or fewer, a headword gloss 1 to 6 words, a hint 2 to 8 words. The text uses the present simple, no passive and no idiom. Script fields are not words for these limits.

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
   3. When no unassigned word meets the lesson set, take the first unassigned word.
4. **Exactly once.** Every word appears in exactly one lesson as a headword. No word stands in two lessons. The sum of the lesson sizes is 153. The shortfall is 0.
5. **Prerequisite edges.** The `prerequisite_for` edges are advisory (F11). The order rule does not read them. The pre-flight records the count of edges that run against the order, and the count must be 0.
6. **Determinism.** Two runs of the rule on the same snapshot give the same file. The pre-flight compares the sha256 of the two outputs.
7. **The order file.** The file is `~/Desktop/handoff/zhongwen-b1/topics/word-order.txt`. It holds one line for each lesson, in ascending lesson number, with LF line ends and no blank line. A line is the lesson number, one TAB, and the headword ids separated by one space. The file is ASCII and stays outside the repository.
8. **The topic list.** The file is `~/Desktop/handoff/zhongwen-b1/topics/lessons-1-14.tsv`. It holds a header line `lesson`, `size`, `radicals`, `topic`, `reading_idea` (TAB separated) and one row for each lesson. The pre-flight writes the columns 1 to 3 and leaves the columns 4 and 5 empty. A later run of the pre-flight checks the columns 1 to 3 against the computed values and leaves the columns 4 and 5 byte-equal. It never overwrites a populated topic. Each lesson task fills the columns 4 and 5 of its own row only. The topic check passes when the populated topics are unique (compared in lower case), when no populated topic is empty text, and, at a phase verification, when every lesson up to the phase end holds a topic.
9. **Reading words.** A token of a reading, a sentence or a writing item may name a word of the lessons 1 to N only, where N is the lesson number. A word of a later lesson fails the check `no-forward-word`. Rule ZI-9 handles a reading that is too short.
10. **The folder check.** The check `INDICATOR_ORDER` takes `--expected-last N`. The package folder must hold exactly the files `z01.json` to `zNN.json`, with no missing file, no extra file and no other name. The lesson number in the meta of each file equals the number in its file name. A lesson task uses N equal to its lesson number. The verification of Phase 2 uses 7, and Phase 3, Phase 4 and the final acceptance use 14.

## The publication rule

Option A is in force, as in the P4 cards.

- **Public and tracked:** code, schema, checker, renderer, print scripts, tests and synthetic fixtures. Fixtures use the grammar `zhongwen.test.<name>` for ids. Fixture hanzi come from the block U+3400 to U+4DBF (CJK Extension A), which holds no release character (F10). No tracked file holds a real word, a real node id or a lesson text.
- **Internal and never tracked:** the packages, the slot lists, the topic list, the word order file, the snapshot, the PDFs and the Chinese check file. They live in `~/Desktop/handoff/zhongwen-b1/` with the sub-folders `package/`, `slots/`, `topics/`, `pdf/` and `chinese-check/`. The PM keeps `snapshot/` there.
- **Logs** hold labels, counts, hashes, lesson numbers, step names, item numbers and file paths. They hold no lesson text, no hanzi, no pinyin word and no node id.
- **No push of real data.** The real data is outside the repository, so no push can carry it. A role on a non-Claude route never pushes. A Claude role pushes after the leak scan of the gate row `PUSH_SCAN` passes for the staged paths and for the outgoing commits. On a rejected push, the role runs `git pull --rebase` and pushes again. It never uses a force push, an amend or a reset.

### The token rule for release forms (rule ZP-1)

A substring search finds false matches. A short pinyin string such as a one-syllable neutral word equals a part of ordinary English. The spec review found four such false matches in all four card files. The leak scan uses these rules instead:

1. **Text.** The scan reads the text of a file in NFC. It reads each commit message and each staged or outgoing diff in the same way.
2. **Hanzi (H1).** The release characters are the 185 character nodes. A file holds a hit when it holds one of those code points. The scan counts distinct code points for each file. The pass value is 0.
3. **Pinyin with a tone mark (H2).** A token is a maximal run of letters and combining marks. A release form of this class is a `pinyinTone` string that holds a tone-marked letter (147 forms). A file holds a hit when 1 to 3 consecutive tokens, joined by one space, equal a form. The match is on whole tokens and in lower case. The scan counts distinct forms for each file. The pass value is 0. One match is a hit, because a tone-marked form cannot stand in ordinary English.
4. **Neutral ASCII forms (H3).** A release form with no tone-marked letter (4 forms) equals ordinary English letters. The scan does not match it in tracked files. The package scans of `LOG_COPY_SCAN` and `SCRIPT_AUDIT` cover it by whole value, and the Claude role of the final acceptance reads any list line in place.
5. **Escaped forms (H4).** The scan decodes the forms `\uXXXX`, `\u{X...}`, `&#xXXXX;`, `&#NNNN;` and `U+XXXX` before it applies H1. An escaped release character is a hit. An escaped Extension A character is not. One exemption: a `U+` form that is an end point of a stated range of at least 256 code points (`U+X to U+Y`) names a block bound and is not decoded. The block U+4E00 to U+9FFF is such a range, and its lower bound is a release character. A single `U+` form outside such a range is decoded.
6. **Counts.** The log holds `real_hanzi_distinct_hits`, `pinyin_tone_distinct_hits`, `escaped_hits` and `neutral_forms_not_matched`. Each hit count is 0.
7. **No phrase list.** The scan does not search for a word list as such. A list of release forms gives one hit for each distinct form, so a list of 3 forms gives 3 hits.

## The Thai rule

- A role that opens the snapshot, a package, a slot list, a PDF, a page image or the Chinese check file runs on a Claude route.
- A non-Claude role never opens those files. A non-Claude role that opens a week file or a Thai-bearing file runs its Thai filter first.
- Every file that this card writes holds 0 Thai code points. This includes test fixtures and control files in the repository.
- **Negative Thai fixtures.** A test that needs a Thai code point builds it in memory from a code point number (a hexadecimal literal in the range of the Thai block, passed to `String.fromCodePoint`) in the fixture helper `thaiText`. A control file outside the repository may hold a Thai code point as a JSON unicode escape, which is ASCII. No tracked file holds a literal Thai character or a Thai escape sequence.
- **Output of the helper scripts.** The audit scripts print labels, counts, file names and line numbers on the standard output and the standard error. They never print a hanzi, a pinyin word or a Thai character. The token filler writes its token JSON to the file named by `--out` (a scratch path outside the repository) and prints labels only.
- **Real lists.** Only a Claude role loads the real hanzi, pinyin and id lists. A non-Claude role runs the leak scans with a synthetic list and records `real_lists: not_run (non-Claude route)`.
- No role writes Thai text. The Thai field of every package holds a slot marker.
- The Thai fill is Daniel's own later task. It is not a gate of this card.
- **Routes.** Every role takes the exact route that `ra-quota pick <role>` prints for its role name. The pick names no route by hand. A task that needs a Claude route runs the pick with `--not-family` for every non-Claude family. A pick with no route means that the task waits. The Claude 7-day quota is near its limit until 2026-12-15 15:00, so the first tasks take the route that the pick gives, and the Claude-only tasks wait for a Claude route.
- **Claude is reserved for the final acceptance.** The final acceptance needs a Claude route because it opens real data. A Red role or a Review A role on a Claude route would disqualify that family from the acceptance. So every Red pick and every Review A pick runs with `--not-family claude`. Every Green pick runs with `--not-family` for the family of the Red role of its round. The verification task records the family of each role (section "Routes" of the plan).

## The Chinese check marks

- The Chinese check is a check by the contracted Chinese speakers of the hanzi, the pinyin and the tones (F5). It is not a gate of Daniel, and no task of this card waits on it.
- Each lesson log holds the labels `chinese_check_lines: <n>` and `chinese_line_ids:`. An id is a step id and an item id, for example a reading line. An id is never a node id. The list names every Chinese line of the lesson: the headwords, the reading lines and every script item. After each fix, the audit runs again and the counts and the id list are written again from the current package.
- At the end, one hand-off file is written outside the repository: `~/Desktop/handoff/zhongwen-b1/chinese-check/zhongwen-book1-chinese-lines.tsv`. It holds, for each Chinese line: the lesson number, the step id, the line id, the hanzi, the pinyin with tone marks, and the English gloss. It holds no Thai and no node id. The closeout reports its path to the PM.

## Functional requirements

### (a) The lesson shape in the schema

- The schema holds the Zhongwen block of the sections "The lesson shape" and "The package interface". Primary, Science and Math lessons do not parse as a Zhongwen lesson, and a Zhongwen lesson parses as none of them.
- The lesson holds exactly 13 steps in the fixed order, the kinds of the table, and 1 or more tags in each step.
- A Zhongwen lesson with a wrong step order, a missing step, a missing answer reference, a Thai character in an English field, a Thai side that is neither a slot marker nor Thai text, a hanzi in an English field, a token with no node id, a hanzi outside the script range, or a reading of fewer than 3 or more than 6 lines fails the schema.
- The schema changes no line outside the Zhongwen block (`SCHEMA_DIFF_GUARD`).

### (b) The package checker

The checker is `dashboard/scripts/check-zhongwen-package.ts` with the library `dashboard/lib/zhongwen/checks.ts`. It reads the snapshot folder and the sha256 list. It has one fixed list of row ids, `ZHONGWEN_CHECK_IDS`. Every row reads the raw JSON, not the parsed value, so a row can fail when the schema row fails too. The rows before the `style-` rows can fail. The `style-` rows only warn.

| Row | What it checks |
|---|---|
| `schema` | The package parses with the package schema. |
| `meta-agree` | `lesson_number`, `grade_band` and the title of the meta equal those of the lesson. |
| `release-pin` | The release label and the knowledge space sha256 of the package equal the snapshot. |
| `unknown-ids` | Every node id of the package is in the snapshot, and its kind is `skill` or `concept` (rule ZI-7). |
| `headwords-match-order` | With `--order <file>`: the headwords of the lesson equal its line of the order file, in order. |
| `thai-chars` | The package holds 0 Thai code points. |
| `th-slots` | Every Thai side is a slot marker `[TH: <hint>]`, with the hint of 1 to 80 characters. The Thai gloss of every script field is a slot marker too. |
| `hanzi-in-snapshot` | Every hanzi of the package is a character node of the snapshot, and every hanzi stands inside a token or a note field. |
| `token-matches-node` | The hanzi of a token equals the `word` of its node. The pinyin of a token equals the `pinyinTone` of its node, character for character. |
| `pinyin-form` | Every pinyin string is NFC, lower case, with one tone mark at most for each syllable, no digit, no combining mark, and one space between syllables. |
| `pinyin-length` | In every token and in every script line, the number of syllables equals the number of hanzi. |
| `script-in-english-field` | No English field and no English side holds a hanzi or a tone-marked letter. |
| `radical-note-agrees` | Rule ZI-8. |
| `no-forward-word` | With `--order`: every token names a word of the lessons 1 to N only. |
| `headword-coverage` | Every headword stands once in the key vocabulary step, and at least once in a script step after it. |
| `line-refs` | The three `line_id` values of step 6 name three different lines of step 3. |
| `answer-refs` | Every graded item holds its answer reference. `answer_option_id` and `answer_choice_id` name a choice of their item. `answer_order` is a permutation. |
| `style-key-vocabulary`, `style-reading`, `style-counts`, `style-english` | The style defaults of the section "Style defaults". They warn. |

**Overlapping failures.** One defect can fail two rows, because the rows read the raw JSON. The table below is the complete list of overlaps. A control for a defect lists its expected failing rows as a literal set. The assertion is equality of sets, so a control that fails an extra row fails the test.

| Defect | Rows that fail |
|---|---|
| A pinyin digit, a combining mark, U+0251, an upper case letter or a double space | `schema`, `pinyin-form` |
| A Thai code point in an English side | `schema`, `thai-chars` |
| A Thai side that is neither a slot marker nor Thai text | `schema`, `th-slots` |
| A hanzi or a tone-marked letter in an English side | `schema`, `script-in-english-field` |
| A token node that is not in the snapshot | `unknown-ids` (and `schema` when the id breaks the grammar) |
| A hanzi that is not in the snapshot but in the script range | `hanzi-in-snapshot` |
| A token hanzi that differs from its node | `token-matches-node` and `hanzi-in-snapshot` when the new character is not in the snapshot |

A defect that is not in the table fails exactly one row. A style defect fails no row: the report holds `fails: 0`, the row status `warn` and `warns` equal to the count of warning rows.

The checker has a second mode, `--slots`. It prints one line for each slot: the path, a tab, the hint, a tab and the English text. It has no `--out`. It exits 1 with an empty output when the package holds a Thai code point. A hanzi line prints in the slot list only through its English gloss.

The checker has two folder modes, `--order-check` and `--coverage`, and they follow rule 10 of the section "The 14 lessons and the word order".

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
- **Sizes.** Hanzi in a script line are at least 20 pt. Pinyin above a hanzi is at least 14 pt. Hanzi in a copy box are at least 28 pt.
- **PDF/X-1a.** The final file holds no Type 3 font. Section (g) defines two accepted forms. In form A, the final file holds embedded non-Type-3 fonts, and the text of the final PDF is the proof. In form B, the Chrome PDF holds Type 3 fonts, the final file holds no font because `make-pdfx.ts` drew the text as outlines, and the Chrome PDF text is the proof.
- **Cell contract.** The renderer prints each token as one `[data-zh-word]` element. It holds one `[data-zh-cell]` for each hanzi, with the attribute `data-zh-kind` set to `full`, `hanzi-only` or `pinyin-only` (rule ZI-6).
- **Cells compared in order.** The check `CELL_COMPARE` compares ordered cells. The cells of the package, computed by an independent script (rule ZI-6), equal the cells of the HTML. The hanzi stream of the applicable PDF equals the hanzi stream of those cells. The pairing of each hanzi with the syllable above it equals the syllable of its cell. The tone letters of the PDF, in order, equal the tone letters of those cells. A swapped tone or two swapped cells fails. A count alone does not pass. The applicable PDF is the final PDF in form A and the Chrome PDF in form B.
- **Pinyin exact.** The tone marks of the PDF text equal those of the HTML text, letter by letter. The PDF text holds no U+FFFD and no missing-glyph box.
- **Alignment.** One syllable stands above one hanzi, centered, in one cell.
- **Line breaks.** A line breaks between words and never inside a word. A pinyin syllable never splits. The cell has `white-space: nowrap` and no hyphenation.
- **Student book.** It holds no answer key, no answer text and no answer reference value. It prints one `[TH:` marker for each printable slot. The printable count equals the `slots` label less the answer-reference slots (rule ZI-5).
- **Pictures.** Each picture prints one labelled placeholder box with the slot id and the caption. It holds no image file.
- **The snapshot argument.** The print script takes `--snapshot <dir>` and loads the characters of the snapshot into the render context. The radical glyph rule of section (a) uses that set. A call with no snapshot exits 2. `PRINT_COMPILE` passes the snapshot.
- A look defect that comes from the renderer goes to `measure/tech-debt.md`, unless it is a blocking look finding or a wrong output. A blocking print defect opens Phase E.

### (g) The font and print probe, before lesson 1

The probe has two parts. The first part runs before the renderer exists. The second runs after it.

- **Part 1, the fixture.** A scratch HTML fixture holds synthetic content: hanzi from CJK Extension A and Unified block characters that no release word holds, pinyin with the four tones and the neutral tone on every vowel and on the umlaut letter, one multi-syllable word, a mixed line with `[TH: hint]` markers, and the cell styles of section (f). It goes through the same Chrome print and `make-pdfx.ts` path as a lesson. The probe records `chrome_type3`, `pdfx_type3`, `cjk_font_embedded` (`yes`, `no` or `outlined`), `tone_letters_ok`, `hanzi_stream_equal`, `tone_stream_equal`, `cells_paired`, `final_text_chars`, `outline_pages_nonblank`, `missing_glyphs: 0`, `align_ok` and `word_split_lines: 0`. A vision pass reads every page of the fixture PDF.
- **Decision rule.** Each form has its own acceptance conditions. The two forms never share a label value.
  - **A, fonts kept.** All of these hold. `chrome_type3` is 0. `pdfx_type3` is 0. `cjk_font_embedded` is `yes`: the final PDF lists at least one embedded non-Type-3 font of the chosen CJK family. `make-pdfx.ts --check` exits 0. The hanzi stream, the pairing and the tone stream of the final PDF text equal the cells of the fixture. `missing_glyphs` is 0. The final PDF text is the proof of text.
  - **B, outlines.** All of these hold. `chrome_type3` is 1 or more, and this is allowed for B only. `make-pdfx.ts` draws the text as outlines by its default, so `pdfx_type3` is 0 and `cjk_font_embedded` is `outlined` (the final `pdffonts` table is empty). `make-pdfx.ts --check` exits 0 on the final file. The hanzi stream, the pairing and the tone stream of the Chrome PDF text equal the cells of the fixture. The final PDF text holds 0 script characters (`final_text_chars: 0`), because an outlined PDF has no extractable text. Every page of the final PDF is non-blank (`outline_pages_nonblank` equals the page count), and the vision pass reads the glyphs. B needs no code change. The probe log records it.
  - **C.** Neither A nor B holds. The fix lives in the Zhongwen files (the font stack, the CSS) when it can. A fix that needs a shared print file, the document wrapper or a new font file in the repository is outside this card. The task stops, and the orchestrator asks the PM. The default is B.
- **Part 2, the recheck.** After the renderer Green round, a synthetic package goes through the real renderer and the same compile path, with `--snapshot` set. The labels of part 1 hold again with the conditions of the chosen form, and `fix_needed` reads `no`.
- **Rerun.** An early Review A fix that touches the renderer, the styles, a partial or the print script makes the orchestrator rerun part 2 before lesson 1.
- The probe holds no real data. It never reads the snapshot or a package.

### (h) Each lesson passes its package check, compiles to its own PDF, and gets one look check

- `PACKAGE_CHECK` on the package of the lesson exits 0 with 0 FAIL.
- The lesson compiles to its own PDF/X-1a file in `~/Desktop/handoff/zhongwen-b1/pdf/`. The name is `Zhongwen-Advantage-Book-1-Lesson-N_PDFX-1a.pdf`, with no leading zero. The compile writes only under `--out`.
- `make-pdfx.ts --check` exits 0 on that file.
- The lesson gets one look check pass over every page. The rules file of this card is `measure/runs/zhongwen_book1_20261214/look-check-rules.md`. It derives from the archived rules of F17 with 13 steps and the Zhongwen selectors, and it adds the script rules ZL1 to ZL6: a missing glyph; a missing, wrong or detached tone mark; hanzi and pinyin out of line or overlapping; a word or a syllable split across lines; script under the size minimum; a wrong glyph form (the page lacks the `zh-Hans` language).
- The look verdict belongs to the content review role of the phase. The lesson writer never gives it. The look file names the hash of the PDF that the reviewer read (`FRESH_VERDICT`) and the run id of the reviewer (`INDEPENDENT_VERDICT`).
- A blocking look finding goes by its cause. A content cause goes to the content fix round of the phase. A product cause goes to Phase E. After each fix, the lesson compiles again, and the review role looks again at every page of each changed lesson.

### (i) The content reviews

- One content review runs after lesson 7, and one after lesson 14. The review role reads the real packages, the word rows and every page of every PDF of its phase. It writes the look check files of the phase. It reads every answer reference (`ANSWER_COVERAGE`).
- **The blocking set** holds: a Chinese line whose hanzi, pinyin or tone differs from the snapshot; a Chinese line that is wrong or unnatural; a reading with a forward word; an answer reference that is wrong; a statement that is false; a step that pupils cannot do; an unsafe activity; Thai in the file; a tag that does not fit its step; and every blocking look finding of section (h). Every other finding goes to `measure/tech-debt.md`.
- **One routing rule.** The review sends every blocking finding to the fix task of its cause. It never sends one to the debt file.
- **One criterion.** `blocking_findings_found` is the count of the original findings and never goes down. After the fixes and the fresh look checks, `blocking_findings_open` is 0.
- The next phase starts after the review is read.

### (j) The Thai text is not written here

- The Thai slots stay marked in every lesson, and the Thai gloss of the script layer is a slot too.
- The slot list of a lesson is written after its package check passes. It stays outside the repository.

### (k) Nothing is published

- No real data is pushed. The `RELEASE_LEAK_CHECK` and the `HANZI_LEAK_CHECK` pass at the end of every phase and at the verification of each opening of Phase E. They scan the working tree, the staged files, the outgoing commits with their messages, and, after the archive, the archived folder. They scan the memory files and the board file too.
- A Claude role runs the closing scan on all records up to the closeout, and before each push (`PUSH_SCAN`).

## Non-functional requirements

- **Frozen product files, one controlled exception.** The net product diff against `track_base_sha` is a subset of the union of the recorded commits. Each recorded commit holds only the paths of its round and role (the permitted paths of the section "The controlled exception"). The schema is checked commit by commit: only the Zhongwen block changes.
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

The product files stay frozen at `track_base_sha`, the parent of the first commit of this card. Two kinds of change exist. The plan records each commit in a run file right after it is made.

- **Planned changes (Phase 1).** Three rounds: the schema block, the checker and the renderer with its print script. Each round holds one Red commit and one Green commit. Red and Green of a round use different model families. A wrong-output finding of the early Review A may add a review fix round, with its own Red and Green commits, recorded in the section `## P1` with the round name `fix`.
- **The late exception (Phase E).** It runs only if a blocking print defect or a spec finding needs a product fix after lesson 1. A blocking print defect is a blocking look finding whose cause is the renderer, a template, the CSS or a print script. A content problem does not open Phase E.
- **Two openings.** E1 opens at the first such defect. E2 opens in one of two cases: a new product defect appears after E1 closed, or E1 closed with a `carried_finding`. A third need stops the card, and the orchestrator tells the PM. Each opening has its own base SHA, its own Red test file (`zhongwen-exception-fix-e1.test.ts`, `zhongwen-exception-fix-e2.test.ts`) and its own section of the record. The count of openings is the count of `## E<n>` sections. The section `## P1` is not an opening.
- **What an opening holds.** A Red task, a Green task by another family, a full reprint of every lesson already printed, a fresh look check of every reprinted page by a role other than the Green role, a Review A, a reconcile task and a verification task. The base task and the verification task record the schedule impact.
- **Reprint after any late renderer change.** A change of the renderer, the styles, a partial, the print script or the schema, after any lesson was printed, forces a full reprint of every printed lesson and a fresh look check of every reprinted page. This holds for an opening of Phase E and for any other commit. A shared print file is the sign for this card that a change is wrong, not the trigger for a reprint.
- **A carried finding.** A product finding that stays open after the fresh look checks of E1 is recorded as `carried_finding: <id>`. It opens E2 and is closed there. A carried finding of E2 is a third need.
- **The product files** are `dashboard/lib/zhongwen/`, `dashboard/templates/partials/zhongwen/`, `dashboard/scripts/check-zhongwen-package.ts`, `dashboard/scripts/print/make-zhongwen-lesson-pdf.ts`, the tests and fixtures with a Zhongwen name, the Zhongwen block of `dashboard/lib/workbook-schema.ts`, and the one narrow edit of `dashboard/__tests__/section-order-print-rules.test.ts` (rule ZI-10).
- **The record** is `measure/runs/zhongwen_book1_20261214/exception-record.md`. Every commit that touches a product file is a recorded commit. The role that makes it writes its full 40-character SHA and its file list into the record in the same task, and commits the record alone. A product file that differs from the base without a recorded commit is a blocking finding.
- **The permitted paths.** Each recorded commit holds the paths of its round and role only. The table gives the set for each kind. A path outside the set is a blocking finding. A shared print file, the document wrapper or a Primary, Science or Math file in a recorded commit is a blocking finding.

| Commit | Permitted paths |
|---|---|
| Schema Red | `dashboard/__tests__/zhongwen-lesson-schema.test.ts`, `dashboard/__tests__/fixtures/zhongwen-fixtures.ts` |
| Schema Green | `dashboard/lib/workbook-schema.ts` (the Zhongwen block), `dashboard/lib/zhongwen/package.ts` |
| Checker Red | `dashboard/__tests__/zhongwen-package-checks.test.ts`, `dashboard/__tests__/zhongwen-release.test.ts`, the fixture file (added lines only) |
| Checker Green | `dashboard/lib/zhongwen/release.ts`, `dashboard/lib/zhongwen/checks.ts`, `dashboard/scripts/check-zhongwen-package.ts` |
| Renderer Red | `dashboard/__tests__/zhongwen-render.test.ts`, `dashboard/__tests__/zhongwen-print-script.test.ts`, the fixture file (added lines only), `dashboard/__tests__/section-order-print-rules.test.ts` (rule ZI-10 only) |
| Renderer Green | `dashboard/lib/zhongwen/render.ts`, `styles.ts`, `output-path.ts`, `dashboard/templates/partials/zhongwen/*.html`, `dashboard/scripts/print/make-zhongwen-lesson-pdf.ts` |
| Review fix Red (early) | `dashboard/__tests__/zhongwen-review-fix-p1.test.ts`, the fixture file (added lines only) |
| Review fix Green (early) | The paths that its Red log names, from the Green sets above |
| E<n> Red | `dashboard/__tests__/zhongwen-exception-fix-e<n>.test.ts`, the fixture file (added lines only) |
| E<n> Green | The paths that its Red log names, from the product files above, never the schema block, the package schema, the checker or the release reader |

- **The Red commit names the Green paths.** The record line of every Red commit, and its Red log, hold `green_paths: <list>`. Each Green commit holds the paths of that list or a subset. The guard compares them. A planned round names the Green set of the table. A review fix or an opening names the paths of its fix.
- **The limit.** Phase E does not change the schema block, the package schema, the checker or the release reader. A fix that needs one of them, or a shared file, is outside this exception. The role stops, and the orchestrator asks the PM.
- **No exception, no change.** When Phase E does not run, the product diff holds the planned changes only, and the plan marks Phase E as not run with the review results as evidence.

## Dates

| Date | What | Source |
|---|---|---|
| 2026-12-14 | Card opened at `[~]`. | PM order |
| 2026-12-18 | The Chinese speakers' contract is due. Not a gate of this card. A print-schedule risk of the program (F5). | F5 |
| 2027-01-22 | Demo-ready, the freeze: all 14 lessons written and content reviewed. The dated check records the progress and the warning. | F1 |
| 2027-04-09 | Print order by this date. It is outside this card. | F1 |

All dates are internal. The card holds one dated check task, for the freeze. An opening of Phase E records its schedule impact (the days left to the freeze) when it opens and before the paused phase resumes. When the freeze is at risk, the orchestrator tells the PM at once. The card does not decide the demo scope. A task before the closeout writes the dated check record when the card finishes before the date. It uses its own date and `early: yes`. The final acceptance reads that record.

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
- [ ] `INDICATOR_ORDER` prints `ok` for the lesson, with `--expected-last` equal to the lesson number. No token names a word of a later lesson.
- [ ] The language audit passes before the first compile. The duplicate audit holds no repeat that needs a rewrite. Both run again after each content fix round.
- [ ] The lesson compiles to its own PDF/X-1a file, and `make-pdfx.ts --check` exits 0 on it. The final PDF holds no Type 3 font. The cells of the applicable PDF equal the cells of the package in order (`CELL_COMPARE`).
- [ ] The student book prints one `[TH:` marker for each printable slot.
- [ ] The look check file of the lesson lists every page, and `pages_listed` equals the page count. It names the current PDF hash and an independent reviewer. It holds no open blocking finding. Rule 9 reads `not applicable`.
- [ ] The lesson log holds `chinese_check_lines` and `chinese_line_ids`, rewritten after each fix.
- [ ] The slot list of the lesson is written after the package check, and it stays outside the repository.
- [ ] The content review of the phase lists every blocking finding with its id, its cause and its status. `blocking_findings_open` is 0, `blocking_findings_found` keeps the original count, and `answers_reviewed` equals `answer_items` for each lesson.

### The set for the card

- [ ] The audit scripts pass their synthetic controls before any task that needs them: the good package passes, and each bad package fails with its own label. The controls include hanzi that the snapshot does not hold, pinyin with no tone mark, a wrong tone number form, a hanzi and pinyin length mismatch, a Thai gloss that is not a slot marker, a release word in an English field, an over-limit gloss, and a node id in a log.
- [ ] The controls pass through the real checker after the checker Green round (`CONTROL_FIDELITY`), and the script hashes stay equal at every gate (`SCRIPT_PINS`).
- [ ] The snapshot pin passes: the four files equal the sha256 list, and the labels agree.
- [ ] The order pre-flight records 153 words, the lesson sizes, `shortfall: 0`, every word in exactly one lesson, and 0 prerequisite edges against the order.
- [ ] The font and print probe records its decision (A, B or C) before lesson 1, and the recheck after the renderer holds `fix_needed: no`.
- [ ] Each Red file of the three rounds fails at its Red base and passes at its Green head. The task that makes each commit records it right after.
- [ ] The PR1 edit is narrow (`PR1_NARROW_EDIT`) and `PROJECT_TESTS` stays at the base set after the first Zhongwen partial.
- [ ] The schema history holds the Zhongwen block and nothing else, commit by commit.
- [ ] The net product diff against `track_base_sha` is a subset of the union of the recorded commits. A phase without a recorded commit holds an empty product diff.
- [ ] `PROJECT_TESTS`, `PROJECT_TSC` and `PROJECT_LINT` pass at the end of every phase, against the base set of the Phase 1 base task.
- [ ] `THAI_GREP`, `RELEASE_LEAK_CHECK` and `HANZI_LEAK_CHECK` are clean, each with its control, at the end of every phase and at the closeout, over the working tree, the staged files, the outgoing commits and the archived folder.
- [ ] `HEADWORD_COVERAGE` holds: 153 words, each in exactly one package.
- [ ] The review pass gives no wrong-output finding.
- [ ] Phase E ran, or the plan marks it not run with the review results as evidence.
- [ ] The dated check record exists before the final acceptance, and the dated check of 2027-01-22 records the progress and the warning.
- [ ] The Chinese check hand-off file exists outside the repository before the final acceptance, with 0 Thai code points, and the closeout reports its path to the PM.
- [ ] `measure/tech-debt.md` and `measure/lessons-learned.md` hold 50 lines or fewer and 0 Thai characters, checked after the last review row (`MEMORY_LIMIT`).
- [ ] The track folder is archived at the closeout. The archive does not wait for publication. The archived folder holds the four card files, and the leak scans cover it.

## Open questions for the PM (each has a default)

1. **The lesson shape.** Default: the 13 English steps with a script layer, as its own schema block (the section "The lesson shape"). The alternative is a 12-step shape of the Science or Math kind. It does not fit a reading product.
2. **The split.** Default: level 1 in lessons 1 to 7 (12, 12, 12, 12, 12, 12, 11 words) and level 2 in lessons 8 to 14 (10 words each). The alternative is a flat split of 13 lessons with 11 words and one with 10. It mixes the two levels in lesson 8.
3. **The order inside a level.** Default: radical edges first-come, by the rule of the section "The 14 lessons and the word order". The alternative is the release order alone.
4. **The font probe outcome.** Default: B when A is not reachable. A fix that needs a shared print file or a new font file in the repository stops the task and asks the PM.
5. **The commit labels.** The PM order names the Mastery commit `3053eee`. The MANIFEST names the source commit `d2d3fc93`. Default: record both labels, and use the sha256 list as the pin.
6. **The closed word list and the reading length.** Default: a reading uses words of the lessons 1 to N only. A reading holds 3 to 6 lines (rule ZI-9). A lesson that cannot make 3 lines stops and asks the PM, with the default of 3 lines that repeat tokens. The alternative is to allow a counted number of forward words.
7. **Stroke order.** Default: stroke counts and radical notes only, because the release holds no stroke order. A stroke order diagram needs a source outside the release. The program plan names stroke order, so this is a deferral, not a removal.
8. **The Thai gloss of the script layer.** Default: a bilingual `th` field with a slot marker for every headword and every script line. The Daniel fill follows later.
9. **The hand-off file form.** Default: one TSV file in `~/Desktop/handoff/zhongwen-b1/chinese-check/`.
10. **The dated checks.** Default: one dated check, for the freeze 2027-01-22. The print date 2027-04-09 is outside the card.
11. **The memory files.** Both sit at 50 lines, and the P4 rows already share one line (F21). Default: a task before the review pass makes room for two lines in each file by condensing rows of this card and the older rows in place, without a loss of fact. A second task adds the review rows and checks both limits. When room cannot be made without a cut in a row of another card, the task stops and the orchestrator asks the PM.
12. **The exception rule and the number of openings.** Default: the controlled exception with two openings. A third need stops the card.
13. **The product commit tag.** Default: `(track_id: zhongwen_book1_20261214)` in every product commit subject.
14. **The Chinese speakers' contract.** The contract is due 2026-12-18, and the capacity plan sets a print stop rule for that date. The strategy lists that stop rule as OPEN. Default: this card goes on and does not wait. The orchestrator tells the PM if the freeze is at risk.

## Spec review record

Round 1 reviewed head 5acde944 (run_id 11250, route `openai/gpt-6.3-astra#high`). The result file is `measure/runs/zhongwen_book1_20261214/spec-review-5acde944.json`, with its log. It failed with 14 Blockers (F1 to F14), 8 Majors (F15 to F22) and 1 Nit (F23). The orchestrator committed those files (the audit role makes no commit). This revision (run_id 11252, author `claude-agent/sonnet#high`) answers every finding in the card files. The disposition form is the one of `contracts.md` (FIX, CONTEST, ESCALATE or DECLINE).

The line for the result block of this revision:

`dispositions: F1=FIX; F2=FIX; F3=FIX; F4=FIX; F5=FIX; F6=FIX; F7=FIX; F8=FIX; F9=FIX; F10=FIX; F11=FIX; F12=FIX; F13=FIX; F14=FIX; F15=FIX; F16=FIX; F17=FIX; F18=FIX; F19=FIX; F20=FIX; F21=FIX; F22=FIX; F23=FIX`

No finding is contested, escalated or declined. The table gives each finding, its severity, its disposition and the place where the card answers it. The place names a section of this file, a row or task of `plan.md`, and a row of `test-strategy.md` (written `S` plus its section number).

| Id | Severity | Disposition | Where the card answers it |
|---|---|---|---|
| F1 | Blocker | FIX | Spec: ZI-10, the permitted paths table (Renderer Red). Plan: Z-D1, row `PR1_NARROW_EDIT`, the renderer Red task, the product list. Strategy: rows ZP14 and K23 to K24. |
| F2 | Blocker | FIX | Spec: the section "The package interface" (ZI-1 to ZI-11). Plan: the Phase 1 audit script task reads these names. Strategy: rows ZS1 to ZS20. |
| F3 | Blocker | FIX | Spec: ZI-2 (script range), ZI-7 (grammar apart from membership). Plan: Z-D3. Strategy: rows ZS8, ZS16 and ZK3. |
| F4 | Blocker | FIX | Spec: F11, ZI-8, check row `radical-note-agrees`. Strategy: rows ZK9, ZK9b, ZR6 and mutants MK6, MK7, MK23. |
| F5 | Blocker | FIX | Plan: rows `SCRIPT_AUDIT` and `CHINESE_MARKS`. Strategy: control ZC14 and ZC24. |
| F6 | Blocker | FIX | Spec: section (b), the overlap table, the four style row ids. Strategy: rows ZK2, ZK16, ZK18 and mutants MK13 to MK14. |
| F7 | Blocker | FIX | Spec: rules 7, 8 and 10 of the section "The 14 lessons and the word order". Plan: rows `ORDER_PREFLIGHT` and `INDICATOR_ORDER`. Strategy: controls ZC22, ZC25 and row ZK15. |
| F8 | Blocker | FIX | Spec: rule ZP-1. Plan: row `HANZI_LEAK_CHECK`. Strategy: controls LK1 to LK9. |
| F9 | Blocker | FIX | Spec: sections (f) and (g), decision rule A and B. Plan: row `PRINT_COMPILE` and `FONT_PROBE`. Strategy: controls FP5 to FP14 and section 4.2. |
| F10 | Blocker | FIX | Spec: ZI-6, section (f) cell contract and snapshot argument. Plan: rows `CELL_COMPARE`, `PRINT_COMPILE`. Strategy: rows ZP1, ZP8, ZP15 and ZX2. |
| F11 | Blocker | FIX | Spec: the Thai rule (Claude is reserved). Plan: the section "Routes". Strategy: section 2.1. |
| F12 | Blocker | FIX | Spec: the controlled exception, the permitted paths table. Plan: Z-D1, rows `EXCEPTION_GUARD` and `EXCEPTION_RECORD`. Strategy: section 3.8, scenarios K1 to K25. |
| F13 | Blocker | FIX | Plan: the order of Phase 4, the early dated record task, the row `DATED_CHECK`, the archive task. Strategy: controls DC1 to DC9. |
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

**Rules for the second round.**

- The re-review runs after this revision is committed. The audited head is the revision commit. A model family other than the author runs it (`ra-quota pick spec-review` with `--not-family claude`). It receives the section above and checks each disposition against the card files.
- A re-run happens only after a committed revision of `spec.md` or `plan.md` (the rule of the orchestrator). After a second fail, the user accepts the remaining findings as risks, or stops the run. No third review runs.
- The orchestrator commits the result files of the re-review. The audit role makes no commit.
- A later revision of `spec.md` or `plan.md` by the strategy review lists each changed requirement with its finding id in the revision commit message, so that the risk decision of the user can read it.
- Strategy and Review A re-check the design of the record, the guards, the probe and the dated checks.
