# Answers to the five monorepo questions, from the code (read only)

Track: `primary_injector_20261001`. Date: 2026-12-08. Role: strategy (read only).
Workbooks HEAD: `d185fd44`. Monorepo HEAD: `05bc4a6cd`.
Prefix `mono:` is a path in `../reading-advantage-monorepo`. Prefix `wb:` is a path in this repository.
Source of the order: PM, 2026-12-08 23:45. The PM wants answers from the code, not from the Monorepo session.

## Method and limits

- I read code, migrations, and documents. I opened no database and no network connection. I wrote nothing in the monorepo.
- The monorepo working tree has 25 changed or untracked paths. None of them is a schema file, a migration, `packages/domain/src/primary-books`, `packages/domain/src/primary-mastery`, or an app source file of Primary.
- Two files that I cite are untracked in the monorepo: `mono:apps/primary-advantage/cloudbuild-backfill.yaml` and `mono:docs/deployment/tutor-switch-brief.md`. The notes below name them.
- The code shows what a database can do. It does not show what the production database holds. Each answer lists what the code does not prove.
- The count of 28 comes from `wb:measure/runs/primary_injector_20261001/state-p4-20261208.txt:27-29`: 154 workbook packages minus 126 mapped packages. The split is 24 at level 7 and 4 at level 8. Levels 5, 6, and 9 have no unmapped workbook package.
- I read `wb:content/primary/tags.json` for the book key prefixes and the `legacy` flag only. I did not use it for any count.
- One scratch check: the query of question 3 ran on an in-memory PGlite with synthetic rows. The script sits outside the repository (`/tmp`) and is not committed. Result: 17 labeled counts equal their expected integers, and a write inside a `READ ONLY` transaction fails. PGlite is not the production schema.

## Summary

| # | Question | Answer | Confidence | Phase 5 default |
|---|---|---|---|---|
| 1 | Writer of the 28 lessons without an old id | The importer would insert a second article in either order. Today it cannot write, because it throws on the 11 book keys of levels 5 to 9. | high | Holds. The importer needs a monorepo change before it touches levels 5 to 9. |
| 2 | Update in place of the 229 | Yes. No constraint, trigger, cache, or app rule blocks it. Student rows key on the article id. | high | Holds. |
| 3 | Student rows that point at the replaced ids | The count is unknown; the query below gives it. The app never joins a stored answer to a question row. | high for the structure, none for the count | Changes. A count of 0 is not a need of the code. Record the counts. |
| 4 | Key for `primary_article_objectives` | The article uuid and the question uuids from `db.new`. No code accepts them today. | high | Changes. The monorepo must accept a new key before the export helps. |
| 5 | `author_id`, `is_public`, `sub_genre`, `topic` | Primary needs none of them. The update sets `sub_genre` to NULL on the 229. | high | Holds, with one note. |

## Question 1: who writes the 28 lessons without an old id

**Answer.** The importer does insert an article for an approved workbook package with no legacy id. It would duplicate the injector article in either order. The default (injector is the single writer, importer skips `db.new`) is right. No code skips `db.new` today. A monorepo change is needed before the importer touches levels 5 to 9.

**Evidence.**

