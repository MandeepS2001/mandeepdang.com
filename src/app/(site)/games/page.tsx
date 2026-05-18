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

      <div className="mb-8 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActive(tab.id)}
            className={`rounded-xl border-4 border-ink px-5 py-2 font-bold transition ${
              active === tab.id ? "bg-ink text-white" : "bg-white hover:bg-lemon"
            }`}
          >
            {tab.emoji} {tab.label}
          </button>
        ))}
      </div>

      <div className="max-w-md mx-auto md:max-w-lg">
        {active === "snake" && <SnakeGame />}
        {active === "memory" && <MemoryGame />}
        {active === "reaction" && <ReactionGame />}
        {active === "journey" && <JourneyQuizGame />}
        {active === "bugs" && <BugSquashGame />}
      </div>
    </>
  );
}
