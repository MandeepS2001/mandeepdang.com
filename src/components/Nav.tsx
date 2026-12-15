"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const links = [
  { href: "/#story", label: "Story" },
  { href: "/#work", label: "Work" },
  { href: "/resume", label: "Résumé" },
  { href: "/games", label: "Games" },
];

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 print:hidden pt-[env(safe-area-inset-top)] transition-colors duration-300 ${
        scrolled || open ? "border-b border-white/8 bg-night/70 backdrop-blur-lg" : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-[90rem] items-center justify-between px-5 sm:px-8 lg:px-14">
        <Link href="/" className="font-serif text-2xl text-paper">
          Mandeep <em className="text-amber">Dang</em>
        </Link>

        <ul className="hidden items-center gap-8 md:flex">
          {links.map((link) => {
            const active = !link.href.includes("#") && pathname.startsWith(link.href);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`font-mono-label transition-colors ${
                    active ? "text-amber" : "text-paper/70 hover:text-paper"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
          <li>
            <Link
              href="/#contact"
              className="font-mono-label rounded-full border border-amber/60 px-4 py-2 text-amber transition hover:bg-amber hover:text-night"
            >
              Contact
            </Link>
          </li>
        </ul>

        <button
          type="button"
          className="font-mono-label text-paper md:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label="Toggle menu"
        >
          {open ? "Close" : "Menu"}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden px-5 md:hidden"
          >
            {[...links, { href: "/#contact", label: "Contact" }].map((link) => (
              <li key={link.href} className="border-t border-white/8">
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="font-serif block py-4 text-3xl text-paper"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  );
}