- The insert: `mono:packages/domain/src/primary-books/import.ts:91-94` (`approved`, no legacy id: `articleId = newId()` and `insertArticle`). `insertArticle` is at `:124-130`.
- The importer builds its own media paths from its own uuid: `mono:packages/domain/src/primary-books/mapping.ts:136-137` and `:293,299`. The bucket has no object under that uuid.
- The importer finds an existing article by `primary_book_lessons.key` (`import.ts:76-81`). For a legacy article it uses `primary_legacy_id_map` with `db.legacy.articleId`, `meta.printed.articleId`, or `meta.replaces` (`import.ts:82-90`; `mapping.ts:39-41`). It never reads the title or `db.new`.
- No code reads `db.new`. The package schema types `db.legacy` only (`mono:packages/domain/src/primary-books/package-schema.ts:67-72`). A search for `db.new` over `packages/domain/src`, `packages/domain/scripts`, and `apps/primary-advantage` gives 0 code hits.
- A package that exists as a lesson row with an article id and no legacy id goes to `replaceArticleContent` (`import.ts:77-80`, `:140-152`). That path overwrites the article and deletes and re-inserts its question rows with importer ids.
- The injector does not know the importer either. `planIds` never reads `primary_book_lessons` or the title (`wb:dashboard/lib/inject/new-db.ts:65-102`).
- The 126 workbook packages with `meta.replaces` have no problem. The importer links them through the map and writes no article (`import.ts:82-90`; field `wb:dashboard/lib/inject/legacy.ts:169-171`).
- Today the importer cannot write any level 5 to 9 package. `BOOKS` holds only `o1`, `o2`, `o3-1`, `o3-2`, `q4` (`mapping.ts:10-16`). The book keys of levels 5 to 9 are `q5`, `q6-1`, `q6-2`, `a7-1`, `a7-2`, `a8-1`, `a8-2`, `a8-3`, `a9-1`, `a9-2`, `a9-3` (`wb:content/primary/tags.json`). The importer throws `unknown book key` for each (`import.ts:70-71`). The script reports `FAILED` and exits 1 (`mono:packages/domain/scripts/import-lesson-packages.ts:98-101`).
- The 396 bank packages are skipped by role (`import.ts:65`). No bank article ever gets a lesson row from the importer.
- The production catalogue build imports five folders only (`origins-1`, `origins-2`, `origins-3.1`, `origins-3.2`, `quest-4`) and expects 70 lessons (`mono:apps/primary-advantage/cloudbuild-catalogue.yaml:94-97,126`).

**Minimal monorepo change (described, not written).** The change is needed in one case only. Someone adds the 11 book keys to `BOOKS`, or runs the importer on a level 5 to 9 folder.

1. `mono:packages/domain/src/primary-books/package-schema.ts:67-72`: add `new: z.object({ articleId: z.string().uuid() }).passthrough().optional()` to `db`.
2. `mono:packages/domain/src/primary-books/import.ts`: after the book check (line 71), when `pkg.db.new?.articleId` is set and the package has no legacy id, set `articleId` to that value. Set the action to `linked`. Skip `insertArticle` and `replaceArticleContent`. Write the catalogue row and call `replaceArticleLinks` for a tagged package.
3. The branch at `import.ts:77-80` must also use that rule. Without it, a second import run overwrites the injector article.
4. Add the 11 keys to `BOOKS` in the same change, and add tests in `mono:packages/domain/src/primary-books/__tests__/import.test.ts`.
5. Optional guard: an approved package with no legacy id and no `db.new` at levels 5 to 9 reports `awaiting-injector` and inserts nothing.

**Order of work.** The injector writes first and the importer links second. The reverse order gives a second article.

**Not proven by reading.**

- Which importer commit is deployed.
- Whether anyone ran the importer on a level 5 to 9 folder by hand. The code says it would have thrown.
- Whether the 154 workbook packages of levels 5 to 9 need class-book catalogue rows at all. That is a product decision. It is outside the five questions.

**Effect on the plan.** The default holds. No monorepo change is needed for the first write, because the importer cannot touch levels 5 to 9 today. Ask the Monorepo session for the change above before any level 5 to 9 catalogue import. Until then, nobody runs the importer on `quest-5` to `adventure-9.3`.

## Question 2: update in place of an article with a legacy id

**Answer.** Yes. The injector may update the article row in place and replace its child rows. Nothing in the code blocks it or expects otherwise. Student rows reference the article id, which the update keeps. The update keeps `id` and `created_at` (`wb:dashboard/lib/inject/new-db.ts:225-242` sets only the listed columns and `updated_at`).

**Evidence.**

