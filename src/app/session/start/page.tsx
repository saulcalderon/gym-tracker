import Link from "next/link";
import { startSessionAction } from "@/app/actions/session";
import { DiscardSessionButton } from "@/components/session/DiscardSessionButton";
import {
  getActiveSession,
  getDayTemplatesForTrainee,
  getSuggestedDayTemplateId,
} from "@/lib/queries";
import { getPrimaryTrainee } from "@/lib/trainee";

export const dynamic = "force-dynamic";

export default async function StartSessionPage() {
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
        <Link href="/" className="nav-link">
          ← Dashboard
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight text-balance">
          {activeSession ? "Session in progress" : "Start a Session"}
        </h1>
        <p className="text-[var(--muted)] text-pretty">
          {activeSession
            ? "Pick up where you left off. Only one Active Session can be open."
            : suggested
              ? `Suggested: ${suggested.name}. Or start any other Day Template.`
              : "Choose a Day Template to begin."}
        </p>
      </header>

      {activeSession ? (
        <section className="space-y-4">
          <div className="panel">
            <p className="text-sm text-[var(--muted)]">Active Session</p>
            <p className="mt-1 text-xl font-semibold tracking-tight">
              {activeSession.dayTemplateName ?? "Custom Session"}
            </p>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {activeSession.setCount > 0
                ? `${activeSession.setCount} set${activeSession.setCount === 1 ? "" : "s"} logged`
                : "No Sets logged yet"}
            </p>
          </div>
          <Link href={`/session/${activeSession.id}`} className="primary-btn w-full">
            Continue Session
          </Link>
          <DiscardSessionButton
            sessionId={activeSession.id}
            hasSets={activeSession.setCount > 0}
          />
        </section>
      ) : (
        <section className="space-y-3">
          <h2 className="section-title">Day Templates</h2>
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
                          <span className="text-sm font-medium text-[var(--primary)]">
                            Suggested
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
