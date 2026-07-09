import { and, asc, desc, eq, ne, sql } from "drizzle-orm";
import { getDb } from "@/db";
import {
  dayTemplateExercises,
  dayTemplates,
  exercises,
  routines,
  sessionExercises,
  sessions,
  sets,
} from "@/db/schema";
import {
  DEFAULT_FIRST_REPS,
  DEFAULT_FIRST_WEIGHT_KG,
  parseWeightKg,
} from "@/lib/weight";

export type DayTemplateSummary = {
  id: string;
  name: string;
  position: number;
  exerciseCount: number;
};

export type PerformanceSet = {
  position: number;
  weightKg: number;
  reps: number;
  isDropMark: boolean;
};

export async function getActiveSession(traineeId: string) {
  const db = getDb();
  const [row] = await db
    .select({
      id: sessions.id,
      dayTemplateId: sessions.dayTemplateId,
      dayTemplateName: dayTemplates.name,
      startedAt: sessions.startedAt,
    })
    .from(sessions)
    .leftJoin(dayTemplates, eq(sessions.dayTemplateId, dayTemplates.id))
    .where(
      and(eq(sessions.traineeId, traineeId), eq(sessions.status, "active")),
    )
    .limit(1);

  return row ?? null;
}

export async function getDayTemplatesForTrainee(
  traineeId: string,
): Promise<DayTemplateSummary[]> {
  const db = getDb();
  const [routine] = await db
    .select()
    .from(routines)
    .where(eq(routines.traineeId, traineeId))
    .limit(1);

  if (!routine) {
    return [];
  }

  const rows = await db
    .select({
      id: dayTemplates.id,
      name: dayTemplates.name,
      position: dayTemplates.position,
      exerciseCount: sql<number>`count(${dayTemplateExercises.id})::int`,
    })
    .from(dayTemplates)
    .leftJoin(
      dayTemplateExercises,
      eq(dayTemplateExercises.dayTemplateId, dayTemplates.id),
    )
    .where(eq(dayTemplates.routineId, routine.id))
    .groupBy(dayTemplates.id)
    .orderBy(asc(dayTemplates.position));

  return rows;
}

export async function getSuggestedDayTemplateId(
  traineeId: string,
  templates: DayTemplateSummary[],
): Promise<string | null> {
  if (templates.length === 0) {
    return null;
  }

  const db = getDb();
  const endedWithSets = await db
    .select({
      dayTemplateId: sessions.dayTemplateId,
      setCount: sql<number>`count(${sets.id})::int`,
    })
    .from(sessions)
    .innerJoin(sessionExercises, eq(sessionExercises.sessionId, sessions.id))
    .innerJoin(sets, eq(sets.sessionExerciseId, sessionExercises.id))
    .where(
      and(eq(sessions.traineeId, traineeId), eq(sessions.status, "ended")),
    )
    .groupBy(sessions.id, sessions.dayTemplateId, sessions.endedAt)
    .orderBy(desc(sessions.endedAt))
    .limit(1);

  const lastEnded = endedWithSets[0];
  if (!lastEnded?.dayTemplateId || lastEnded.setCount < 1) {
    return templates[0]?.id ?? null;
  }

  const lastIndex = templates.findIndex((t) => t.id === lastEnded.dayTemplateId);
  if (lastIndex === -1) {
    return templates[0]?.id ?? null;
  }

  return templates[(lastIndex + 1) % templates.length]?.id ?? null;
}

export async function getSessionExerciseList(sessionId: string) {
  const db = getDb();
  const rows = await db
    .select({
      sessionExerciseId: sessionExercises.id,
      exerciseId: exercises.id,
      name: exercises.name,
      position: sessionExercises.position,
      setCount: sql<number>`count(${sets.id})::int`,
    })
    .from(sessionExercises)
    .innerJoin(exercises, eq(sessionExercises.exerciseId, exercises.id))
    .leftJoin(sets, eq(sets.sessionExerciseId, sessionExercises.id))
    .where(eq(sessionExercises.sessionId, sessionId))
    .groupBy(sessionExercises.id, exercises.id)
    .orderBy(asc(sessionExercises.position));

  return rows;
}

