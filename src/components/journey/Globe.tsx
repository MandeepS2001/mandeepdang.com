"use client";

import { useEffect, useMemo, useState } from "react";
import {
  geoDistance,
  geoGraticule10,
  geoInterpolate,
  geoOrthographic,
  geoPath,
} from "d3-geo";
import { feature } from "topojson-client";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import type { GeometryCollection, Topology } from "topojson-specification";
import world from "world-atlas/countries-110m.json";
import type { LonLat } from "@/lib/journey";

type Stop = { coords: LonLat; city: string; countryId: string };
export type Spot = { name: string; coords: LonLat; countryId?: string };

type Box = { x0: number; y0: number; x1: number; y1: number };
const overlaps = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
/** Rough box for a mono label drawn at (x+12, y+4). */
const labelBox = (x: number, y: number, text: string, size: number): Box => ({
  x0: x - 6,
  y0: y - size,
  x1: x + 14 + text.length * size * 0.66,
  y1: y + size * 0.6,
});

const SIZE = 800;
const R = SIZE * 0.4;

const topo = world as unknown as Topology<{
  land: GeometryCollection;
  countries: GeometryCollection;
}>;
const LAND = feature(topo, topo.objects.land) as FeatureCollection<Geometry>;
const COUNTRIES = feature(topo, topo.objects.countries) as FeatureCollection<Geometry>;
const GRATICULE = geoGraticule10();

/** Deterministic star field so server and client renders match. */
const STARS = (() => {
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const r2 = (v: number) => Math.round(v * 100) / 100;
  return Array.from({ length: 90 }, () => ({
    x: r2(rand() * SIZE),
    y: r2(rand() * SIZE),
    r: r2(rand() * 1.1 + 0.2),
    o: r2(rand() * 0.5 + 0.15),
  }));
})();

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/**
 * An orthographic globe driven entirely by `stage`:
 *   0        → intro, zoomed out
 *   1..N     → sitting on stop N-1
 *   N+1      → outro, whole route drawn
 * Fractional values fly between them.
 */
