import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { trainees } from "@/db/schema";

export async function getPrimaryTrainee() {
  const db = getDb();
  const [trainee] = await db
    .select()
    .from(trainees)
    .orderBy(asc(trainees.createdAt))
    .limit(1);

  if (!trainee) {
    throw new Error("No Trainee found. Run pnpm db:seed-history first.");
  }

  return trainee;
}

export async function getTraineeById(traineeId: string) {
  const db = getDb();
  const [trainee] = await db
    .select()
    .from(trainees)
    .where(eq(trainees.id, traineeId))
    .limit(1);

  return trainee ?? null;
}
