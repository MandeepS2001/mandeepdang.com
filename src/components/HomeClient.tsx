"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import type { NowSection, Place, Project, SiteCopy, SiteInfo, SkillGroup } from "@/lib/types";
import type { Chapter } from "@/lib/journey";
import { JourneyScroll } from "./journey/JourneyScroll";
import { ContactForm } from "./ContactForm";

type Props = {
  site: SiteInfo;
  copy: SiteCopy;
  chapters: Chapter[];
  places: Place[];
  now?: NowSection;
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

function hostOf(url?: string) {
  if (!url) return "private build";
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function ShowcaseCard({
  project: p,
  index,
  featured,
}: {
  project: Project;
  index: number;
  featured: boolean;
}) {
  const body = (
    <>
      <div className="overflow-hidden rounded-xl border border-white/10 bg-panel shadow-[0_30px_80px_-30px_rgb(0_0_0/0.8)] transition-colors duration-300 group-hover:border-amber/40">
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="font-mono-label ml-3 truncate normal-case tracking-normal text-muted">
            {hostOf(p.url)}
          </span>
        </div>
        <div className="relative aspect-[16/10] overflow-hidden">
          <Image
            src={p.image!}
            alt={`Screenshot of ${p.name}`}
            fill
            sizes={featured ? "(min-width: 1152px) 1100px, 100vw" : "(min-width: 768px) 560px, 100vw"}
            className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        </div>
      </div>
      <div className="mt-6 grid grid-cols-[2.5rem_1fr] gap-x-4">
        <span className="font-mono-label pt-3 text-muted">{pad(index)}</span>
        <div>
          <h3 className="font-serif text-3xl text-paper transition-colors group-hover:text-amber md:text-4xl">
            {p.name}
            {p.url && <span className="ml-2 text-xl text-muted group-hover:text-amber">↗</span>}
            {featured && <span className="font-mono-label ml-3 align-middle text-amber">Featured</span>}
          </h3>
          <p className="mt-2 max-w-xl leading-relaxed text-paper/75">{p.desc}</p>
          <p className="font-mono-label mt-3 text-muted">{p.stack}</p>
        </div>
      </div>
    </>
  );
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={`group ${featured ? "md:col-span-2" : ""}`}
    >
      {p.url ? (
        <a href={p.url} target="_blank" rel="noopener noreferrer" className="block">
          {body}
        </a>
      ) : (
        body
      )}
    </motion.article>
  );
}

export function HomeClient({
  site,
  copy,
  chapters,
  places,
  now,
  projects,
  skills,
  certifications,
  featuredProject,
}: Props) {
  const ordered = featuredProject
    ? [featuredProject, ...projects.filter((p) => p.name !== featuredProject.name)]
    : projects;
  const showcase = ordered.filter((p) => p.image);
  const rest = ordered.filter((p) => !p.image);

  const intro =
    "Graduate IT professional — full-stack apps, ServiceNow workflows and AI agents. " +
    "This is the route that got me here.";

  return (
    <div className="-mt-24 mx-[calc(50%-50vw)]">
      <JourneyScroll site={site} chapters={chapters} places={places} intro={intro} badge={copy.heroBadge} />

      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {now && now.items.length > 0 && (
          <section id="now" className="scroll-mt-24 pt-28 md:pt-40">
            <SectionHead kicker="Now" title="What I'm working on" sub={now.updated ? `Updated ${now.updated}` : undefined} />
            <div className="grid gap-6 md:grid-cols-2">
              {now.items.map((item, i) => {
                const inner = (
                  <>
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-mono-label flex items-center gap-2 text-amber">
                        <span className="relative flex h-2 w-2">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber opacity-50" />
                          <span className="relative inline-flex h-2 w-2 rounded-full bg-amber" />
                        </span>
                        {item.status ?? "Now"}
                      </span>
                      {item.url && (
                        <span className="font-mono-label text-muted transition-colors group-hover:text-amber">
                          Visit ↗
                        </span>
                      )}
                    </div>
                    <h3 className="font-serif mt-6 text-4xl text-paper transition-colors group-hover:text-amber md:text-5xl">
                      {item.title}
                    </h3>
                    <p className="mt-3 leading-relaxed text-paper/75">{item.text}</p>
                  </>
                );
                const cls =
                  "group block h-full rounded-2xl border border-white/10 bg-night/60 p-7 backdrop-blur-sm transition-colors hover:border-amber/40 md:p-9";
                return (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{ duration: 0.6, delay: i * 0.08 }}
                  >
                    {item.url ? (
                      <a href={item.url} target="_blank" rel="noopener noreferrer" className={cls}>
                        {inner}
                      </a>
                    ) : (
                      <div className={cls}>{inner}</div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </section>
        )}

        <section id="work" className="scroll-mt-24 pt-28 md:pt-40">
          <SectionHead
            kicker="Selected work"
            title={copy.projectsTitle}
            sub={copy.projectsSubtitle}
          />

          <div className="grid gap-x-8 gap-y-16 md:grid-cols-2">
            {showcase.map((p, i) => (
              <ShowcaseCard
                key={p.name}
                project={p}
                index={i + 1}
                featured={p.name === featuredProject?.name}
              />
            ))}
          </div>

          {rest.length > 0 && (
            <>
              <p className="font-mono-label mb-2 mt-24 text-muted">More builds</p>
              <ol className="border-t border-white/10">
                {rest.map((p, i) => {
                  const Row = (
                    <div className="grid grid-cols-[2.5rem_1fr] items-baseline gap-x-4 gap-y-1 py-6 md:grid-cols-[3rem_1.1fr_1.4fr_10rem_1.5rem] md:gap-6">
                      <span className="font-mono-label text-muted">{pad(showcase.length + i + 1)}</span>
                      <span className="font-serif text-3xl text-paper transition-colors group-hover:text-amber">
                        {p.name}
                      </span>
                      <span className="col-start-2 text-paper/70 md:col-start-auto">{p.desc}</span>
                      <span className="font-mono-label col-start-2 text-muted md:col-start-auto md:text-right">
                        {p.stack}
                      </span>
                      <span className="hidden text-right text-muted group-hover:text-amber md:block">
                        {p.url ? "↗" : ""}
                      </span>
                    </div>
                  );
                  return (
                    <li key={p.name} className="group border-b border-white/10">
                      {p.url ? (
                        <a href={p.url} target="_blank" rel="noopener noreferrer" className="block">
                          {Row}
                        </a>
                      ) : (
                        Row
                      )}
                    </li>
                  );
                })}
              </ol>
            </>
          )}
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
            <Link href="/games" className="font-mono-label text-paper hover:text-amber">
              Games →
            </Link>
            <a href={site.github} target="_blank" rel="noopener noreferrer" className="font-mono-label text-paper hover:text-amber">
              GitHub ↗
            </a>
          </div>
        </section>

        <section id="contact" className="scroll-mt-24 pt-28 md:pt-40">
          <div className="grid gap-12 md:grid-cols-[1fr_1.35fr] md:gap-16">
            <div>
              <p className="font-mono-label text-amber">Contact</p>
              <h2 className="font-serif mt-3 text-5xl leading-[0.95] text-paper md:text-6xl">
                Let&apos;s build <em className="text-amber">something</em>.
              </h2>
              <p className="mt-5 max-w-sm leading-relaxed text-paper/75">
                A role, a project, or a question about something here. Send a note and it lands
                straight in my inbox.
              </p>
              <dl className="mt-8 space-y-4">
                <div>
                  <dt className="font-mono-label text-muted">Based in</dt>
                  <dd className="mt-1 text-paper/85">{site.location}</dd>
                </div>
                <div>
                  <dt className="font-mono-label text-muted">Elsewhere</dt>
                  <dd className="mt-1 flex gap-4 text-paper/85">
                    <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-amber">
                      LinkedIn ↗
                    </a>
                    <a href={site.github} target="_blank" rel="noopener noreferrer" className="hover:text-amber">
                      GitHub ↗
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
            <ContactForm email={site.email} />
          </div>
        </section>
      </div>
    </div>
  );
}
