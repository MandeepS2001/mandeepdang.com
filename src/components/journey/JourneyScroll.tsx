"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import dynamic from "next/dynamic";

// Client-only: projected path strings differ in the last float digits between
// Node and browsers, which would trip hydration. The globe is decorative.
const Globe = dynamic(() => import("./Globe").then((m) => m.Globe), { ssr: false });
import { formatCoords, type Chapter } from "@/lib/journey";
import type { Place, SiteInfo } from "@/lib/types";

type Props = {
  site: SiteInfo;
  chapters: Chapter[];
  places: Place[];
  intro: string;
  badge: string;
};

const pad = (n: number) => String(n).padStart(2, "0");

function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ amount: 0.5 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Each scene is one viewport tall; text sits left on desktop, bottom on mobile. */
function Scene({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <section
      id={id}
      className="flex min-h-svh scroll-mt-0 items-end px-5 pb-10 sm:px-8 md:items-center md:pb-0 lg:px-14"
    >
      <div className="w-full md:max-w-[46%]">{children}</div>
    </section>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-night/75 p-6 backdrop-blur-md md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
      {children}
    </div>
  );
}

export function JourneyScroll({ site, chapters, places, intro, badge }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const n = chapters.length;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 110, damping: 28, mass: 0.6 });
  const [stage, setStage] = useState(0);
  useMotionValueEvent(smooth, "change", (v) => setStage(v * (n + 1)));

  const active = Math.round(stage) - 1;
  const [first, ...rest] = site.name.split(" ");

  return (
    <div ref={ref} id="story" className="relative">
      {/* Sticky globe layer */}
      <div className="pointer-events-none sticky top-0 h-svh overflow-hidden">
        <div className="absolute inset-x-0 top-[4.5rem] h-[58svh] md:inset-y-0 md:left-auto md:right-[-6%] md:top-0 md:h-full md:w-[62%]">
          <Globe stops={chapters} spots={places} stage={stage} />
        </div>

        {/* Chapter rail */}
        <nav
          aria-label="Journey chapters"
          className="pointer-events-auto absolute bottom-6 right-6 hidden flex-col items-end gap-2 md:flex lg:right-14"
        >
          {chapters.map((c, i) => (
            <a
              key={c.country}
              href={`#chapter-${i + 1}`}
              className={`font-mono-label flex items-center gap-3 transition-colors ${
                i === active ? "text-amber" : "text-muted hover:text-paper"
              }`}
            >
              {pad(i + 1)} {c.country}
              <span
                className={`h-px transition-all duration-500 ${
                  i === active ? "w-10 bg-amber" : "w-4 bg-white/25"
                }`}
              />
            </a>
          ))}
        </nav>
      </div>

      {/* Scrolling narrative, laid over the sticky layer */}
      <div className="relative -mt-[100svh]">
        <Scene>
          <Panel>
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="font-mono-label flex items-center gap-2 text-amber">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-amber" />
                </span>
                {badge}
              </p>
              <h1 className="font-serif mt-5 text-6xl leading-[0.9] text-paper sm:text-7xl lg:text-[8.5rem]">
                {first}
                <br />
                <em className="text-amber">{rest.join(" ")}</em>
              </h1>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-paper/80 md:text-xl">
                {intro}
              </p>
              <p className="font-mono-label mt-10 flex items-center gap-3 text-muted">
                <span className="inline-block h-8 w-px animate-pulse bg-gradient-to-b from-amber to-transparent" />
                Scroll to follow the route
              </p>
            </motion.div>
          </Panel>
        </Scene>

        {chapters.map((c, i) => (
          <Scene key={c.country} id={`chapter-${i + 1}`}>
            <Reveal>
              <Panel>
                <p className="font-mono-label text-muted">
                  Chapter {pad(i + 1)} <span className="text-amber">·</span> {formatCoords(c.coords)}
                </p>
                <h2 className="font-serif mt-4 text-5xl leading-[0.95] text-paper sm:text-6xl lg:text-7xl">
                  {c.country}
                </h2>
                <p className="font-serif mt-2 text-2xl italic text-amber">{c.years}</p>
                <p className="mt-5 max-w-md leading-relaxed text-paper/80 md:text-lg">{c.blurb}</p>
                {c.milestones.length > 0 && (
                  <ul className="mt-7 max-w-md divide-y divide-white/10 border-y border-white/10">
                    {c.milestones.map((m) => (
                      <li key={m.title + m.org} className="grid grid-cols-[4.5rem_1fr] gap-3 py-3">
                        <span className="font-mono-label pt-1 text-muted">
                          {m.kind === "work" ? "Work" : "Study"}
                        </span>
                        <span>
                          <span className="block text-paper">{m.title}</span>
                          <span className="text-sm text-muted">
                            {m.org} · {m.when}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            </Reveal>
          </Scene>
        ))}

        <Scene id="next">
          <Reveal>
            <Panel>
              <p className="font-mono-label text-muted">
                Next stop <span className="text-amber">·</span> unknown coordinates
              </p>
              <h2 className="font-serif mt-4 text-5xl leading-[0.95] text-paper sm:text-6xl lg:text-7xl">
                Wherever the next <em className="text-amber">good problem</em> is.
              </h2>
              <p className="mt-5 max-w-md leading-relaxed text-paper/80 md:text-lg">
                Three countries taught me that tech is only useful when it fits the people using it.
                Based in {site.location} and looking for the next thing to build.
              </p>
              {places.length > 0 && (
                <div className="mt-7 max-w-md">
                  <p className="font-mono-label text-muted">
                    Connected to {chapters.length + places.length} countries
                  </p>
                  <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5 text-sm text-paper/70">
                    {[...chapters.map((c) => c.country), ...places.map((p) => p.name)].map((name, i) => (
                      <li key={name} className="flex items-center gap-1.5">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${i < chapters.length ? "bg-amber" : "bg-[#cdd6ff]"}`}
                        />
                        {name}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={`mailto:${site.email}`}
                  className="rounded-full bg-amber px-6 py-3 font-medium text-night transition hover:bg-[#ffbf63]"
                >
                  Say hello →
                </a>
                <Link
                  href="/resume"
                  className="rounded-full border border-white/20 px-6 py-3 font-medium text-paper transition hover:border-amber hover:text-amber"
                >
                  Read the résumé
                </Link>
              </div>
            </Panel>
          </Reveal>
        </Scene>
      </div>
    </div>
  );
}
