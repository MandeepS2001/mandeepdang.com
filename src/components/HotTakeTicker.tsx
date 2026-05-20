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
    <div className="mt-12 rounded-2xl border-4 border-dashed border-ink/40 bg-white/60 px-4 py-4 text-center sm:px-6">
      <p className="text-xs font-bold uppercase tracking-widest text-magenta">
        Hot take · rotates every 5s
      </p>
      <p className="mt-2 break-words text-base font-medium sm:text-lg md:text-xl">
        <span className="mr-2">{take.emoji}</span>
        {take.text}
      </p>
    </div>
  );
}
