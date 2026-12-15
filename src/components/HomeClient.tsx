"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { Project, SiteCopy, SiteInfo, SkillGroup } from "@/lib/types";
import type { Chapter } from "@/lib/journey";
import { JourneyScroll } from "./journey/JourneyScroll";

type Props = {
  site: SiteInfo;
  copy: SiteCopy;
  chapters: Chapter[];
  projects: Project[];
  skills: SkillGroup[];
  certifications: string[];
  featuredProject?: Project;
};

const pad = (n: number) => String(n).padStart(2, "0");

function SectionHead({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) {
  return (
    <div className="mb-12 grid gap-4 md:grid-cols-[1fr_1.4fr] md:items-end">
      <div>
        <p className="font-mono-label text-amber">{kicker}</p>
        <h2 className="font-serif mt-3 text-5xl leading-[0.95] text-paper md:text-6xl">{title}</h2>
      </div>
      {sub && <p className="max-w-md text-muted md:justify-self-end md:text-right">{sub}</p>}
    </div>
  );
}

export function HomeClient({
  site,
  copy,
  chapters,
  projects,
  skills,
  certifications,
  featuredProject,
}: Props) {
  const ordered = featuredProject
    ? [featuredProject, ...projects.filter((p) => p.name !== featuredProject.name)]
    : projects;

  const intro =
    "Graduate IT professional — full-stack apps, ServiceNow workflows and AI agents. " +
    "This is the route that got me here.";

  return (
    <div className="-mt-24 mx-[calc(50%-50vw)]">
      <JourneyScroll site={site} chapters={chapters} intro={intro} badge={copy.heroBadge} />

      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <section id="work" className="scroll-mt-24 pt-28 md:pt-40">
          <SectionHead
            kicker="Selected work"
            title={copy.projectsTitle}
            sub={copy.projectsSubtitle}
          />
          <ol className="border-t border-white/10">
            {ordered.map((p, i) => {
              const featured = p.name === featuredProject?.name;
              const Row = (
                <div className="grid grid-cols-[2.5rem_1fr] items-baseline gap-x-4 gap-y-1 py-6 md:grid-cols-[3rem_1.1fr_1.4fr_10rem_1.5rem] md:gap-6 md:py-8">
                  <span className="font-mono-label text-muted">{pad(i + 1)}</span>
                  <span className="font-serif text-3xl text-paper transition-colors group-hover:text-amber md:text-4xl">
                    {p.name}
                    {featured && (
                      <span className="font-mono-label ml-3 align-middle text-amber">Featured</span>
                    )}
                  </span>
                  <span className="col-start-2 text-paper/70 md:col-start-auto">{p.desc}</span>
                  <span className="font-mono-label col-start-2 text-muted md:col-start-auto md:text-right">
                    {p.stack}
                  </span>
                  <span className="hidden text-right text-muted transition-transform group-hover:translate-x-1 group-hover:text-amber md:block">
                    {p.url ? "↗" : ""}
                  </span>
                </div>
              );
              return (
                <motion.li
                  key={p.name}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.5, delay: 0.04 * i }}
                  className="group border-b border-white/10"
                >
                  {p.url ? (
                    <a href={p.url} target="_blank" rel="noopener noreferrer" className="block">
                      {Row}
                    </a>
                  ) : (
                    Row
                  )}
                </motion.li>
              );
            })}
          </ol>
        </section>

        <section id="toolkit" className="scroll-mt-24 pt-28 md:pt-40">
          <SectionHead
            kicker="Toolkit"
            title="What I reach for"
            sub={copy.currentlyLine}
          />
          <div className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
            {skills.map((g) => (
              <div key={g.group} className="bg-night p-6">
                <p className="font-mono-label text-muted">{g.group}</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {g.items.map((item) => (
                    <li
                      key={item}
                      className="rounded-full border border-white/12 px-3 py-1 text-sm text-paper/85"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="bg-night p-6">
              <p className="font-mono-label text-muted">{copy.certsTitle}</p>
              <ul className="mt-4 space-y-2 text-sm text-paper/85">
                {certifications.map((c) => (
                  <li key={c} className="flex gap-2">
                    <span className="text-amber">✓</span>
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3">
            <Link href="/resume" className="font-mono-label text-paper hover:text-amber">
              Full résumé →
            </Link>
            <Link href="/journal" className="font-mono-label text-paper hover:text-amber">
              Journal →
            </Link>
            <a href={site.github} target="_blank" rel="noopener noreferrer" className="font-mono-label text-paper hover:text-amber">
              GitHub ↗
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
