"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { GameFrame, Overlay, PrimaryButton, useBest } from "./kit";

const GRID = 18;
const START_TICK = 150;
const MIN_TICK = 65;

type Dir = { x: number; y: number };
type Point = { x: number; y: number };

const DIRS: Record<string, Dir> = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  w: { x: 0, y: -1 },
  s: { x: 0, y: 1 },
  a: { x: -1, y: 0 },
  d: { x: 1, y: 0 },
};

function randomFood(snake: Point[]): Point {
  let p: Point;
  do {
    p = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) };
  } while (snake.some((s) => s.x === p.x && s.y === p.y));
  return p;
}

type Phase = "ready" | "playing" | "over";

/** Snake, reimagined as a comet eating stars. */
export function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const state = useRef({
    snake: [{ x: 9, y: 9 }, { x: 8, y: 9 }, { x: 7, y: 9 }] as Point[],
    dir: { x: 1, y: 0 } as Dir,
    queue: [] as Dir[],
    food: { x: 13, y: 9 } as Point,
  });
  const [phase, setPhase] = useState<Phase>("ready");
  const [score, setScore] = useState(0);
  const [best, submitBest] = useBest("snake");

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const size = canvas.width;
    const cell = size / GRID;
    ctx.clearRect(0, 0, size, size);

    // faint grid dots
    ctx.fillStyle = "rgba(236,232,223,0.07)";
    for (let x = 0; x < GRID; x++)
      for (let y = 0; y < GRID; y++)
        ctx.fillRect(x * cell + cell / 2 - 1, y * cell + cell / 2 - 1, 2, 2);

    // star (food)
    const { food, snake } = state.current;
    const fx = food.x * cell + cell / 2;
    const fy = food.y * cell + cell / 2;
    const glow = ctx.createRadialGradient(fx, fy, 0, fx, fy, cell * 1.4);
    glow.addColorStop(0, "rgba(244,166,58,0.55)");
    glow.addColorStop(1, "rgba(244,166,58,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(fx - cell * 1.5, fy - cell * 1.5, cell * 3, cell * 3);
    ctx.fillStyle = "#ffd48a";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? cell * 0.42 : cell * 0.17;
      const a = (Math.PI / 5) * i - Math.PI / 2;
      ctx.lineTo(fx + Math.cos(a) * r, fy + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();

    // comet body: fades towards the tail
    snake.forEach((p, i) => {
      const t = 1 - i / Math.max(snake.length, 1);
      ctx.fillStyle = i === 0 ? "#f4a63a" : `rgba(143,162,255,${0.25 + t * 0.6})`;
      const pad = i === 0 ? cell * 0.08 : cell * (0.18 - t * 0.08);
      ctx.beginPath();
      ctx.roundRect(p.x * cell + pad, p.y * cell + pad, cell - pad * 2, cell - pad * 2, cell * 0.3);
      ctx.fill();
    });
  }, []);

  const reset = useCallback(() => {
    const snake = [{ x: 9, y: 9 }, { x: 8, y: 9 }, { x: 7, y: 9 }];
    state.current = { snake, dir: { x: 1, y: 0 }, queue: [], food: randomFood(snake) };
    setScore(0);
    setPhase("playing");
  }, []);

  const turn = useCallback((next: Dir) => {
    const s = state.current;
    const last = s.queue[s.queue.length - 1] ?? s.dir;
    if (last.x + next.x === 0 && last.y + next.y === 0) return; // no reversing
    if (last.x === next.x && last.y === next.y) return;
    if (s.queue.length < 3) s.queue.push(next);
  }, []);

  // keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const next = DIRS[e.key];
      if (!next) return;
      e.preventDefault();
      if (phase !== "playing") return;
      turn(next);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, turn]);

  // swipe
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let sx = 0;
    let sy = 0;
    const start = (e: TouchEvent) => {
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
    };
    const end = (e: TouchEvent) => {
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
      turn(Math.abs(dx) > Math.abs(dy) ? { x: Math.sign(dx), y: 0 } : { x: 0, y: Math.sign(dy) });
    };
    canvas.addEventListener("touchstart", start, { passive: true });
    canvas.addEventListener("touchend", end, { passive: true });
    return () => {
      canvas.removeEventListener("touchstart", start);
      canvas.removeEventListener("touchend", end);
    };
  }, [turn]);

  // game loop
  useEffect(() => {
    draw();
    if (phase !== "playing") return;
    let timer: ReturnType<typeof setTimeout>;
    let eaten = 0;
    const step = () => {
      const s = state.current;
      if (s.queue.length) s.dir = s.queue.shift()!;
      const head = { x: s.snake[0].x + s.dir.x, y: s.snake[0].y + s.dir.y };
      const hitWall = head.x < 0 || head.y < 0 || head.x >= GRID || head.y >= GRID;
      const hitSelf = s.snake.slice(0, -1).some((p) => p.x === head.x && p.y === head.y);
      if (hitWall || hitSelf) {
        setPhase("over");
        submitBest(eaten);
        return;
      }
      s.snake = [head, ...s.snake];
      if (head.x === s.food.x && head.y === s.food.y) {
        eaten += 1;
        setScore(eaten);
        s.food = randomFood(s.snake);
      } else {
        s.snake.pop();
      }
      draw();
      timer = setTimeout(step, Math.max(MIN_TICK, START_TICK - eaten * 3));
    };
    timer = setTimeout(step, START_TICK);
    return () => clearTimeout(timer);
  }, [phase, draw, submitBest]);

  const pad = (d: Dir, label: string, cls: string) => (
    <button
      type="button"
      aria-label={label}
      onClick={() => phase === "playing" && turn(d)}
      className={`flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-panel text-paper/80 active:bg-amber active:text-night ${cls}`}
    >
      {label === "Up" ? "↑" : label === "Down" ? "↓" : label === "Left" ? "←" : "→"}
    </button>
  );

  return (
    <GameFrame
      kicker="Arcade · arrow keys or swipe"
      title="Comet"
      stats={[
        { label: "Stars", value: score },
        { label: "Best", value: best ?? "—" },
      ]}
      footer={
        <div className="grid grid-cols-3 justify-center gap-2 [grid-template-columns:repeat(3,3rem)] sm:hidden">
          <span />
          {pad({ x: 0, y: -1 }, "Up", "")}
          <span />
          {pad({ x: -1, y: 0 }, "Left", "")}
          {pad({ x: 0, y: 1 }, "Down", "")}
          {pad({ x: 1, y: 0 }, "Right", "")}
        </div>
      }
    >
      <div className="relative mx-auto aspect-square w-full max-w-[420px] overflow-hidden rounded-xl border border-white/10 bg-[#050813]">
        <canvas ref={canvasRef} width={540} height={540} className="h-full w-full touch-none" />
        {phase !== "playing" && (
          <Overlay>
            <p className="font-serif text-3xl text-paper">
              {phase === "over" ? `${score} star${score === 1 ? "" : "s"}` : "Eat the stars."}
            </p>
            <p className="max-w-xs text-sm text-paper/70">
              {phase === "over"
                ? score > 0 && score >= (best ?? 0)
                  ? "New personal best."
                  : "The comet hit something. Again?"
                : "Steer the comet. Every star makes you longer and faster. Don't hit the edges or yourself."}
            </p>
            <PrimaryButton onClick={reset}>{phase === "over" ? "Play again" : "Launch"}</PrimaryButton>
          </Overlay>
        )}
      </div>
    </GameFrame>
  );
}
