"use client";

import { useEffect, useRef, useState } from "react";
import { GameFrame, PrimaryButton, shuffle, useBest } from "./kit";

const SYMBOLS = ["🪐", "☄️", "🌙", "🚀", "🛰️", "🌍", "👽", "🔭"];

type Card = { id: number; symbol: string; open: boolean; matched: boolean };

const buildDeck = (): Card[] =>
  shuffle([...SYMBOLS, ...SYMBOLS]).map((symbol, id) => ({ id, symbol, open: false, matched: false }));

export function MemoryGame() {
  const [cards, setCards] = useState<Card[]>([]);
  const [picked, setPicked] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [won, setWon] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [best, submitBest] = useBest("memory", "min");
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => setCards(buildDeck()), []);

  useEffect(() => {
    if (!running) return;
    timer.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [running]);

  const reset = () => {
    setCards(buildDeck());
    setPicked([]);
    setMoves(0);
    setSeconds(0);
    setWon(false);
    setRunning(false);
  };

  const flip = (i: number) => {
    if (won || picked.length >= 2) return;
    const card = cards[i];
    if (card.open || card.matched) return;
    if (!running) setRunning(true);
    const next = cards.map((c, j) => (j === i ? { ...c, open: true } : c));
    setCards(next);
    const nowPicked = [...picked, i];
    setPicked(nowPicked);
    if (nowPicked.length < 2) return;

    const total = moves + 1;
    setMoves(total);
    const [a, b] = nowPicked;
    if (next[a].symbol === next[b].symbol) {
      const matched = next.map((c, j) => (j === a || j === b ? { ...c, matched: true } : c));
      setCards(matched);
      setPicked([]);
      if (matched.every((c) => c.matched)) {
        setWon(true);
        setRunning(false);
        submitBest(total);
      }
    } else {
      setTimeout(() => {
        setCards((cs) => cs.map((c, j) => (j === a || j === b ? { ...c, open: false } : c)));
        setPicked([]);
      }, 750);
    }
  };

  return (
    <GameFrame
      kicker="Memory · find the pairs"
      title="Constellations"
      stats={[
        { label: "Moves", value: moves },
        { label: "Time", value: `${seconds}s` },
        { label: "Best", value: best ?? "—" },
      ]}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-paper/70" role="status">
            {won
              ? `Sky mapped in ${moves} moves and ${seconds}s.${best === moves ? " That's your best." : ""}`
              : "Fewest moves wins. Eight pairs hide in the dark."}
          </p>
          <PrimaryButton onClick={reset}>New sky</PrimaryButton>
        </div>
      }
    >
      <div className="mx-auto grid max-w-[420px] grid-cols-4 gap-2 sm:gap-3">
        {cards.map((card, i) => {
          const shown = card.open || card.matched;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => flip(i)}
              disabled={card.matched}
              aria-label={shown ? card.symbol : "Hidden card"}
              className={`flex aspect-square items-center justify-center rounded-xl border text-3xl transition duration-300 sm:text-4xl ${
                card.matched
                  ? "border-amber/40 bg-amber/10"
                  : shown
                    ? "border-white/25 bg-panel"
                    : "border-white/10 bg-[radial-gradient(circle_at_30%_30%,rgba(143,162,255,0.18),transparent_60%),#0a1020] hover:border-amber/50"
              }`}
            >
              {shown ? card.symbol : <span className="text-base text-paper/25">✦</span>}
            </button>
          );
        })}
      </div>
    </GameFrame>
  );
}