- Constraints on the child rows: the three question tables and the flashcard table have a primary key and a foreign key to `articles` with `ON DELETE cascade`. They have no other unique index (`mono:packages/db/src/schema/questions.ts:8-49`; `mono:packages/db/src/schema/primary.ts:161-176`).
- No table has a foreign key that points at a question row or at a flashcard row. A search of `packages/db` for such a reference gives 0 hits.
- No trigger touches these tables. A search of every migration file that contains a trigger finds no mention of these tables. A search for row level security and policies on these tables gives 0 hits.
- No cache. A search for `unstable_cache`, `revalidateTag`, and `revalidatePath` over `mono:apps/primary-advantage/server` and `app` gives one hit, in a test file.
- The importer treats a legacy article as read only, but only as its own policy. The text is in a comment (`mono:packages/domain/src/primary-books/import.ts:45-47`; `mapping.ts:87`). No code enforces it.
- The book-edition note proposes that a published edition keeps its question ids (`mono:docs/primary-book-editions.md:99-104`). Its status is `proposed defaults` (line 3). No edition migration exists. A search of `packages/db/drizzle` for `edition` gives 0 files.
- The `tutor_compat` views are plain views (`mono:packages/db/drizzle/0061_tutor_compat_views.sql:7-60`). They show the new content at once. A question id is `coalesce(map.legacy_id, id::text)` (lines 27-39, 41-50). A new question row has no map row, so Tutor sees a uuid string. The old map rows stay and do no harm (`mono:packages/db/drizzle/0060_primary_legacy_id_map.sql:1-8`; no foreign key).
- Student rows that reference an article, all by article id: `user_activity.target_id` (`mono:packages/db/src/schema/progress.ts:17`), `article_activity_logs.article_id` (`primary.ts:136-138`, cascade), `lesson_progress.article_id` (`progress.ts:98`, cascade), `primary_lesson_attempts.article_id` (`mono:packages/db/src/schema/primary-lesson-attempts.ts:21-23`, cascade), `user_word_records.article_id` and `user_sentence_records.article_id` (`progress.ts:34,61`, no key), `flashcard_cards.source_id` (`mono:packages/db/src/schema/flashcards.ts:26`, text). A student row never holds the id of a flashcard row.
- The write is one transaction for each lesson (plan, Phase 5 `[b]` line on the first write). A reader sees the old rows or the new rows, never a mix.

**Confidence.** High for the database and the app code.

**Not proven by reading.**

- Whether Tutor holds question audio or stored question ids for the 229 old articles. The monorepo note says Tutor gives question audio by row position (`mono:docs/deployment/tutor-switch-brief.md:28`, untracked file). The rebuilt questions differ in text and in count, so position-based audio would no longer match. The Tutor code is outside this reading.
- Edge or browser caches of the bucket objects that the injector overwrites under the same key (`images/<legacy id>_<n>.png`).
- Whether a student has the quiz page open during the write. See question 3.

**Effect on the plan.** The default holds. Add one question for the PM: does Tutor keep question audio for the 229 old articles? The owner is the Tutor side, not the Monorepo session.

## Question 3: student rows that point at the replaced question ids

**Answer.** The count is unknown, because reading code cannot give it. The query below gives it. The structure is clear: the app does not join a stored answer to a question row, so a replaced question id breaks no screen.

**Tables and columns that store a question id or a flashcard id.**

| Table | Column | Key | Writer today |
|---|---|---|---|
| `student_answers` | `question_id` (text) | none; unique with `user_id` and `question_type` (`mono:packages/db/src/schema/questions.ts:53-71`) | none: only the schema, the tenant list, and tests name it |
| `user_activity` | `details` (jsonb): `questions[].questionId` | none | `finishQuiz` (`mono:apps/primary-advantage/actions/question.ts:109-118`) |
| `primary_lesson_attempts` | `activities` (jsonb): moved copies of `user_activity` rows | none | the lesson repeat (`mono:packages/db/src/schema/primary-lesson-attempts.ts:41`) |
| `mastery_evidence` | `source_id` (text): `user_activity:<row id>:<question id>:<node id>` | none | the evidence job (`mono:packages/domain/src/primary-mastery/evidence-contracts.ts:188-190`; `record-evidence.ts:125`; `mono:packages/domain/src/activity/activity-mastery-projection.ts:44,74`) |
| `primary_question_objectives` | `question_id` (uuid) | none on `question_id`; `article_id` cascades (`mono:packages/db/src/schema/primary-mastery.ts:39,41`; `mono:packages/db/drizzle/0070_primary_objective_tags.sql:36-38`) | the importer and the tags backfill. It is a content link, not a student row. |

