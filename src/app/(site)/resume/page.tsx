import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { PrintButton } from "@/components/PrintButton";
import { getContent } from "@/lib/content.server";

export const metadata: Metadata = {
  title: "Résumé",
  description:
    "Mandeep Dang's experience, education, projects and skills: full-stack development, ServiceNow, cloud and AI. Monash MSc IT, Melbourne.",
  alternates: { canonical: "/resume" },
};

function Block({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-6 border-t border-white/10 py-12 md:grid-cols-[14rem_1fr] md:gap-10">
      <h2 className="font-mono-label pt-2 text-amber">{label}</h2>
      <div>{children}</div>
    </section>
  );
}

export default function ResumePage() {
  const { experience, education, projects, skills, certifications, site } = getContent();
  return (
    <>
      <PageHeader title="Résumé" subtitle="The professional cut" />

      <div className="print-only mb-8">
        <h1 className="font-serif text-5xl text-paper">{site.name}</h1>
        <p className="mt-2 text-paper/80">
          {site.email} · {site.phone} · {site.location}
        </p>
        <p className="text-paper/80">
          {site.linkedin.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")} ·{" "}
          {site.github.replace(/^https?:\/\//, "")} · mandeepdang.com
        </p>
      </div>

      <div className="mb-14 flex flex-wrap items-center gap-x-8 gap-y-3 text-paper/80 print:hidden">
        <a
          href={`mailto:${site.email}?subject=Let's connect`}
          className="rounded-full bg-amber px-6 py-3 font-medium text-night transition hover:bg-[#ffbf63]"
        >
          Get in touch →
        </a>
        <PrintButton />
        <span className="font-mono-label">{site.location}</span>
        <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="font-mono-label hover:text-amber">
          {site.phone}
        </a>
      </div>

      <Block label="Experience">
        <div className="space-y-12">
          {experience.map((job) => (
            <article key={`${job.company}-${job.role}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <h3 className="font-serif text-3xl text-paper md:text-4xl">{job.role}</h3>
                <span className="font-mono-label text-muted">{job.period}</span>
              </div>
              <p className="mt-1 text-amber">
                {job.company} <span className="text-muted">· {job.location}</span>
              </p>
              <ul className="mt-4 space-y-2 text-paper/80">
                {job.highlights.map((h) => (
                  <li key={h} className="flex gap-3">
                    <span className="mt-[0.7em] h-px w-3 shrink-0 bg-white/30" />
                    {h}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Block>

      <Block label="Education">
        <div className="space-y-8">
          {education.map((edu) => (
            <article key={edu.school}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <h3 className="font-serif text-2xl text-paper md:text-3xl">{edu.degree}</h3>
                <span className="font-mono-label text-muted">{edu.year}</span>
              </div>
              <p className="mt-1 text-paper/70">
                {edu.school} <span className="text-muted">· {edu.location}</span>
              </p>
              {edu.note && <p className="mt-1 text-sm italic text-amber">{edu.note}</p>}
            </article>
          ))}
        </div>
      </Block>

      <Block label="Skills">
        <dl className="grid gap-6 sm:grid-cols-2">
          {skills.map((group) => (
            <div key={group.group}>
              <dt className="font-mono-label text-muted">{group.group}</dt>
              <dd className="mt-2 text-paper/85">{group.items.join(" · ")}</dd>
            </div>
          ))}
        </dl>
      </Block>

      <Block label="Projects">
        <ul className="divide-y divide-white/10">
          {projects.map((p) => (
            <li key={p.name} className="grid gap-1 py-4 first:pt-0 sm:grid-cols-[12rem_1fr] sm:gap-6">
              <span className="font-serif text-2xl text-paper">
                {p.url ? (
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className="hover:text-amber">
                    {p.name} ↗
                  </a>
                ) : (
                  p.name
                )}
              </span>
              <span className="text-paper/75">
                {p.desc} <span className="font-mono-label ml-1 text-muted">{p.stack}</span>
              </span>
            </li>
          ))}
        </ul>
      </Block>

      <Block label="Certifications">
        <ul className="space-y-2 text-paper/85">
          {certifications.map((c) => (
            <li key={c} className="flex gap-3">
              <span className="text-amber">✓</span> {c}
            </li>
          ))}
        </ul>
      </Block>

      <p className="border-t border-white/10 pt-10 text-muted print:hidden">
        Prefer the story version?{" "}
        <Link href="/#story" className="text-paper underline decoration-amber underline-offset-4 hover:text-amber">
          Follow the route on the globe
        </Link>
      </p>
    </>
  );
}
