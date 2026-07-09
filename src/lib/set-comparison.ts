export type SetComparison = "better" | "same" | "worse";

export function compareSets(
  logged: { weightKg: number; reps: number },
  baseline: { weightKg: number; reps: number } | undefined,
): SetComparison | null {
  if (!baseline) {
    return null;
  }

  if (logged.weightKg > baseline.weightKg) {
    return "better";
  }
  if (logged.weightKg < baseline.weightKg) {
    return "worse";
  }
  if (logged.reps > baseline.reps) {
    return "better";
  }
  if (logged.reps < baseline.reps) {
    return "worse";
  }
  return "same";
}
