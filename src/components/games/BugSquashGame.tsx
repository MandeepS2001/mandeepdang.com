"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { GameFrame, Overlay, PrimaryButton, useBest } from "./kit";

type Bug = { id: number; x: number; y: number; kind: "bug" | "critical" | "feature"; born: number };

const DURATION = 30;
const LIFETIME = 1800;

export function BugSquashGame() {
  const [bugs, setBugs] = useState<Bug[]>([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [phase, setPhase] = useState<"ready" | "playing" | "over">("ready");
  const [flash, setFlash] = useState<string | null>(null);
  const [best, submitBest] = useBest("bugs");
  const id = useRef(0);
  const scoreRef = useRef(0);

  const add = (n: number, label: string) => {
    scoreRef.current = Math.max(0, scoreRef.current + n);
    setScore(scoreRef.current);
    setFlash(label);
    setTimeout(() => setFlash(null), 500);
  };

  const spawn = useCallback(() => {
    const roll = Math.random();
    const kind: Bug["kind"] = roll < 0.12 ? "critical" : roll < 0.27 ? "feature" : "bug";
    const now = Date.now();
    setBugs((b) => [
      ...b.filter((x) => now - x.born < LIFETIME),
      { id: id.current++, x: 6 + Math.random() * 82, y: 8 + Math.random() * 78, kind, born: now },
    ]);
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;
    const tick = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setPhase("over");
          submitBest(scoreRef.current);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    const sp = setInterval(spawn, 520);
    return () => {
      clearInterval(tick);
      clearInterval(sp);
    };
  }, [phase, spawn, submitBest]);

  const hit = (bug: Bug) => {
    if (phase !== "playing") return;
    setBugs((b) => b.filter((x) => x.id !== bug.id));
    if (bug.kind === "bug") add(1, "+1");
    if (bug.kind === "critical") add(3, "+3 P1 fixed");
    if (bug.kind === "feature") add(-2, "−2 that was a feature");
  };

  const start = () => {
    scoreRef.current = 0;
    setScore(0);
    setBugs([]);
    setTimeLeft(DURATION);
    setPhase("playing");
  };

  const icon = { bug: "🐛", critical: "🔥", feature: "✨" };

  return (
    <GameFrame
      kicker="Arcade · 30-second sprint"
      title="Bug bash"
      stats={[
        { label: "Time", value: `${timeLeft}s` },
        { label: "Score", value: score },
        { label: "Best", value: best ?? "—" },
      ]}
    >
      <div className="relative h-80 w-full overflow-hidden rounded-xl border border-white/10 bg-[#050813] md:h-96">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(236,232,223,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(236,232,223,0.04)_1px,transparent_1px)] bg-[size:32px_32px]" />
        {bugs.map((bug) => (
          <button
            key={bug.id}
            type="button"
            onPointerDown={() => hit(bug)}
            aria-label={bug.kind === "feature" ? "Feature (don't squash)" : "Squash bug"}
            className="absolute animate-[pop_0.18s_ease-out] text-3xl transition hover:scale-125 md:text-4xl"
            style={{ left: `${bug.x}%`, top: `${bug.y}%` }}
          >
            {icon[bug.kind]}
          </button>
        ))}
        {flash && (
          <p className="font-mono-label pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 rounded-full bg-night/80 px-3 py-1 text-amber">
            {flash}
          </p>
        )}
        {phase !== "playing" && (
          <Overlay>
            <p className="font-serif text-3xl text-paper">
              {phase === "over" ? `${score} points` : "Production is on fire."}
            </p>
            <p className="max-w-xs text-sm text-paper/70">
              🐛 bug +1 · 🔥 P1 incident +3 · ✨ feature −2. They vanish fast.
            </p>
            <PrimaryButton onClick={start}>{phase === "over" ? "Next sprint" : "Start sprint"}</PrimaryButton>
          </Overlay>
        )}
      </div>
    </GameFrame>
  );
}
