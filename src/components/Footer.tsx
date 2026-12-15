"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { SiteInfo } from "@/lib/types";

function MelbourneTime() {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-AU", {
      timeZone: "Australia/Melbourne",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);
  return <span suppressHydrationWarning>{now ?? "--:--"}</span>;
}

export function Footer({ site }: { site: SiteInfo }) {
  const elsewhere = [
    { href: site.linkedin, label: "LinkedIn" },
    { href: site.github, label: "GitHub" },
    ...(site.instagram ? [{ href: site.instagram, label: "Instagram" }] : []),
    { href: "/feed.xml", label: "RSS" },
  ];
  const around = [
    { href: "/journal", label: "Journal" },
    { href: "/guestbook", label: "Guestbook" },
    { href: "/games", label: "Games" },
    { href: "/resume", label: "Résumé" },
  ];

  return (
    <footer className="mt-32 border-t border-white/10 px-5 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-20 sm:px-8 lg:px-14">
      <div className="mx-auto grid max-w-[90rem] gap-14 md:grid-cols-[1.6fr_1fr_1fr]">
        <div>
          <p className="font-mono-label text-muted">Get in touch</p>
          <a
            href={`mailto:${site.email}`}
            className="font-serif mt-4 block text-4xl leading-tight text-paper transition-colors hover:text-amber sm:text-5xl md:text-6xl"
          >
            {site.email}
          </a>
          <p className="font-mono-label mt-6 text-muted">
            {site.location} · <MelbourneTime /> local
          </p>
        </div>
        <div>
          <p className="font-mono-label text-muted">Elsewhere</p>
          <ul className="mt-4 space-y-2">
            {elsewhere.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  target={l.href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  className="text-paper/80 hover:text-amber"
                >
                  {l.label} {l.href.startsWith("http") && "↗"}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-mono-label text-muted">Around here</p>
          <ul className="mt-4 space-y-2">
            {around.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="text-paper/80 hover:text-amber">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="font-mono-label mx-auto mt-20 flex max-w-[90rem] flex-wrap justify-between gap-4 border-t border-white/10 pt-6 text-muted">
        <span>© {new Date().getFullYear()} {site.name}</span>
        <span>India → Trinidad & Tobago → Australia</span>
      </div>
    </footer>
  );
}
