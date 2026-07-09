"use client";

import { useState, useTransition } from "react";
import { updateRestTimerAutoStartAction } from "@/app/actions/setup";

type RestTimerToggleProps = {
  initialEnabled: boolean;
};

export function RestTimerToggle({ initialEnabled }: RestTimerToggleProps) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [isPending, startTransition] = useTransition();

  function onChange(next: boolean) {
    setEnabled(next);
    const data = new FormData();
    data.set("enabled", next ? "1" : "0");
    startTransition(async () => {
      await updateRestTimerAutoStartAction(data);
    });
  }

  return (
    <label className="flex min-h-11 items-center justify-between gap-4">
      <span className="text-sm text-[var(--ink)]">
        Auto-start Rest Timer after Log Set
      </span>
      <input
        type="checkbox"
        checked={enabled}
        disabled={isPending}
        onChange={(event) => onChange(event.target.checked)}
        className="size-5 accent-[var(--primary)]"
      />
    </label>
  );
}
