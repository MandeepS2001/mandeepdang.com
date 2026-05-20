import type { SiteInfo } from "@/lib/types";

const marqueeText =
  " INDIA → TRINIDAD → AUSTRALIA · FULL STACK · SERVICENOW · AI · ";

export function Footer({ site }: { site: SiteInfo }) {
  return (
    <footer className="mt-24 border-t-4 border-ink bg-ink px-4 py-12 pb-[max(3rem,env(safe-area-inset-bottom))] text-cream sm:px-6 md:px-8">
      <div className="overflow-hidden border-y-2 border-cream/20 py-3">
        <div className="flex whitespace-nowrap">
          <div className="marquee-track flex shrink-0">
            {[0, 1].map((i) => (
              <span
                key={i}
                className="font-display px-4 text-lg font-extrabold uppercase tracking-widest text-coral md:text-xl"
              >
                {marqueeText.repeat(4)}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto mt-10 flex max-w-6xl flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-display text-3xl font-extrabold md:text-4xl">
            Let&apos;s build something weird.
          </p>
          <p className="mt-2 text-cream/70">{site.tagline}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a
            href={`mailto:${site.email}`}
            className="sticker rounded-xl bg-coral px-5 py-2 font-bold text-ink transition hover:-translate-y-1"
          >
            Email me
          </a>
          <a
            href="/feed.xml"
            className="sticker rounded-xl bg-white px-5 py-2 font-bold text-ink transition hover:-translate-y-1 dark:bg-cream/10"
          >
            RSS / Journal
          </a>
          <a
            href={site.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="sticker rounded-xl bg-lemon px-5 py-2 font-bold text-ink transition hover:-translate-y-1"
          >
            LinkedIn
          </a>
          <a
            href={site.github}
            target="_blank"
            rel="noopener noreferrer"
            className="sticker rounded-xl bg-mint px-5 py-2 font-bold text-ink transition hover:-translate-y-1"
          >
            GitHub
          </a>
        </div>
      </div>

      <p className="mx-auto mt-10 max-w-6xl text-center text-sm text-cream/50">
        © {new Date().getFullYear()} {site.name} · Made with too much coffee in Melbourne
      </p>
    </footer>
  );
}
