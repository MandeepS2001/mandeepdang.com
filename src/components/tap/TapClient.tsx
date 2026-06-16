"use client";

import Link from "next/link";
import QRCode from "react-qr-code";
import { motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { ThemeToggle } from "@/components/ThemeProvider";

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
  | {
      kind: "portfolio";
      href: string;
      label: string;
      sub: string;
      emoji: string;
      className: string;
    }
  | {
      kind: "http";
      href: string;
      label: string;
      sub: string;
      emoji: string;
      className: string;
    }
  | {
      kind: "email";
      href: string;
      copyText: string;
      label: string;
      sub: string;
      emoji: string;
      className: string;
    }
  | {
      kind: "phone";
      href: string;
      copyText: string;
      label: string;
      sub: string;
      emoji: string;
      className: string;
    };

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

const cardBase =
  "relative flex min-h-[3.75rem] w-full max-w-full overflow-hidden rounded-3xl border-4 border-ink text-left shadow-[8px_8px_0_0_#0f0f1a] outline-none transition-[transform,box-shadow] [-webkit-tap-highlight-color:transparent] motion-safe:active:scale-[0.99] motion-safe:hover:-translate-y-0.5 motion-safe:hover:shadow-[10px_10px_0_0_#0f0f1a] focus-visible:ring-4 focus-visible:ring-magenta/50 focus-visible:ring-offset-2 focus-visible:ring-offset-cream dark:shadow-[8px_8px_0_0_rgba(0,0,0,0.35)] dark:focus-visible:ring-offset-[#13131a] dark:motion-safe:hover:shadow-[10px_10px_0_0_rgba(0,0,0,0.45)] touch-manipulation";

function QrPanel({
  title,
  description,
  value,
}: {
  title: string;
  description: string;
  value: string;
}) {
  return (
    <div className="flex h-full flex-col items-center rounded-2xl border-2 border-ink/20 bg-cream/60 p-4 dark:border-white/15 dark:bg-black/35">
      <p className="text-center font-display text-sm font-extrabold uppercase tracking-wide text-ink-fixed dark:text-zinc-100">
        {title}
      </p>
      <p className="mt-1 max-w-[14rem] text-center text-xs leading-snug text-ink-fixed/75 dark:text-zinc-300">
        {description}
      </p>
      <div className="mt-3 flex w-full max-w-[200px] justify-center rounded-xl bg-white p-2 ring-2 ring-ink/10 dark:bg-white dark:ring-ink/20">
        <QRCode
          value={value}
          size={184}
          level="M"
          className="h-auto max-h-[min(46vw,220px)] w-auto max-w-full"
        />
      </div>
    </div>
  );
}

function CopyStrip({
  copyText,
  copied,
  onCopied,
  ariaLabel,
}: {
  copyText: string;
  copied: boolean;
  onCopied: () => void;
  ariaLabel: string;
}) {
  return (
    <div className="flex shrink-0 flex-col border-t-4 border-ink sm:w-[5.25rem] sm:border-l-4 sm:border-t-0">
      <button
        type="button"
        aria-label={ariaLabel}
        onClick={async (e) => {
          e.preventDefault();
          e.stopPropagation();
          const ok = await copyToClipboard(copyText);
          if (ok) onCopied();
        }}
        className={`flex min-h-[3.25rem] flex-1 items-center justify-center px-3 py-3 text-center font-display text-xs font-extrabold uppercase tracking-wide text-ink-fixed transition active:bg-ink/15 touch-manipulation dark:text-zinc-100 ${
          copied
            ? "bg-mint/50 hover:bg-mint/55 dark:bg-mint/25 dark:hover:bg-mint/35"
            : "bg-ink/5 hover:bg-ink/10 dark:bg-white/10 dark:hover:bg-white/15"
        }`}
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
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
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const emailTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const phoneTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flashCopied = useCallback((which: "email" | "phone") => {
    if (which === "email") {
      setCopiedEmail(true);
      if (emailTimer.current) clearTimeout(emailTimer.current);
      emailTimer.current = setTimeout(() => setCopiedEmail(false), 2200);
    } else {
      setCopiedPhone(true);
      if (phoneTimer.current) clearTimeout(phoneTimer.current);
      phoneTimer.current = setTimeout(() => setCopiedPhone(false), 2200);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (emailTimer.current) clearTimeout(emailTimer.current);
      if (phoneTimer.current) clearTimeout(phoneTimer.current);
    };
  }, []);

  const links: TapLink[] = [
    {
      kind: "portfolio",
      href: "/",
      label: "Portfolio",
      sub: portfolioHost,
      emoji: "🏠",
      className: "bg-white text-ink-fixed dark:border-white/20 dark:bg-zinc-800 dark:text-zinc-100",
    },
    {
      kind: "http",
      href: site.linkedin,
      label: "LinkedIn",
      sub: "Professional profile",
      emoji: "💼",
      className: "bg-lemon text-ink-fixed",
    },
    {
      kind: "http",
      href: site.instagram,
      label: "Instagram",
      sub: "@mandeep_sd",
      emoji: "📸",
      className: "bg-magenta text-white",
    },
    {
      kind: "http",
      href: site.github,
      label: "GitHub",
      sub: "Code & projects",
      emoji: "🐙",
      className: "bg-mint text-ink-fixed",
    },
    {
      kind: "email",
      href: `mailto:${site.email}`,
      copyText: site.email,
      label: "Email",
      sub: site.email,
      emoji: "✉️",
      className: "bg-coral text-ink-fixed",
    },
    {
      kind: "phone",
      href: `tel:${telDigits}`,
      copyText: site.phone,
      label: "Call / text",
      sub: site.phone,
      emoji: "📱",
      className: "bg-sky text-ink-fixed",
    },
  ];

  return (
    <div className="relative min-h-[100dvh] px-4 pb-[max(7rem,env(safe-area-inset-bottom))] pt-[max(3rem,env(safe-area-inset-top))] sm:px-6">
      <div className="pointer-events-none fixed right-[max(1rem,env(safe-area-inset-right))] top-[max(1rem,env(safe-area-inset-top))] z-50">
        <div className="pointer-events-auto">
          <ThemeToggle />
        </div>
      </div>

      <div className="mx-auto w-full max-w-lg">
        {contextLabel ? (
          <p
            className="rounded-2xl border-4 border-ink bg-lemon/90 px-4 py-3 text-center text-sm font-bold leading-snug text-ink-fixed shadow-[4px_4px_0_0_#0f0f1a] dark:border-white/20 dark:bg-lemon/85"
            role="status"
          >
            <span className="font-display uppercase tracking-wide text-magenta">Context · </span>
            {contextLabel}
          </p>
        ) : null}

        <p
          className={`text-center text-xs font-bold uppercase tracking-[0.2em] text-magenta ${contextLabel ? "mt-6" : ""}`}
        >
          NFC tap
        </p>
        <h1 className="font-display mt-3 text-center text-[clamp(2rem,8vw,3.25rem)] font-extrabold leading-[1.05] tracking-tight">
          {site.name}
        </h1>
        <p className="mt-2 text-center text-base font-medium opacity-85">{site.tagline}</p>
        <p className="mt-1 text-center text-sm opacity-65">{site.location}</p>

        <p className="mx-auto mt-8 max-w-md text-center text-sm leading-relaxed opacity-75">
          You scanned Mandeep&apos;s band or card — open a link below, copy email or phone, or tap{" "}
          <strong className="font-bold">Share with QR</strong> above the portfolio row to show
          camera-ready codes. Save the contact card anytime.
        </p>

        <section className="mt-10" aria-labelledby="tap-qr-heading">
          <div className="sticker overflow-hidden rounded-3xl bg-white/95 shadow-[8px_8px_0_0_#0f0f1a] dark:border-white/20 dark:bg-zinc-900/92 dark:shadow-[8px_8px_0_0_rgba(0,0,0,0.4)]">
            <button
              type="button"
              id="tap-qr-heading"
              onClick={() => setQrOpen((o) => !o)}
              aria-expanded={qrOpen}
              aria-controls="tap-qr-panel"
              className="flex w-full items-start gap-3 px-5 py-5 text-left outline-none transition-colors hover:bg-ink/[0.04] active:bg-ink/[0.07] focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-magenta/40 dark:hover:bg-white/[0.06] dark:active:bg-white/[0.09] sm:px-6 sm:py-5 touch-manipulation [-webkit-tap-highlight-color:transparent]"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-display text-xl font-extrabold text-ink-fixed dark:text-zinc-100">
                  Share with QR
                </span>
                <span className="mt-1 block text-sm leading-snug text-ink-fixed/75 dark:text-zinc-400">
                  {qrOpen ? "Tap to hide codes" : "Tap to show codes for scanning"}
                </span>
              </span>
              <span
                className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-ink/20 bg-cream/50 text-ink-fixed transition-transform duration-200 dark:border-white/20 dark:bg-black/30 dark:text-zinc-100 ${
                  qrOpen ? "rotate-180" : ""
                }`}
                aria-hidden
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </span>
            </button>

            <motion.div
              id="tap-qr-panel"
              role="region"
              aria-labelledby="tap-qr-heading"
              initial={false}
              animate={{
                maxHeight: qrOpen ? 1400 : 0,
                opacity: qrOpen ? 1 : 0,
              }}
              transition={{
                maxHeight: { duration: reduceMotion ? 0 : 0.38, ease: [0.4, 0, 0.2, 1] },
                opacity: { duration: reduceMotion ? 0 : 0.22, ease: "easeOut" },
              }}
              className={`overflow-hidden border-t-4 border-ink/12 dark:border-white/10 ${
                qrOpen ? "" : "pointer-events-none"
              }`}
            >
              <div className="px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
                <p className="mx-auto max-w-md text-center text-sm leading-relaxed text-ink-fixed/75 dark:text-zinc-400">
                  High contrast for phone cameras. Works on iPhone and Android.
                </p>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <QrPanel
                    title="Portfolio"
                    description="Main site — projects, journal, resume."
                    value={portfolioUrl}
                  />
                  <QrPanel
                    title="This card"
                    description="Same page with your links & contact download."
                    value={tapPageUrl}
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        <ul className="mt-10 flex flex-col gap-3.5">
          {links.map((item) => {
            const body = (
              <>
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-ink/15 bg-white/35 text-2xl dark:border-white/15 dark:bg-black/20"
                  aria-hidden
                >
                  {item.emoji}
                </span>
                <span className="min-w-0 flex-1 py-1">
                  <span className="block font-display text-lg font-extrabold leading-tight">
                    {item.label}
                  </span>
                  {item.sub ? (
                    <span className="mt-1 block break-words text-sm font-medium leading-snug opacity-85">
                      {item.sub}
                    </span>
                  ) : null}
                </span>
              </>
            );

            if (item.kind === "portfolio") {
              return (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className={`${cardBase} flex items-center gap-3 px-4 py-3 sm:gap-4 sm:px-5 sm:py-4 ${item.className}`}
                  >
                    {body}
                  </Link>
                </li>
              );
            }

            if (item.kind === "http") {
              return (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${cardBase} flex items-center gap-3 px-4 py-3 sm:gap-4 sm:px-5 sm:py-4 ${item.className}`}
                  >
                    {body}
                  </a>
                </li>
              );
            }

            if (item.kind === "email") {
              return (
                <li key={item.label}>
                  <div className={`${cardBase} flex flex-col sm:flex-row ${item.className}`}>
                    <a
                      href={item.href}
                      className="flex min-h-[3.25rem] flex-1 items-center gap-3 px-4 py-3 sm:gap-4 sm:px-5 sm:py-4"
                    >
                      {body}
                    </a>
                    <CopyStrip
                      copyText={item.copyText}
                      copied={copiedEmail}
                      onCopied={() => flashCopied("email")}
                      ariaLabel={`Copy email address ${item.copyText}`}
                    />
                  </div>
                </li>
              );
            }

            return (
              <li key={item.label}>
                <div className={`${cardBase} flex flex-col sm:flex-row ${item.className}`}>
                  <a
                    href={item.href}
                    className="flex min-h-[3.25rem] flex-1 items-center gap-3 px-4 py-3 sm:gap-4 sm:px-5 sm:py-4"
                  >
                    {body}
                  </a>
                  <CopyStrip
                    copyText={item.copyText}
                    copied={copiedPhone}
                    onCopied={() => flashCopied("phone")}
                    ariaLabel={`Copy phone number ${item.copyText}`}
                  />
                </div>
              </li>
            );
          })}
        </ul>

        <a
          href={`${portfolioUrl}/tap/vcard`}
          download="mandeep-dang.vcf"
          className={`${cardBase} mt-6 flex min-h-[3.5rem] w-full items-center justify-center gap-2 border-dashed bg-white/80 px-4 py-4 text-center font-display text-lg font-extrabold text-ink-fixed dark:border-white/25 dark:bg-zinc-900/85 dark:text-zinc-100`}
        >
          <span aria-hidden>👤</span>
          Save contact (.vcf)
        </a>
      </div>
    </div>
  );
}