- A legacy quiz row holds the question text, not an id: `details.responses[].question` and `details.question` (`mono:packages/domain/src/primary-mastery/evidence-sources.ts:37-38`). The text of a rebuilt question changes, so these rows hold no id that the write breaks.
- No student table stores the id of a `sentencs_and_words_for_flashcard` row. The query has one JSON check for it (line 32 of the output).
- `user_word_records` and `user_sentence_records` copy the words and the sentences and key on the article id.
- The legacy Prisma schema has no student-answers model (`~/Desktop/primary-advantage/prisma/schema.prisma`, model list). The ETL does not fill `student_answers` (`mono:packages/db/src/migrations-data/primary-legacy-import.ts`, no hit). The expected count of that table is 0.
- `details` can be a JSON string inside the jsonb column (`mono:packages/domain/src/primary-mastery/evidence-sources.ts:46-59`). The query reads `details::text`, so both forms count. Line 52 of the output counts the string form.

**What the app does when the question id no longer exists.** Nothing fails and nothing hides.

- The quiz screen reads the completed `user_activity` row by user, article, and type. It returns the stored `details` and loads no question row (`mono:apps/primary-advantage/server/models/articleModel.ts:188-211`). A student without a completed row gets the new questions (`:213-244`).
- The lesson summary reads `details.score` only (`mono:apps/primary-advantage/actions/article.ts:101-111`).
- The evidence job looks up the question id in `primary_question_objectives` with `inArray`, with no join to a question table (`mono:packages/domain/src/primary-mastery/queries.ts:52-62`). A missing id gives the reason `no-tag` and the item is skipped (`mono:packages/domain/src/primary-mastery/record-evidence.ts:147-158`). No error occurs.
- The text rule for a legacy quiz row matches the old text against the current question rows. It counts a miss as `unmatched` and never guesses (`evidence-sources.ts:61-97`).
- `finishQuiz` does not check the question ids against the question tables (`actions/question.ts:109-159`). A student with the page open during the write stores a stale id. No constraint refuses it.
- No code reads `student_answers`.

**Who can read.** The query needs `SELECT` on these tables of the production database: `primary_legacy_id_map`, `multiple_choice_questions`, `short_answer_questions`, `long_answer_questions`, `sentencs_and_words_for_flashcard`, `student_answers`, `user_activity`, `primary_lesson_attempts`, `mastery_evidence`, `primary_question_objectives`, `flashcard_cards`. The Tutor read role `tutor_reader` cannot run it: it has `SELECT` on four views only (`mono:docs/deployment/tutor-switch-brief.md:32`, untracked file). The migration owner or the app runtime role can. If the role cannot read `mastery_evidence`, delete only the line with order 34 and the total changes by that line. The run follows the rule of 2026-11-27: the secret stays inside the command and no output shows it.

**How the PM gets the 229 article ids without a file under `content/`.** The rebuild map holds them: `wb:docs/content-plans/data/rebuild-map-levels-5-9.json`, key `map`, 229 entries `{ level, keepId, package }`. I checked the JSON structure only: 229 unique ids, all of the shape `c` plus 24 lowercase letters or digits, 0 Thai characters. The ids per level are 50, 88, 4, 38, and 49. The generator below prints them as one text array literal. The query joins them to `primary_legacy_id_map` (table name `article`), so the new uuid of each article comes from the database.

```bash
cd ~/Desktop/Workbooks && node -e 'const m=JSON.parse(require("fs").readFileSync("docs/content-plans/data/rebuild-map-levels-5-9.json","utf8"));process.stdout.write("{"+m.map.map(e=>e.keepId).join(",")+"}")'
```

**The query.** Save it as `q3-counts.sql`. Run it with `psql -v ON_ERROR_STOP=1 -v keep="<the output of the generator>" -f q3-counts.sql`. A driver form replaces `:'keep'` with `$1` and passes the array as the parameter. The file starts a read-only transaction and ends with a rollback.