export function Globe({
  stops,
  spots = [],
  stage,
}: {
  stops: Stop[];
  /** Other countries Mandeep is connected to: shaded and dotted, not on the route. */
  spots?: Spot[];
  stage: number;
}) {
  const n = stops.length;

  // In the outro the globe slowly spins so the whole route comes around.
  const spinning = stage > n + 0.5;
  const [spin, setSpin] = useState(0);
  useEffect(() => {
    if (!spinning || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      setSpin((d) => (d + (now - last) * 0.012) % 360);
      last = now;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [spinning]);

  const legs = useMemo(
    () =>
      stops.slice(1).map((s, i) => {
        const interp = geoInterpolate(stops[i].coords, s.coords);
        return Array.from({ length: 81 }, (_, k) => interp(k / 80) as LonLat);
      }),
    [stops],
  );

  const visitedFeatures = useMemo(
    () =>
      stops.map(
        (s) => COUNTRIES.features.find((f) => String(f.id) === s.countryId) as Feature | undefined,
      ),
    [stops],
  );

  const spotFeatures = useMemo(
    () =>
      spots
        .map((s) =>
          s.countryId
            ? (COUNTRIES.features.find((f) => String(f.id) === s.countryId) as Feature | undefined)
            : undefined,
        )
        .filter((f): f is Feature => !!f),
    [spots],
  );

  // Where the camera looks, and how close it is.
  const introCenter: LonLat = [stops[0].coords[0] + 35, 12];
  const outroCenter: LonLat = [40 - spin, 18];
  let center: LonLat;
  let zoom: number;
  if (stage <= 1) {
    const t = ease(clamp(stage));
    center = geoInterpolate(introCenter, stops[0].coords)(t) as LonLat;
    zoom = 0.92 + 0.38 * t;
  } else if (stage >= n) {
    const t = ease(clamp(stage - n));
    center = geoInterpolate(stops[n - 1].coords, outroCenter)(t) as LonLat;
    zoom = 1.3 - 0.42 * t;
  } else {
    const i = Math.floor(stage) - 1;
    const f = stage - Math.floor(stage);
    const t = ease(f);
    center = geoInterpolate(stops[i].coords, stops[i + 1].coords)(t) as LonLat;
    // Pull back mid-flight, then settle in.
    zoom = 1.3 - 0.42 * Math.sin(Math.PI * f);
  }

  const projection = geoOrthographic()
    .scale(R * zoom)
    .translate([SIZE / 2, SIZE / 2])
    .rotate([-center[0], -center[1] * 0.85])
    .clipAngle(90)
    .precision(0.6);
  const path = geoPath(projection);
  const viewCenter = projection.invert!([SIZE / 2, SIZE / 2]) as LonLat;
  const isVisible = (p: LonLat) => geoDistance(p, viewCenter) < Math.PI / 2 - 0.05;

  // Route progress per leg.
  const legProgress = legs.map((_, i) => clamp(stage - (i + 1)));
  const flyingLeg = legProgress.findIndex((p) => p > 0 && p < 1);
  let plane: { x: number; y: number; angle: number } | null = null;
  if (flyingLeg >= 0) {
    const pts = legs[flyingLeg];
    const k = Math.min(pts.length - 2, Math.floor(ease(legProgress[flyingLeg]) * (pts.length - 1)));
    const a = projection(pts[k]);
    const b = projection(pts[k + 1]);
    if (a && b && isVisible(pts[k])) {
      plane = { x: a[0], y: a[1], angle: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI };
    }
  }

  const activeStop = stage >= 0.6 && stage <= n + 0.4 ? Math.round(clamp(stage - 1, 0, n - 1)) : -1;
  const sphereR = R * zoom;

  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className="h-full w-full overflow-visible"
      role="img"
      aria-label={`Globe tracing a route through ${stops.map((s) => s.city).join(", ")}`}
    >
      <defs>
        <radialGradient id="g-ocean" cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#16213d" />
          <stop offset="70%" stopColor="#0b1224" />
          <stop offset="100%" stopColor="#070b16" />
        </radialGradient>
        <radialGradient id="g-glow" cx="50%" cy="50%" r="50%">
          <stop offset="70%" stopColor="#6d8dff" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#6d8dff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="g-shade" cx="35%" cy="30%" r="80%">
          <stop offset="55%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.55" />
        </radialGradient>
        <filter id="g-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>

      {STARS.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#cfd6ff" opacity={s.o} />
      ))}

      <circle cx={SIZE / 2} cy={SIZE / 2} r={sphereR * 1.12} fill="url(#g-glow)" />
      <path d={path({ type: "Sphere" }) ?? undefined} fill="url(#g-ocean)" />
      <path d={path(GRATICULE) ?? undefined} fill="none" stroke="#9fb0ff" strokeOpacity={0.07} strokeWidth={0.8} />
      <path d={path(LAND) ?? undefined} fill="#1c2846" stroke="#33466f" strokeWidth={0.6} />

      {spotFeatures.map((f, i) => (
        <path
          key={`spot-land-${i}`}
          d={path(f) ?? undefined}
          fill="#8fa2ff"
          fillOpacity={0.16}
          stroke="#aab8ff"
          strokeOpacity={0.35}
          strokeWidth={0.6}
        />
      ))}

      {visitedFeatures.map((f, i) =>
        f ? (
          <path
            key={i}
            d={path(f) ?? undefined}
            fill="#f4a63a"
            fillOpacity={stage >= i + 0.6 ? (i === activeStop ? 0.38 : 0.18) : 0}
            stroke="#f4a63a"
            strokeOpacity={stage >= i + 0.6 ? 0.6 : 0}
            strokeWidth={0.8}
            style={{ transition: "fill-opacity 400ms, stroke-opacity 400ms" }}
          />
        ) : null,
      )}

      {/* Planned route, faint and dashed */}
      {legs.map((pts, i) => (
        <path
          key={`plan-${i}`}
          d={path({ type: "LineString", coordinates: pts }) ?? undefined}
          fill="none"
          stroke="#ece8df"
          strokeOpacity={0.22}
          strokeWidth={1.2}
          strokeDasharray="2 6"
          strokeLinecap="round"
        />
      ))}

      {/* Travelled route */}
      {legs.map((pts, i) => {
        const p = legProgress[i];
        if (p <= 0) return null;
        const upto = Math.max(2, Math.round(ease(p) * (pts.length - 1)) + 1);
        const d = path({ type: "LineString", coordinates: pts.slice(0, upto) }) ?? undefined;
        return (
          <g key={`done-${i}`}>
            <path d={d} fill="none" stroke="#f4a63a" strokeWidth={6} strokeOpacity={0.35} filter="url(#g-blur)" />
            <path d={d} fill="none" stroke="#f4a63a" strokeWidth={2.2} strokeLinecap="round" />
          </g>
        );
      })}

      <path d={path({ type: "Sphere" }) ?? undefined} fill="url(#g-shade)" pointerEvents="none" />

      {(() => {
        // Spot dots, with labels only where they don't collide with a stop or another label.
        const taken: Box[] = [];
        stops.forEach((s, i) => {
          const xy = isVisible(s.coords) ? projection(s.coords) : null;
          if (xy) taken.push(labelBox(xy[0], xy[1], s.city, i === activeStop ? 15 : 12));
        });
        return spots.map((s) => {
          if (!isVisible(s.coords)) return null;
          const xy = projection(s.coords);
          if (!xy) return null;
          const box = labelBox(xy[0], xy[1], s.name, 10);
          const showLabel = !taken.some((t) => overlaps(t, box));
          if (showLabel) taken.push(box);
          return (
            <g key={s.name} transform={`translate(${xy[0]} ${xy[1]})`}>
              <circle r={6} fill="#aab8ff" opacity={0.18} />
              <circle r={2.6} fill="#cdd6ff" />
              {showLabel && (
                <text
                  x={9}
                  y={3.5}
                  fill="#cdd6ff"
                  fillOpacity={0.6}
                  fontSize={10}
                  style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.08em" }}
                >
                  {s.name.toUpperCase()}
                </text>
              )}
            </g>
          );
        });
      })()}

      {stops.map((s, i) => {
        if (!isVisible(s.coords)) return null;
        const xy = projection(s.coords);
        if (!xy) return null;
        const reached = stage >= i + 0.6;
        const active = i === activeStop;
        return (
          <g key={s.city} transform={`translate(${xy[0]} ${xy[1]})`}>
            {active && (
              <circle r={10} fill="none" stroke="#f4a63a" strokeWidth={1.5} className="globe-pulse" />
            )}
            <circle r={active ? 5.5 : 4} fill={reached ? "#f4a63a" : "#070b16"} stroke={reached ? "#ffd9a0" : "#ece8df"} strokeWidth={1.5} />
            <text
              x={12}
              y={4}
              fill="#ece8df"
              fillOpacity={active ? 1 : 0.55}
              fontSize={active ? 15 : 12}
              style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.08em" }}
            >
              {s.city.toUpperCase()}
            </text>
          </g>
        );
      })}

      {plane && (
        <g transform={`translate(${plane.x} ${plane.y}) rotate(${plane.angle})`}>
          <circle r={12} fill="#f4a63a" opacity={0.25} filter="url(#g-blur)" />
          <path d="M9 0 L-6 -6 L-3 0 L-6 6 Z" fill="#fff4e0" />
        </g>
      )}
    </svg>
  );
}