export async function getSessionHeader(sessionId: string) {
  const db = getDb();
  const [row] = await db
    .select({
      id: sessions.id,
      status: sessions.status,
      traineeId: sessions.traineeId,
      dayTemplateName: dayTemplates.name,
      startedAt: sessions.startedAt,
    })
    .from(sessions)
    .leftJoin(dayTemplates, eq(sessions.dayTemplateId, dayTemplates.id))
    .where(eq(sessions.id, sessionId))
    .limit(1);

  return row ?? null;
}

export async function getLastPerformance(
  traineeId: string,
  exerciseId: string,
  excludeSessionId: string,
): Promise<PerformanceSet[]> {
  const db = getDb();

  const [prior] = await db
    .select({
      sessionExerciseId: sessionExercises.id,
      startedAt: sessions.startedAt,
    })
    .from(sessionExercises)
    .innerJoin(sessions, eq(sessionExercises.sessionId, sessions.id))
    .where(
      and(
        eq(sessions.traineeId, traineeId),
        eq(sessionExercises.exerciseId, exerciseId),
        eq(sessions.status, "ended"),
        ne(sessions.id, excludeSessionId),
      ),
    )
    .orderBy(desc(sessions.startedAt))
    .limit(1);

  if (!prior) {
    return [];
  }

  const priorSets = await db
    .select({
      position: sets.position,
      weightKg: sets.weightKg,
      reps: sets.reps,
      isDropMark: sets.isDropMark,
    })
    .from(sets)
    .where(eq(sets.sessionExerciseId, prior.sessionExerciseId))
    .orderBy(asc(sets.position));

  return priorSets.map((set) => ({
    position: set.position,
    weightKg: parseWeightKg(set.weightKg),
    reps: set.reps,
    isDropMark: set.isDropMark,
  }));
}

export async function getLoggedSetsForSessionExercise(sessionExerciseId: string) {
  const db = getDb();
  const rows = await db
    .select({
      id: sets.id,
      position: sets.position,
      weightKg: sets.weightKg,
      reps: sets.reps,
      isDropMark: sets.isDropMark,
      loggedAt: sets.loggedAt,
    })
    .from(sets)
    .where(eq(sets.sessionExerciseId, sessionExerciseId))
    .orderBy(asc(sets.position));

  return rows.map((set) => ({
    id: set.id,
    position: set.position,
    weightKg: parseWeightKg(set.weightKg),
    reps: set.reps,
    isDropMark: set.isDropMark,
    loggedAt: set.loggedAt,
  }));
}

export function suggestNextSet(
  lastPerformance: PerformanceSet[],
  loggedSets: { weightKg: number; reps: number }[],
): { weightKg: number; reps: number } {
  const nextIndex = loggedSets.length;
  const fromLast = lastPerformance[nextIndex];
  if (fromLast) {
    return { weightKg: fromLast.weightKg, reps: fromLast.reps };
  }

  const sticky = loggedSets[loggedSets.length - 1];
  if (sticky) {
    return { weightKg: sticky.weightKg, reps: sticky.reps };
  }

  const first = lastPerformance[0];
  if (first) {
    return { weightKg: first.weightKg, reps: first.reps };
  }

  return {
    weightKg: DEFAULT_FIRST_WEIGHT_KG,
    reps: DEFAULT_FIRST_REPS,
  };
}

export async function getExerciseLoggingContext(
  sessionId: string,
  exerciseId: string,
) {
  const db = getDb();
  const header = await getSessionHeader(sessionId);
  if (!header || header.status !== "active") {
    return null;
  }

  const [sessionExercise] = await db
    .select({
      sessionExerciseId: sessionExercises.id,
      exerciseName: exercises.name,
    })
    .from(sessionExercises)
    .innerJoin(exercises, eq(sessionExercises.exerciseId, exercises.id))
    .where(
      and(
        eq(sessionExercises.sessionId, sessionId),
        eq(sessionExercises.exerciseId, exerciseId),
      ),
    )
    .limit(1);

  if (!sessionExercise) {
    return null;
  }

  const [lastPerformance, loggedSets] = await Promise.all([
    getLastPerformance(header.traineeId, exerciseId, sessionId),
    getLoggedSetsForSessionExercise(sessionExercise.sessionExerciseId),
  ]);

  return {
    session: header,
    sessionExerciseId: sessionExercise.sessionExerciseId,
    exerciseName: sessionExercise.exerciseName,
    lastPerformance,
    loggedSets,
    suggested: suggestNextSet(lastPerformance, loggedSets),
  };
}