```sql
BEGIN READ ONLY;
WITH keep AS (
  SELECT DISTINCT unnest(:'keep'::text[]) AS legacy_id
),
art AS (
  SELECT m.new_id AS article_id
  FROM keep k
  JOIN primary_legacy_id_map m ON m.table_name = 'article' AND m.legacy_id = k.legacy_id
),
q AS (
  SELECT 'mcq'::text AS qtype, x.id, x.article_id FROM multiple_choice_questions x WHERE x.article_id IN (SELECT article_id FROM art)
  UNION ALL
  SELECT 'saq', x.id, x.article_id FROM short_answer_questions x WHERE x.article_id IN (SELECT article_id FROM art)
  UNION ALL
  SELECT 'laq', x.id, x.article_id FROM long_answer_questions x WHERE x.article_id IN (SELECT article_id FROM art)
),
fc AS (
  SELECT x.id, x.article_id FROM sentencs_and_words_for_flashcard x WHERE x.article_id IN (SELECT article_id FROM art)
),
quiz AS (
  SELECT ua.id, ua.user_id, ua.target_id, ua.details, a.article_id
  FROM user_activity ua
  JOIN art a ON ua.target_id = a.article_id::text
  WHERE ua.activity_type IN ('MC_QUESTION', 'SA_QUESTION', 'LA_QUESTION')
),
counts AS (
  SELECT 10 AS ord, 'ids_given' AS metric, count(*)::bigint AS n FROM keep
  UNION ALL SELECT 11, 'ids_found_in_primary_legacy_id_map', count(*) FROM art
  UNION ALL SELECT 20, 'old_rows.multiple_choice_questions.id', count(*) FROM q WHERE qtype = 'mcq'
  UNION ALL SELECT 21, 'old_rows.short_answer_questions.id', count(*) FROM q WHERE qtype = 'saq'
  UNION ALL SELECT 22, 'old_rows.long_answer_questions.id', count(*) FROM q WHERE qtype = 'laq'
  UNION ALL SELECT 23, 'old_rows.sentencs_and_words_for_flashcard.id', count(*) FROM fc
  UNION ALL SELECT 30, 'student.student_answers.question_id', count(*)
    FROM student_answers s JOIN q ON s.question_id = q.id::text
  UNION ALL SELECT 31, 'student.user_activity.details (quiz rows that name an old question id)', count(DISTINCT quiz.id)
    FROM quiz JOIN q ON q.article_id = quiz.article_id AND position(q.id::text IN quiz.details::text) > 0
  UNION ALL SELECT 32, 'student.user_activity.details (quiz rows that name an old flashcard row id)', count(DISTINCT quiz.id)
    FROM quiz JOIN fc ON fc.article_id = quiz.article_id AND position(fc.id::text IN quiz.details::text) > 0
  UNION ALL SELECT 33, 'student.primary_lesson_attempts.activities (attempts that name an old question id)', count(DISTINCT pla.id)
    FROM primary_lesson_attempts pla JOIN q ON q.article_id = pla.article_id AND position(q.id::text IN pla.activities::text) > 0
  UNION ALL SELECT 34, 'student.mastery_evidence.source_id (evidence rows that embed an old question id)', count(*)
    FROM mastery_evidence me JOIN q ON q.id::text = split_part(me.source_id, ':', 3) WHERE me.source_id LIKE 'user_activity:%'
  UNION ALL SELECT 40, 'content_link.primary_question_objectives.question_id (not a student row)', count(*)
    FROM primary_question_objectives pqo JOIN q ON pqo.question_id = q.id
  UNION ALL SELECT 50, 'context.quiz_rows_of_these_articles (any shape)', count(*) FROM quiz
  UNION ALL SELECT 51, 'context.students_with_a_quiz_row', count(DISTINCT user_id) FROM quiz
  UNION ALL SELECT 52, 'context.quiz_rows_with_details_as_json_string', count(*) FROM quiz WHERE jsonb_typeof(details) = 'string'
  UNION ALL SELECT 53, 'context.flashcard_cards.source_id = article id (kept, not a pointer)', count(*)
    FROM flashcard_cards f JOIN art a ON f.source_id = a.article_id::text
)
SELECT ord, metric, n FROM counts
UNION ALL
SELECT 99, 'TOTAL student rows that point at an old question id or flashcard id (ord 30 to 34)', COALESCE(sum(n), 0)::bigint FROM counts WHERE ord BETWEEN 30 AND 34
ORDER BY ord;
ROLLBACK;
```

