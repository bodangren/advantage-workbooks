# Pass plan: tag-only pass for the printed Origins 2 lessons

Track `reading_content_tags_20261127`, Phase 3. English only. Written 2026-11-27 at `role_base_sha` 266a64b4.

## Finding: two programs, not one book

- **Primary Advantage Origins 2** is `content/primary/origins-2/l01.json` to `l14.json`. It has `meta.book` origins-2, CEFR A0, `meta.raLevel` 2, and the Pip stories. The legacy Primary database holds its articles.
- **Reading Advantage Origins 2** is a separate printed book, sold in Tutor Advantage. Its source is the old book planner Google Sheet and the live bucket. No repository holds its article manifest.
- Evidence: `advantage-pr/08-strategy/product-strategy-2026-2027.md` lines 92 and 98; `reading-advantage-monorepo/docs/primary-book-editions.md` lines 45, 53, 261; `Workbooks/docs/content-plans/a30-book-editions-plan.md` lines 88, 89, 104; `primary-advantage/prisma/schema.prisma` (the legacy `Article` model has no book or series field); `primary/origins-2-a0/project.json` (`type` primary).
- The Workbooks `secondary/` folder holds only `origins-3.1-a1`. No Reading Advantage Origins 2 source exists in this repository.

## Decision (PM, 2026-11-27)

NOTE: The pass target is the printed Primary Origins 2 files `l01` to `l14`. The PM accepted this default. The team opens no Reading Advantage Origins 2 row or package folder until an article manifest exists. This is a note, not a wait.

## Source of the article text

- Article text, vocabulary, questions, and activities come from the package files `content/primary/origins-2/l01.json` to `l14.json`.
- Each file keeps the printed text. The legacy Primary database article id is in `db.legacy.articleId`.
- The pass reads no database and uses no credential.

## Tag fields to add

- `tags.targetObjectives`: the proposed target ids from the proposal table.
- `tags.supportingObjectives`: the proposed supporting ids from the proposal table.
- `tags.glossedNodes`: unchanged by this pass. A later task decides it from the graph.
- `objectives` on each question in `bank.mcq`, `bank.saq`, and `bank.laq`: the crosswalk of the old id.
- Each file already holds legacy short ids. The pass replaces them with ids from the published key snapshot.

## Locked fields

- Do not edit `meta.printed.lock`, `text` (paragraphs), `glossary` (vocabulary), question text, options, answers, evidence, or `activities`.
- The lock hashes `paragraphs`, `vocabulary`, `questions`, and `activities` must stay equal after the pass.
- The `objectives` field of a question is a tag. `lockHashes` in `dashboard/lib/lesson-package/import-printed.ts` hashes only the question, the printed options, and the answer. It does not hash `objectives`, so tagging keeps the lock valid.

## Validation commands

```bash
cd dashboard && npx tsx scripts/check-lesson-package.ts ../content/primary/origins-2
mkdir -p /tmp/rct-p3 && cd dashboard && npx tsx scripts/export-tags.ts --out /tmp/rct-p3/tags.json
git diff --stat -- content/primary/origins-2
```

- Expected: no `fail` result and no unknown objective id.
- `check-lesson-package.ts` gives 14 expected bank-level warnings on these files (Primary packages, not Reading).
- Compare the new tags export with the committed `content/primary/tags.json`. Only the 14 `o2/N` entries change.
- Optional proof of the question rule: copy the files to a temp folder and set `meta.program` to `reading`. Run the check there. Do not commit the temp copy. The printed files have 10 MCQ, 5 SAQ, and 5 LAQ, so the 10/3/1 rule can pass.
- The files stay `meta.program` primary. Reading status needs a manifest.

## Lessons

