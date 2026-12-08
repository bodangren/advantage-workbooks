-- count-answer-rows-20261209.sql
-- Track: primary_injector_20261001, Phase 7, Task 7.0. Role: Green.
--
-- Purpose
--   Counts the student rows that point at the old question ids of the articles that a
--   level write replaces. The injector replaces the question rows of 229 articles. A
--   student answer that names an old question id keeps its row and loses its link.
--   The file gives one row per place where such an id can appear, one TOTAL row, and
--   info rows about the old question rows and their objective links.
--   The file writes nothing. It holds only SELECT statements inside a read-only
--   transaction that ends with a rollback.
--
-- How to run it
--   The file takes two psql variables: `level` and `keep`.
--   `keep` is a text array of the old article ids of one level.
--   `level` is the number of that level.
--   Run it as a read role. The role needs SELECT on the tables listed below. The role
--   must not own them.
--
--     KEEP="$(node -e 'const lv=Number(process.argv[1]);const m=JSON.parse(require("fs").readFileSync("docs/content-plans/data/rebuild-map-levels-5-9.json","utf8"));process.stdout.write("{"+m.map.filter(e=>Number(e.level)===lv).map(e=>e.keepId).join(",")+"}")' 7)"
--     PGOPTIONS='--role=<read-role>' psql "$PRIMARY_DB_URL" -v ON_ERROR_STOP=1 \
--       -v level=7 -v keep="$KEEP" \
--       -f measure/runs/primary_injector_20261001/count-answer-rows-20261209.sql
--
--   The rule of 2026-11-27 applies. Keep the database URL inside the command. Do not
--   print it and do not write it to a file.
--
-- The generator for one level (it prints the ids of one level only)
--
--     node -e 'const lv=Number(process.argv[1]);const m=JSON.parse(require("fs").readFileSync("docs/content-plans/data/rebuild-map-levels-5-9.json","utf8"));process.stdout.write("{"+m.map.filter(e=>Number(e.level)===lv).map(e=>e.keepId).join(",")+"}")' 7
--
-- The generator for all levels (it prints every id)
--
--     node -e 'const m=JSON.parse(require("fs").readFileSync("docs/content-plans/data/rebuild-map-levels-5-9.json","utf8"));process.stdout.write("{"+m.map.map(e=>e.keepId).join(",")+"}")'
--
--   The map file holds a `map` array. Every entry holds `level`, `keepId`, and
--   `package`. The generators print the `keepId` values only.
--
-- The tables that need SELECT
--   primary_legacy_id_map          the old article id and the new article uuid
--   articles                       the level of a selected article
--   multiple_choice_questions      the old mcq rows of the selected articles
--   short_answer_questions         the old saq rows of the selected articles
--   long_answer_questions          the old laq rows of the selected articles
--   student_answers                the place `student_answers.question_id`
--   user_activity                  the place `user_activity.details`
--   primary_lesson_attempts        the place `primary_lesson_attempts.activities`
--   mastery_evidence               the place `mastery_evidence.source_id`
--   primary_question_objectives    the objective link rows on the old question ids
--
-- The parameters
--   level    the number of the level. The query reports how many selected articles hold
--            this level. The query does not filter the articles by it. The keep list
--            already selects one level, and a wrong level number would hide every row.
--   keep     a text array of the old article ids of that level. A generator prints it.
--
-- The output
--   Every row has the three labels `place`, `count_rows`, and `count_distinct_ids`.
--   `count_rows` counts the student rows that name at least one old question id.
--   `count_distinct_ids` counts the old question ids named at that place.
--   The TOTAL row sums the four place rows in both columns. One row can sit at two
--   places, so the TOTAL counts that row twice.
--   The info rows count the old question rows of the selected articles, the objective
--   link rows on those question ids, the ids that the query found, and the evidence rows
--   whose source id starts with `user_activity:`.
--
-- The JSON places
--   The answers file of 2026-12-08 names the key `details.questions[].questionId` for a
--   quiz row and `activities[*].details.questions[*].questionId` for a moved activity
--   row. The query reads that key when the column holds a JSON object.
--   A row of the first ETL run of 2026-10-06 holds a JSON string inside the jsonb
--   column. For that form the query counts a safe text match of the old question ids in
--   the column cast to text.
--   A legacy quiz row holds the question text, not an id. It adds no count.
--
-- The evidence table
--   The answers file of 2026-12-08 names the shape
--   `user_activity:<row id>:<question id>:<node id>` for `mastery_evidence.source_id`.
--   The query matches an old question id against any colon-separated segment of the
--   value. It counts the same rows as the third segment and the rows with another
--   prefix.
--
-- The proof
--   The self-test runs this file on synthetic rows in an in-memory PGlite. PGlite is not
--   the production schema. The self-test script stays outside the repository.
--   The counts of the self-test are not a count of the production database. The PM runs
--   this file against the production database before each level write and records the
--   labeled rows in plan.md.

