"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type {
  FunMetric,
  HotTake,
  Project,
  SiteCopy,
  SiteInfo,
} from "@/lib/types";
import { FunMetrics } from "./FunMetrics";
import { HotTakeTicker } from "./HotTakeTicker";

const quickLinks = [
  { href: "/about", label: "My story", emoji: "🌍", color: "bg-lemon" },
  { href: "/resume", label: "Resume", emoji: "📄", color: "bg-mint" },
  { href: "/journal", label: "Journal", emoji: "📸", color: "bg-coral" },
  { href: "/games", label: "Play games", emoji: "🎮", color: "bg-magenta text-white" },
];

type Props = {
  site: SiteInfo;
  copy: SiteCopy;
  metrics: FunMetric[];
  hotTakes: HotTake[];
  projects: Project[];
  certifications: string[];
};

export function HomeClient({
  site,
  copy,
  metrics,
  hotTakes,
  projects,
  certifications,
}: Props) {
  return (
    <>
      <section className="relative pt-8 md:pt-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="float absolute right-4 top-20 hidden rounded-2xl border-4 border-ink bg-lemon px-4 py-2 font-bold shadow-[4px_4px_0_0_#0f0f1a] md:block"
        >
          {copy.heroBadge}
        </motion.div>

        <p className="font-bold uppercase tracking-widest text-magenta">
          Hey, I&apos;m
        </p>
        <h1 className="font-display mt-2 text-6xl font-extrabold leading-[0.9] tracking-tight md:text-8xl lg:text-9xl">
          {site.name.split(" ")[0]}
          <br />
          <span className="text-coral">
            {site.name.split(" ").slice(1).join(" ") || "Dang"}
          </span>
        </h1>
        <p className="mt-6 max-w-2xl text-xl leading-relaxed md:text-2xl">
          {site.tagline}. Graduate IT pro with a passport full of stories —
          from <strong>India</strong> to <strong>Trinidad & Tobago</strong> to{" "}
          <strong>Melbourne</strong>.
        </p>

        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href="/resume"
            className="sticker wiggle rounded-2xl bg-ink px-8 py-4 font-bold text-white transition hover:-translate-y-1"
          >
            View resume →
          </Link>
          <Link
            href="/about"
            className="sticker wiggle rounded-2xl bg-white px-8 py-4 font-bold transition hover:-translate-y-1"
          >
            Follow the journey
          </Link>
        </div>
      </section>

      <section className="mt-20 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {quickLinks.map((link, i) => (
          <motion.div
            key={link.href}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * i }}
          >
            <Link
              href={link.href}
              className={`sticker group flex h-full flex-col justify-between rounded-3xl p-6 transition hover:-translate-y-2 hover:shadow-[10px_10px_0_0_#0f0f1a] ${link.color}`}
            >
              <span className="text-4xl">{link.emoji}</span>
              <span className="font-display mt-8 text-2xl font-extrabold">
                {link.label}
              </span>
            </Link>
          </motion.div>
        ))}
      </section>

      <FunMetrics
        title={copy.metricsTitle}
        subtitle={copy.metricsSubtitle}
        metrics={metrics}
      />

      <HotTakeTicker takes={hotTakes} />

      <section className="mt-24">
        <h2 className="font-display text-4xl font-extrabold md:text-5xl">
          {copy.projectsTitle}
        </h2>
        <p className="mt-2 text-lg opacity-70">{copy.projectsSubtitle}</p>
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.slice(0, 6).map((project, i) => (
            <motion.article
              key={project.name}
              whileHover={{ rotate: i % 2 === 0 ? 1 : -1, scale: 1.02 }}
              className={`sticker rounded-3xl p-6 ${project.color}`}
            >
              <p className="text-sm font-bold uppercase tracking-wide opacity-70">
                {project.stack}
              </p>
              <h3 className="font-display mt-2 text-2xl font-extrabold">
                {project.name}
              </h3>
              <p className="mt-2 leading-relaxed">{project.desc}</p>
              {project.url ? (
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-block font-bold underline"
                >
                  Visit →
                </a>
              ) : null}
            </motion.article>
          ))}
        </div>
        <Link
          href="/resume"
          className="mt-8 inline-block font-bold text-magenta hover:underline"
        >
          See full resume & experience →
        </Link>
      </section>

      <section className="mt-24 rounded-3xl border-4 border-ink bg-ink p-8 text-cream md:p-12">
        <h2 className="font-display text-3xl font-extrabold md:text-4xl">
          {copy.certsTitle}
        </h2>
        <ul className="mt-6 grid gap-3 md:grid-cols-2">
          {certifications.map((cert) => (
            <li
              key={cert}
              className="flex items-center gap-3 rounded-xl border-2 border-cream/20 px-4 py-3"
            >
              <span>✓</span>
              <span className="font-medium">{cert}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
