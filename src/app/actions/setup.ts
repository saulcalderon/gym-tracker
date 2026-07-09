"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { trainees } from "@/db/schema";
import { getPrimaryTrainee } from "@/lib/trainee";

export async function updateRestTimerAutoStartAction(formData: FormData) {
  const enabled = String(formData.get("enabled") ?? "") === "1";
  const trainee = await getPrimaryTrainee();
  const db = getDb();

  await db
    .update(trainees)
    .set({ restTimerAutoStart: enabled })
    .where(eq(trainees.id, trainee.id));

  revalidatePath("/setup");
}