BEGIN READ ONLY;

WITH keep AS (
    SELECT DISTINCT unnest(:'keep'::text[]) AS legacy_id
),
art AS (
    SELECT m.new_id AS article_id,
           a.level AS article_level
      FROM keep k
      JOIN primary_legacy_id_map m
        ON m.table_name = 'article'
       AND m.legacy_id = k.legacy_id
      LEFT JOIN articles a
        ON a.id = m.new_id
),
old_q AS (
    SELECT 'mcq'::text AS qtype, x.id AS question_id
      FROM multiple_choice_questions x
     WHERE x.article_id IN (SELECT article_id FROM art)
    UNION ALL
    SELECT 'saq'::text, x.id
      FROM short_answer_questions x
     WHERE x.article_id IN (SELECT article_id FROM art)
    UNION ALL
    SELECT 'laq'::text, x.id
      FROM long_answer_questions x
     WHERE x.article_id IN (SELECT article_id FROM art)
),
quiz_rows AS (
    SELECT ua.id AS row_id,
           ua.details
      FROM user_activity ua
      JOIN art
        ON ua.target_id = art.article_id::text
     WHERE ua.activity_type IN ('MC_QUESTION', 'SA_QUESTION', 'LA_QUESTION')
),
ua_object_ids AS (
    SELECT r.row_id, e.elem ->> 'questionId' AS question_id
      FROM quiz_rows r
      CROSS JOIN LATERAL jsonb_array_elements(
          CASE WHEN jsonb_typeof(r.details -> 'questions') = 'array'
               THEN r.details -> 'questions'
               ELSE '[]'::jsonb END) AS e(elem)
      JOIN old_q q
        ON q.question_id::text = e.elem ->> 'questionId'
     WHERE jsonb_typeof(r.details) = 'object'
),
ua_string_ids AS (
    SELECT r.row_id, q.question_id::text AS question_id
      FROM quiz_rows r
      JOIN old_q q
        ON jsonb_typeof(r.details) = 'string'
       AND position(q.question_id::text IN r.details::text) > 0
),
attempt_rows AS (
    SELECT pla.id AS row_id, a.elem
      FROM primary_lesson_attempts pla
      JOIN art
        ON pla.article_id = art.article_id
      CROSS JOIN LATERAL jsonb_array_elements(
          CASE WHEN jsonb_typeof(pla.activities) = 'array'
               THEN pla.activities
               ELSE '[]'::jsonb END) AS a(elem)
),
pla_object_ids AS (
    SELECT r.row_id, e.elem ->> 'questionId' AS question_id
      FROM attempt_rows r
      CROSS JOIN LATERAL jsonb_array_elements(
          CASE WHEN jsonb_typeof(r.elem -> 'details' -> 'questions') = 'array'
               THEN r.elem -> 'details' -> 'questions'
               ELSE '[]'::jsonb END) AS e(elem)
      JOIN old_q q
        ON q.question_id::text = e.elem ->> 'questionId'
     WHERE jsonb_typeof(r.elem -> 'details') = 'object'
),
pla_string_ids AS (
    SELECT r.row_id, q.question_id::text AS question_id
      FROM attempt_rows r
      JOIN old_q q
        ON jsonb_typeof(r.elem -> 'details') = 'string'
       AND position(q.question_id::text IN (r.elem -> 'details')::text) > 0
),
me_ids AS (
    SELECT me.id AS row_id, q.question_id, me.source_id
      FROM mastery_evidence me
      JOIN old_q q
        ON q.question_id::text = ANY (string_to_array(me.source_id, ':'))
),
places AS (
    SELECT 10 AS ord,
           'student_answers.question_id'::text AS place,
           count(*)::bigint AS count_rows,
           count(DISTINCT s.question_id)::bigint AS count_distinct_ids
      FROM student_answers s
      JOIN old_q q
        ON s.question_id = q.question_id::text
    UNION ALL
    SELECT 20,
           'user_activity.details',
           count(DISTINCT u.row_id),
           count(DISTINCT u.question_id)
      FROM (SELECT row_id, question_id FROM ua_object_ids
            UNION
            SELECT row_id, question_id FROM ua_string_ids) u
    UNION ALL
    SELECT 30,
           'primary_lesson_attempts.activities',
           count(DISTINCT u.row_id),
           count(DISTINCT u.question_id)
      FROM (SELECT row_id, question_id FROM pla_object_ids
            UNION
            SELECT row_id, question_id FROM pla_string_ids) u
    UNION ALL
    SELECT 40,
           'mastery_evidence.source_id',
           count(DISTINCT m.row_id),
           count(DISTINCT m.question_id)
      FROM me_ids m
),
total AS (
    SELECT sum(count_rows)::bigint AS count_rows,
           sum(count_distinct_ids)::bigint AS count_distinct_ids
      FROM places
),
info AS (
    SELECT 60 AS ord,
           'info.old_questions.mcq'::text AS place,
           count(*)::bigint AS count_rows,
           count(DISTINCT question_id)::bigint AS count_distinct_ids
      FROM old_q
     WHERE qtype = 'mcq'
    UNION ALL
    SELECT 61, 'info.old_questions.saq', count(*), count(DISTINCT question_id)
      FROM old_q
     WHERE qtype = 'saq'
    UNION ALL
    SELECT 62, 'info.old_questions.laq', count(*), count(DISTINCT question_id)
      FROM old_q
     WHERE qtype = 'laq'
    UNION ALL
    SELECT 63,
           'info.primary_question_objectives',
           count(*),
           count(DISTINCT pqo.question_id)
      FROM primary_question_objectives pqo
      JOIN old_q q
        ON pqo.question_id = q.question_id
    UNION ALL
    SELECT 70, 'info.keep_ids_given', count(*), count(DISTINCT legacy_id)
      FROM keep
    UNION ALL
    SELECT 71, 'info.articles_found', count(*), count(DISTINCT article_id)
      FROM art
    UNION ALL
    SELECT 72, 'info.articles_at_the_level', count(*), count(DISTINCT article_id)
      FROM art
     WHERE article_level = :'level'::int
    UNION ALL
    SELECT 73, 'info.articles_not_at_the_level', count(*), count(DISTINCT article_id)
      FROM art
     WHERE article_level IS DISTINCT FROM :'level'::int
    UNION ALL
    SELECT 74,
           'info.mastery_evidence_with_the_user_activity_prefix',
           count(*),
           count(DISTINCT m.question_id)
      FROM me_ids m
     WHERE m.source_id LIKE 'user_activity:%'
)
SELECT place, count_rows, count_distinct_ids
  FROM (
    SELECT 1 AS grp, ord, place, count_rows, count_distinct_ids
      FROM places
    UNION ALL
    SELECT 2, 50, 'TOTAL'::text, count_rows, count_distinct_ids
      FROM total
    UNION ALL
    SELECT 3, ord, place, count_rows, count_distinct_ids
      FROM info
  ) t
 ORDER BY grp, ord;

ROLLBACK;