How to read the output:

- Order 11 must equal 229. A smaller value means a keep id has no map row. The injector stops on such an id (`wb:dashboard/lib/inject/new-db.ts:88`).
- Orders 30 to 34 are the student rows, one count for each table and column. Order 99 is their sum. It counts rows, not distinct answers, because one answer can appear in `user_activity` and in `mastery_evidence`.
- Order 40 counts content link rows with an old question id. The injector does not delete them. They stay as orphans.
- Orders 50 to 53 give context only.

**Confidence.** High for the structure and for the app behavior. None for the count. The query ran on synthetic rows only.

**Not proven by reading.**

- The count itself.
- Whether production still holds double-encoded `details` (order 52 shows it).
- Whether Tutor stores question ids on its own side. The brief says Tutor stores article ids (`mono:docs/deployment/tutor-switch-brief.md:90`, untracked file).
- The column names of production, if a migration after `0076` changed them. The query uses the names of the schema at `05bc4a6cd`.

**Effect on the plan.** The default changes. The Phase 5 line makes the answer-row count a precondition of the write. The first-write line says the count must be 0 for the level. The code does not need 0. A stored answer keeps its article, and no screen joins it to a question row. Recommendation: the PM records the counts of orders 30 to 40 before each level and reviews them, and does not require 0. Order 40 shows whether link rows with old question ids exist (see question 4). The PM decides.

## Question 4: key that fills the objective and vocabulary links

**Answer.** Three tables hold the links: `primary_article_objectives`, `primary_article_word_nodes`, and `primary_question_objectives` (`mono:packages/db/src/schema/primary-mastery.ts:13-32,35-54,57-76`). The key that the injector can give is the article uuid and the question uuids in `db.new` (`wb:dashboard/lib/lesson-package/schema.ts:226-246`). No monorepo code accepts that key today. The path for the 550 packages is open.

**Evidence: the two writers.**

- The importer writes links only for a workbook package. For a new article it writes the article links, the word links, and the question links with its own question ids (`mono:packages/domain/src/primary-books/import.ts:124-130,187-193`; `mapping.ts:229-267`). For a linked legacy article it writes the article links only (`import.ts:81,90,161-166`). It skips every bank package (`import.ts:65`).
- The tags backfill (`mono:packages/domain/src/primary-mastery/backfill.ts:140-203`) finds the article by `pkg.legacy.articleId` through `primary_legacy_id_map` (`:147`), or else by the lesson key through `primary_book_lessons.article_id` (`:148`). It finds a question by its legacy cuid through the map (`:162-170`). Otherwise it matches the exact question text against the rows of the article. The text source is the stored lesson package of `primary_book_lessons` (`:171-182,229-235`). A bank article has no lesson row, so it has no text source.
- The export gives `legacy: null` for a package with only `db.new` (`wb:dashboard/lib/lesson-package/tag-export.ts:116-117`). The committed `wb:content/primary/tags.json` has 800 packages. The 250 old ones have `legacy` set. All 550 of levels 5 to 9 have `legacy: null`.
- A package with `legacy: null` and no lesson row goes to `articlesNotFound` (`backfill.ts:149-152`). The backfill writes 0 links for levels 5 to 9. The 229 packages with `meta.replaces` do not help: the export reads `db.legacy` only.
- The monorepo parser of the export is strict. It rejects any key that it does not know (`mono:packages/domain/src/primary-mastery/contracts.ts:71-85`). A new key in `tags.json` today breaks the parse for all 800 packages, including the 250 old ones.
- The backfill build has expected counts for articles and questions (`mono:apps/primary-advantage/cloudbuild-backfill.yaml:210-221`, untracked file).

