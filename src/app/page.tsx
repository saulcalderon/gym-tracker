import Link from "next/link";
import {
  getActiveSession,
  getCurrentTrainingPhase,
  getDayTemplatesForTrainee,
  getLatestBodyCheckIns,
  getSessionDashboardStats,
  getSuggestedDayTemplateId,
} from "@/lib/queries";
import { getPrimaryTrainee } from "@/lib/trainee";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const trainee = await getPrimaryTrainee();
  const [activeSession, dayTemplates, bodyCheckIns, currentPhase, sessionStats] =
    await Promise.all([
      getActiveSession(trainee.id),
      getDayTemplatesForTrainee(trainee.id),
      getLatestBodyCheckIns(trainee.id, 2),
      getCurrentTrainingPhase(trainee.id),
      getSessionDashboardStats(trainee.id),
    ]);
  const suggestedId = await getSuggestedDayTemplateId(
    trainee.id,
    dayTemplates,
  );
  const suggested = dayTemplates.find((day) => day.id === suggestedId);
  const latestCheckIn = bodyCheckIns[0] ?? null;
  const previousCheckIn = bodyCheckIns[1] ?? null;
  const statusLine = activeSession
    ? `${activeSession.dayTemplateName ?? "Custom Session"} is in progress.`
    : suggested
      ? `Suggested: ${suggested.name}.`
      : "Choose your next move.";

  return (
    <main className="flex flex-1 flex-col gap-7">
      <header className="space-y-3 pt-2">
        <div className="flex items-center justify-between gap-3">
          <p className="wordmark">Gym Tracker</p>
          <Link href="/setup" className="nav-link">
            Setup
          </Link>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-balance">
          Dashboard
        </h1>
        <p className="text-[var(--muted)] text-pretty">
          {statusLine}
        </p>
      </header>

      <section
        className="overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)]"
        aria-label="Status"
      >
        <MetricRow
          label="Weight / fat"
          value={formatBodyMetric(latestCheckIn)}
          detail={formatBodyDelta(latestCheckIn, previousCheckIn)}
          mono
        />
        <MetricRow
          label="Training phase"
          value={formatTrainingPhase(currentPhase)}
          detail={formatPhaseAge(currentPhase?.startedAt ?? null)}
        />
        <MetricRow
          label="Sessions"
          value={`${sessionStats.sessionsThisWeek} in the last 7 days`}
          detail={formatLastSession(sessionStats.lastSession)}
        />
        <MetricRow
          label="Suggested Day Template"
          value={suggested?.name ?? "No Day Template"}
          detail={
            suggested
              ? `${suggested.exerciseCount} ${
                  suggested.exerciseCount === 1 ? "Exercise" : "Exercises"
                }`
              : "Seed a Routine to start Sessions."
          }
        />
      </section>

      <section className="mt-auto space-y-3">
        {activeSession ? (
          <Link href={`/session/${activeSession.id}`} className="primary-btn w-full">
            Continue Session
          </Link>
        ) : (
          <Link href="/session/start" className="primary-btn w-full">
            Start a Gym Session
          </Link>
        )}
        <Link href="/body" className="ghost-btn w-full">
          Track weight and fat percentage
        </Link>
      </section>
    </main>
  );
}

function MetricRow({
  label,
  value,
  detail,
  mono = false,
}: {
  label: string;
  value: string;
  detail: string;
  mono?: boolean;
}) {
  return (
    <div className="border-b border-[var(--border)] p-4 last:border-b-0">
      <p className="text-sm font-medium text-[var(--muted)]">{label}</p>
      <p
        className={[
          "mt-1 text-xl font-semibold tracking-tight",
          mono ? "num" : "",
        ].join(" ")}
      >
        {value}
      </p>
      <p className="mt-1 text-sm text-[var(--muted)]">{detail}</p>
    </div>
  );
}

function formatBodyMetric(
  checkIn: { weightLb: number; bodyFatPercent: number | null } | null,
) {
  if (!checkIn) {
    return "No check-in";
  }

  const fat =
    checkIn.bodyFatPercent === null
      ? "--"
      : `${checkIn.bodyFatPercent.toFixed(1)}%`;
  return `${checkIn.weightLb.toFixed(1)} lb · ${fat}`;
}

function formatBodyDelta(
  latest: { weightLb: number; bodyFatPercent: number | null } | null,
  previous: { weightLb: number; bodyFatPercent: number | null } | null,
) {
  if (!latest) {
    return "Log your first Body Check-in.";
  }
  if (!previous) {
    return "First check-in recorded.";
  }

  const weightDelta = formatSigned(latest.weightLb - previous.weightLb, "lb");
  if (latest.bodyFatPercent === null || previous.bodyFatPercent === null) {
    return `${weightDelta} since last check-in.`;
  }

  const fatDelta = formatSigned(
    latest.bodyFatPercent - previous.bodyFatPercent,
    "%",
  );
  return `${weightDelta} · ${fatDelta} since last check-in.`;
}

function formatTrainingPhase(
  phase: { kind: "cut" | "maintain" | "bulk" } | null,
) {
  if (!phase) {
    return "No active phase";
  }

  return phase.kind[0].toUpperCase() + phase.kind.slice(1);
}

function formatPhaseAge(startedAt: Date | null) {
  if (!startedAt) {
    return "Start a Training Phase to track physique context.";
  }

  const days = Math.max(
    0,
    Math.floor((Date.now() - startedAt.getTime()) / 86_400_000),
  );
  return days === 1 ? "1 day active." : `${days} days active.`;
}

function formatLastSession(
  session: { dayTemplateName: string | null; endedAt: Date | null } | null,
) {
  if (!session?.endedAt) {
    return "No ended Sessions yet.";
  }

  const day = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    weekday: "short",
  }).format(session.endedAt);
  return `${session.dayTemplateName ?? "Custom Session"} · ${day}`;
}

function formatSigned(value: number, unit: "lb" | "%") {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(1)}${unit}`;
}
