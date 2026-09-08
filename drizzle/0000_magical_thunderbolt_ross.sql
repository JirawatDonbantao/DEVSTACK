CREATE TABLE "categories" (
	"slug" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "comparison_preset_items" (
	"comparison_slug" text NOT NULL,
	"technology_slug" text NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "comparison_preset_items_comparison_slug_technology_slug_pk" PRIMARY KEY("comparison_slug","technology_slug")
);
--> statement-breakpoint
CREATE TABLE "comparison_presets" (
	"slug" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "compatibility_rules" (
	"left_slug" text NOT NULL,
	"right_slug" text NOT NULL,
	"status" text NOT NULL,
	"note" text NOT NULL,
	CONSTRAINT "compatibility_rules_left_slug_right_slug_pk" PRIMARY KEY("left_slug","right_slug")
);
--> statement-breakpoint
CREATE TABLE "learning_paths" (
	"slug" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"difficulty" text NOT NULL,
	"outcome" text NOT NULL,
	"estimated_hours" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "learning_path_steps" (
	"id" serial PRIMARY KEY NOT NULL,
	"path_slug" text NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"technology_slug" text,
	"position" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "stack_template_items" (
	"stack_slug" text NOT NULL,
	"technology_slug" text NOT NULL,
	"role" text NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "stack_template_items_stack_slug_role_pk" PRIMARY KEY("stack_slug","role")
);
--> statement-breakpoint
CREATE TABLE "stack_templates" (
	"slug" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"difficulty" text NOT NULL,
	"suitable_for" jsonb NOT NULL,
	"pros" jsonb NOT NULL,
	"cons" jsonb NOT NULL,
	"rationale" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "technologies" (
	"slug" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"short_description" text NOT NULL,
	"description" text NOT NULL,
	"category_slug" text NOT NULL,
	"languages" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"difficulty" text NOT NULL,
	"best_for" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"not_ideal_for" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"strengths" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"weaknesses" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"use_cases" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"tags" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"website" text NOT NULL,
	"documentation" text NOT NULL,
	"github" text,
	"license" text,
	"popularity" integer DEFAULT 3 NOT NULL,
	"scores" jsonb NOT NULL,
	"published" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "technology_relations" (
	"source_slug" text NOT NULL,
	"target_slug" text NOT NULL,
	"kind" text NOT NULL,
	CONSTRAINT "technology_relations_source_slug_target_slug_kind_pk" PRIMARY KEY("source_slug","target_slug","kind")
);
--> statement-breakpoint
ALTER TABLE "comparison_preset_items" ADD CONSTRAINT "comparison_preset_items_comparison_slug_comparison_presets_slug_fk" FOREIGN KEY ("comparison_slug") REFERENCES "public"."comparison_presets"("slug") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comparison_preset_items" ADD CONSTRAINT "comparison_preset_items_technology_slug_technologies_slug_fk" FOREIGN KEY ("technology_slug") REFERENCES "public"."technologies"("slug") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "compatibility_rules" ADD CONSTRAINT "compatibility_rules_left_slug_technologies_slug_fk" FOREIGN KEY ("left_slug") REFERENCES "public"."technologies"("slug") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "compatibility_rules" ADD CONSTRAINT "compatibility_rules_right_slug_technologies_slug_fk" FOREIGN KEY ("right_slug") REFERENCES "public"."technologies"("slug") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learning_path_steps" ADD CONSTRAINT "learning_path_steps_path_slug_learning_paths_slug_fk" FOREIGN KEY ("path_slug") REFERENCES "public"."learning_paths"("slug") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learning_path_steps" ADD CONSTRAINT "learning_path_steps_technology_slug_technologies_slug_fk" FOREIGN KEY ("technology_slug") REFERENCES "public"."technologies"("slug") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stack_template_items" ADD CONSTRAINT "stack_template_items_stack_slug_stack_templates_slug_fk" FOREIGN KEY ("stack_slug") REFERENCES "public"."stack_templates"("slug") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stack_template_items" ADD CONSTRAINT "stack_template_items_technology_slug_technologies_slug_fk" FOREIGN KEY ("technology_slug") REFERENCES "public"."technologies"("slug") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technologies" ADD CONSTRAINT "technologies_category_slug_categories_slug_fk" FOREIGN KEY ("category_slug") REFERENCES "public"."categories"("slug") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technology_relations" ADD CONSTRAINT "technology_relations_source_slug_technologies_slug_fk" FOREIGN KEY ("source_slug") REFERENCES "public"."technologies"("slug") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technology_relations" ADD CONSTRAINT "technology_relations_target_slug_technologies_slug_fk" FOREIGN KEY ("target_slug") REFERENCES "public"."technologies"("slug") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "learning_steps_path_idx" ON "learning_path_steps" USING btree ("path_slug");--> statement-breakpoint
CREATE INDEX "technologies_category_idx" ON "technologies" USING btree ("category_slug");--> statement-breakpoint
CREATE INDEX "technologies_published_idx" ON "technologies" USING btree ("published");