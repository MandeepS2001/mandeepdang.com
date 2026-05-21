"use client";

import { useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { SnakeGame } from "@/components/games/SnakeGame";
import { MemoryGame } from "@/components/games/MemoryGame";
import { ReactionGame } from "@/components/games/ReactionGame";
import { JourneyQuizGame } from "@/components/games/JourneyQuizGame";
import { BugSquashGame } from "@/components/games/BugSquashGame";

const tabs = [
  { id: "snake", label: "Snake", emoji: "🐍" },
  { id: "memory", label: "Memory", emoji: "🧠" },
  { id: "reaction", label: "Reaction", emoji: "⚡" },
  { id: "journey", label: "Journey quiz", emoji: "🌍" },
  { id: "bugs", label: "Bug squash", emoji: "🐛" },
] as const;

type TabId = (typeof tabs)[number]["id"];

export default function GamesPage() {
  const [active, setActive] = useState<TabId>("snake");

  return (
    <>
      <PageHeader
        title="Game zone"
        subtitle="Procrastinate productively"
        accent="bg-magenta text-white"
      />

      <p className="-mt-8 mb-10 max-w-2xl text-lg opacity-80">
        Five mini-games built right into the site — procrastinate productively.
      </p>

      <div className="mb-8 flex gap-2 overflow-x-auto pb-1 [-webkit-overflow-scrolling:touch]">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActive(tab.id)}
            className={`shrink-0 rounded-xl border-4 border-ink px-4 py-2 text-sm font-bold transition sm:px-5 sm:text-base ${
              active === tab.id
                ? "bg-ink-fixed text-white"
                : "bg-white text-ink-fixed hover:bg-lemon dark:border-cream/25 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            }`}
          >
            {tab.emoji} {tab.label}
          </button>
        ))}
      </div>

      <div className="mx-auto w-full min-w-0 max-w-md md:max-w-lg">
        {active === "snake" && <SnakeGame />}
        {active === "memory" && <MemoryGame />}
        {active === "reaction" && <ReactionGame />}
        {active === "journey" && <JourneyQuizGame />}
        {active === "bugs" && <BugSquashGame />}
      </div>
    </>
  );
}
