"use client";

import { useEffect, useRef } from "react";

type Twinkler = {
  x: number;
  y: number;
  size: number;
  layer: number;
  base: number;
  speed: number;
  phase: number;
  sprite: HTMLCanvasElement;
};

type Meteor = { x: number; y: number; vx: number; vy: number; life: number; max: number };

const TINTS = ["255,255,255", "255,255,255", "207,214,255", "190,205,255", "255,226,186"];
/** How far each layer slides per pixel scrolled: far, mid, near. */
const PARALLAX = [0.03, 0.08, 0.16];

/** A small pre-rendered glowing dot, so animated stars cost one drawImage each. */
function makeSprite(tint: string) {
  const s = document.createElement("canvas");
  s.width = s.height = 32;
  const c = s.getContext("2d")!;
  const g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, `rgba(${tint},1)`);
  g.addColorStop(0.12, `rgba(${tint},0.9)`);
  g.addColorStop(0.3, `rgba(${tint},0.25)`);
  g.addColorStop(1, `rgba(${tint},0)`);
  c.fillStyle = g;
  c.fillRect(0, 0, 32, 32);
  return s;
}

/**
 * A fixed, full-viewport night sky behind the whole site: three depths of
 * stars that drift with scroll, a faint Milky Way band, slow nebula glows,
 * twinkling bright stars and the odd shooting star. Most stars are painted
 * once into layer canvases, so a frame is a handful of drawImage calls.
 * Static when the visitor prefers reduced motion.
 */
export function Cosmos() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sprites = TINTS.map(makeSprite);
    let w = 0;
    let h = 0;
    let dpr = 1;
    let layers: HTMLCanvasElement[] = [];
    let twinklers: Twinkler[] = [];
    const meteors: Meteor[] = [];
    let nextMeteor = performance.now() + 2000;
    let raf = 0;

    const build = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;

      layers = [0, 1, 2].map(() => {
        const l = document.createElement("canvas");
        l.width = canvas.width;
        l.height = canvas.height;
        l.getContext("2d")!.setTransform(dpr, 0, 0, dpr, 0, 0);
        return l;
      });
      const lctx = layers.map((l) => l.getContext("2d")!);

      // Milky Way: a soft diagonal band of glow and dense faint dust on the far layer.
      const far = lctx[0];
      far.save();
      far.translate(w / 2, h / 2);
      far.rotate(-0.42);
      const bandW = Math.hypot(w, h) * 1.2;
      const bandH = Math.max(h, w) * 0.22;
      const band = far.createLinearGradient(0, -bandH, 0, bandH);
      band.addColorStop(0, "rgba(120,130,220,0)");
      band.addColorStop(0.5, "rgba(150,150,230,0.07)");
      band.addColorStop(1, "rgba(120,130,220,0)");
      far.fillStyle = band;
      far.fillRect(-bandW / 2, -bandH, bandW, bandH * 2);
      const dust = Math.round((w * h) / 900);
      for (let i = 0; i < dust; i++) {
        // Gaussian-ish spread across the band.
        const v = (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
        far.fillStyle = `rgba(220,225,255,${0.08 + Math.random() * 0.22})`;
        far.fillRect((Math.random() - 0.5) * bandW, v * bandH, 0.7, 0.7);
      }
      far.restore();

      // Ordinary stars, spread across the three layers (most are far away).
      const count = Math.min(1100, Math.round((w * h) / 1400));
      for (let i = 0; i < count; i++) {
        const layer = Math.random() < 0.6 ? 0 : Math.random() < 0.7 ? 1 : 2;
        const c = lctx[layer];
        const r = 0.3 + layer * 0.35 + Math.random() * 0.4;
        c.fillStyle = `rgba(${TINTS[i % TINTS.length]},${0.25 + Math.random() * 0.55})`;
        c.beginPath();
        c.arc(Math.random() * w, Math.random() * h, r, 0, Math.PI * 2);
        c.fill();
      }

      // A few bright stars that twinkle, drawn live each frame.
      const n = Math.min(110, Math.round((w * h) / 12000));
      twinklers = Array.from({ length: n }, () => {
        const layer = Math.random() < 0.5 ? 1 : 2;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          size: 5 + layer * 3 + Math.random() * 6,
          layer,
          base: 0.45 + Math.random() * 0.5,
          speed: 0.5 + Math.random() * 1.6,
          phase: Math.random() * Math.PI * 2,
          sprite: sprites[Math.floor(Math.random() * sprites.length)],
        };
      });
    };

    const draw = (now: number) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const scroll = window.scrollY;
      const t = now / 1000;

      // Static layers, wrapped vertically as they drift with scroll.
      layers.forEach((l, i) => {
        let off = ((scroll * PARALLAX[i]) % h) * dpr;
        if (off < 0) off += h * dpr;
        ctx.drawImage(l, 0, -off);
        ctx.drawImage(l, 0, canvas.height - off);
      });

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const s of twinklers) {
        let y = (s.y - scroll * PARALLAX[s.layer]) % h;
        if (y < 0) y += h;
        ctx.globalAlpha = s.base * (reduced ? 1 : 0.55 + 0.45 * Math.sin(t * s.speed + s.phase));
        ctx.drawImage(s.sprite, s.x - s.size / 2, y - s.size / 2, s.size, s.size);
      }
      ctx.globalAlpha = 1;

      if (reduced) return;
      if (now > nextMeteor) {
        const fromLeft = Math.random() < 0.5;
        const speed = 9 + Math.random() * 6;
        const angle = (Math.PI / 180) * (25 + Math.random() * 20);
        meteors.push({
          x: fromLeft ? Math.random() * w * 0.5 : w * 0.5 + Math.random() * w * 0.5,
          y: Math.random() * h * 0.4,
          vx: (fromLeft ? 1 : -1) * Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          max: 50 + Math.random() * 30,
        });
        nextMeteor = now + 3000 + Math.random() * 6000;
      }
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx;
        m.y += m.vy;
        m.life++;
        const fade = Math.sin((m.life / m.max) * Math.PI);
        const tail = 14;
        const g = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * tail, m.y - m.vy * tail);
        g.addColorStop(0, `rgba(255,236,205,${0.9 * fade})`);
        g.addColorStop(1, "rgba(255,236,205,0)");
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * tail, m.y - m.vy * tail);
        ctx.stroke();
        if (m.life >= m.max) meteors.splice(i, 1);
      }
    };

    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };

    let resizeTimer = 0;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        build();
        draw(performance.now());
      }, 150);
    };
    const onScroll = () => draw(performance.now());

    build();
    draw(performance.now());
    window.addEventListener("resize", onResize);
    if (reduced) window.addEventListener("scroll", onScroll, { passive: true });
    else raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden print:hidden">
      <div className="nebula nebula-a" />
      <div className="nebula nebula-b" />
      <div className="nebula nebula-c" />
      <canvas ref={canvasRef} className="absolute inset-0" />
    </div>
  );
}