**Minimal change (described, not written).** Monorepo first, Workbooks second.

1. Monorepo, `mono:packages/domain/src/primary-mastery/contracts.ts:71-85`: add `new: z.object({ articleId: z.string().uuid(), questions: z.record(z.string(), z.string().uuid()) }).strict().nullable().optional()` to the package schema.
2. Monorepo, `backfill.ts:147-148`: use `pkg.new.articleId` first, and check that the article exists. At `:162-170` use `pkg.new.questions[question.id]` before the legacy ids. The replace calls already delete by the new ids and stay idempotent (`:245-258`). Add tests and review the expected counts of the build.
3. Workbooks, `wb:dashboard/lib/lesson-package/tag-export.ts:116-117`: add `new` from `pkg.db.new` (`articleId` and the merged `mcq`, `saq`, `laq` maps). Update the export schema and its tests. Export only after the monorepo accepts the key.

This fills all three tables for all 550 packages. It covers the 229 rebuilt articles, because the injector keeps their article id and writes new question ids into `db.new`. It needs no `BOOKS` entry and no importer change.

Two weaker paths exist.

- A Workbooks-only export of `legacy: { articleId: meta.replaces, questions: {} }`. It fills the article links and word links of the 229 through the map. It fills question links only for a workbook package with a lesson row. It does not cover the 321 new articles or the 103 rebuilt bank articles.
- An importer change on `db.new`. It covers workbook packages only, and the importer skips bank packages.

**Confidence.** High for the code.

**Not proven by reading.**

- Whether production already holds link rows for the 229 old articles. The export never listed them (`legacy` null), so none are expected. Order 40 of the query counts the rows that point at old question ids.
- The expected values that the backfill build uses.

**Effect on the plan.** The default changes. The plan says the export runs after the first write and that the monorepo side learns the key then. The key is `db.new.articleId` plus `db.new.mcq`, `saq`, `laq`. The monorepo must accept it first. A Workbooks export with the key before that breaks the existing backfill. Add a task for the Monorepo session now.

## Question 5: `author_id`, `is_public`, `sub_genre`, `topic`

**Answer.** Primary needs none of the four. The injector writes no value for `author_id`, `is_public`, and `topic`. It writes NULL into `sub_genre` (`wb:dashboard/lib/inject/new-db.ts:119-145`, line 131). The default holds.

| Column | Needed by Primary | Default | Nullable | What NULL or the default does |
|---|---|---|---|---|
| `author_id` | no | none | yes, foreign key to `users` | nothing. The Primary app does not read it. The ETL stores NULL for an author that it did not migrate (`mono:packages/db/src/migrations-data/primary-legacy-import.ts:307`). The update leaves it alone. |
| `is_public` | no | `false` | no (`NOT NULL`) | an insert gets `false`. The update leaves the value. The Primary app does not read it. |
| `sub_genre` | no | none | yes | a NULL row never matches a sub-genre filter (`mono:apps/primary-advantage/server/models/articleModel.ts:63-65`). The row shows in the list with no sub-genre filter. The reading chart skips a NULL key (`mono:apps/primary-advantage/components/dashboard/user-reading-chart.tsx:79-80`). The types accept NULL (`mono:apps/primary-advantage/types/index.d.ts:109,140,589`). |
| `topic` | no | none | yes | nothing. The Primary app does not read it. |

Evidence for the columns: `mono:packages/db/src/schema/content.ts:15,21,32,33`. A search of `mono:apps/primary-advantage` for `authorId`, `isPublic`, and `topic` gives 0 reads in app source. `sub_genre` is read at `articleModel.ts:63-65` and `:304-326`.

**Notes.**

