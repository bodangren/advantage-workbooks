-- Rehearsal schema for the new-database injector tests (track primary_injector_20261001, Task 5.1).
-- Copied on 2026-12-08 from reading-advantage-monorepo commit 9494ba896cfb32430526690ed8d8a2c6a81aec3f:
-- the articles table and the 3 question tables from packages/db/src/schema/content.ts and
-- packages/db/src/schema/questions.ts, sentencs_and_words_for_flashcard and primary_legacy_id_map
-- from packages/db/src/schema/primary.ts, and primary_legacy_id_map also from
-- packages/db/drizzle/0060_primary_legacy_id_map.sql. Columns, types, defaults, and keys match
-- those files. This copy can drift from the monorepo. The first real write is the live check.
-- users is a stub for the articles.author_id foreign key only.

CREATE TABLE "users" (
    "id" text PRIMARY KEY
);

CREATE TABLE "articles" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "title" text NOT NULL,
    "content" text NOT NULL,
    "summary" text,
    "level" integer,
    "cefr_level" text,
    "topic" text,
    "image" text,
    "published" boolean NOT NULL DEFAULT false,
    "type" text,
    "genre" text,
    "sub_genre" text,
    "passage" text,
    "translated_summary" jsonb,
    "translated_passage" jsonb,
    "image_description" text,
    "ra_level" integer,
    "rating" real,
    "audio_url" text,
    "audio_word_url" text,
    "sentences" jsonb,
    "words" jsonb,
    "author_id" text REFERENCES "users" ("id"),
    "is_public" boolean NOT NULL DEFAULT false,
    "is_approved" boolean NOT NULL DEFAULT false,
    "is_draft" boolean NOT NULL DEFAULT false,
    "is_published" boolean NOT NULL DEFAULT false,
    "brainstorming" text,
    "planning" text,
    "created_at" timestamp NOT NULL DEFAULT now(),
    "updated_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE "multiple_choice_questions" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "article_id" uuid REFERENCES "articles" ("id") ON DELETE CASCADE,
    "question" text NOT NULL,
    "options" jsonb NOT NULL,
    "correct_answer" integer NOT NULL,
    "explanation" text,
    "order" integer NOT NULL DEFAULT 0,
    "answer" text,
    "textual_evidence" text,
    "chapter_id" text,
    "updated_at" timestamp NOT NULL DEFAULT now(),
    "created_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE "short_answer_questions" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "article_id" uuid REFERENCES "articles" ("id") ON DELETE CASCADE,
    "question" text NOT NULL,
    "sample_answer" text,
    "rubric" text,
    "order" integer NOT NULL DEFAULT 0,
    "answer" text,
    "chapter_id" text,
    "created_at" timestamp NOT NULL DEFAULT now(),
    "updated_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE "long_answer_questions" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "article_id" uuid REFERENCES "articles" ("id") ON DELETE CASCADE,
    "question" text NOT NULL,
    "chapter_id" text,
    "created_at" timestamp NOT NULL DEFAULT now(),
    "updated_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE "sentencs_and_words_for_flashcard" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "article_id" uuid REFERENCES "articles" ("id") ON DELETE CASCADE,
    "chapter_id" text,
    "sentence" jsonb,
    "audio_sentences_url" text,
    "words" jsonb,
    "words_url" text,
    "created_at" timestamp NOT NULL DEFAULT now(),
    "updated_at" timestamp NOT NULL DEFAULT now(),
    CONSTRAINT "sentencs_and_words_for_flashcard_one_owner_check" CHECK (("article_id" IS NOT NULL) <> ("chapter_id" IS NOT NULL))
);

CREATE TABLE "primary_legacy_id_map" (
    "table_name" text NOT NULL,
    "legacy_id" text NOT NULL,
    "new_id" uuid NOT NULL,
    CONSTRAINT "primary_legacy_id_map_table_name_legacy_id_pk" PRIMARY KEY ("table_name", "legacy_id")
);

CREATE UNIQUE INDEX "primary_legacy_id_map_new_id_idx" ON "primary_legacy_id_map" USING btree ("table_name", "new_id");

-- Objective-link tables copied on 2026-12-09 from reading-advantage-monorepo commit
-- f3a447ea9f7c2c7b3da9196c7ed2219e376a8923: packages/db/src/schema/primary-mastery.ts
-- and packages/db/drizzle/0070_primary_objective_tags.sql.
CREATE TABLE "primary_article_objectives" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "article_id" uuid NOT NULL,
    "short_id" text NOT NULL,
    "node_id" text NOT NULL,
    "role" text NOT NULL,
    "graph_release" text NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    CONSTRAINT "primary_article_objectives_unique" UNIQUE ("article_id", "short_id", "role"),
    CONSTRAINT "primary_article_objectives_article_id_articles_id_fk" FOREIGN KEY ("article_id") REFERENCES "articles" ("id") ON DELETE CASCADE
);

CREATE TABLE "primary_article_word_nodes" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "article_id" uuid NOT NULL,
    "word" text NOT NULL,
    "pos" text NOT NULL,
    "node_id" text NOT NULL,
    "role" text NOT NULL,
    "graph_release" text NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    CONSTRAINT "primary_article_word_nodes_unique" UNIQUE ("article_id", "node_id"),
    CONSTRAINT "primary_article_word_nodes_article_id_articles_id_fk" FOREIGN KEY ("article_id") REFERENCES "articles" ("id") ON DELETE CASCADE
);

CREATE TABLE "primary_question_objectives" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "article_id" uuid NOT NULL,
    "question_id" uuid NOT NULL,
    "question_type" text NOT NULL,
    "short_id" text NOT NULL,
    "node_id" text NOT NULL,
    "graph_release" text NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    CONSTRAINT "primary_question_objectives_unique" UNIQUE ("question_id", "question_type", "short_id"),
    CONSTRAINT "primary_question_objectives_article_id_articles_id_fk" FOREIGN KEY ("article_id") REFERENCES "articles" ("id") ON DELETE CASCADE
);

CREATE INDEX "primary_article_objectives_node_idx" ON "primary_article_objectives" USING btree ("node_id");
CREATE INDEX "primary_article_word_nodes_node_idx" ON "primary_article_word_nodes" USING btree ("node_id");
CREATE INDEX "primary_question_objectives_article_idx" ON "primary_question_objectives" USING btree ("article_id");
CREATE INDEX "primary_question_objectives_node_idx" ON "primary_question_objectives" USING btree ("node_id");
