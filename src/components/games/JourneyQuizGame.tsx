"use client";

import { useCallback, useState } from "react";

type Country = "India" | "Trinidad & Tobago" | "Australia";

type Question = {
  clue: string;
  emoji: string;
  answer: Country;
};

const QUESTIONS: Question[] = [
  { clue: "Where chai and curiosity started it all", emoji: "🇮🇳", answer: "India" },
  { clue: "Home of doubles, gyros, and Caribbean sunsets", emoji: "🇹🇹", answer: "Trinidad & Tobago" },
  { clue: "Monash, Melbourne, and unpredictable weather", emoji: "🇦🇺", answer: "Australia" },
  { clue: "Led IT for a restaurant chain here", emoji: "🇹🇹", answer: "Trinidad & Tobago" },
  { clue: "Field tech life in Clayton, VIC", emoji: "🇦🇺", answer: "Australia" },
  { clue: "Roots before the passport got interesting", emoji: "🇮🇳", answer: "India" },
  { clue: "ABBASS internship & smart parking projects", emoji: "🇦🇺", answer: "Australia" },
  { clue: "POS systems and gyros digital transformation", emoji: "🇹🇹", answer: "Trinidad & Tobago" },
  { clue: "First-Class Honours — UK degree, Indian roots", emoji: "🇮🇳", answer: "India" },
];

const OPTIONS: Country[] = ["India", "Trinidad & Tobago", "Australia"];

function randomQuestion(exclude?: string): Question {
  const pool = exclude
    ? QUESTIONS.filter((q) => q.clue !== exclude)
    : QUESTIONS;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function JourneyQuizGame() {
  const [question, setQuestion] = useState<Question>(() => randomQuestion());
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [total, setTotal] = useState(0);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [picked, setPicked] = useState<Country | null>(null);

  const next = useCallback((q: Question) => {
    setQuestion(randomQuestion(q.clue));
    setFeedback(null);
    setPicked(null);
  }, []);

  const guess = (choice: Country) => {
    if (feedback) return;
    setPicked(choice);
    setTotal((t) => t + 1);
    const correct = choice === question.answer;
    if (correct) {
      setScore((s) => s + 1);
      setStreak((s) => {
        const nextStreak = s + 1;
        setBestStreak((b) => Math.max(b, nextStreak));
        return nextStreak;
      });
      setFeedback("correct");
    } else {
      setStreak(0);
      setFeedback("wrong");
    }
    setTimeout(() => next(question), 1200);
  };

  const reset = () => {
    setScore(0);
    setStreak(0);
    setTotal(0);
    setFeedback(null);
    setPicked(null);
    setQuestion(randomQuestion());
  };

  return (
    <div className="sticker rounded-3xl bg-lemon p-4 md:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="font-display text-2xl font-extrabold">Journey quiz 🌍</p>
        <p className="text-sm font-bold">
          {score}/{total} · streak {streak} · best {bestStreak}
        </p>
      </div>

      <div className="rounded-2xl border-4 border-ink bg-white p-6 text-center text-ink-fixed dark:border-cream/25 dark:bg-zinc-900 dark:text-zinc-100">
        <span className="text-6xl">{question.emoji}</span>
        <p className="mt-4 text-lg font-bold leading-snug">{question.clue}</p>
        {feedback === "correct" && (
          <p className="mt-3 font-bold text-mint">Nailed it! 🎉</p>
        )}
        {feedback === "wrong" && (
          <p className="mt-3 font-bold text-coral">
            It was {question.answer}!
          </p>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-2">
        {OPTIONS.map((opt) => {
          const isPicked = picked === opt;
          const isAnswer = opt === question.answer;
          let extra = "bg-white text-ink-fixed hover:bg-mint dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700";
          if (feedback && isPicked && isAnswer) extra = "bg-mint text-ink-fixed";
          if (feedback && isPicked && !isAnswer) extra = "bg-coral text-ink-fixed";
          if (feedback && !isPicked && isAnswer) extra = "bg-mint/60 text-ink-fixed";

          return (
            <button
              key={opt}
              type="button"
              onClick={() => guess(opt)}
              disabled={!!feedback}
              className={`rounded-xl border-4 border-ink px-4 py-3 font-bold transition hover:-translate-y-0.5 disabled:cursor-default ${extra}`}
            >
              {opt}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={reset}
        className="mt-4 w-full rounded-xl border-4 border-ink bg-white py-3 font-bold text-ink-fixed transition hover:-translate-y-1 dark:border-cream/25 dark:bg-zinc-800 dark:text-zinc-100"
      >
        Reset score
      </button>
    </div>
  );
}