| Lesson | File | Key | Book | Article id (legacy Primary database) |
|---|---|---|---|---|
| l01 | `content/primary/origins-2/l01.json` | `o2/1` | origins-2 | `cmgqx8v6602p3t79btatvfjuw` |
| l02 | `content/primary/origins-2/l02.json` | `o2/2` | origins-2 | `cmgqx5orz02mjt79bwvfnndan` |
| l03 | `content/primary/origins-2/l03.json` | `o2/3` | origins-2 | `cmgqx869w02ogt79bw2io9h8x` |
| l04 | `content/primary/origins-2/l04.json` | `o2/4` | origins-2 | `cmgqx6jsj02n6t79bndt5dfz3` |
| l05 | `content/primary/origins-2/l05.json` | `o2/5` | origins-2 | `cmgqx3ase02kmt79bokadq5kq` |
| l06 | `content/primary/origins-2/l06.json` | `o2/6` | origins-2 | `cmgqx2jpn02jzt79b3vddpbqg` |
| l07 | `content/primary/origins-2/l07.json` | `o2/7` | origins-2 | `cmgqwqttc02agt79bu70tnn77` |
| l08 | `content/primary/origins-2/l08.json` | `o2/8` | origins-2 | `cmgqwjryb025ct79b7sk7eniv` |
| l09 | `content/primary/origins-2/l09.json` | `o2/9` | origins-2 | `cmgqw4k3e01v8t79bvnxhviym` |
| l10 | `content/primary/origins-2/l10.json` | `o2/10` | origins-2 | `cmgqw2xjt01tyt79bpr10b65a` |
| l11 | `content/primary/origins-2/l11.json` | `o2/11` | origins-2 | `cmgqw5grp01vvt79bhrv8p6wo` |
| l12 | `content/primary/origins-2/l12.json` | `o2/12` | origins-2 | `cmgqwi2v60242t79bum2yj76o` |
| l13 | `content/primary/origins-2/l13.json` | `o2/13` | origins-2 | `cmgqw91v601ybt79bqg631j6n` |
| l14 | `content/primary/origins-2/l14.json` | `o2/14` | origins-2 | `cmgqw3mmi01ult79bgi4ilosw` |

## Gap found: the key starts above the lessons

- The published key has 258 rows. Every row sits at GSE 22 to 42.
- The old tags of the 14 lessons sit at GSE 10 to 21. No old id is in the key snapshot.
- All 145 young ids of the key are in the legacy key of `content/primary/tags.json`. All tags in the proposal are valid there.
- The key has no young listening ids. The old `L` ids map to reading ids.
- The key has adult `AR` and `AL` ids. The learners of these lessons are children, so the proposal uses no `AR` or `AL` id.
- Two old ids have no key match: `R20.2` (plural nouns) and `R10.2` (question mark). The proposal drops them.
- The proposal maps by meaning, not by equal GSE. The nearest key ids sit 1 to 12 GSE points above the old ids.

## Crosswalk (proposal)

| Legacy id | Legacy GSE | Proposed key id | Key title (English) |
|---|---|---|---|
| R17.2 | 17 | R23.8 | I can read words and phrases on known topics when pictures help |
| R17.1 | 17 | R22.1 | I can read easy words about myself and my family |
| R21.2 | 21 | R23.3 | I can pick out words I know while I read |
| R18.3 | 18 | R24.6 | I can read short texts and make sense of common phrases |
| R19.1 | 19 | R23.5 | I can read words from one set, like foods, and link them |
| L19.2 | 19 | R23.6 | I can read a description of a place when pictures help |
| L18.1 | 18 | R24.4 | I can read cartoon stories and pick out the key words |
| L21.1 | 21 | R22.1 | I can read easy words about myself and my family |
| L12.1 | 12 | R25.4 | I can read positive and negative sentences and tell them apart |
| L21.2 | 21 | R24.2 | I can read sentences that name everyday things, with pictures |
| L13.2 | 13 | R24.6 | I can read short texts and make sense of common phrases |
| L10.6 | 10 | R23.8 | I can read words and phrases on known topics when pictures help |
| L15.1 | 15 | R23.3 | I can pick out words I know while I read |
| L16.1 | 16 | R23.8 | I can read words and phrases on known topics when pictures help |
| R14.1 | 14 | R23.1 | I can read a sentence from left to right |
| R21.1 | 21 | R23.3 | I can pick out words I know while I read |
| R21.4 | 21 | R23.7 | I can guess a word's meaning from its picture as I read |
| L19.3 | 19 | R23.2 | I can read classroom instructions and then do the activity |
| L19.4 | 19 | R23.3 | I can pick out words I know while I read |
| R20.2 | 20 | none | no key id for this skill |
| R10.2 | 10 | none | no key id for this skill |

