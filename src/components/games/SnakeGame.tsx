"use client";

import { useCallback, useEffect, useState } from "react";

const GRID = 16;
const TICK_MS = 140;

type Dir = "UP" | "DOWN" | "LEFT" | "RIGHT";
type Point = { x: number; y: number };

const keyToDir: Record<string, Dir> = {
  ArrowUp: "UP",
  ArrowDown: "DOWN",
  ArrowLeft: "LEFT",
  ArrowRight: "RIGHT",
  w: "UP",
  s: "DOWN",
  a: "LEFT",
  d: "RIGHT",
};

function randomFood(snake: Point[]): Point {
  let p: Point;
  do {
    p = {
      x: Math.floor(Math.random() * GRID),
      y: Math.floor(Math.random() * GRID),
    };
  } while (snake.some((s) => s.x === p.x && s.y === p.y));
  return p;
}

export function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>([
    { x: 8, y: 8 },
    { x: 7, y: 8 },
  ]);
  const [dir, setDir] = useState<Dir>("RIGHT");
  const [food, setFood] = useState<Point>(() => ({ x: 12, y: 8 }));
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [running, setRunning] = useState(false);

  const reset = useCallback(() => {
    const start = [
      { x: 8, y: 8 },
      { x: 7, y: 8 },
    ];
    setSnake(start);
    setDir("RIGHT");
    setFood(randomFood(start));
    setScore(0);
    setGameOver(false);
    setRunning(true);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const next = keyToDir[e.key];
      if (!next) return;
      e.preventDefault();
      setDir((d) => {
        const opp: Record<Dir, Dir> = {
          UP: "DOWN",
          DOWN: "UP",
          LEFT: "RIGHT",
          RIGHT: "LEFT",
        };
        if (opp[next] === d) return d;
        return next;
      });
      if (!running && !gameOver) setRunning(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [running, gameOver]);

  useEffect(() => {
    if (!running || gameOver) return;

    const id = setInterval(() => {
      setSnake((prev) => {
        const head = { ...prev[0] };
        if (dir === "UP") head.y -= 1;
        if (dir === "DOWN") head.y += 1;
        if (dir === "LEFT") head.x -= 1;
        if (dir === "RIGHT") head.x += 1;

        if (
          head.x < 0 ||
          head.y < 0 ||
          head.x >= GRID ||
          head.y >= GRID ||
          prev.some((s) => s.x === head.x && s.y === head.y)
        ) {
          setGameOver(true);
          setRunning(false);
          return prev;
        }

        const next = [head, ...prev];
        if (head.x === food.x && head.y === food.y) {
          setScore((s) => s + 10);
          setFood(randomFood(next));
          return next;
        }
        next.pop();
        return next;
      });
    }, TICK_MS);

    return () => clearInterval(id);
  }, [dir, food, running, gameOver]);

  return (
    <div className="sticker rounded-3xl bg-ink-fixed p-4 text-zinc-100 md:p-6">
      <div className="mb-4 flex items-center justify-between">
        <p className="font-display text-2xl font-extrabold">Snake 🐍</p>
        <p className="font-bold">Score: {score}</p>
      </div>
      <div
        className="mx-auto grid gap-px rounded-xl border-4 border-cream/30 bg-cream/10 p-1"
        style={{
          gridTemplateColumns: `repeat(${GRID}, minmax(0, 1fr))`,
          width: "min(100%, 320px)",
          aspectRatio: "1",
        }}
      >
        {Array.from({ length: GRID * GRID }).map((_, i) => {
          const x = i % GRID;
          const y = Math.floor(i / GRID);
          const isHead = snake[0]?.x === x && snake[0]?.y === y;
          const isBody = snake.some((s) => s.x === x && s.y === y);
          const isFood = food.x === x && food.y === y;
          return (
            <div
              key={`${x}-${y}`}
              className={`aspect-square rounded-sm ${
                isHead
                  ? "bg-mint"
                  : isBody
                    ? "bg-coral"
                    : isFood
                      ? "bg-lemon"
                      : "bg-ink-fixed"
              }`}
            />
          );
        })}
      </div>
      <p className="mt-4 text-center text-sm opacity-70">
        Arrow keys or WASD · Eat the lemon squares
      </p>
      {gameOver && (
        <p className="mt-2 text-center font-bold text-coral">Game over!</p>
      )}
      <button
        type="button"
        onClick={reset}
        className="mt-4 w-full rounded-xl border-4 border-cream bg-lemon py-3 font-bold text-ink-fixed transition hover:-translate-y-1"
      >
        {running ? "Restart" : "Play"}
      </button>
    </div>
  );
}
