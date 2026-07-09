import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const sessionStatusEnum = pgEnum("session_status", ["active", "ended"]);

export const trainingPhaseKindEnum = pgEnum("training_phase_kind", [
  "cut",
  "maintain",
  "bulk",
]);

export const exerciseSourceEnum = pgEnum("exercise_source", [
  "catalog",
  "personal",
]);

export const trainees = pgTable("trainees", {
  id: uuid("id").primaryKey().defaultRandom(),
  displayName: text("display_name").notNull(),
  restTimerAutoStart: boolean("rest_timer_auto_start").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const routines = pgTable(
  "routines",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    traineeId: uuid("trainee_id")
      .notNull()
      .references(() => trainees.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [unique("routines_trainee_id_unique").on(table.traineeId)],
);

export const dayTemplates = pgTable(
  "day_templates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    routineId: uuid("routine_id")
      .notNull()
      .references(() => routines.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    position: integer("position").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    unique("day_templates_routine_position_unique").on(
      table.routineId,
      table.position,
    ),
    index("day_templates_routine_id_idx").on(table.routineId),
  ],
);

export const exercises = pgTable(
  "exercises",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    source: exerciseSourceEnum("source").notNull(),
    traineeId: uuid("trainee_id").references(() => trainees.id, {
      onDelete: "cascade",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    check(
      "exercises_source_trainee_check",
      sql`(source = 'catalog' AND trainee_id IS NULL) OR (source = 'personal' AND trainee_id IS NOT NULL)`,
    ),
    uniqueIndex("exercises_catalog_name_unique")
      .on(table.name)
      .where(sql`source = 'catalog'`),
    uniqueIndex("exercises_personal_trainee_name_unique")
      .on(table.traineeId, table.name)
      .where(sql`source = 'personal'`),
    index("exercises_trainee_id_idx").on(table.traineeId),
  ],
);

export const dayTemplateExercises = pgTable(
  "day_template_exercises",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    dayTemplateId: uuid("day_template_id")
      .notNull()
      .references(() => dayTemplates.id, { onDelete: "cascade" }),
    exerciseId: uuid("exercise_id")
      .notNull()
      .references(() => exercises.id, { onDelete: "restrict" }),
    position: integer("position").notNull(),
  },
  (table) => [
    unique("day_template_exercises_template_position_unique").on(
      table.dayTemplateId,
      table.position,
    ),
    unique("day_template_exercises_template_exercise_unique").on(
      table.dayTemplateId,
      table.exerciseId,
    ),
    index("day_template_exercises_day_template_id_idx").on(table.dayTemplateId),
  ],
);

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    traineeId: uuid("trainee_id")
      .notNull()
      .references(() => trainees.id, { onDelete: "cascade" }),
    dayTemplateId: uuid("day_template_id").references(() => dayTemplates.id, {
      onDelete: "set null",
    }),
    status: sessionStatusEnum("status").notNull().default("active"),
    note: text("note"),
    startedAt: timestamp("started_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    endedAt: timestamp("ended_at", { withTimezone: true }),
    lastSetAt: timestamp("last_set_at", { withTimezone: true }),
  },
  (table) => [
    check(
      "sessions_ended_requires_ended_at",
      sql`(status = 'active' AND ended_at IS NULL) OR (status = 'ended' AND ended_at IS NOT NULL)`,
    ),
    uniqueIndex("sessions_one_active_per_trainee")
      .on(table.traineeId)
      .where(sql`status = 'active'`),
    index("sessions_trainee_started_at_idx").on(
      table.traineeId,
      table.startedAt,
    ),
  ],
);

export const sessionExercises = pgTable(
  "session_exercises",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => sessions.id, { onDelete: "cascade" }),
    exerciseId: uuid("exercise_id")
      .notNull()
      .references(() => exercises.id, { onDelete: "restrict" }),
    position: integer("position").notNull(),
  },
  (table) => [
    unique("session_exercises_session_exercise_unique").on(
      table.sessionId,
      table.exerciseId,
    ),
    unique("session_exercises_session_position_unique").on(
      table.sessionId,
      table.position,
    ),
    index("session_exercises_session_id_idx").on(table.sessionId),
    index("session_exercises_exercise_id_idx").on(table.exerciseId),
  ],
);

export const sets = pgTable(
  "sets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionExerciseId: uuid("session_exercise_id")
      .notNull()
      .references(() => sessionExercises.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    weightKg: numeric("weight_kg", { precision: 6, scale: 2 }).notNull(),
    reps: integer("reps").notNull(),
    isDropMark: boolean("is_drop_mark").notNull().default(false),
    loggedAt: timestamp("logged_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    check("sets_reps_positive", sql`reps > 0`),
    check("sets_weight_non_negative", sql`weight_kg >= 0`),
    unique("sets_session_exercise_position_unique").on(
      table.sessionExerciseId,
      table.position,
    ),
    index("sets_session_exercise_id_idx").on(table.sessionExerciseId),
  ],
);

export const bodyCheckIns = pgTable(
  "body_check_ins",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    traineeId: uuid("trainee_id")
      .notNull()
      .references(() => trainees.id, { onDelete: "cascade" }),
    weightLb: numeric("weight_lb", { precision: 6, scale: 2 }).notNull(),
    bodyFatPercent: numeric("body_fat_percent", {
      precision: 4,
      scale: 1,
    }),
    recordedAt: timestamp("recorded_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    check("body_check_ins_weight_positive", sql`weight_lb > 0`),
    check(
      "body_check_ins_body_fat_range",
      sql`body_fat_percent IS NULL OR (body_fat_percent > 0 AND body_fat_percent < 100)`,
    ),
    index("body_check_ins_trainee_recorded_at_idx").on(
      table.traineeId,
      table.recordedAt,
    ),
  ],
);

export const trainingPhases = pgTable(
  "training_phases",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    traineeId: uuid("trainee_id")
      .notNull()
      .references(() => trainees.id, { onDelete: "cascade" }),
    kind: trainingPhaseKindEnum("kind").notNull(),
    startedAt: timestamp("started_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    endedAt: timestamp("ended_at", { withTimezone: true }),
  },
  (table) => [
    check(
      "training_phases_ended_after_started",
      sql`ended_at IS NULL OR ended_at >= started_at`,
    ),
    uniqueIndex("training_phases_one_open_per_trainee")
      .on(table.traineeId)
      .where(sql`ended_at IS NULL`),
    index("training_phases_trainee_started_at_idx").on(
      table.traineeId,
      table.startedAt,
    ),
  ],
);
