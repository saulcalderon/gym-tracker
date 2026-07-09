"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { logSetAction, undoLastSetAction } from "@/app/actions/session";
import { compareSets } from "@/lib/set-comparison";
import {
  adjustWeight,
  formatWeightKg,
  WEIGHT_FINE_STEP_KG,
  WEIGHT_STEP_KG,
} from "@/lib/weight";

type PerformanceSet = {
  position: number;
  weightKg: number;
  reps: number;
  isDropMark: boolean;
};

type LoggedSet = {
  id: string;
  position: number;
  weightKg: number;
  reps: number;
  isDropMark: boolean;
};

type LogSetFormProps = {
  sessionId: string;
  exerciseId: string;
  initialWeightKg: number;
  initialReps: number;
  lastPerformance: PerformanceSet[];
  loggedSets: LoggedSet[];
};

export function LogSetForm({
  sessionId,
  exerciseId,
  initialWeightKg,
  initialReps,
  lastPerformance,
  loggedSets,
}: LogSetFormProps) {
  const router = useRouter();
  const [weightKg, setWeightKg] = useState(initialWeightKg);
  const [reps, setReps] = useState(initialReps);
  const [isDropMark, setIsDropMark] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [flash, setFlash] = useState<"better" | "same" | "worse" | null>(null);

  useEffect(() => {
    setWeightKg(initialWeightKg);
    setReps(initialReps);
    setIsDropMark(false);
  }, [initialWeightKg, initialReps, loggedSets.length]);

  const nextIndex = loggedSets.length;
  const baseline = lastPerformance[nextIndex];

  function bumpWeight(direction: 1 | -1, fine = false) {
    setWeightKg((current) => adjustWeight(current, direction, fine));
  }

  function bumpReps(direction: 1 | -1) {
    setReps((current) => Math.max(1, current + direction));
  }

  function onLogSet() {
    const comparison = compareSets({ weightKg, reps }, baseline);
    const data = new FormData();
    data.set("sessionId", sessionId);
    data.set("exerciseId", exerciseId);
    data.set("weightKg", String(weightKg));
    data.set("reps", String(reps));
    data.set("isDropMark", isDropMark ? "1" : "0");

    startTransition(async () => {
      await logSetAction(data);
      if (comparison) {
        setFlash(comparison);
        window.setTimeout(() => setFlash(null), 900);
      }
      router.refresh();
    });
  }

  function onUndo() {
    const data = new FormData();
    data.set("sessionId", sessionId);
    data.set("exerciseId", exerciseId);
    startTransition(async () => {
      await undoLastSetAction(data);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-6">
      {lastPerformance.length > 0 ? (
        <section className="space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
            Last Performance
          </h2>
          <ul className="space-y-1.5">
            {lastPerformance.map((set) => (
              <li
                key={set.position}
                className={[
                  "flex items-center justify-between rounded-xl px-3 py-2 text-sm",
                  set.position === nextIndex
                    ? "bg-[var(--primary-soft)] text-[var(--ink)]"
                    : "bg-[var(--surface)] text-[var(--muted)]",
                ].join(" ")}
              >
                <span>Set {set.position + 1}</span>
                <span className="font-medium tabular-nums">
                  {formatWeightKg(set.weightKg)} kg × {set.reps}
                  {set.isDropMark ? " · drop" : ""}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {loggedSets.length > 0 ? (
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
              Today
            </h2>
            <button
              type="button"
              onClick={onUndo}
              disabled={isPending}
              className="text-sm font-medium text-[var(--accent)] disabled:opacity-50"
            >
              Undo last
            </button>
          </div>
          <ul className="space-y-1.5">
            {loggedSets.map((set) => {
              const cue = compareSets(
                set,
                lastPerformance[set.position],
              );
              return (
                <li
                  key={set.id}
                  className="flex items-center justify-between rounded-xl bg-[var(--surface)] px-3 py-2 text-sm"
                >
                  <span className="text-[var(--muted)]">Set {set.position + 1}</span>
                  <span className="font-medium tabular-nums">
                    {formatWeightKg(set.weightKg)} kg × {set.reps}
                    {set.isDropMark ? " · drop" : ""}
                    {cue ? (
                      <span
                        className={[
                          "ml-2 text-xs font-semibold uppercase",
                          cue === "better"
                            ? "text-[var(--better)]"
                            : cue === "worse"
                              ? "text-[var(--worse)]"
                              : "text-[var(--muted)]",
                        ].join(" ")}
                      >
                        {cue}
                      </span>
                    ) : null}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <section className="space-y-5 rounded-2xl bg-[var(--surface)] p-4">
        <div className="space-y-3">
          <div className="flex items-end justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
              Weight
            </p>
            <p className="text-xs text-[var(--muted)]">
              ±{WEIGHT_STEP_KG} · fine ±{WEIGHT_FINE_STEP_KG}
            </p>
          </div>
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            <button
              type="button"
              aria-label="Decrease weight"
              onClick={() => bumpWeight(-1)}
              className="stepper-btn"
            >
              −
            </button>
            <p className="min-w-[7rem] text-center text-4xl font-semibold tabular-nums tracking-tight">
              {formatWeightKg(weightKg)}
              <span className="ml-1 text-base font-medium text-[var(--muted)]">
                kg
              </span>
            </p>
            <button
              type="button"
              aria-label="Increase weight"
              onClick={() => bumpWeight(1)}
              className="stepper-btn"
            >
              +
            </button>
          </div>
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={() => bumpWeight(-1, true)}
              className="fine-btn"
            >
              −0.5
            </button>
            <button
              type="button"
              onClick={() => bumpWeight(1, true)}
              className="fine-btn"
            >
              +0.5
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
            Reps
          </p>
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            <button
              type="button"
              aria-label="Decrease reps"
              onClick={() => bumpReps(-1)}
              className="stepper-btn"
            >
              −
            </button>
            <p className="min-w-[7rem] text-center text-4xl font-semibold tabular-nums tracking-tight">
              {reps}
            </p>
            <button
              type="button"
              aria-label="Increase reps"
              onClick={() => bumpReps(1)}
              className="stepper-btn"
            >
              +
            </button>
          </div>
        </div>

        <label className="flex items-center gap-3 text-sm text-[var(--ink)]">
          <input
            type="checkbox"
            checked={isDropMark}
            onChange={(event) => setIsDropMark(event.target.checked)}
            className="size-5 accent-[var(--accent)]"
          />
          Drop Mark
        </label>

        <button
          type="button"
          onClick={onLogSet}
          disabled={isPending}
          className="primary-btn w-full disabled:opacity-60"
        >
          {isPending ? "Logging…" : `Log Set ${nextIndex + 1}`}
        </button>

        {flash ? (
          <p
            className={[
              "text-center text-sm font-semibold uppercase tracking-wide",
              flash === "better"
                ? "text-[var(--better)]"
                : flash === "worse"
                  ? "text-[var(--worse)]"
                  : "text-[var(--muted)]",
            ].join(" ")}
            aria-live="polite"
          >
            {flash}
          </p>
        ) : null}
      </section>
    </div>
  );
}
