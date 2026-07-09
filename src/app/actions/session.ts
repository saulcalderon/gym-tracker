"use server";

import { and, asc, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import {
  dayTemplateExercises,
  sessionExercises,
  sessions,
  sets,
} from "@/db/schema";
import { getPrimaryTrainee } from "@/lib/trainee";

export async function startSessionAction(formData: FormData) {
  const dayTemplateId = String(formData.get("dayTemplateId") ?? "");
  if (!dayTemplateId) {
    throw new Error("Day Template is required");
  }

  const trainee = await getPrimaryTrainee();
  const db = getDb();

  const [active] = await db
    .select({ id: sessions.id })
    .from(sessions)
    .where(
      and(eq(sessions.traineeId, trainee.id), eq(sessions.status, "active")),
    )
    .limit(1);

  if (active) {
    redirect(`/session/${active.id}`);
  }

  const templateExercises = await db
    .select({
      exerciseId: dayTemplateExercises.exerciseId,
      position: dayTemplateExercises.position,
    })
    .from(dayTemplateExercises)
    .where(eq(dayTemplateExercises.dayTemplateId, dayTemplateId))
    .orderBy(asc(dayTemplateExercises.position));

  const sessionId = await db.transaction(async (tx) => {
    const [session] = await tx
      .insert(sessions)
      .values({
        traineeId: trainee.id,
        dayTemplateId,
        status: "active",
      })
      .returning({ id: sessions.id });

    if (templateExercises.length > 0) {
      await tx.insert(sessionExercises).values(
        templateExercises.map((row) => ({
          sessionId: session.id,
          exerciseId: row.exerciseId,
          position: row.position,
        })),
      );
    }

    return session.id;
  });

  revalidatePath("/");
  redirect(`/session/${sessionId}`);
}

export async function endSessionAction(formData: FormData) {
  const sessionId = String(formData.get("sessionId") ?? "");
  if (!sessionId) {
    throw new Error("Session is required");
  }

  const noteRaw = formData.get("note");
  const note =
    typeof noteRaw === "string" && noteRaw.trim().length > 0
      ? noteRaw.trim()
      : null;

  const db = getDb();
  const now = new Date();

  await db
    .update(sessions)
    .set({
      status: "ended",
      endedAt: now,
      note,
    })
    .where(and(eq(sessions.id, sessionId), eq(sessions.status, "active")));

  revalidatePath("/");
  revalidatePath(`/session/${sessionId}`);
  redirect("/");
}

export async function discardSessionAction(formData: FormData) {
  const sessionId = String(formData.get("sessionId") ?? "");
  if (!sessionId) {
    throw new Error("Session is required");
  }

  const db = getDb();
  const [{ setCount }] = await db
    .select({
      setCount: sql<number>`count(${sets.id})::int`,
    })
    .from(sessionExercises)
    .leftJoin(sets, eq(sets.sessionExerciseId, sessionExercises.id))
    .where(eq(sessionExercises.sessionId, sessionId));

  const confirm = String(formData.get("confirm") ?? "");
  if (setCount > 0 && confirm !== "1") {
    throw new Error("Confirm discard when Sets exist");
  }

  await db.delete(sessions).where(eq(sessions.id, sessionId));

  revalidatePath("/");
  redirect("/");
}

export async function logSetAction(formData: FormData) {
  const sessionId = String(formData.get("sessionId") ?? "");
  const exerciseId = String(formData.get("exerciseId") ?? "");
  const weightKg = Number(formData.get("weightKg"));
  const reps = Number(formData.get("reps"));
  const isDropMark = formData.get("isDropMark") === "1";

  if (!sessionId || !exerciseId) {
    throw new Error("Session and Exercise are required");
  }
  if (!Number.isFinite(weightKg) || weightKg < 0) {
    throw new Error("Invalid weight");
  }
  if (!Number.isInteger(reps) || reps < 1) {
    throw new Error("Invalid reps");
  }

  const db = getDb();
  const now = new Date();

  await db.transaction(async (tx) => {
    const [session] = await tx
      .select({ id: sessions.id, status: sessions.status })
      .from(sessions)
      .where(eq(sessions.id, sessionId))
      .limit(1);

    if (!session || session.status !== "active") {
      throw new Error("No Active Session");
    }

    const [sessionExercise] = await tx
      .select({ id: sessionExercises.id })
      .from(sessionExercises)
      .where(
        and(
          eq(sessionExercises.sessionId, sessionId),
          eq(sessionExercises.exerciseId, exerciseId),
        ),
      )
      .limit(1);

    if (!sessionExercise) {
      throw new Error("Exercise is not in this Session");
    }

    const [{ nextPosition }] = await tx
      .select({
        nextPosition: sql<number>`coalesce(max(${sets.position}) + 1, 0)::int`,
      })
      .from(sets)
      .where(eq(sets.sessionExerciseId, sessionExercise.id));

    await tx.insert(sets).values({
      sessionExerciseId: sessionExercise.id,
      position: nextPosition,
      weightKg: weightKg.toFixed(2),
      reps,
      isDropMark,
      loggedAt: now,
    });

    await tx
      .update(sessions)
      .set({ lastSetAt: now })
      .where(eq(sessions.id, sessionId));
  });

  revalidatePath(`/session/${sessionId}`);
  revalidatePath(`/session/${sessionId}/exercise/${exerciseId}`);
}

export async function undoLastSetAction(formData: FormData) {
  const sessionId = String(formData.get("sessionId") ?? "");
  const exerciseId = String(formData.get("exerciseId") ?? "");

  if (!sessionId || !exerciseId) {
    throw new Error("Session and Exercise are required");
  }

  const db = getDb();

  await db.transaction(async (tx) => {
    const [sessionExercise] = await tx
      .select({ id: sessionExercises.id })
      .from(sessionExercises)
      .where(
        and(
          eq(sessionExercises.sessionId, sessionId),
          eq(sessionExercises.exerciseId, exerciseId),
        ),
      )
      .limit(1);

    if (!sessionExercise) {
      return;
    }

    const [lastSet] = await tx
      .select({ id: sets.id })
      .from(sets)
      .where(eq(sets.sessionExerciseId, sessionExercise.id))
      .orderBy(sql`${sets.position} desc`)
      .limit(1);

    if (lastSet) {
      await tx.delete(sets).where(eq(sets.id, lastSet.id));
    }
  });

  revalidatePath(`/session/${sessionId}`);
  revalidatePath(`/session/${sessionId}/exercise/${exerciseId}`);
}
