import Link from "next/link";
import { RestTimerToggle } from "@/components/setup/RestTimerToggle";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { getPrimaryTrainee } from "@/lib/trainee";

export const dynamic = "force-dynamic";

export default async function SetupPage() {
  const trainee = await getPrimaryTrainee();

  return (
    <main className="flex flex-1 flex-col gap-8">
      <header className="space-y-3 pt-2">
        <Link href="/" className="nav-link">
          ← Dashboard
        </Link>
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight text-balance">
            Setup
          </h1>
          <p className="text-[var(--muted)] text-pretty">
            Preferences that stay out of the Set-logging path.
          </p>
        </div>
      </header>

      <section className="space-y-3">
        <h2 className="section-title">Theme</h2>
        <p className="text-sm text-[var(--muted)]">
          Light is the default. Your choice is saved on this device.
        </p>
        <ThemeToggle />
      </section>

      <section className="space-y-3">
        <h2 className="section-title">Rest Timer</h2>
        <div className="panel">
          <RestTimerToggle initialEnabled={trainee.restTimerAutoStart} />
          <p className="mt-2 text-sm text-[var(--muted)]">
            Two-minute countdown after Log Set. Non-blocking — dismiss anytime.
          </p>
        </div>
      </section>
    </main>
  );
}
