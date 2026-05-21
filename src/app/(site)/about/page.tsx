import { PageHeader } from "@/components/PageHeader";
import { FunMetrics } from "@/components/FunMetrics";
import { JourneyMap } from "@/components/JourneyMap";
import { getContent } from "@/lib/content.server";

export default function AboutPage() {
  const { site, copy, metrics, journey, pillars } = getContent();
  return (
    <>
      <PageHeader
        title="About me"
        subtitle={copy.aboutIntroTitle}
        accent="bg-lemon"
      />

      <div className="sticker mb-16 rounded-3xl bg-white p-8 text-ink-fixed md:p-12 dark:border-cream/25 dark:bg-zinc-900 dark:text-zinc-100">
        <p className="text-xl leading-relaxed md:text-2xl">{copy.aboutParagraph1}</p>
        <p className="mt-6 text-lg leading-relaxed opacity-80">{copy.aboutParagraph2}</p>
      </div>

      <FunMetrics
        title="Life in numbers (unaudited)"
        subtitle="Same energy as the homepage stats — curated chaos."
        metrics={metrics}
      />

      <h2 className="font-display mb-8 text-4xl font-extrabold md:text-5xl">
        {copy.aboutJourneyTitle}
      </h2>
      <JourneyMap journey={journey} />

      <div className="mt-20 grid gap-6 md:grid-cols-3">
        {pillars.map((card) => (
          <article
            key={card.title}
            className={`sticker rounded-3xl p-6 ${card.color} ${
              card.color.includes("magenta") ? "text-white" : "text-ink-fixed"
            }`}
          >
            <span className="text-4xl">{card.emoji}</span>
            <h3 className="font-display mt-4 text-2xl font-extrabold">
              {card.title}
            </h3>
            <p className="mt-2 leading-relaxed">{card.text}</p>
          </article>
        ))}
      </div>

      <aside className="sticker mt-16 rounded-3xl bg-magenta p-8 text-white md:p-10">
        <p className="font-display text-2xl font-extrabold md:text-3xl">
          Want to chat?
        </p>
        <p className="mt-2 opacity-90">
          I&apos;m based in {site.location}. Drop a line — I reply to humans,
          not bots (usually).
        </p>
        <a
          href={`mailto:${site.email}`}
          className="mt-6 inline-block rounded-xl border-4 border-white bg-white px-6 py-3 font-bold text-magenta transition hover:-translate-y-1"
        >
          {site.email}
        </a>
      </aside>
    </>
  );
}
