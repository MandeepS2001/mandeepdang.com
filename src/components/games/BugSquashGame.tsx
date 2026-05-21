"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Bug = { id: number; x: number; y: number; emoji: string };

const BUG_EMOJIS = ["🐛", "🪲", "🦟", "🪳", "🕷️"];
const DURATION = 30;

export function BugSquashGame() {
  const [bugs, setBugs] = useState<Bug[]>([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [best, setBest] = useState(0);
  const idRef = useRef(0);
  const areaRef = useRef<HTMLDivElement>(null);

  const spawnBug = useCallback(() => {
    const area = areaRef.current;
    if (!area) return;
    const pad = 12;
    const w = area.clientWidth - pad * 2;
    const h = area.clientHeight - pad * 2;
    const bug: Bug = {
      id: idRef.current++,
      x: pad + Math.random() * Math.max(w - 40, 20),
      y: pad + Math.random() * Math.max(h - 40, 20),
      emoji: BUG_EMOJIS[Math.floor(Math.random() * BUG_EMOJIS.length)],
    };
    setBugs((b) => [...b.slice(-8), bug]);
  }, []);

  const start = () => {
    idRef.current = 0;
    setBugs([]);
    setScore(0);
    setTimeLeft(DURATION);
    setPlaying(true);
    setEnded(false);
  };

  useEffect(() => {
    if (!playing || ended) return;

    const tick = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setPlaying(false);
          setEnded(true);
          setScore((s) => {
            setBest((b) => Math.max(b, s));
            return s;
          });
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    const spawn = setInterval(spawnBug, 700);

    return () => {
      clearInterval(tick);
      clearInterval(spawn);
    };
  }, [playing, ended, spawnBug]);

  const squash = (id: number) => {
    if (!playing) return;
    setBugs((b) => b.filter((bug) => bug.id !== id));
    setScore((s) => s + 1);
  };

  return (
    <div className="sticker rounded-3xl bg-ink-fixed p-4 text-zinc-100 md:p-6">
      <div className="mb-4 flex items-center justify-between">
        <p className="font-display text-2xl font-extrabold">Bug squash 🐛</p>
        <p className="font-bold">
          {playing ? `${timeLeft}s` : ended ? "Time!" : "Ready?"}
        </p>
      </div>

      <p className="mb-3 text-center text-sm opacity-70">
        Squash production bugs before the sprint review!
      </p>

      <div
        ref={areaRef}
        className="relative mx-auto h-64 w-full max-w-sm overflow-hidden rounded-2xl border-4 border-cream/30 bg-cream/10"
      >
        {bugs.map((bug) => (
          <button
            key={bug.id}
            type="button"
            onClick={() => squash(bug.id)}
            className="absolute text-3xl transition hover:scale-125 active:scale-90"
            style={{ left: bug.x, top: bug.y }}
            aria-label="Squash bug"
          >
            {bug.emoji}
          </button>
        ))}
        {!playing && bugs.length === 0 && (
          <p className="flex h-full items-center justify-center text-sm font-bold opacity-50">
            {ended ? `Final score: ${score}` : "Press play to start"}
          </p>
        )}
      </div>

      <p className="mt-4 text-center font-bold">
        Score: {score}
        {best > 0 ? ` · Best: ${best}` : ""}
      </p>

      <button
        type="button"
        onClick={start}
        className="mt-4 w-full rounded-xl border-4 border-cream bg-coral py-3 font-bold text-ink-fixed transition hover:-translate-y-1"
      >
        {playing ? "Playing…" : ended ? "Play again" : "Play"}
      </button>
    </div>
  );
}
