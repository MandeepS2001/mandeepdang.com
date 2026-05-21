"use client";

import { useEffect, useState } from "react";
import type { HotTake } from "@/lib/types";

export function HotTakeTicker({ takes }: { takes: HotTake[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (takes.length <= 1) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % takes.length);
    }, 5000);
    return () => clearInterval(id);
  }, [takes.length]);

  if (takes.length === 0) return null;
  const take = takes[index];

  return (
    <div className="mt-12 rounded-2xl border-4 border-dashed border-ink/40 bg-white/60 px-4 py-4 text-center text-ink-fixed sm:px-6 dark:border-cream/30 dark:bg-zinc-900/60 dark:text-zinc-100">
      <p className="text-xs font-bold uppercase tracking-widest text-magenta">
        Hot take · rotates every 5s
      </p>
      <p className="mt-2 break-words text-base font-medium text-ink-fixed sm:text-lg md:text-xl dark:text-zinc-100">
        <span className="mr-2">{take.emoji}</span>
        {take.text}
      </p>
    </div>
  );
}