## Proposal: lesson to objective ids

Rule: each old target maps through the crosswalk. Duplicates collapse. Each proposed target has at least 2 questions (the check below confirms it).

| Lesson | Legacy target GSE | Proposed target ids | Questions on each target | Proposed supporting ids |
|---|---|---|---|---|
| l01 | 17-21 | R23.8, R23.6, R23.3 | 10, 5, 3 | R25.4, R24.4, R23.2, R24.2, R23.1, R22.1, R23.7 |
| l02 | 17-19 | R23.8, R23.6, R22.1 | 5, 10, 2 | R25.4, R23.3, R24.4, R23.2, R24.2, R23.1, R23.7 |
| l03 | 17-21 | R23.8, R22.1 | 7, 6 | R25.4, R23.3, R24.4, R23.6, R23.2, R24.2, R23.1, R23.7 |
| l04 | 12-21 | R23.3, R23.8, R25.4 | 5, 5, 4 | R24.4, R23.6, R23.2, R24.2, R23.1, R22.1, R23.7 |
| l05 | 17-21 | R22.1, R23.3 | 8, 4 | R23.8, R25.4, R24.4, R23.6, R23.2, R24.2, R23.1, R23.7 |
| l06 | 17-21 | R23.8, R23.6, R23.3 | 7, 7, 4 | R25.4, R24.4, R23.2, R23.1, R23.7 |
| l07 | 17-19 | R23.8, R23.6, R24.6 | 7, 7, 2 | R25.4, R23.3, R24.4, R23.2, R24.2, R23.1, R22.1, R23.7 |
| l08 | 17-21 | R23.8, R23.6, R24.2 | 9, 6, 3 | R25.4, R24.4, R23.2, R23.3, R23.1, R22.1, R23.7 |
| l09 | 13-18 | R24.6, R22.1 | 4, 7 | R23.8, R25.4, R23.3, R24.4, R23.6, R23.2, R24.2, R23.1, R23.7 |
| l10 | 12-19 | R23.5, R25.4, R24.4 | 4, 3, 13 | R23.8, R23.3, R23.2, R22.1, R23.1, R23.7 |
| l11 | 12-21 | R23.3, R25.4, R23.8 | 5, 4, 8 | R24.4, R23.6, R23.2, R24.2, R23.1, R22.1, R23.7 |
| l12 | 17-21 | R22.1, R23.3 | 9, 3 | R23.8, R25.4, R24.4, R23.6, R23.2, R24.2, R23.1, R23.7 |
| l13 | 17-21 | R23.8, R23.3, R23.6 | 9, 5, 5 | R25.4, R24.4, R23.2, R24.2, R23.1, R22.1, R23.7 |
| l14 | 17-21 | R23.8, R23.6, R24.2 | 10, 5, 4 | R25.4, R23.3, R24.4, R23.2, R23.1, R22.1, R23.7 |

- Checked: every proposed id is in the key snapshot. No target has fewer than 2 questions.
- The proposal is a proposal. The tagging is a later Red/Green task.

## Tasks for the tagging pass

One later task is enough. The crosswalk is one rule, so one script and one test cover all 14 lessons.

- Red: a test that reads the crosswalk and the 14 files and fails on a missing key id, on a target with fewer than 2 questions, and on a changed lock hash.
- Green: `dashboard/scripts/` script that applies the crosswalk to `tags.targetObjectives`, `tags.supportingObjectives`, and each question `objectives`. Run the validation commands.
- Closeout: regenerate `content/primary/tags.json` and commit the 14 changed entries.

## Daniel gates (only the four gate types)

| Gate type | Needed? | Why |
|---|---|---|
| Money (paid generation) | No | The pass edits tags only. No generation. |
| Deletion (old article) | No | The pass removes no article, question, or file. |
| Public claim or date | No | The pass sets no date and no public text. |
| Thai text | No | The pass adds no Thai title and no Thai reason sentence. If one is added later, that is a Thai gate. |

Gates found: 0.
