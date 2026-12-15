"use client";

import Link from "next/link";
import QRCode from "react-qr-code";
import { motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { Cosmos } from "@/components/Cosmos";

export type TapSitePayload = {
  name: string;
  tagline: string;
  location: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  instagram: string;
};

type TapLink =
  | { kind: "portfolio" | "http"; href: string; label: string; sub: string; icon: string }
  | { kind: "email" | "phone"; href: string; copyText: string; label: string; sub: string; icon: string };

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* continue */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    ta.style.top = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

const rowBase =
  "group relative flex w-full items-center gap-4 rounded-2xl border border-white/10 bg-night/60 px-4 py-3.5 text-left backdrop-blur-sm outline-none transition hover:border-amber/50 focus-visible:ring-2 focus-visible:ring-amber/60 touch-manipulation [-webkit-tap-highlight-color:transparent]";

function QrPanel({ title, description, value }: { title: string; description: string; value: string }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-white/10 bg-panel/60 p-4">
      <p className="font-mono-label text-amber">{title}</p>
      <p className="mt-1 max-w-[14rem] text-center text-xs leading-snug text-paper/65">{description}</p>
      <div className="mt-3 rounded-lg bg-paper p-2.5">
        <QRCode value={value} size={168} level="M" bgColor="#ece8df" fgColor="#070b16" className="h-auto max-h-[min(46vw,200px)] w-auto max-w-full" />
      </div>
    </div>
  );
}

function CopyButton({ copyText, copied, onCopied, ariaLabel }: { copyText: string; copied: boolean; onCopied: () => void; ariaLabel: string }) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onClick={async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (await copyToClipboard(copyText)) onCopied();
      }}
      className={`font-mono-label relative z-10 shrink-0 rounded-full border px-3 py-1.5 transition touch-manipulation ${
        copied ? "border-emerald-400/60 text-emerald-300" : "border-white/15 text-paper/70 hover:border-amber hover:text-amber"
      }`}
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

function Icon({ name }: { name: string }) {
  const paths: Record<string, string> = {
    globe: "M12 3a9 9 0 100 18 9 9 0 000-18zm0 0c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9m0-18C9.5 5.6 8.2 8.6 8.2 12s1.3 6.4 3.8 9M3.5 9h17M3.5 15h17",
    linkedin: "M5 9h3v10H5zM6.5 4.5a1.75 1.75 0 110 3.5 1.75 1.75 0 010-3.5zM11 9h3v1.5c.6-1 1.8-1.8 3.4-1.8 2.6 0 3.6 1.7 3.6 4.4V19h-3v-5.3c0-1.3-.4-2.3-1.7-2.3s-2.3 1-2.3 2.4V19h-3z",
    instagram: "M7 3h10a4 4 0 014 4v10a4 4 0 01-4 4H7a4 4 0 01-4-4V7a4 4 0 014-4zm5 5a4 4 0 100 8 4 4 0 000-8zm5.5-1.5h.01",
    github: "M12 3a9 9 0 00-2.85 17.54c.45.08.62-.2.62-.44v-1.6c-2.5.55-3.03-1.06-3.03-1.06-.41-1.04-1-1.32-1-1.32-.82-.56.06-.55.06-.55.9.06 1.38.93 1.38.93.8 1.38 2.1.98 2.62.75.08-.58.31-.98.57-1.2-2-.23-4.1-1-4.1-4.45 0-.98.35-1.79.93-2.42-.1-.23-.4-1.14.08-2.38 0 0 .76-.24 2.48.93a8.6 8.6 0 014.5 0c1.72-1.17 2.48-.93 2.48-.93.49 1.24.18 2.15.09 2.38.58.63.92 1.44.92 2.42 0 3.46-2.1 4.22-4.11 4.44.32.28.61.83.61 1.67v2.48c0 .24.16.53.62.44A9 9 0 0012 3z",
    mail: "M4 6h16v12H4zM4 7l8 6 8-6",
    phone: "M7 3h4l1.5 5-2.5 1.5a11 11 0 005.5 5.5L17 12.5l5 1.5v4a2 2 0 01-2 2A17 17 0 015 5a2 2 0 012-2z",
    user: "M12 12a4 4 0 100-8 4 4 0 000 8zm-7 9a7 7 0 0114 0",
  };
  const filled = name === "linkedin" || name === "github";
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-panel text-paper/80 transition group-hover:border-amber/40 group-hover:text-amber" aria-hidden>
      <svg width="20" height="20" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke={filled ? "none" : "currentColor"} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d={paths[name]} />
      </svg>
    </span>
  );
}

