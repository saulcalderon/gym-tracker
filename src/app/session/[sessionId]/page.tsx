import Link from "next/link";
import { notFound } from "next/navigation";
import { endSessionAction } from "@/app/actions/session";
import { DiscardSessionButton } from "@/components/session/DiscardSessionButton";
import {
  getSessionExerciseList,
  getSessionHeader,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

type SessionPageProps = {
  params: Promise<{ sessionId: string }>;
};

export default async function SessionPage({ params }: SessionPageProps) {
  const { sessionId } = await params;
  const header = await getSessionHeader(sessionId);
  if (!header) {
    notFound();
  }

  const exercises = await getSessionExerciseList(sessionId);
  const isActive = header.status === "active";
  const totalSets = exercises.reduce((sum, row) => sum + row.setCount, 0);

  return (
    <main className="flex flex-1 flex-col gap-7">
      <header className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="nav-link">
            ← Dashboard
          </Link>
          {isActive ? (
            <Link href="/setup" className="nav-link">
              Setup
            </Link>
          ) : null}
        </div>
        <div className="space-y-1">
          <p className="text-sm text-[var(--muted)]">
            {isActive ? "Active Session" : "Ended Session"}
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-balance">
            {header.dayTemplateName ?? "Session"}
          </h1>
          <p className="text-[var(--muted)]">
            Open any Exercise — order is a suggestion, not a queue.
          </p>
        </div>
      </header>

      <section className="space-y-2">
        <h2 className="section-title">Exercises</h2>
        <ul className="space-y-2">
          {exercises.map((exercise) => (
            <li key={exercise.exerciseId}>
              {isActive ? (
                <Link
                  href={`/session/${sessionId}/exercise/${exercise.exerciseId}`}
                  className="exercise-row"
                >
                  <span className="text-base font-semibold tracking-tight">
                    {exercise.name}
                  </span>
                  <span className="num text-sm text-[var(--muted)]">
                    {exercise.setCount > 0
                      ? `${exercise.setCount} set${exercise.setCount === 1 ? "" : "s"}`
                      : "—"}
                  </span>
                </Link>
              ) : (
                <div className="exercise-row">
                  <span className="text-base font-semibold tracking-tight">
                    {exercise.name}
                  </span>
                  <span className="num text-sm text-[var(--muted)]">
                    {exercise.setCount} set{exercise.setCount === 1 ? "" : "s"}
                  </span>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      {isActive ? (
        <section className="mt-auto space-y-3 border-t border-[var(--border)] pt-5">
          <form action={endSessionAction} className="space-y-3">
            <input type="hidden" name="sessionId" value={sessionId} />
            <label className="block space-y-2">
              <span className="section-title">Session Note</span>
              <textarea
                name="note"
                rows={2}
                placeholder="Optional — how it felt, what went wrong"
                className="field text-sm"
              />
            </label>
            <button type="submit" className="primary-btn w-full">
              End Session
            </button>
          </form>

          <DiscardSessionButton
            sessionId={sessionId}
            hasSets={totalSets > 0}
          />
        </section>
      ) : null}
    </main>
  );
}
