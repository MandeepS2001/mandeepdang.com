import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { getContent } from "@/lib/content.server";

export default function ResumePage() {
  const { experience, education, projects, skills, certifications, site } =
    getContent();
  return (
    <>
      <PageHeader
        title="Resume"
        subtitle="Professional mode"
        accent="bg-mint"
      />

      <div className="mb-12 flex flex-wrap gap-4">
        <a
          href={`mailto:${site.email}?subject=Let's connect`}
          className="sticker rounded-xl bg-coral px-6 py-3 font-bold transition hover:-translate-y-1"
        >
          Hire me / Say hi
        </a>
        <span className="flex items-center gap-2 rounded-xl border-4 border-ink px-4 py-2 font-medium">
          📍 {site.location}
        </span>
        <span className="flex min-w-0 max-w-full items-center gap-2 break-words rounded-xl border-4 border-ink px-4 py-2 font-medium">
          📞 {site.phone}
        </span>
      </div>

      <section className="mb-16">
        <h2 className="font-display text-3xl font-extrabold">Experience</h2>
        <div className="mt-6 flex flex-col gap-6">
          {experience.map((job) => (
            <article
              key={`${job.company}-${job.role}`}
              className="sticker rounded-3xl bg-white p-6 text-ink-fixed md:p-8 dark:border-cream/25 dark:bg-zinc-900 dark:text-zinc-100"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h3 className="font-display text-2xl font-extrabold">
                    {job.role}
                  </h3>
                  <p className="font-bold text-magenta">
                    {job.company} · {job.location}
                  </p>
                </div>
                <span className="rounded-xl border-4 border-ink bg-lemon px-3 py-1 text-sm font-bold">
                  {job.period}
                </span>
              </div>
              <ul className="mt-4 list-inside list-disc space-y-2 opacity-90">
                {job.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="mb-16">
        <h2 className="font-display text-3xl font-extrabold">Education</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {education.map((edu) => (
            <article
              key={edu.school}
              className="sticker rounded-3xl bg-sky p-6"
            >
              <span className="text-3xl">{edu.badge}</span>
              <h3 className="font-display mt-2 text-xl font-extrabold">
                {edu.school}
              </h3>
              <p className="mt-1 font-medium">{edu.degree}</p>
              <p className="text-sm opacity-70">
                {edu.location} · {edu.year}
              </p>
              {edu.note && (
                <p className="mt-2 text-sm font-bold">{edu.note}</p>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className="mb-16">
        <h2 className="font-display text-3xl font-extrabold">Skills</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {skills.map((group) => (
            <div
              key={group.group}
              className="rounded-2xl border-4 border-ink p-5"
            >
              <h3 className="font-bold text-magenta">{group.group}</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-lg bg-lemon/80 px-2 py-1 text-sm font-medium"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-16">
        <h2 className="font-display text-3xl font-extrabold">Projects</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {projects.map((p) => (
            <article
              key={p.name}
              className={`sticker rounded-2xl p-5 ${p.color}`}
            >
              <h3 className="font-display text-xl font-extrabold">{p.name}</h3>
              <p className="text-sm font-bold opacity-70">{p.stack}</p>
              <p className="mt-2">{p.desc}</p>
              {p.url && (
                <a
                  href={p.url}
                  className="mt-2 inline-block font-bold underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Live demo →
                </a>
              )}
            </article>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-display text-3xl font-extrabold">Certifications</h2>
        <ul className="mt-4 flex flex-col gap-2">
          {certifications.map((c) => (
            <li key={c} className="flex items-center gap-2 font-medium">
              <span className="text-coral">★</span> {c}
            </li>
          ))}
        </ul>
      </section>

      <p className="mt-12 text-center opacity-60">
        Want the playful version?{" "}
        <Link href="/about" className="font-bold text-magenta underline">
          Read my story
        </Link>
      </p>
    </>
  );
}
