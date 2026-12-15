"use client";

import { useEffect, useState } from "react";
import { AtlasQuizGame } from "./AtlasQuizGame";
import { BugSquashGame } from "./BugSquashGame";
import { MemoryGame } from "./MemoryGame";
import { MeteorGame } from "./MeteorGame";
import { ReactionGame } from "./ReactionGame";
import { SnakeGame } from "./SnakeGame";
import { TypingGame } from "./TypingGame";

const GAMES = [
  { id: "meteor", name: "Meteor run", blurb: "Dodge the belt, grab the stars", icon: "☄️", tag: "New", C: MeteorGame },
  { id: "atlas", name: "Atlas", blurb: "Flags, capitals & my 13 countries", icon: "🌍", tag: "New", C: AtlasQuizGame },
  { id: "typing", name: "Hot keys", blurb: "Type a line of code, fast", icon: "⌨️", tag: "New", C: TypingGame },
  { id: "comet", name: "Comet", blurb: "Snake, in orbit", icon: "✦", tag: "", C: SnakeGame },
  { id: "memory", name: "Constellations", blurb: "Find the eight pairs", icon: "🔭", tag: "", C: MemoryGame },
  { id: "reaction", name: "Launch window", blurb: "Reflexes, in milliseconds", icon: "🚀", tag: "", C: ReactionGame },
  { id: "bugs", name: "Bug bash", blurb: "Squash bugs, spare features", icon: "🐛", tag: "", C: BugSquashGame },
] as const;

type GameId = (typeof GAMES)[number]["id"];

export function GamesClient() {
  const [active, setActive] = useState<GameId>("meteor");

  // deep links like /games#atlas
  useEffect(() => {
    const fromHash = () => {
      const h = window.location.hash.slice(1);
      if (GAMES.some((g) => g.id === h)) setActive(h as GameId);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  const pick = (id: GameId) => {
    setActive(id);
    history.replaceState(null, "", `#${id}`);
  };

  const Game = GAMES.find((g) => g.id === active)!.C;

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_1fr] lg:gap-10">
      <nav aria-label="Games" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
        {GAMES.map((g, i) => {
          const on = g.id === active;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => pick(g.id)}
              aria-current={on ? "true" : undefined}
              className={`group flex shrink-0 items-center gap-3 rounded-xl border px-4 py-3 text-left transition lg:w-full ${
                on ? "border-amber/60 bg-amber/10" : "border-white/10 bg-night/50 hover:border-white/25"
              }`}
            >
              <span className="font-mono text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-xl" aria-hidden>{g.icon}</span>
              <span className="min-w-0">
                <span className={`flex items-center gap-2 font-medium ${on ? "text-amber" : "text-paper"}`}>
                  {g.name}
                  {g.tag && (
                    <span className="font-mono-label rounded-full border border-amber/40 px-1.5 py-px text-[0.55rem] text-amber">
                      {g.tag}
                    </span>
                  )}
                </span>
                <span className="hidden text-xs text-muted lg:block">{g.blurb}</span>
              </span>
            </button>
          );
        })}
        <p className="hidden pt-3 text-xs leading-relaxed text-muted lg:block">
          Best scores are saved in this browser only.
        </p>
      </nav>
      <div className="min-w-0">
        <Game key={active} />
      </div>
    </div>
  );
}
