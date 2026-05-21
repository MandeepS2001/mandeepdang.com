"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ThemeToggle } from "@/components/ThemeProvider";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/resume", label: "Resume" },
  { href: "/journal", label: "Journal" },
  { href: "/guestbook", label: "Guestbook" },
  { href: "/games", label: "Games" },
];

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 px-4 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6 md:px-8">
      <nav className="mx-auto flex max-w-6xl items-center justify-between rounded-2xl border-4 border-ink bg-white/90 px-4 py-3 text-ink-fixed shadow-[6px_6px_0_0_#0f0f1a] backdrop-blur-md dark:border-cream/25 dark:bg-zinc-900/90 dark:text-zinc-100 dark:shadow-[6px_6px_0_0_rgb(245_243_255/0.12)] md:px-6">
        <Link
          href="/"
          className="font-display text-xl font-extrabold tracking-tight text-ink-fixed dark:text-zinc-100 md:text-2xl"
        >
          MD<span className="text-coral">.</span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`rounded-xl px-4 py-2 text-sm font-bold transition-all ${
                    active
                      ? "bg-ink-fixed text-white dark:bg-lemon dark:text-ink-fixed"
                      : "text-ink-fixed hover:bg-lemon hover:-translate-y-0.5 dark:text-zinc-200 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            className="sticker-sm rounded-xl bg-lemon px-3 py-2 font-bold text-ink-fixed md:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? "✕" : "☰"}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mx-auto mt-2 max-w-6xl rounded-2xl border-4 border-ink bg-white p-4 text-ink-fixed shadow-[6px_6px_0_0_#0f0f1a] dark:border-cream/25 dark:bg-zinc-900 dark:text-zinc-100 md:hidden"
          >
            <ul className="flex flex-col gap-2">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-xl px-4 py-3 font-bold hover:bg-mint dark:hover:bg-zinc-800"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
