import Link from "next/link";
import { startSessionAction } from "@/app/actions/session";
import {
  getActiveSession,
  getDayTemplatesForTrainee,
  getSuggestedDayTemplateId,
} from "@/lib/queries";
import { getPrimaryTrainee } from "@/lib/trainee";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const trainee = await getPrimaryTrainee();
  const [activeSession, dayTemplates] = await Promise.all([
    getActiveSession(trainee.id),
    getDayTemplatesForTrainee(trainee.id),
  ]);
  const suggestedId = await getSuggestedDayTemplateId(
    trainee.id,
    dayTemplates,
  );
  const suggested = dayTemplates.find((day) => day.id === suggestedId);

  return (
    <main className="flex flex-1 flex-col gap-8">
      <header className="space-y-2 pt-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
          Gym Tracker
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-balance">
          {activeSession ? "Session in progress" : "Start a Session"}
        </h1>
        <p className="text-[var(--muted)] text-pretty">
          {activeSession
            ? "Pick up where you left off — only one Active Session at a time."
            : suggested
              ? `Up next: ${suggested.name}. Or start any other Day Template.`
              : "Choose a Day Template to begin."}
        </p>
      </header>

      {activeSession ? (
        <section className="space-y-4">
          <div className="rounded-2xl border border-[oklch(1_0_0/0.08)] bg-[var(--surface)] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
              Active Session
            </p>
            <p className="mt-2 text-xl font-semibold">
              {activeSession.dayTemplateName ?? "Custom Session"}
            </p>
          </div>
          <Link href={`/session/${activeSession.id}`} className="primary-btn w-full">
            Continue Session
          </Link>
        </section>
      ) : (
        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
            Day Templates
          </h2>
          <ul className="space-y-2.5">
            {dayTemplates.map((day) => {
              const isSuggested = day.id === suggestedId;
              return (
                <li key={day.id}>
                  <form action={startSessionAction}>
                    <input type="hidden" name="dayTemplateId" value={day.id} />
                    <button
                      type="submit"
                      className="day-option"
                      data-suggested={isSuggested ? "true" : "false"}
                    >
                      <span className="flex w-full items-center justify-between gap-3">
                        <span className="text-lg font-semibold tracking-tight">
                          {day.name}
                        </span>
                        {isSuggested ? (
                          <span className="rounded-full bg-[var(--primary)] px-2.5 py-1 text-[0.7rem] font-bold uppercase tracking-wide text-[oklch(0.16_0.02_55)]">
                            Up next
                          </span>
                        ) : null}
                      </span>
                      <span className="text-sm text-[var(--muted)]">
                        {day.exerciseCount}{" "}
                        {day.exerciseCount === 1 ? "Exercise" : "Exercises"}
                      </span>
                    </button>
                  </form>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </main>
  );
}
