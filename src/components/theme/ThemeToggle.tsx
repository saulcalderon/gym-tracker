"use client";

import { useEffect, useState } from "react";
import {
  THEME_STORAGE_KEY,
  applyTheme,
  isTheme,
  type Theme,
} from "@/lib/theme";

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (isTheme(stored)) {
      setTheme(stored);
      applyTheme(stored);
      return;
    }
    setTheme("light");
    applyTheme("light");
  }, []);

  function select(next: Theme) {
    setTheme(next);
    applyTheme(next);
    localStorage.setItem(THEME_STORAGE_KEY, next);
  }

  return (
    <div
      className="grid grid-cols-2 gap-2"
      role="group"
      aria-label="Theme"
    >
      <button
        type="button"
        onClick={() => select("light")}
        aria-pressed={theme === "light"}
        className={[
          "min-h-11 rounded-[var(--radius)] border px-3 py-2 text-sm font-semibold",
          theme === "light"
            ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--ink)]"
            : "border-[var(--border)] bg-transparent text-[var(--muted)]",
        ].join(" ")}
      >
        Light
      </button>
      <button
        type="button"
        onClick={() => select("dark")}
        aria-pressed={theme === "dark"}
        className={[
          "min-h-11 rounded-[var(--radius)] border px-3 py-2 text-sm font-semibold",
          theme === "dark"
            ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--ink)]"
            : "border-[var(--border)] bg-transparent text-[var(--muted)]",
        ].join(" ")}
      >
        Dark
      </button>
    </div>
  );
}
