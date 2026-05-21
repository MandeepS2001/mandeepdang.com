"use client";

import { useRef, useState } from "react";

type Phase = "idle" | "wait" | "go" | "early" | "result";

export function ReactionGame() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [ms, setMs] = useState<number | null>(null);
  const [best, setBest] = useState<number | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startRef = useRef(0);

  const clearTimer = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const start = () => {
    clearTimer();
    setPhase("wait");
    setMs(null);
    const delay = 1500 + Math.random() * 3000;
    timeoutRef.current = setTimeout(() => {
      startRef.current = performance.now();
      setPhase("go");
    }, delay);
  };

  const handleClick = () => {
    if (phase === "idle" || phase === "result" || phase === "early") {
      start();
      return;
    }
    if (phase === "wait") {
      clearTimer();
      setPhase("early");
      return;
    }
    if (phase === "go") {
      const elapsed = Math.round(performance.now() - startRef.current);
      setMs(elapsed);
      setBest((b) => (b === null ? elapsed : Math.min(b, elapsed)));
      setPhase("result");
    }
  };

  const labels: Record<Phase, { text: string; bg: string }> = {
    idle: { text: "Click to start", bg: "bg-sky" },
    wait: { text: "Wait for green…", bg: "bg-coral" },
    go: { text: "CLICK NOW!", bg: "bg-mint" },
    early: { text: "Too early! Try again", bg: "bg-magenta text-white" },
    result: {
      text: ms !== null ? `${ms} ms` : "Done",
      bg: "bg-lemon",
    },
  };

  const { text, bg } = labels[phase];

  return (
    <div className="sticker rounded-3xl bg-white p-4 text-ink-fixed md:p-6 dark:border-cream/25 dark:bg-zinc-900 dark:text-zinc-100">
      <p className="font-display text-2xl font-extrabold">Reaction ⚡</p>
      <p className="mt-1 text-sm opacity-70">
        Test your reflexes — click when the box turns green
      </p>
      <button
        type="button"
        onClick={handleClick}
        className={`mt-4 flex h-40 w-full items-center justify-center rounded-2xl border-4 border-ink font-display text-2xl font-extrabold transition md:h-48 md:text-3xl ${bg}`}
      >
        {text}
      </button>
      {best !== null && (
        <p className="mt-3 text-center font-bold">Best: {best} ms</p>
      )}
    </div>
  );
}
