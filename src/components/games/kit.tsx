"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";

/** Best score kept in localStorage. `mode` says whether higher or lower is better. */
export function useBest(key: string, mode: "max" | "min" = "max") {
  const storageKey = `md-games:${key}`;
  const [best, setBest] = useState<number | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw !== null && !Number.isNaN(Number(raw))) setBest(Number(raw));
    } catch {
      /* storage blocked — keep it in memory only */
    }
  }, [storageKey]);

  /** Records a result; returns true when it is a new best. */
  const submit = useCallback(
    (value: number) => {
      let isNew = false;
      setBest((prev) => {
        const better =
          prev === null || (mode === "max" ? value > prev : value < prev);
        if (!better) return prev;
        isNew = true;
        try {
          window.localStorage.setItem(storageKey, String(value));
        } catch {
          /* ignore */
        }
        return value;
      });
      return isNew;
    },
    [storageKey, mode],
  );

  return [best, submit] as const;
}

export type Stat = { label: string; value: ReactNode };

export function GameFrame({
  title,
  kicker,
  stats,
  children,
  footer,
}: {
  title: string;
  kicker: string;
  stats?: Stat[];
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-night/70 p-5 backdrop-blur-sm md:p-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono-label text-amber">{kicker}</p>
          <h2 className="font-serif mt-1 text-4xl leading-none text-paper md:text-5xl">
            {title}
          </h2>
        </div>
        {stats && stats.length > 0 && (
          <dl className="flex gap-5">
            {stats.map((s) => (
              <div key={s.label} className="text-right">
                <dt className="font-mono-label text-muted">{s.label}</dt>
                <dd className="mt-1 font-mono text-lg tabular-nums text-paper">
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      <div className="mt-6">{children}</div>
      {footer && <div className="mt-5">{footer}</div>}
    </section>
  );
}

export function PrimaryButton({
  children,
  onClick,
  disabled,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`rounded-full bg-amber px-6 py-2.5 text-sm font-medium text-night transition hover:bg-ember disabled:cursor-default disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

export function GhostButton({
  children,
  onClick,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border border-white/15 px-5 py-2.5 text-sm text-paper/85 transition hover:border-amber hover:text-amber ${className}`}
    >
      {children}
    </button>
  );
}

/** Centred overlay used for start / game-over screens on canvas games. */
export function Overlay({ children }: { children: ReactNode }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-night/70 p-6 text-center backdrop-blur-[2px]">
      {children}
    </div>
  );
}

export function shuffle<T>(arr: readonly T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
