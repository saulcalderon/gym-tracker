"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { bodyCheckIns } from "@/db/schema";
import { getPrimaryTrainee } from "@/lib/trainee";

export async function createBodyCheckInAction(formData: FormData) {
  const weightLb = Number(formData.get("weightLb"));
  const bodyFatRaw = formData.get("bodyFatPercent");
  const bodyFatPercent =
    typeof bodyFatRaw === "string" && bodyFatRaw.trim().length > 0
      ? Number(bodyFatRaw)
      : null;

  if (!Number.isFinite(weightLb) || weightLb <= 0) {
    throw new Error("Weight must be greater than 0");
  }
  if (
    bodyFatPercent !== null &&
    (!Number.isFinite(bodyFatPercent) ||
      bodyFatPercent <= 0 ||
      bodyFatPercent >= 100)
  ) {
    throw new Error("Body fat must be between 0 and 100");
  }

  const trainee = await getPrimaryTrainee();
  const db = getDb();

  await db.insert(bodyCheckIns).values({
    traineeId: trainee.id,
    weightLb: weightLb.toFixed(2),
    bodyFatPercent:
      bodyFatPercent === null ? null : bodyFatPercent.toFixed(1),
  });

  revalidatePath("/");
  revalidatePath("/body");
}
