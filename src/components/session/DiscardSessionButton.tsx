"use client";

import { useTransition } from "react";
import { discardSessionAction } from "@/app/actions/session";

type DiscardSessionButtonProps = {
  sessionId: string;
  hasSets: boolean;
};

export function DiscardSessionButton({
  sessionId,
  hasSets,
}: DiscardSessionButtonProps) {
  const [isPending, startTransition] = useTransition();

  function onDiscard() {
    if (hasSets) {
      const ok = window.confirm(
        "This Session has Sets. Discard it anyway? It will not become history.",
      );
      if (!ok) {
        return;
      }
    }

    const data = new FormData();
    data.set("sessionId", sessionId);
    if (hasSets) {
      data.set("confirm", "1");
    }

    startTransition(async () => {
      await discardSessionAction(data);
    });
  }

  return (
    <button
      type="button"
      onClick={onDiscard}
      disabled={isPending}
      className="danger-btn w-full disabled:opacity-50"
    >
      {isPending ? "Discarding…" : "Discard Session"}
    </button>
  );
}
