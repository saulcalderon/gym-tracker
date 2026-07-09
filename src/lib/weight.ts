export const WEIGHT_STEP_KG = 2.5;
export const WEIGHT_FINE_STEP_KG = 0.5;
export const DEFAULT_FIRST_WEIGHT_KG = 20;
export const DEFAULT_FIRST_REPS = 10;

export function parseWeightKg(value: string | number): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function formatWeightKg(value: number): string {
  if (Number.isInteger(value)) {
    return String(value);
  }
  return value.toFixed(2).replace(/\.?0+$/, "");
}

export function isMultipleOfStep(weightKg: number, step = WEIGHT_STEP_KG): boolean {
  const scaled = Math.round(weightKg * 100);
  const stepScaled = Math.round(step * 100);
  return scaled % stepScaled === 0;
}

export function adjustWeight(
  weightKg: number,
  direction: 1 | -1,
  fine = false,
): number {
  const step = fine || !isMultipleOfStep(weightKg) ? WEIGHT_FINE_STEP_KG : WEIGHT_STEP_KG;
  const next = Math.round((weightKg + direction * step) * 100) / 100;
  return Math.max(0, next);
}
