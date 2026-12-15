"use client";

import { useRef, useState } from "react";
import { GameFrame, useBest } from "./kit";

type Phase = "idle" | "wait" | "go" | "early" | "result";

export function ReactionGame() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [ms, setMs] = useState<number | null>(null);
  const [history, setHistory] = useState<number[]>([]);
  const [best, submitBest] = useBest("reaction", "min");
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startAt = useRef(0);

  const arm = () => {
    if (timeout.current) clearTimeout(timeout.current);
    setPhase("wait");
    setMs(null);
    timeout.current = setTimeout(() => {
      startAt.current = performance.now();
      setPhase("go");
    }, 1500 + Math.random() * 3000);
  };

  const press = () => {
    if (phase === "wait") {
      if (timeout.current) clearTimeout(timeout.current);
      setPhase("early");
    } else if (phase === "go") {
      const t = Math.round(performance.now() - startAt.current);
      setMs(t);
      setHistory((h) => [t, ...h].slice(0, 5));
      submitBest(t);
      setPhase("result");
    } else {
      arm();
    }
  };

  const avg = history.length ? Math.round(history.reduce((a, b) => a + b, 0) / history.length) : null;

  const view: Record<Phase, { title: string; sub: string; cls: string }> = {
    idle: { title: "Ready for launch?", sub: "Tap when the light turns green.", cls: "bg-panel border-white/10" },
    wait: { title: "Hold…", sub: "Wait for ignition.", cls: "bg-[#1a1020] border-ember/40" },
    go: { title: "IGNITE!", sub: "Now now now", cls: "bg-emerald-500/80 border-emerald-300" },
    early: { title: "Too early.", sub: "Scrubbed. Tap to try again.", cls: "bg-ember/20 border-ember/60" },
    result: {
      title: `${ms} ms`,
      sub: ms !== null && ms < 250 ? "Astronaut reflexes. Tap to go again." : "Tap to go again.",
      cls: "bg-amber/15 border-amber/60",
    },
  };
  const v = view[phase];

  return (
    <GameFrame
      kicker="Reflex · tap on green"
      title="Launch window"
      stats={[
        { label: "Avg (5)", value: avg ? `${avg}ms` : "—" },
        { label: "Best", value: best ? `${best}ms` : "—" },
      ]}
    >
      <button
        type="button"
        onPointerDown={press}
        className={`flex h-64 w-full select-none flex-col items-center justify-center rounded-xl border-2 transition-colors duration-75 md:h-72 ${v.cls}`}
      >
        <span className="font-serif text-5xl text-paper md:text-6xl">{v.title}</span>
        <span className="font-mono-label mt-3 text-paper/70">{v.sub}</span>
      </button>
      {history.length > 0 && (
        <p className="mt-4 font-mono text-sm text-muted">
          Last runs: {history.map((h) => `${h}ms`).join(" · ")}
        </p>
      )}
    </GameFrame>
  );
}
