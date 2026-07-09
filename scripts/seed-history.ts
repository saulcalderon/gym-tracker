/**
 * Discardable one-time seed. Run: pnpm db:seed-history
 * Delete this file + seed-history-data.ts after you're happy with the data.
 */

import { config } from "dotenv";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import {
  bodyCheckIns,
  dayTemplateExercises,
  dayTemplates,
  exercises,
  routines,
  sessionExercises,
  sessions,
  sets,
  trainees,
  trainingPhases,
} from "../src/db/schema";
import {
  BODY_CHECK_INS,
  CATALOG_EXERCISES,
  DAY_TEMPLATE_ORDER,
  SESSIONS,
} from "./seed-history-data";

config({ path: ".env.local" });
config();

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
  }

  const client = postgres(connectionString, { prepare: false, max: 1 });
  const db = drizzle(client);

  const existing = await db.select({ id: trainees.id }).from(trainees).limit(1);
  if (existing.length > 0) {
    console.log("Seed skipped: a Trainee already exists.");
    await client.end({ timeout: 1 });
    return;
  }

  console.log("Seeding Trainee, Catalog, Routine, Sessions, Body Check-ins…");

  await db.transaction(async (tx) => {
    const [trainee] = await tx
      .insert(trainees)
      .values({ displayName: "Saul" })
      .returning();

    await tx.insert(trainingPhases).values({
      traineeId: trainee.id,
      kind: "bulk",
      startedAt: new Date("2026-06-14T08:00:00-06:00"),
    });

    const catalogRows = await tx
      .insert(exercises)
      .values(
        CATALOG_EXERCISES.map((name) => ({
          name,
          source: "catalog" as const,
        })),
      )
      .returning();

    const exerciseByName = new Map(
      catalogRows.map((row) => [row.name, row.id] as const),
    );

    const [routine] = await tx
      .insert(routines)
      .values({ traineeId: trainee.id })
      .returning();

    const dayTemplateByName = new Map<string, string>();

    for (const [index, name] of DAY_TEMPLATE_ORDER.entries()) {
      const [dayTemplate] = await tx
        .insert(dayTemplates)
        .values({
          routineId: routine.id,
          name,
          position: index,
        })
        .returning();
      dayTemplateByName.set(name, dayTemplate.id);
    }

    // Day Template Exercise lists from the last Session of each Day Template.
    const lastSessionByTemplate = new Map<string, (typeof SESSIONS)[number]>();
    for (const session of SESSIONS) {
      lastSessionByTemplate.set(session.dayTemplate, session);
    }

    for (const [templateName, session] of lastSessionByTemplate) {
      const dayTemplateId = dayTemplateByName.get(templateName);
      if (!dayTemplateId) {
        throw new Error(`Missing Day Template: ${templateName}`);
      }

      await tx.insert(dayTemplateExercises).values(
        session.exercises.map((exercise, position) => {
          const exerciseId = exerciseByName.get(exercise.name);
          if (!exerciseId) {
            throw new Error(`Missing Catalog Exercise: ${exercise.name}`);
          }
          return {
            dayTemplateId,
            exerciseId,
            position,
          };
        }),
      );
    }

    for (const session of SESSIONS) {
      const dayTemplateId = dayTemplateByName.get(session.dayTemplate);
      if (!dayTemplateId) {
        throw new Error(`Missing Day Template: ${session.dayTemplate}`);
      }

      const startedAt = new Date(session.startedAt);
      const lastSetAt = new Date(startedAt.getTime() + 60 * 60 * 1000);
      const endedAt = new Date(startedAt.getTime() + 75 * 60 * 1000);

      const [sessionRow] = await tx
        .insert(sessions)
        .values({
          traineeId: trainee.id,
          dayTemplateId,
          status: "ended",
          note: session.note ?? null,
          startedAt,
          endedAt,
          lastSetAt,
        })
        .returning();

      for (const [exercisePosition, exercise] of session.exercises.entries()) {
        const exerciseId = exerciseByName.get(exercise.name);
        if (!exerciseId) {
          throw new Error(`Missing Catalog Exercise: ${exercise.name}`);
        }

        const [sessionExercise] = await tx
          .insert(sessionExercises)
          .values({
            sessionId: sessionRow.id,
            exerciseId,
            position: exercisePosition,
          })
          .returning();

        await tx.insert(sets).values(
          exercise.sets.map((set, setPosition) => ({
            sessionExerciseId: sessionExercise.id,
            position: setPosition,
            weightKg: String(set.weightKg),
            reps: set.reps,
            isDropMark: set.isDropMark ?? false,
            loggedAt: new Date(
              startedAt.getTime() +
                (exercisePosition * 8 + setPosition + 1) * 60 * 1000,
            ),
          })),
        );
      }
    }

    await tx.insert(bodyCheckIns).values(
      BODY_CHECK_INS.map((checkIn) => ({
        traineeId: trainee.id,
        weightLb: String(checkIn.weightLb),
        bodyFatPercent:
          checkIn.bodyFatPercent !== undefined
            ? String(checkIn.bodyFatPercent)
            : null,
        recordedAt: new Date(checkIn.recordedAt),
      })),
    );

    // Sanity: Suggested Day Template after last Session (Shoulders & abs → Glutes).
    const lastTemplate = SESSIONS[SESSIONS.length - 1]?.dayTemplate;
    const lastIndex = DAY_TEMPLATE_ORDER.indexOf(
      lastTemplate as (typeof DAY_TEMPLATE_ORDER)[number],
    );
    const suggested =
      DAY_TEMPLATE_ORDER[(lastIndex + 1) % DAY_TEMPLATE_ORDER.length];

    const traineeCount = await tx
      .select({ id: trainees.id })
      .from(trainees)
      .where(eq(trainees.id, trainee.id));

    if (traineeCount.length !== 1) {
      throw new Error("Trainee insert failed");
    }

    console.log(`Trainee: ${trainee.displayName}`);
    console.log(`Catalog Exercises: ${catalogRows.length}`);
    console.log(`Day Templates: ${DAY_TEMPLATE_ORDER.length}`);
    console.log(`Sessions: ${SESSIONS.length}`);
    console.log(`Body Check-ins: ${BODY_CHECK_INS.length}`);
    console.log(`Suggested Day Template next: ${suggested}`);
  });

  await client.end({ timeout: 1 });
  console.log("Seed complete. You can delete scripts/seed-history*.ts when ready.");
}

main().catch(async (error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
