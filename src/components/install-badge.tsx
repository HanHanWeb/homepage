"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const states = ["Thinking", "Tinkering", "Sleeping"];

export function InstallBadge({ className }: { className?: string }) {
  const [state, setState] = useState(0);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setInterval> | undefined;
    const update = () => {
      clearInterval(timer);
      if (!media.matches) timer = setInterval(() => setState((value) => (value + 1) % states.length), 3200);
    };
    update();
    media.addEventListener("change", update);
    return () => {
      clearInterval(timer);
      media.removeEventListener("change", update);
    };
  }, []);

  return (
    <div
      className={cn(
        "inline-flex min-h-8 items-center gap-2.5 font-mono text-sm text-[var(--thinking-color)]",
        className,
      )}
    >
      <span className="sr-only">Thinking, tinkering and sleeping</span>
      <span aria-hidden className="inline-block w-[11ch]">{states[state]}…</span>
    </div>
  );
}
