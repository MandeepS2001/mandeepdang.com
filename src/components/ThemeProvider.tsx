"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

type ThemeCtx = {
  dark: boolean;
  setDark: (v: boolean) => void;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeCtx | null>(null);

const STORAGE = "mandeepdang-dark";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [dark, setDarkState] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE);
    if (stored === "1") setDarkState(true);
    else if (stored === "0") setDarkState(false);
    else setDarkState(window.matchMedia("(prefers-color-scheme: dark)").matches);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem(STORAGE, dark ? "1" : "0");
  }, [dark, ready]);

  const setDark = useCallback((v: boolean) => setDarkState(v), []);
  const toggle = useCallback(() => setDarkState((d) => !d), []);

  return (
    <ThemeContext.Provider value={{ dark, setDark, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}

export function ThemeToggle() {
  const { dark, toggle } = useTheme();
  return (
    <button
      type="button"
      onClick={toggle}
      className="rounded-xl border-4 border-ink bg-white px-3 py-2 text-sm font-bold text-ink-fixed transition hover:bg-lemon dark:border-cream/25 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
    >
      {dark ? "☀️" : "🌙"}
    </button>
  );
}