export function TapClient({
  site,
  portfolioUrl,
  portfolioHost,
  tapPageUrl,
  contextLabel,
}: {
  site: TapSitePayload;
  portfolioUrl: string;
  portfolioHost: string;
  tapPageUrl: string;
  contextLabel: string | null;
}) {
  const telDigits = site.phone.replace(/\s/g, "");
  const [copied, setCopied] = useState<"email" | "phone" | null>(null);
  const [qrOpen, setQrOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flashCopied = useCallback((which: "email" | "phone") => {
    setCopied(which);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(null), 2200);
  }, []);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const links: TapLink[] = [
    { kind: "portfolio", href: "/", label: "Portfolio", sub: portfolioHost, icon: "globe" },
    { kind: "http", href: site.linkedin, label: "LinkedIn", sub: "Work history & recommendations", icon: "linkedin" },
    { kind: "http", href: site.instagram, label: "Instagram", sub: "@mandeep_sd", icon: "instagram" },
    { kind: "http", href: site.github, label: "GitHub", sub: "Code & side projects", icon: "github" },
    { kind: "email", href: `mailto:${site.email}`, copyText: site.email, label: "Email", sub: site.email, icon: "mail" },
    { kind: "phone", href: `tel:${telDigits}`, copyText: site.phone, label: "Call or text", sub: site.phone, icon: "phone" },
  ];

  const enter = (i: number) =>
    reduceMotion
      ? {}
      : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.15 + i * 0.05, duration: 0.4 } };

  return (
    <div className="relative min-h-[100dvh] px-4 pb-[max(4rem,env(safe-area-inset-bottom))] pt-[max(2.5rem,env(safe-area-inset-top))] sm:px-6">
      <Cosmos />
      <div className="relative mx-auto w-full max-w-md">
        {contextLabel ? (
          <p className="mb-5 rounded-full border border-amber/40 bg-amber/10 px-4 py-2 text-center text-sm text-paper" role="status">
            <span className="font-mono-label mr-2 text-amber">Met at</span>
            {contextLabel}
          </p>
        ) : null}

        {/* Boarding pass */}
        <motion.section
          {...(reduceMotion ? {} : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5 } })}
          className="relative overflow-hidden rounded-2xl border border-white/10 bg-night/70 backdrop-blur-sm"
          aria-label="Contact card"
        >
          <div className="flex items-center justify-between border-b border-dashed border-white/15 px-5 py-3">
            <span className="font-mono-label text-amber">Boarding pass · NFC</span>
            <span className="font-mono-label text-muted">Seat 1A</span>
          </div>
          <div className="px-5 pb-5 pt-6">
            <p className="font-mono-label text-muted">Passenger</p>
            <h1 className="font-serif mt-1 text-5xl leading-none text-paper">{site.name}</h1>
            <p className="mt-3 text-paper/75">{site.tagline}</p>
            <div className="mt-6 grid grid-cols-[auto_1fr_auto_1fr_auto] items-center gap-2 font-mono">
              <div>
                <p className="text-2xl text-paper">DEL</p>
                <p className="font-mono-label text-muted">India</p>
              </div>
              <span className="h-px bg-gradient-to-r from-white/10 via-amber/60 to-white/10" />
              <div className="text-center">
                <p className="text-2xl text-paper">POS</p>
                <p className="font-mono-label text-muted">Trinidad</p>
              </div>
              <span className="h-px bg-gradient-to-r from-white/10 via-amber/60 to-white/10" />
              <div className="text-right">
                <p className="text-2xl text-amber">MEL</p>
                <p className="font-mono-label text-muted">Now</p>
              </div>
            </div>
            <p className="font-mono-label mt-5 text-muted">{site.location}</p>
          </div>
          {/* tear notches */}
          <span className="absolute -left-3 top-[3.05rem] h-6 w-6 rounded-full border border-white/10 bg-[#060914]" aria-hidden />
          <span className="absolute -right-3 top-[3.05rem] h-6 w-6 rounded-full border border-white/10 bg-[#060914]" aria-hidden />
        </motion.section>

        <ul className="mt-6 flex flex-col gap-2.5">
          {links.map((item, i) => {
            const body = (
              <>
                <Icon name={item.icon} />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-paper">{item.label}</span>
                  <span className="mt-0.5 block truncate text-sm text-muted">{item.sub}</span>
                </span>
              </>
            );
            const arrow = <span className="text-paper/40 transition group-hover:translate-x-0.5 group-hover:text-amber" aria-hidden>→</span>;
            return (
              <motion.li key={item.label} {...enter(i)}>
                {item.kind === "portfolio" ? (
                  <Link href={item.href} className={rowBase}>{body}{arrow}</Link>
                ) : item.kind === "http" ? (
                  <a href={item.href} target="_blank" rel="noopener noreferrer" className={rowBase}>{body}<span className="text-paper/40 group-hover:text-amber" aria-hidden>↗</span></a>
                ) : "copyText" in item ? (
                  <div className={`${rowBase} pr-3`}>
                    <a href={item.href} className="flex min-w-0 flex-1 items-center gap-4 after:absolute after:inset-0 after:content-['']">{body}</a>
                    <CopyButton
                      copyText={item.copyText}
                      copied={copied === item.kind}
                      onCopied={() => flashCopied(item.kind)}
                      ariaLabel={`Copy ${item.kind === "email" ? "email address" : "phone number"} ${item.copyText}`}
                    />
                  </div>
                ) : null}
              </motion.li>
            );
          })}
        </ul>

        <a
          href={`${portfolioUrl}/tap/vcard`}
          download="mandeep-dang.vcf"
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-amber px-5 py-3.5 font-medium text-night transition hover:bg-ember"
        >
          Save my contact
          <span className="font-mono-label opacity-70">.vcf</span>
        </a>

        <section className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-night/60 backdrop-blur-sm">
          <button
            type="button"
            id="tap-qr-heading"
            onClick={() => setQrOpen((o) => !o)}
            aria-expanded={qrOpen}
            aria-controls="tap-qr-panel"
            className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber/60 touch-manipulation"
          >
            <span>
              <span className="block font-medium text-paper">Share with QR</span>
              <span className="mt-0.5 block text-sm text-muted">
                {qrOpen ? "Hide the codes" : "Let someone scan this from your screen"}
              </span>
            </span>
            <span className={`text-paper/60 transition-transform duration-200 ${qrOpen ? "rotate-180" : ""}`} aria-hidden>
              ⌄
            </span>
          </button>
          <motion.div
            id="tap-qr-panel"
            role="region"
            aria-labelledby="tap-qr-heading"
            initial={false}
            animate={{ maxHeight: qrOpen ? 1200 : 0, opacity: qrOpen ? 1 : 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.35, ease: [0.4, 0, 0.2, 1] }}
            className={`overflow-hidden ${qrOpen ? "" : "pointer-events-none"}`}
          >
            <div className="grid grid-cols-1 gap-3 border-t border-white/10 p-4 sm:grid-cols-2">
              <QrPanel title="Portfolio" description="The journey, projects and résumé." value={portfolioUrl} />
              <QrPanel title="This card" description="These links and the contact download." value={tapPageUrl} />
            </div>
          </motion.div>
        </section>

        <p className="font-mono-label mt-10 text-center text-muted">
          Tapped into {portfolioHost} · safe travels
        </p>
      </div>
    </div>
  );
}
