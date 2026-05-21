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
  featuredProject?: Project;
};

export function HomeClient({
  site,
  copy,
  metrics,
  hotTakes,
  projects,
  certifications,
  featuredProject,
}: Props) {
  const gridProjects = featuredProject
    ? projects.filter((p) => p.name !== featuredProject.name).slice(0, 6)
    : projects.slice(0, 6);

  return (
    <>
      <section className="relative pt-8 md:pt-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="float absolute right-4 top-20 hidden rounded-2xl border-4 border-ink bg-lemon px-4 py-2 font-bold text-ink-fixed shadow-[4px_4px_0_0_#0f0f1a] md:block"
        >
          {copy.heroBadge}
        </motion.div>

        <p className="font-bold uppercase tracking-widest text-magenta">
          Hey, I&apos;m
        </p>
        <h1 className="font-display mt-2 text-4xl font-extrabold leading-[0.95] tracking-tight sm:text-6xl md:text-8xl lg:text-9xl">
          {site.name.split(" ")[0]}
          <br />
          <span className="text-coral">
            {site.name.split(" ").slice(1).join(" ") || "Dang"}
          </span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed sm:text-xl md:text-2xl">
          {site.tagline}. Graduate IT pro with a passport full of stories —
          from <strong>India</strong> to <strong>Trinidad & Tobago</strong> to{" "}
          <strong>Melbourne</strong>.
        </p>

        <div className="mt-8 flex min-w-0 flex-wrap gap-3 sm:gap-4">
          <Link
            href="/resume"
            className="sticker wiggle min-w-0 flex-1 rounded-2xl bg-ink-fixed px-6 py-3 text-center text-sm font-bold text-white transition hover:-translate-y-1 sm:flex-none sm:px-8 sm:py-4 sm:text-base"
          >
            View resume →
          </Link>
          <Link
            href="/about"
            className="sticker wiggle min-w-0 flex-1 rounded-2xl bg-white px-6 py-3 text-center text-sm font-bold text-ink-fixed transition hover:-translate-y-1 sm:flex-none sm:px-8 sm:py-4 sm:text-base dark:border-cream/25 dark:bg-zinc-800 dark:text-zinc-100"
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
              className={`sticker group flex h-full flex-col justify-between rounded-3xl p-6 transition hover:-translate-y-2 hover:shadow-[10px_10px_0_0_#0f0f1a] dark:hover:shadow-[10px_10px_0_0_rgb(245_243_255/0.12)] ${link.color} ${
                link.color.includes("magenta") ? "" : "text-ink-fixed"
              }`}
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

      {featuredProject ? (
        <section className="mt-20">
          <h2 className="font-display text-3xl font-extrabold md:text-4xl">
            {copy.featuredProjectTitle}
          </h2>
          <p className="mt-2 text-lg opacity-70">Hand-picked spotlight — not an algorithm, just vibes.</p>
          <motion.article
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className={`sticker mt-8 rounded-3xl p-8 md:p-10 ${featuredProject.color} ${
              featuredProject.color.includes("magenta") ? "text-white" : "text-ink-fixed"
            }`}
          >
            <p className="text-sm font-bold uppercase tracking-wide opacity-70">
              {featuredProject.stack}
            </p>
            <h3 className="font-display mt-3 text-3xl font-extrabold md:text-4xl">
              {featuredProject.name}
            </h3>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed">{featuredProject.desc}</p>
            {featuredProject.url ? (
              <a
                href={featuredProject.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-block rounded-xl border-4 border-ink-fixed bg-white px-6 py-3 font-bold text-ink-fixed shadow-[4px_4px_0_0_#0f0f1a] transition hover:-translate-y-1 dark:border-cream/30 dark:bg-zinc-800 dark:text-zinc-100"
              >
                Open project →
              </a>
            ) : null}
          </motion.article>
        </section>
      ) : null}

      <section className="mt-24">
        <h2 className="font-display text-4xl font-extrabold md:text-5xl">
          {copy.projectsTitle}
        </h2>
        <p className="mt-2 text-lg opacity-70">{copy.projectsSubtitle}</p>
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {gridProjects.map((project, i) => (
            <motion.article
              key={project.name}
              whileHover={{ rotate: i % 2 === 0 ? 1 : -1, scale: 1.02 }}
              className={`sticker rounded-3xl p-6 ${project.color} ${
                project.color.includes("magenta") ? "text-white" : "text-ink-fixed"
              }`}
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

      <section className="mt-24 rounded-3xl border-4 border-zinc-600 bg-ink-fixed p-8 text-zinc-100 md:p-12">
        <h2 className="font-display text-3xl font-extrabold md:text-4xl">
          {copy.certsTitle}
        </h2>
        <ul className="mt-6 grid gap-3 md:grid-cols-2">
          {certifications.map((cert) => (
            <li
              key={cert}
              className="flex items-center gap-3 rounded-xl border-2 border-white/20 px-4 py-3 text-zinc-200"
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
