-- Reviewed forward transition from 0000; artifact only, never run statement-by-statement.
-- Requires the reviewed B3 runner and a confirmed development target at S11:
-- one transaction for all pending DDL/backfills/journal updates, with writers stopped.
-- Existing rows and serial IDs are retained; no reviewed metadata or keys are invented.
-- Parent slugs remain single-version identities. This migration quarantines all old
-- rows as version 0 and does not promote parents or change child ownership.
-- Use the expected public schema/search path; reject drift instead of adopting it.
ALTER TABLE "comparison_preset_items" ADD COLUMN "content_version" integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
ALTER TABLE "comparison_presets" ADD COLUMN "scope" text;
--> statement-breakpoint
ALTER TABLE "comparison_presets" ADD COLUMN "rationale" text;
--> statement-breakpoint
ALTER TABLE "comparison_presets" ADD COLUMN "content_version" integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
ALTER TABLE "comparison_presets" ADD COLUMN "review_status" text;
--> statement-breakpoint
ALTER TABLE "comparison_presets" ADD COLUMN "reviewed_on" text;
--> statement-breakpoint
ALTER TABLE "comparison_presets" ADD COLUMN "published" boolean DEFAULT false NOT NULL;
--> statement-breakpoint
ALTER TABLE "compatibility_rules" ADD COLUMN "id" text;
--> statement-breakpoint
ALTER TABLE "compatibility_rules" ADD COLUMN "critical" boolean;
--> statement-breakpoint
ALTER TABLE "compatibility_rules" ADD COLUMN "basis" text;
--> statement-breakpoint
ALTER TABLE "compatibility_rules" ADD COLUMN "checked_on" text;
--> statement-breakpoint
ALTER TABLE "compatibility_rules" ADD COLUMN "scope" text;
--> statement-breakpoint
ALTER TABLE "compatibility_rules" ADD COLUMN "conditions" jsonb;
--> statement-breakpoint
ALTER TABLE "compatibility_rules" ADD COLUMN "evidence_refs" jsonb;
--> statement-breakpoint
ALTER TABLE "compatibility_rules" ADD COLUMN "content_version" integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
ALTER TABLE "learning_paths" ADD COLUMN "prerequisites" jsonb;
--> statement-breakpoint
ALTER TABLE "learning_paths" ADD COLUMN "outcomes" jsonb;
--> statement-breakpoint
ALTER TABLE "learning_paths" ADD COLUMN "estimated_hours_range" jsonb;
--> statement-breakpoint
ALTER TABLE "learning_paths" ADD COLUMN "related_technology_slugs" jsonb;
--> statement-breakpoint
ALTER TABLE "learning_paths" ADD COLUMN "related_stack_slugs" jsonb;
--> statement-breakpoint
ALTER TABLE "learning_paths" ADD COLUMN "content_version" integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
ALTER TABLE "learning_paths" ADD COLUMN "review_status" text;
--> statement-breakpoint
ALTER TABLE "learning_paths" ADD COLUMN "reviewed_on" text;
--> statement-breakpoint
ALTER TABLE "learning_paths" ADD COLUMN "published" boolean DEFAULT false NOT NULL;
--> statement-breakpoint
ALTER TABLE "learning_path_steps" ADD COLUMN "step_key" text;
--> statement-breakpoint
ALTER TABLE "learning_path_steps" ADD COLUMN "objective" text;
--> statement-breakpoint
ALTER TABLE "learning_path_steps" ADD COLUMN "exercise" text;
--> statement-breakpoint
ALTER TABLE "learning_path_steps" ADD COLUMN "technology_slugs" jsonb;
--> statement-breakpoint
ALTER TABLE "learning_path_steps" ADD COLUMN "evidence_refs" jsonb;
--> statement-breakpoint
ALTER TABLE "learning_path_steps" ADD COLUMN "content_version" integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
ALTER TABLE "stack_template_items" ADD COLUMN "content_version" integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
ALTER TABLE "stack_templates" ADD COLUMN "required_roles" jsonb;
--> statement-breakpoint
ALTER TABLE "stack_templates" ADD COLUMN "architecture" jsonb;
--> statement-breakpoint
ALTER TABLE "stack_templates" ADD COLUMN "compatibility_refs" jsonb;
--> statement-breakpoint
ALTER TABLE "stack_templates" ADD COLUMN "tradeoffs" jsonb;
--> statement-breakpoint
ALTER TABLE "stack_templates" ADD COLUMN "related_path_slugs" jsonb;
--> statement-breakpoint
ALTER TABLE "stack_templates" ADD COLUMN "content_version" integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
ALTER TABLE "stack_templates" ADD COLUMN "review_status" text;
--> statement-breakpoint
ALTER TABLE "stack_templates" ADD COLUMN "reviewed_on" text;
--> statement-breakpoint
ALTER TABLE "stack_templates" ADD COLUMN "published" boolean DEFAULT false NOT NULL;
--> statement-breakpoint
ALTER TABLE "technologies" ADD COLUMN "legacy_popularity" integer;
--> statement-breakpoint
ALTER TABLE "technologies" ADD COLUMN "popularity_context" jsonb;
--> statement-breakpoint
ALTER TABLE "technologies" ADD COLUMN "score_rationales" jsonb;
--> statement-breakpoint
ALTER TABLE "technologies" ADD COLUMN "rubric_id" text;
--> statement-breakpoint
ALTER TABLE "technologies" ADD COLUMN "scope" text;
--> statement-breakpoint
ALTER TABLE "technologies" ADD COLUMN "facts" jsonb;
--> statement-breakpoint
ALTER TABLE "technologies" ADD COLUMN "eligible_roles" jsonb;
--> statement-breakpoint
ALTER TABLE "technologies" ADD COLUMN "covers" jsonb;
--> statement-breakpoint
ALTER TABLE "technologies" ADD COLUMN "language_slugs" jsonb;
--> statement-breakpoint
ALTER TABLE "technologies" ADD COLUMN "content_version" integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
ALTER TABLE "technologies" ADD COLUMN "review_status" text;
--> statement-breakpoint
ALTER TABLE "technologies" ADD COLUMN "reviewed_on" text;
--> statement-breakpoint
ALTER TABLE "technology_relations" ADD COLUMN "content_version" integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
-- Copy the ordinal while its original integer value/default/nullability still exist.
UPDATE "technologies" SET "legacy_popularity" = "popularity" WHERE "content_version" = 0;
--> statement-breakpoint
ALTER TABLE "technologies" ALTER COLUMN "popularity" DROP DEFAULT;
--> statement-breakpoint
ALTER TABLE "technologies" ALTER COLUMN "popularity" DROP NOT NULL;
--> statement-breakpoint
UPDATE "technologies" SET "popularity" = NULL WHERE "content_version" = 0;
--> statement-breakpoint
ALTER TABLE "technologies" ALTER COLUMN "popularity" SET DATA TYPE numeric;
--> statement-breakpoint
UPDATE "technologies" SET "published" = false WHERE "content_version" = 0;
--> statement-breakpoint
UPDATE "stack_templates" SET "published" = false WHERE "content_version" = 0;
--> statement-breakpoint
UPDATE "comparison_presets" SET "published" = false WHERE "content_version" = 0;
--> statement-breakpoint
UPDATE "learning_paths" SET "published" = false WHERE "content_version" = 0;
--> statement-breakpoint
ALTER TABLE "learning_paths" ALTER COLUMN "outcome" DROP NOT NULL;
--> statement-breakpoint
ALTER TABLE "learning_paths" ALTER COLUMN "estimated_hours" DROP NOT NULL;
--> statement-breakpoint
ALTER TABLE "learning_path_steps" ALTER COLUMN "description" DROP NOT NULL;
--> statement-breakpoint
ALTER TABLE "stack_templates" ALTER COLUMN "difficulty" DROP NOT NULL;
--> statement-breakpoint
ALTER TABLE "stack_templates" ALTER COLUMN "suitable_for" DROP NOT NULL;
--> statement-breakpoint
ALTER TABLE "stack_templates" ALTER COLUMN "pros" DROP NOT NULL;
--> statement-breakpoint
ALTER TABLE "stack_templates" ALTER COLUMN "cons" DROP NOT NULL;
--> statement-breakpoint
ALTER TABLE "technologies" ALTER COLUMN "description" DROP NOT NULL;
--> statement-breakpoint
ALTER TABLE "technologies" ALTER COLUMN "languages" DROP DEFAULT;
--> statement-breakpoint
ALTER TABLE "technologies" ALTER COLUMN "languages" DROP NOT NULL;
--> statement-breakpoint
ALTER TABLE "technologies" ALTER COLUMN "best_for" DROP DEFAULT;
--> statement-breakpoint
ALTER TABLE "technologies" ALTER COLUMN "best_for" DROP NOT NULL;
--> statement-breakpoint
ALTER TABLE "technologies" ALTER COLUMN "not_ideal_for" DROP DEFAULT;
--> statement-breakpoint
ALTER TABLE "technologies" ALTER COLUMN "not_ideal_for" DROP NOT NULL;
--> statement-breakpoint
ALTER TABLE "technologies" ALTER COLUMN "strengths" DROP DEFAULT;
--> statement-breakpoint
ALTER TABLE "technologies" ALTER COLUMN "strengths" DROP NOT NULL;
--> statement-breakpoint
ALTER TABLE "technologies" ALTER COLUMN "weaknesses" DROP DEFAULT;
--> statement-breakpoint
ALTER TABLE "technologies" ALTER COLUMN "weaknesses" DROP NOT NULL;
--> statement-breakpoint
ALTER TABLE "technologies" ALTER COLUMN "use_cases" DROP DEFAULT;
--> statement-breakpoint
ALTER TABLE "technologies" ALTER COLUMN "use_cases" DROP NOT NULL;
--> statement-breakpoint
ALTER TABLE "technologies" ALTER COLUMN "tags" DROP DEFAULT;
--> statement-breakpoint
ALTER TABLE "technologies" ALTER COLUMN "tags" DROP NOT NULL;
--> statement-breakpoint
ALTER TABLE "technologies" ALTER COLUMN "published" SET DEFAULT false;
--> statement-breakpoint
CREATE TABLE "content_sources" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"url" text NOT NULL,
	"publisher" text NOT NULL,
	"checked_on" text NOT NULL,
	"scope" text NOT NULL,
	"supports" text NOT NULL,
	"subjects" jsonb NOT NULL,
	CONSTRAINT "content_sources_shape_ck" CHECK (coalesce("content_sources"."id" ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length("content_sources"."id") <= 64 and char_length(btrim("content_sources"."title")) > 0 and char_length("content_sources"."title") <= 2000 and char_length(btrim("content_sources"."url")) > 0 and char_length("content_sources"."url") <= 2048
    and char_length(btrim("content_sources"."publisher")) > 0 and char_length("content_sources"."publisher") <= 2000 and "content_sources"."checked_on" ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' and char_length(btrim("content_sources"."scope")) > 0 and char_length("content_sources"."scope") <= 2000
    and char_length(btrim("content_sources"."supports")) > 0 and char_length("content_sources"."supports") <= 2000 and case when jsonb_typeof("content_sources"."subjects") = 'array' then jsonb_array_length("content_sources"."subjects") between 1 and 32 else false end, false))
);
--> statement-breakpoint
-- Replace only the nine 0000 relational FKs; retain category and legacy step-tech FKs.
ALTER TABLE "comparison_preset_items" DROP CONSTRAINT "comparison_preset_items_comparison_slug_comparison_presets_slug_fk";
--> statement-breakpoint
ALTER TABLE "comparison_preset_items" DROP CONSTRAINT "comparison_preset_items_technology_slug_technologies_slug_fk";
--> statement-breakpoint
ALTER TABLE "compatibility_rules" DROP CONSTRAINT "compatibility_rules_left_slug_technologies_slug_fk";
--> statement-breakpoint
ALTER TABLE "compatibility_rules" DROP CONSTRAINT "compatibility_rules_right_slug_technologies_slug_fk";
--> statement-breakpoint
ALTER TABLE "learning_path_steps" DROP CONSTRAINT "learning_path_steps_path_slug_learning_paths_slug_fk";
--> statement-breakpoint
ALTER TABLE "stack_template_items" DROP CONSTRAINT "stack_template_items_stack_slug_stack_templates_slug_fk";
--> statement-breakpoint
ALTER TABLE "stack_template_items" DROP CONSTRAINT "stack_template_items_technology_slug_technologies_slug_fk";
--> statement-breakpoint
ALTER TABLE "technology_relations" DROP CONSTRAINT "technology_relations_source_slug_technologies_slug_fk";
--> statement-breakpoint
ALTER TABLE "technology_relations" DROP CONSTRAINT "technology_relations_target_slug_technologies_slug_fk";
--> statement-breakpoint
-- Referenced composite uniqueness must exist before the version-aligned FKs.
ALTER TABLE "comparison_presets" ADD CONSTRAINT "comparison_presets_slug_version_uq" UNIQUE("slug","content_version");
--> statement-breakpoint
ALTER TABLE "learning_paths" ADD CONSTRAINT "learning_paths_slug_version_uq" UNIQUE("slug","content_version");
--> statement-breakpoint
ALTER TABLE "stack_templates" ADD CONSTRAINT "stack_templates_slug_version_uq" UNIQUE("slug","content_version");
--> statement-breakpoint
ALTER TABLE "technologies" ADD CONSTRAINT "technologies_slug_version_uq" UNIQUE("slug","content_version");
--> statement-breakpoint
ALTER TABLE "categories" ADD CONSTRAINT "categories_shape_ck" CHECK ("categories"."slug" in ('language', 'frontend', 'fullstack', 'backend', 'database', 'orm', 'ui', 'testing', 'tooling', 'devops', 'hosting', 'cloud', 'version-control', 'api-tool') and char_length(btrim("categories"."name")) > 0 and char_length("categories"."name") <= 2000);
--> statement-breakpoint
ALTER TABLE "comparison_preset_items" ADD CONSTRAINT "comparison_items_version_ck" CHECK ("comparison_preset_items"."content_version" in (0, 1));
--> statement-breakpoint
ALTER TABLE "comparison_preset_items" ADD CONSTRAINT "comparison_items_reviewed_ck" CHECK (coalesce("comparison_preset_items"."content_version" = 0 or ("comparison_preset_items"."position" >= 0), false));
--> statement-breakpoint
ALTER TABLE "comparison_presets" ADD CONSTRAINT "comparison_presets_version_ck" CHECK ("comparison_presets"."content_version" in (0, 1));
--> statement-breakpoint
ALTER TABLE "comparison_presets" ADD CONSTRAINT "comparison_presets_publication_ck" CHECK (coalesce(
    (not "comparison_presets"."published" or "comparison_presets"."content_version" = 1) and
    ("comparison_presets"."content_version" = 0 or ("comparison_presets"."review_status" = 'source-reviewed' and "comparison_presets"."reviewed_on" ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' and ("comparison_presets"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length("comparison_presets"."slug") <= 64 and char_length(btrim("comparison_presets"."name")) > 0 and char_length("comparison_presets"."name") <= 2000 and char_length(btrim("comparison_presets"."scope")) > 0 and char_length("comparison_presets"."scope") <= 2000 and char_length(btrim("comparison_presets"."rationale")) > 0 and char_length("comparison_presets"."rationale") <= 2000))), false));
--> statement-breakpoint
ALTER TABLE "compatibility_rules" ADD CONSTRAINT "compatibility_version_ck" CHECK ("compatibility_rules"."content_version" in (0, 1));
--> statement-breakpoint
ALTER TABLE "compatibility_rules" ADD CONSTRAINT "compatibility_reviewed_ck" CHECK (coalesce("compatibility_rules"."content_version" = 0 or ("compatibility_rules"."id" ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length("compatibility_rules"."id") <= 64 and "compatibility_rules"."left_slug" <> "compatibility_rules"."right_slug"
    and "compatibility_rules"."status" in ('compatible', 'needs-configuration', 'incompatible', 'unknown') and "compatibility_rules"."critical" is not null and char_length(btrim("compatibility_rules"."note")) > 0 and char_length("compatibility_rules"."note") <= 2000
    and "compatibility_rules"."basis" in ('documented', 'inferred', 'unresolved')
    and ("compatibility_rules"."status" = 'unknown') = ("compatibility_rules"."basis" = 'unresolved')
    and "compatibility_rules"."checked_on" ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' and char_length(btrim("compatibility_rules"."scope")) > 0 and char_length("compatibility_rules"."scope") <= 2000 and case when jsonb_typeof("compatibility_rules"."conditions") = 'array' then jsonb_array_length("compatibility_rules"."conditions") between 1 and 32 else false end and case when jsonb_typeof("compatibility_rules"."evidence_refs") = 'array' then jsonb_array_length("compatibility_rules"."evidence_refs") between 1 and 32 else false end), false));
--> statement-breakpoint
ALTER TABLE "learning_paths" ADD CONSTRAINT "learning_paths_version_ck" CHECK ("learning_paths"."content_version" in (0, 1));
--> statement-breakpoint
ALTER TABLE "learning_paths" ADD CONSTRAINT "learning_paths_publication_ck" CHECK (coalesce(
    (not "learning_paths"."published" or "learning_paths"."content_version" = 1) and
    ("learning_paths"."content_version" = 0 or ("learning_paths"."review_status" = 'source-reviewed' and "learning_paths"."reviewed_on" ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' and ("learning_paths"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length("learning_paths"."slug") <= 64 and char_length(btrim("learning_paths"."title")) > 0 and char_length("learning_paths"."title") <= 2000 and char_length(btrim("learning_paths"."description")) > 0 and char_length("learning_paths"."description") <= 2000
    and "learning_paths"."difficulty" in ('beginner', 'intermediate', 'advanced') and case when jsonb_typeof("learning_paths"."prerequisites") = 'array' then jsonb_array_length("learning_paths"."prerequisites") between 1 and 32 else false end and case when jsonb_typeof("learning_paths"."outcomes") = 'array' then jsonb_array_length("learning_paths"."outcomes") between 1 and 32 else false end
    and case when jsonb_typeof("learning_paths"."related_technology_slugs") = 'array' then jsonb_array_length("learning_paths"."related_technology_slugs") between 1 and 32 else false end and case when jsonb_typeof("learning_paths"."related_stack_slugs") = 'array' then jsonb_array_length("learning_paths"."related_stack_slugs") between 1 and 32 else false end
    and jsonb_typeof("learning_paths"."estimated_hours_range") = 'object' and "learning_paths"."estimated_hours_range"->>'basis' = 'editorial-estimate'
    and case when jsonb_typeof("learning_paths"."estimated_hours_range"->'minimum') = 'number' and jsonb_typeof("learning_paths"."estimated_hours_range"->'maximum') = 'number' then
      ("learning_paths"."estimated_hours_range"->>'minimum')::numeric > 0 and
      ("learning_paths"."estimated_hours_range"->>'maximum')::numeric >= ("learning_paths"."estimated_hours_range"->>'minimum')::numeric
    else false end))), false));
--> statement-breakpoint
ALTER TABLE "learning_path_steps" ADD CONSTRAINT "learning_steps_version_ck" CHECK ("learning_path_steps"."content_version" in (0, 1));
--> statement-breakpoint
ALTER TABLE "learning_path_steps" ADD CONSTRAINT "learning_steps_reviewed_ck" CHECK (coalesce("learning_path_steps"."content_version" = 0 or ("learning_path_steps"."step_key" ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length("learning_path_steps"."step_key") <= 64
    and left("learning_path_steps"."step_key", char_length("learning_path_steps"."path_slug") + 1) = "learning_path_steps"."path_slug" || '-'
    and "learning_path_steps"."position" >= 0 and char_length(btrim("learning_path_steps"."title")) > 0 and char_length("learning_path_steps"."title") <= 2000 and char_length(btrim("learning_path_steps"."objective")) > 0 and char_length("learning_path_steps"."objective") <= 2000 and char_length(btrim("learning_path_steps"."exercise")) > 0 and char_length("learning_path_steps"."exercise") <= 2000
    and case when jsonb_typeof("learning_path_steps"."technology_slugs") = 'array' then jsonb_array_length("learning_path_steps"."technology_slugs") between 1 and 2 else false end and case when jsonb_typeof("learning_path_steps"."evidence_refs") = 'array' then jsonb_array_length("learning_path_steps"."evidence_refs") between 1 and 32 else false end), false));
--> statement-breakpoint
ALTER TABLE "stack_template_items" ADD CONSTRAINT "stack_items_version_ck" CHECK ("stack_template_items"."content_version" in (0, 1));
--> statement-breakpoint
ALTER TABLE "stack_template_items" ADD CONSTRAINT "stack_items_reviewed_ck" CHECK (coalesce("stack_template_items"."content_version" = 0 or ("stack_template_items"."role" in ('language', 'frontend', 'backend', 'database', 'orm', 'ui', 'testing', 'deployment') and "stack_template_items"."position" >= 0), false));
--> statement-breakpoint
ALTER TABLE "stack_templates" ADD CONSTRAINT "stack_templates_version_ck" CHECK ("stack_templates"."content_version" in (0, 1));
--> statement-breakpoint
ALTER TABLE "stack_templates" ADD CONSTRAINT "stack_templates_publication_ck" CHECK (coalesce(
    (not "stack_templates"."published" or "stack_templates"."content_version" = 1) and
    ("stack_templates"."content_version" = 0 or ("stack_templates"."review_status" = 'source-reviewed' and "stack_templates"."reviewed_on" ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' and ("stack_templates"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length("stack_templates"."slug") <= 64 and char_length(btrim("stack_templates"."name")) > 0 and char_length("stack_templates"."name") <= 2000 and char_length(btrim("stack_templates"."description")) > 0 and char_length("stack_templates"."description") <= 2000
    and char_length(btrim("stack_templates"."rationale")) > 0 and char_length("stack_templates"."rationale") <= 2000 and case when jsonb_typeof("stack_templates"."required_roles") = 'array' then jsonb_array_length("stack_templates"."required_roles") between 1 and 8 else false end and "stack_templates"."required_roles" <@ '["language","frontend","backend","database","orm","ui","testing","deployment"]'::jsonb
    and jsonb_typeof("stack_templates"."architecture") = 'object'
    and "stack_templates"."architecture"->>'kind' in ('integrated', 'separate-backend', 'api', 'partial')
    and "stack_templates"."architecture"->>'languageRole' in ('frontend', 'backend')
    and char_length(btrim("stack_templates"."architecture"->>'explanation')) > 0 and char_length("stack_templates"."architecture"->>'explanation') <= 2000
    and case when jsonb_typeof("stack_templates"."compatibility_refs") = 'array' then jsonb_array_length("stack_templates"."compatibility_refs") between 1 and 32 else false end and case when jsonb_typeof("stack_templates"."tradeoffs") = 'array' then jsonb_array_length("stack_templates"."tradeoffs") between 1 and 32 else false end and case when jsonb_typeof("stack_templates"."related_path_slugs") = 'array' then jsonb_array_length("stack_templates"."related_path_slugs") between 0 and 32 else false end))), false));
--> statement-breakpoint
ALTER TABLE "technologies" ADD CONSTRAINT "technologies_version_ck" CHECK ("technologies"."content_version" in (0, 1));
--> statement-breakpoint
ALTER TABLE "technologies" ADD CONSTRAINT "technologies_publication_ck" CHECK (coalesce(
    (not "technologies"."published" or "technologies"."content_version" = 1) and
    ("technologies"."content_version" = 0 or ("technologies"."review_status" = 'source-reviewed' and "technologies"."reviewed_on" ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' and ("technologies"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length("technologies"."slug") <= 64 and char_length(btrim("technologies"."name")) > 0 and char_length("technologies"."name") <= 2000 and char_length(btrim("technologies"."short_description")) > 0 and char_length("technologies"."short_description") <= 2000
    and "technologies"."difficulty" in ('beginner', 'intermediate', 'advanced') and char_length(btrim("technologies"."website")) > 0 and char_length("technologies"."website") <= 2048 and char_length(btrim("technologies"."documentation")) > 0 and char_length("technologies"."documentation") <= 2048
    and char_length(btrim("technologies"."scope")) > 0 and char_length("technologies"."scope") <= 2000 and "technologies"."rubric_id" ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length("technologies"."rubric_id") <= 64 and case when jsonb_typeof("technologies"."facts") = 'array' then jsonb_array_length("technologies"."facts") between 1 and 16 else false end
    and case when jsonb_typeof("technologies"."eligible_roles") = 'array' then jsonb_array_length("technologies"."eligible_roles") between 0 and 8 else false end and "technologies"."eligible_roles" <@ '["language","frontend","backend","database","orm","ui","testing","deployment"]'::jsonb
    and ("technologies"."covers" is null or (case when jsonb_typeof("technologies"."covers") = 'array' then jsonb_array_length("technologies"."covers") between 0 and 1 else false end and "technologies"."covers" <@ '["backend"]'::jsonb))
    and ("technologies"."language_slugs" is null or case when jsonb_typeof("technologies"."language_slugs") = 'array' then jsonb_array_length("technologies"."language_slugs") between 0 and 32 else false end)
    and case when jsonb_typeof("technologies"."best_for") = 'array' then jsonb_array_length("technologies"."best_for") between 1 and 32 else false end and case when jsonb_typeof("technologies"."not_ideal_for") = 'array' then jsonb_array_length("technologies"."not_ideal_for") between 1 and 32 else false end and case when jsonb_typeof("technologies"."strengths") = 'array' then jsonb_array_length("technologies"."strengths") between 1 and 32 else false end and case when jsonb_typeof("technologies"."weaknesses") = 'array' then jsonb_array_length("technologies"."weaknesses") between 1 and 32 else false end))), false));
--> statement-breakpoint
ALTER TABLE "technologies" ADD CONSTRAINT "technologies_ratings_reviewed_ck" CHECK (coalesce("technologies"."content_version" = 0 or (case when jsonb_typeof("technologies"."scores") = 'object' then "technologies"."scores" ?& array['beginnerFriendly', 'performance', 'scalability', 'seo', 'realtime', 'developmentSpeed', 'ecosystem', 'costEfficiency']::text[] and "technologies"."scores" - array['beginnerFriendly', 'performance', 'scalability', 'seo', 'realtime', 'developmentSpeed', 'ecosystem', 'costEfficiency']::text[] = '{}'::jsonb else false end and case when jsonb_typeof("technologies"."score_rationales") = 'object' then "technologies"."score_rationales" ?& array['beginnerFriendly', 'performance', 'scalability', 'seo', 'realtime', 'developmentSpeed', 'ecosystem', 'costEfficiency']::text[] and "technologies"."score_rationales" - array['beginnerFriendly', 'performance', 'scalability', 'seo', 'realtime', 'developmentSpeed', 'ecosystem', 'costEfficiency']::text[] = '{}'::jsonb else false end and (
    case when jsonb_typeof("technologies"."scores"->'beginnerFriendly') = 'number' then
      ("technologies"."scores"->>'beginnerFriendly')::numeric between 1 and 5 and ("technologies"."scores"->>'beginnerFriendly')::numeric = trunc(("technologies"."scores"->>'beginnerFriendly')::numeric)
    else false end and jsonb_typeof("technologies"."score_rationales"->'beginnerFriendly') = 'string' and char_length(btrim("technologies"."score_rationales"->>'beginnerFriendly')) > 0 and char_length("technologies"."score_rationales"->>'beginnerFriendly') <= 2000
  ) and (
    case when jsonb_typeof("technologies"."scores"->'performance') = 'number' then
      ("technologies"."scores"->>'performance')::numeric between 1 and 5 and ("technologies"."scores"->>'performance')::numeric = trunc(("technologies"."scores"->>'performance')::numeric)
    else false end and jsonb_typeof("technologies"."score_rationales"->'performance') = 'string' and char_length(btrim("technologies"."score_rationales"->>'performance')) > 0 and char_length("technologies"."score_rationales"->>'performance') <= 2000
  ) and (
    case when jsonb_typeof("technologies"."scores"->'scalability') = 'number' then
      ("technologies"."scores"->>'scalability')::numeric between 1 and 5 and ("technologies"."scores"->>'scalability')::numeric = trunc(("technologies"."scores"->>'scalability')::numeric)
    else false end and jsonb_typeof("technologies"."score_rationales"->'scalability') = 'string' and char_length(btrim("technologies"."score_rationales"->>'scalability')) > 0 and char_length("technologies"."score_rationales"->>'scalability') <= 2000
  ) and (
    case when jsonb_typeof("technologies"."scores"->'seo') = 'number' then
      ("technologies"."scores"->>'seo')::numeric between 1 and 5 and ("technologies"."scores"->>'seo')::numeric = trunc(("technologies"."scores"->>'seo')::numeric)
    else false end and jsonb_typeof("technologies"."score_rationales"->'seo') = 'string' and char_length(btrim("technologies"."score_rationales"->>'seo')) > 0 and char_length("technologies"."score_rationales"->>'seo') <= 2000
  ) and (
    case when jsonb_typeof("technologies"."scores"->'realtime') = 'number' then
      ("technologies"."scores"->>'realtime')::numeric between 1 and 5 and ("technologies"."scores"->>'realtime')::numeric = trunc(("technologies"."scores"->>'realtime')::numeric)
    else false end and jsonb_typeof("technologies"."score_rationales"->'realtime') = 'string' and char_length(btrim("technologies"."score_rationales"->>'realtime')) > 0 and char_length("technologies"."score_rationales"->>'realtime') <= 2000
  ) and (
    case when jsonb_typeof("technologies"."scores"->'developmentSpeed') = 'number' then
      ("technologies"."scores"->>'developmentSpeed')::numeric between 1 and 5 and ("technologies"."scores"->>'developmentSpeed')::numeric = trunc(("technologies"."scores"->>'developmentSpeed')::numeric)
    else false end and jsonb_typeof("technologies"."score_rationales"->'developmentSpeed') = 'string' and char_length(btrim("technologies"."score_rationales"->>'developmentSpeed')) > 0 and char_length("technologies"."score_rationales"->>'developmentSpeed') <= 2000
  ) and (
    case when jsonb_typeof("technologies"."scores"->'ecosystem') = 'number' then
      ("technologies"."scores"->>'ecosystem')::numeric between 1 and 5 and ("technologies"."scores"->>'ecosystem')::numeric = trunc(("technologies"."scores"->>'ecosystem')::numeric)
    else false end and jsonb_typeof("technologies"."score_rationales"->'ecosystem') = 'string' and char_length(btrim("technologies"."score_rationales"->>'ecosystem')) > 0 and char_length("technologies"."score_rationales"->>'ecosystem') <= 2000
  ) and (
    case when jsonb_typeof("technologies"."scores"->'costEfficiency') = 'number' then
      ("technologies"."scores"->>'costEfficiency')::numeric between 1 and 5 and ("technologies"."scores"->>'costEfficiency')::numeric = trunc(("technologies"."scores"->>'costEfficiency')::numeric)
    else false end and jsonb_typeof("technologies"."score_rationales"->'costEfficiency') = 'string' and char_length(btrim("technologies"."score_rationales"->>'costEfficiency')) > 0 and char_length("technologies"."score_rationales"->>'costEfficiency') <= 2000
  )), false));
--> statement-breakpoint
ALTER TABLE "technologies" ADD CONSTRAINT "technologies_popularity_ck" CHECK (coalesce(
    ("technologies"."content_version" = 0 and "technologies"."popularity" is null and "technologies"."popularity_context" is null) or
    ("technologies"."content_version" = 1 and case when jsonb_typeof("technologies"."popularity_context") = 'object' then
      ("technologies"."popularity_context"->>'status' = 'unmeasured' and "technologies"."popularity" is null
        and jsonb_typeof("technologies"."popularity_context"->'note') = 'string' and char_length(btrim("technologies"."popularity_context"->>'note')) > 0 and char_length("technologies"."popularity_context"->>'note') <= 2000) or
      ("technologies"."popularity_context"->>'status' = 'measured' and "technologies"."popularity" >= 0 and "technologies"."popularity" <= 9007199254740991
        and "technologies"."popularity" = trunc("technologies"."popularity") and jsonb_typeof("technologies"."popularity_context"->'basis') = 'string'
        and char_length(btrim("technologies"."popularity_context"->>'basis')) > 0 and char_length("technologies"."popularity_context"->>'basis') <= 2000 and jsonb_typeof("technologies"."popularity_context"->'measuredOn') = 'string'
        and "technologies"."popularity_context"->>'measuredOn' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' and case when jsonb_typeof("technologies"."popularity_context"->'evidenceRefs') = 'array' then jsonb_array_length("technologies"."popularity_context"->'evidenceRefs') between 1 and 32 else false end)
      else false end), false));
--> statement-breakpoint
ALTER TABLE "technology_relations" ADD CONSTRAINT "technology_relations_version_ck" CHECK ("technology_relations"."content_version" in (0, 1));
--> statement-breakpoint
ALTER TABLE "technology_relations" ADD CONSTRAINT "technology_relations_reviewed_ck" CHECK (coalesce("technology_relations"."content_version" = 0 or ("technology_relations"."kind" in ('works_with', 'alternative') and "technology_relations"."source_slug" <> "technology_relations"."target_slug"), false));
--> statement-breakpoint
ALTER TABLE "comparison_preset_items" ADD CONSTRAINT "comparison_items_parent_version_fk" FOREIGN KEY ("comparison_slug","content_version") REFERENCES "public"."comparison_presets"("slug","content_version") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "comparison_preset_items" ADD CONSTRAINT "comparison_items_technology_version_fk" FOREIGN KEY ("technology_slug","content_version") REFERENCES "public"."technologies"("slug","content_version") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "compatibility_rules" ADD CONSTRAINT "compatibility_left_version_fk" FOREIGN KEY ("left_slug","content_version") REFERENCES "public"."technologies"("slug","content_version") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "compatibility_rules" ADD CONSTRAINT "compatibility_right_version_fk" FOREIGN KEY ("right_slug","content_version") REFERENCES "public"."technologies"("slug","content_version") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "learning_path_steps" ADD CONSTRAINT "learning_steps_parent_version_fk" FOREIGN KEY ("path_slug","content_version") REFERENCES "public"."learning_paths"("slug","content_version") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "stack_template_items" ADD CONSTRAINT "stack_items_parent_version_fk" FOREIGN KEY ("stack_slug","content_version") REFERENCES "public"."stack_templates"("slug","content_version") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "stack_template_items" ADD CONSTRAINT "stack_items_technology_version_fk" FOREIGN KEY ("technology_slug","content_version") REFERENCES "public"."technologies"("slug","content_version") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "technology_relations" ADD CONSTRAINT "technology_relations_source_version_fk" FOREIGN KEY ("source_slug","content_version") REFERENCES "public"."technologies"("slug","content_version") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "technology_relations" ADD CONSTRAINT "technology_relations_target_version_fk" FOREIGN KEY ("target_slug","content_version") REFERENCES "public"."technologies"("slug","content_version") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE UNIQUE INDEX "comparison_items_position_uq" ON "comparison_preset_items" USING btree ("comparison_slug","position") WHERE "comparison_preset_items"."content_version" = 1;
--> statement-breakpoint
CREATE INDEX "comparison_items_technology_idx" ON "comparison_preset_items" USING btree ("technology_slug","content_version");
--> statement-breakpoint
CREATE INDEX "comparison_presets_public_lookup_idx" ON "comparison_presets" USING btree ("content_version","published","name");
--> statement-breakpoint
CREATE UNIQUE INDEX "compatibility_id_uq" ON "compatibility_rules" USING btree ("id") WHERE "compatibility_rules"."content_version" = 1;
--> statement-breakpoint
CREATE UNIQUE INDEX "compatibility_pair_uq" ON "compatibility_rules" USING btree (least("left_slug", "right_slug"),greatest("left_slug", "right_slug")) WHERE "compatibility_rules"."content_version" = 1;
--> statement-breakpoint
CREATE INDEX "compatibility_right_idx" ON "compatibility_rules" USING btree ("right_slug","content_version");
--> statement-breakpoint
CREATE INDEX "learning_paths_public_lookup_idx" ON "learning_paths" USING btree ("content_version","published","title");
--> statement-breakpoint
CREATE UNIQUE INDEX "learning_steps_key_uq" ON "learning_path_steps" USING btree ("path_slug","step_key") WHERE "learning_path_steps"."content_version" = 1;
--> statement-breakpoint
CREATE UNIQUE INDEX "learning_steps_position_uq" ON "learning_path_steps" USING btree ("path_slug","position") WHERE "learning_path_steps"."content_version" = 1;
--> statement-breakpoint
CREATE UNIQUE INDEX "stack_items_technology_uq" ON "stack_template_items" USING btree ("stack_slug","technology_slug") WHERE "stack_template_items"."content_version" = 1;
--> statement-breakpoint
CREATE UNIQUE INDEX "stack_items_position_uq" ON "stack_template_items" USING btree ("stack_slug","position") WHERE "stack_template_items"."content_version" = 1;
--> statement-breakpoint
CREATE INDEX "stack_items_technology_idx" ON "stack_template_items" USING btree ("technology_slug","content_version");
--> statement-breakpoint
CREATE INDEX "stack_templates_public_lookup_idx" ON "stack_templates" USING btree ("content_version","published","name");
--> statement-breakpoint
CREATE INDEX "technologies_public_lookup_idx" ON "technologies" USING btree ("content_version","published","name");
--> statement-breakpoint
CREATE INDEX "technology_relations_target_idx" ON "technology_relations" USING btree ("target_slug","content_version");
