CREATE TYPE "public"."exercise_source" AS ENUM('catalog', 'personal');--> statement-breakpoint
CREATE TYPE "public"."session_status" AS ENUM('active', 'ended');--> statement-breakpoint
CREATE TYPE "public"."training_phase_kind" AS ENUM('cut', 'maintain', 'bulk');--> statement-breakpoint
CREATE TABLE "body_check_ins" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"trainee_id" uuid NOT NULL,
	"weight_lb" numeric(6, 2) NOT NULL,
	"body_fat_percent" numeric(4, 1),
	"recorded_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "body_check_ins_weight_positive" CHECK (weight_lb > 0),
	CONSTRAINT "body_check_ins_body_fat_range" CHECK (body_fat_percent IS NULL OR (body_fat_percent > 0 AND body_fat_percent < 100))
);
--> statement-breakpoint
CREATE TABLE "day_template_exercises" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"day_template_id" uuid NOT NULL,
	"exercise_id" uuid NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "day_template_exercises_template_position_unique" UNIQUE("day_template_id","position"),
	CONSTRAINT "day_template_exercises_template_exercise_unique" UNIQUE("day_template_id","exercise_id")
);
--> statement-breakpoint
CREATE TABLE "day_templates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"routine_id" uuid NOT NULL,
	"name" text NOT NULL,
	"position" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "day_templates_routine_position_unique" UNIQUE("routine_id","position")
);
--> statement-breakpoint
CREATE TABLE "exercises" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"source" "exercise_source" NOT NULL,
	"trainee_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "exercises_source_trainee_check" CHECK ((source = 'catalog' AND trainee_id IS NULL) OR (source = 'personal' AND trainee_id IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "routines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"trainee_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "routines_trainee_id_unique" UNIQUE("trainee_id")
);
--> statement-breakpoint
CREATE TABLE "session_exercises" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" uuid NOT NULL,
	"exercise_id" uuid NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "session_exercises_session_exercise_unique" UNIQUE("session_id","exercise_id"),
	CONSTRAINT "session_exercises_session_position_unique" UNIQUE("session_id","position")
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"trainee_id" uuid NOT NULL,
	"day_template_id" uuid,
	"status" "session_status" DEFAULT 'active' NOT NULL,
	"note" text,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ended_at" timestamp with time zone,
	"last_set_at" timestamp with time zone,
	CONSTRAINT "sessions_ended_requires_ended_at" CHECK ((status = 'active' AND ended_at IS NULL) OR (status = 'ended' AND ended_at IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "sets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_exercise_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"weight_kg" numeric(6, 2) NOT NULL,
	"reps" integer NOT NULL,
	"is_drop_mark" boolean DEFAULT false NOT NULL,
	"logged_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sets_session_exercise_position_unique" UNIQUE("session_exercise_id","position"),
	CONSTRAINT "sets_reps_positive" CHECK (reps > 0),
	CONSTRAINT "sets_weight_non_negative" CHECK (weight_kg >= 0)
);
--> statement-breakpoint
CREATE TABLE "trainees" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"display_name" text NOT NULL,
	"rest_timer_auto_start" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "training_phases" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"trainee_id" uuid NOT NULL,
	"kind" "training_phase_kind" NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ended_at" timestamp with time zone,
	CONSTRAINT "training_phases_ended_after_started" CHECK (ended_at IS NULL OR ended_at >= started_at)
);
--> statement-breakpoint
ALTER TABLE "body_check_ins" ADD CONSTRAINT "body_check_ins_trainee_id_trainees_id_fk" FOREIGN KEY ("trainee_id") REFERENCES "public"."trainees"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "day_template_exercises" ADD CONSTRAINT "day_template_exercises_day_template_id_day_templates_id_fk" FOREIGN KEY ("day_template_id") REFERENCES "public"."day_templates"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "day_template_exercises" ADD CONSTRAINT "day_template_exercises_exercise_id_exercises_id_fk" FOREIGN KEY ("exercise_id") REFERENCES "public"."exercises"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "day_templates" ADD CONSTRAINT "day_templates_routine_id_routines_id_fk" FOREIGN KEY ("routine_id") REFERENCES "public"."routines"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercises" ADD CONSTRAINT "exercises_trainee_id_trainees_id_fk" FOREIGN KEY ("trainee_id") REFERENCES "public"."trainees"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "routines" ADD CONSTRAINT "routines_trainee_id_trainees_id_fk" FOREIGN KEY ("trainee_id") REFERENCES "public"."trainees"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session_exercises" ADD CONSTRAINT "session_exercises_session_id_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session_exercises" ADD CONSTRAINT "session_exercises_exercise_id_exercises_id_fk" FOREIGN KEY ("exercise_id") REFERENCES "public"."exercises"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_trainee_id_trainees_id_fk" FOREIGN KEY ("trainee_id") REFERENCES "public"."trainees"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_day_template_id_day_templates_id_fk" FOREIGN KEY ("day_template_id") REFERENCES "public"."day_templates"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sets" ADD CONSTRAINT "sets_session_exercise_id_session_exercises_id_fk" FOREIGN KEY ("session_exercise_id") REFERENCES "public"."session_exercises"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "training_phases" ADD CONSTRAINT "training_phases_trainee_id_trainees_id_fk" FOREIGN KEY ("trainee_id") REFERENCES "public"."trainees"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "body_check_ins_trainee_recorded_at_idx" ON "body_check_ins" USING btree ("trainee_id","recorded_at");--> statement-breakpoint
CREATE INDEX "day_template_exercises_day_template_id_idx" ON "day_template_exercises" USING btree ("day_template_id");--> statement-breakpoint
CREATE INDEX "day_templates_routine_id_idx" ON "day_templates" USING btree ("routine_id");--> statement-breakpoint
CREATE UNIQUE INDEX "exercises_catalog_name_unique" ON "exercises" USING btree ("name") WHERE source = 'catalog';--> statement-breakpoint
CREATE UNIQUE INDEX "exercises_personal_trainee_name_unique" ON "exercises" USING btree ("trainee_id","name") WHERE source = 'personal';--> statement-breakpoint
CREATE INDEX "exercises_trainee_id_idx" ON "exercises" USING btree ("trainee_id");--> statement-breakpoint
CREATE INDEX "session_exercises_session_id_idx" ON "session_exercises" USING btree ("session_id");--> statement-breakpoint
CREATE INDEX "session_exercises_exercise_id_idx" ON "session_exercises" USING btree ("exercise_id");--> statement-breakpoint
CREATE UNIQUE INDEX "sessions_one_active_per_trainee" ON "sessions" USING btree ("trainee_id") WHERE status = 'active';--> statement-breakpoint
CREATE INDEX "sessions_trainee_started_at_idx" ON "sessions" USING btree ("trainee_id","started_at");--> statement-breakpoint
CREATE INDEX "sets_session_exercise_id_idx" ON "sets" USING btree ("session_exercise_id");--> statement-breakpoint
CREATE UNIQUE INDEX "training_phases_one_open_per_trainee" ON "training_phases" USING btree ("trainee_id") WHERE ended_at IS NULL;--> statement-breakpoint
CREATE INDEX "training_phases_trainee_started_at_idx" ON "training_phases" USING btree ("trainee_id","started_at");