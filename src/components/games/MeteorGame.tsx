"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { GameFrame, Overlay, PrimaryButton, useBest } from "./kit";

const W = 480;
const H = 600;

type Rock = { x: number; y: number; r: number; vy: number; vx: number; spin: number; a: number; pts: number[] };
type Star = { x: number; y: number; vy: number };

type Phase = "ready" | "playing" | "over";

/** Dodge meteors, grab stars. Score = seconds survived + 5 per star. */
export function MeteorGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<Phase>("ready");
  const [score, setScore] = useState(0);
  const [best, submitBest] = useBest("meteor");
  const input = useRef({ left: false, right: false, target: null as number | null });

  const toCanvasX = useCallback((clientX: number) => {
    const c = canvasRef.current;
    if (!c) return null;
    const rect = c.getBoundingClientRect();
    return ((clientX - rect.left) / rect.width) * W;
  }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a") input.current.left = true;
      else if (e.key === "ArrowRight" || e.key === "d") input.current.right = true;
      else return;
      if (phase === "playing") e.preventDefault();
      input.current.target = null;
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a") input.current.left = false;
      if (e.key === "ArrowRight" || e.key === "d") input.current.right = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [phase]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    // background stars (always drawn, even before play)
    const bg: Star[] = Array.from({ length: 70 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vy: 0.3 + Math.random() * 1.2,
    }));

    let ship = { x: W / 2, y: H - 70 };
    let rocks: Rock[] = [];
    let stars: Star[] = [];
    let t = 0;
    let bonus = 0;
    let raf = 0;
    let last = performance.now();
    let spawnRock = 0;
    let spawnStar = 2;
    let shownScore = -1;
    const playing = phase === "playing";

    const drawShip = () => {
      ctx.save();
      ctx.translate(ship.x, ship.y);
      // flame
      const f = 10 + Math.random() * 8;
      ctx.fillStyle = "rgba(255,122,69,0.85)";
      ctx.beginPath();
      ctx.moveTo(-6, 14);
      ctx.lineTo(0, 14 + f);
      ctx.lineTo(6, 14);
      ctx.fill();
      // body
      ctx.fillStyle = "#ece8df";
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.lineTo(14, 16);
      ctx.lineTo(0, 9);
      ctx.lineTo(-14, 16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#f4a63a";
      ctx.beginPath();
      ctx.arc(0, -2, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 16.67, 3);
      last = now;
      ctx.fillStyle = "#050813";
      ctx.fillRect(0, 0, W, H);

      const speed = playing ? 1 + t / 25 : 0.4;
      ctx.fillStyle = "rgba(236,232,223,0.6)";
      for (const s of bg) {
        s.y += s.vy * speed * dt;
        if (s.y > H) {
          s.y = 0;
          s.x = Math.random() * W;
        }
        ctx.fillRect(s.x, s.y, s.vy > 1 ? 1.6 : 1, s.vy > 1 ? 1.6 : 1);
      }

      if (playing) {
        t += dt / 60;
        // move ship
        const inp = input.current;
        const sp = 6.5 * dt;
        if (inp.target !== null) ship.x += Math.max(-sp * 1.4, Math.min(sp * 1.4, inp.target - ship.x));
        if (inp.left) ship.x -= sp;
        if (inp.right) ship.x += sp;
        ship.x = Math.max(16, Math.min(W - 16, ship.x));

        // spawn
        spawnRock -= dt / 60;
        if (spawnRock <= 0) {
          const r = 12 + Math.random() * 22;
          const pts = Array.from({ length: 9 }, () => 0.75 + Math.random() * 0.35);
          rocks.push({
            x: Math.random() * W,
            y: -r,
            r,
            vy: (2 + Math.random() * 2.2) * (1 + t / 40),
            vx: (Math.random() - 0.5) * 1.2,
            spin: (Math.random() - 0.5) * 0.06,
            a: 0,
            pts,
          });
          spawnRock = Math.max(0.18, 0.75 - t / 60);
        }
        spawnStar -= dt / 60;
        if (spawnStar <= 0) {
          stars.push({ x: 20 + Math.random() * (W - 40), y: -10, vy: 2.4 });
          spawnStar = 2.5 + Math.random() * 2;
        }

        // rocks
        for (const r of rocks) {
          r.y += r.vy * dt;
          r.x += r.vx * dt;
          r.a += r.spin * dt;
          const dx = r.x - ship.x;
          const dy = r.y - ship.y;
          if (Math.hypot(dx, dy) < r.r * 0.8 + 11) {
            const final = Math.floor(t) + bonus;
            setScore(final);
            submitBest(final);
            setPhase("over");
            return;
          }
        }
        rocks = rocks.filter((r) => r.y < H + 50);

        for (const s of stars) {
          s.y += s.vy * dt;
          if (Math.hypot(s.x - ship.x, s.y - ship.y) < 22) {
            bonus += 5;
            s.y = H + 100;
          }
        }
        stars = stars.filter((s) => s.y < H + 20);
      }

      // draw stars to collect
      for (const s of stars) {
        const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, 18);
        g.addColorStop(0, "rgba(244,166,58,0.6)");
        g.addColorStop(1, "rgba(244,166,58,0)");
        ctx.fillStyle = g;
        ctx.fillRect(s.x - 18, s.y - 18, 36, 36);
        ctx.fillStyle = "#ffd48a";
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const rr = i % 2 === 0 ? 9 : 3.6;
          const a = (Math.PI / 5) * i - Math.PI / 2;
          ctx.lineTo(s.x + Math.cos(a) * rr, s.y + Math.sin(a) * rr);
        }
        ctx.fill();
      }

      // draw rocks
      for (const r of rocks) {
        ctx.save();
        ctx.translate(r.x, r.y);
        ctx.rotate(r.a);
        ctx.fillStyle = "#3a3f52";
        ctx.strokeStyle = "#8a93a8";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        r.pts.forEach((p, i) => {
          const a = (Math.PI * 2 * i) / r.pts.length;
          ctx.lineTo(Math.cos(a) * r.r * p, Math.sin(a) * r.r * p);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      if (playing) drawShip();

      const current = Math.floor(t) + bonus;
      if (playing && current !== shownScore) {
        shownScore = current;
        setScore(current);
      }
      raf = requestAnimationFrame(frame);
    };

    if (playing) {
      ship = { x: W / 2, y: H - 70 };
      input.current.target = null;
    }
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [phase, submitBest]);

  const onPointer = (e: React.PointerEvent) => {
    if (phase !== "playing") return;
    if (e.pointerType === "mouse" && e.buttons === 0 && e.type !== "pointermove") return;
    input.current.target = toCanvasX(e.clientX);
  };

  return (
    <GameFrame
      kicker="Arcade · arrows, mouse or drag"
      title="Meteor run"
      stats={[
        { label: "Score", value: score },
        { label: "Best", value: best ?? "—" },
      ]}
    >
      <div className="relative mx-auto aspect-[4/5] w-full max-w-[420px] overflow-hidden rounded-xl border border-white/10">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          className="h-full w-full touch-none"
          onPointerMove={onPointer}
          onPointerDown={onPointer}
        />
        {phase !== "playing" && (
          <Overlay>
            <p className="font-serif text-3xl text-paper">
              {phase === "over" ? `Score ${score}` : "Survive the belt."}
            </p>
            <p className="max-w-xs text-sm text-paper/70">
              {phase === "over"
                ? score > 0 && score >= (best ?? 0)
                  ? "New personal best."
                  : "Hull breach. One more run?"
                : "One point per second alive, five per golden star. It gets faster."}
            </p>
            <PrimaryButton onClick={() => { setScore(0); setPhase("playing"); }}>
              {phase === "over" ? "Fly again" : "Launch"}
            </PrimaryButton>
          </Overlay>
        )}
      </div>
    </GameFrame>
  );
}
