import Link from "next/link";
import { createBodyCheckInAction } from "@/app/actions/body";
import { getLatestBodyCheckIns } from "@/lib/queries";
import { getPrimaryTrainee } from "@/lib/trainee";

export const dynamic = "force-dynamic";

export default async function BodyCheckInsPage() {
  const trainee = await getPrimaryTrainee();
  const checkIns = await getLatestBodyCheckIns(trainee.id, 12);

  return (
    <main className="flex flex-1 flex-col gap-7">
      <header className="space-y-3 pt-2">
        <Link href="/" className="nav-link">
          ← Dashboard
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight text-balance">
          Body Check-ins
        </h1>
        <p className="text-[var(--muted)] text-pretty">
          Log body weight in pounds and optional fat percentage for cut or
          lean-bulk context — separate from Sets.
        </p>
      </header>

      <form action={createBodyCheckInAction} className="panel space-y-4">
        <label className="block space-y-2">
          <span className="section-title">Weight (lb)</span>
          <input
            name="weightLb"
            type="number"
            inputMode="decimal"
            min="1"
            step="0.1"
            required
            placeholder="165.8"
            className="field num text-lg"
          />
        </label>

        <label className="block space-y-2">
          <span className="section-title">Body fat % (optional)</span>
          <input
            name="bodyFatPercent"
            type="number"
            inputMode="decimal"
            min="0.1"
            max="99.9"
            step="0.1"
            placeholder="17.3"
            className="field num text-lg"
          />
        </label>

        <button type="submit" className="primary-btn w-full">
          Log Body Check-in
        </button>
      </form>

      <section className="space-y-3">
        <h2 className="section-title">Recent history</h2>
        {checkIns.length > 0 ? (
          <ul className="overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)]">
            {checkIns.map((checkIn) => (
              <li
                key={checkIn.id}
                className="flex items-center justify-between gap-4 border-b border-[var(--border)] p-4 last:border-b-0"
              >
                <span className="text-sm text-[var(--muted)]">
                  {formatCheckInDate(checkIn.recordedAt)}
                </span>
                <span className="num font-semibold">
                  {checkIn.weightLb.toFixed(1)} lb ·{" "}
                  {checkIn.bodyFatPercent === null
                    ? "—"
                    : `${checkIn.bodyFatPercent.toFixed(1)}%`}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="panel">
            <p className="font-semibold">No Body Check-ins yet</p>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Log your first one to start the history.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}

function formatCheckInDate(date: Date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    weekday: "short",
  }).format(date);
}