- The update sets `sub_genre` to NULL on the 229 legacy rows (`new-db.ts:131`). The ETL had copied the old value (`primary-legacy-import.ts:296`). After the write, a student cannot find these articles through a sub-genre filter. The list without that filter shows them.
- The injector also sets `words` to NULL (`new-db.ts:141`). The field map says no production article has `words` (`wb:docs/content-plans/primary-db-field-map.md:76`). Nothing changes.
- The Reading Advantage app filters `is_public = true` and joins `author_id` (`mono:apps/reading-advantage/server/controllers/article-controller.ts:146,151,162,271,432`). That matters only if that app reads the Primary database. The cutover spec names a separate database `primary_v2` (`mono:docs/deployment/primary-cutover-migration-spec.md:68`).

**Confidence.** High for the Primary app code. Medium for the other app, because I did not read its connection settings.

**Not proven by reading.** Which database each app connects to in production.

**Effect on the plan.** The default holds. Record the `sub_genre` note in the field map when the PM approves it.

## Other findings that change or add to the plan

1. **Evidence gap for new articles.** The write publishes each article (`is_published` true, `is_draft` false: `wb:dashboard/lib/inject/new-db.ts:142-144`). The read list shows every article that is not a draft (`mono:apps/primary-advantage/server/models/articleModel.ts:67,69`). A student sees the articles of the level band of the student. Until link rows exist, an answer on a level 5 to 9 article gives `no-tag` and no mastery evidence. One source row gives one job and one idempotency key (`mono:packages/domain/src/primary-mastery/evidence-jobs.ts:42-52`). The cutover spec says the evidence backfill does not run such a job again (`mono:docs/deployment/primary-cutover-migration-spec.md:141`). So evidence of answers in that window can be lost. The 229 old articles have no link rows today, so nothing regresses for them. The PM can accept the loss, write in a window with no students, or add a draft-first write to the injector later. Confidence: medium. I did not read the queue code for a settled job.
2. **Orphan link rows.** `primary_question_objectives.question_id` has no foreign key, although the file header says a deleted question cascades (`mono:packages/db/src/schema/primary-mastery.ts:7-8` against `:39,41`). Only the article cascades. A delete of question rows leaves their link rows. The tags backfill deletes link rows by the new question ids only (`backfill.ts:253-258`).
3. **The 42 old level 5 articles.** An article delete cascades to `article_activity_logs`, `lesson_progress`, and `primary_lesson_attempts`, which hold student progress (`mono:packages/db/src/schema/primary.ts:136-138`; `progress.ts:98`; `primary-lesson-attempts.ts:21-23`). `assignments.article_id` and `primary_book_lessons.article_id` have no cascade (`mono:packages/db/src/schema/content.ts:67`; `primary-books.ts:51`). `wb:dashboard/scripts/delete-legacy-articles.ts` reads the legacy table `user_lesson_progress` and refuses a table that does not cascade (lines 50-52, 155-157). The new database has `lesson_progress` instead. Run the read-only plan of that script against a copy before the deletion task, and expect to adapt it. Confidence: medium. I read the head and a search of the script only.
4. **Tutor audio of the 229.** See question 2. This point has an owner outside the Monorepo session.
5. **Untracked monorepo files.** `cloudbuild-backfill.yaml` and `tutor-switch-brief.md` are untracked. A claim that rests on them needs a check in the committed history.

## Monorepo session: confirm or correct

1. Question 1: the importer has no `db.new` rule and throws on the 11 level 5 to 9 book keys. Confirm that nobody ran it on those folders, and confirm the minimal change (typed `db.new`, link instead of insert, 11 `BOOKS` keys).
2. Question 2: confirm that no hidden reader depends on the question ids. Confirm the same for unchanged legacy rows. Confirm that no Tutor audio or stored question id exists for the 229.
3. Question 3: confirm the structure (answers in `user_activity.details`, `primary_lesson_attempts.activities`, `mastery_evidence.source_id`, and unused `student_answers`), and run or approve the query with a read role.
4. Question 4: confirm the key `db.new.articleId` and `db.new.mcq`, `saq`, `laq`, and confirm the change order (monorepo schema and backfill first, Workbooks export second).
5. Question 5: confirm that no other app reads `is_public` or `author_id` of the Primary database, and that a NULL `sub_genre` on the 229 is acceptable.

Facts changed: none.
