import Link from "next/link";
import { notFound } from "next/navigation";
import { LogSetForm } from "@/components/session/LogSetForm";
import { getExerciseLoggingContext } from "@/lib/queries";

export const dynamic = "force-dynamic";

type ExercisePageProps = {
  params: Promise<{ sessionId: string; exerciseId: string }>;
};

export default async function ExercisePage({ params }: ExercisePageProps) {
  const { sessionId, exerciseId } = await params;
  const context = await getExerciseLoggingContext(sessionId, exerciseId);

  if (!context) {
    notFound();
  }

  return (
    <main className="flex flex-1 flex-col gap-6">
      <header className="space-y-3">
        <Link
          href={`/session/${sessionId}`}
          className="text-sm font-medium text-[var(--muted)] hover:text-[var(--ink)]"
        >
          ← {context.session.dayTemplateName ?? "Session"}
        </Link>
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
            Log Set
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-balance">
            {context.exerciseName}
          </h1>
        </div>
      </header>

      <LogSetForm
        sessionId={sessionId}
        exerciseId={exerciseId}
        initialWeightKg={context.suggested.weightKg}
        initialReps={context.suggested.reps}
        lastPerformance={context.lastPerformance}
        loggedSets={context.loggedSets}
      />
    </main>
  );
}
