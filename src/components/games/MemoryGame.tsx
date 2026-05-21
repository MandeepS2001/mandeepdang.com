"use client";

import { useEffect, useState } from "react";

const CARDS = ["🇮🇳", "🇹🇹", "🇦🇺", "💻", "🎮", "☕", "🌴", "🎓"];

type Card = { id: number; emoji: string; flipped: boolean; matched: boolean };

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildDeck(): Card[] {
  const pairs = [...CARDS, ...CARDS];
  return shuffle(pairs).map((emoji, id) => ({
    id,
    emoji,
    flipped: false,
    matched: false,
  }));
}

export function MemoryGame() {
  const [cards, setCards] = useState<Card[]>([]);
  const [picked, setPicked] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [won, setWon] = useState(false);

  useEffect(() => {
    setCards(buildDeck());
  }, []);

  const reset = () => {
    setCards(buildDeck());
    setPicked([]);
    setMoves(0);
    setWon(false);
  };

  const flip = (index: number) => {
    if (won || picked.length >= 2) return;
    const card = cards[index];
    if (card.flipped || card.matched) return;

    const next = cards.map((c, i) =>
      i === index ? { ...c, flipped: true } : c,
    );
    setCards(next);
    const newPicked = [...picked, index];
    setPicked(newPicked);

    if (newPicked.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = newPicked;
      if (next[a].emoji === next[b].emoji) {
        const matched = next.map((c, i) =>
          i === a || i === b ? { ...c, matched: true } : c,
        );
        setCards(matched);
        setPicked([]);
        if (matched.every((c) => c.matched)) setWon(true);
      } else {
        setTimeout(() => {
          setCards((c) =>
            c.map((card, i) =>
              i === a || i === b ? { ...card, flipped: false } : card,
            ),
          );
          setPicked([]);
        }, 700);
      }
    }
  };

  return (
    <div className="sticker rounded-3xl bg-lemon p-4 text-ink-fixed md:p-6">
      <div className="mb-4 flex items-center justify-between">
        <p className="font-display text-2xl font-extrabold">Memory 🧠</p>
        <p className="font-bold">Moves: {moves}</p>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {cards.map((card, i) => (
          <button
            key={card.id}
            type="button"
            onClick={() => flip(i)}
            disabled={card.matched}
            className={`flex aspect-square items-center justify-center rounded-xl border-4 border-ink text-3xl transition ${
              card.flipped || card.matched
                ? "bg-white text-ink-fixed"
                : "bg-magenta text-white hover:scale-105"
            }`}
          >
            {card.flipped || card.matched ? card.emoji : "?"}
          </button>
        ))}
      </div>
      {won && (
        <p className="mt-4 text-center font-bold text-magenta">
          You won in {moves} moves! 🎉
        </p>
      )}
      <button
        type="button"
        onClick={reset}
        className="mt-4 w-full rounded-xl border-4 border-ink bg-white py-3 font-bold text-ink-fixed transition hover:-translate-y-1 dark:border-cream/25 dark:bg-zinc-800 dark:text-zinc-100"
      >
        New game
      </button>
    </div>
  );
}
