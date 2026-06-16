"use client";

import { useCallback, useEffect, useState } from "react";
import type { GuestbookEntry } from "@/lib/types";
import { Section } from "./admin-ui";

export function AdminGuestbookTab() {
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const res = await fetch("/api/guestbook", { credentials: "include" });
    if (res.ok) {
      const j = (await res.json()) as { entries: GuestbookEntry[] };
      setEntries(j.entries);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const moderate = async (id: string, patch: { approved?: boolean; delete?: boolean }) => {
    const res = await fetch("/api/guestbook", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ id, ...patch }),
    });
    if (res.ok) await load();
  };

  if (loading) {
    return <p className="font-bold text-ink-fixed/60">Loading guestbook…</p>;
  }

  const pending = entries.filter((e) => !e.approved);
  const live = entries.filter((e) => e.approved);

  return (
    <div className="flex flex-col gap-10">
      <Section title="Pending ({pending.length})">
        {pending.length === 0 ? (
          <p className="text-sm font-bold text-ink-fixed/60">Inbox zero. Nice.</p>
        ) : (
          <ul className="flex flex-col gap-4">
            {pending.map((e) => (
              <li
                key={e.id}
                className="rounded-2xl border-4 border-ink-fixed bg-lemon/30 p-4 text-ink-fixed md:flex md:items-start md:justify-between md:gap-4"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-display text-lg font-extrabold">{e.name}</p>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{e.message}</p>
                  <p className="mt-2 text-xs text-ink-fixed/50">{e.createdAt}</p>
                </div>
                <div className="mt-3 flex shrink-0 flex-wrap gap-2 md:mt-0">
                  <button
                    type="button"
                    className="rounded-xl border-4 border-ink-fixed bg-mint px-3 py-2 text-sm font-bold text-ink-fixed"
                    onClick={() => moderate(e.id, { approved: true })}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    className="rounded-xl border-4 border-ink-fixed bg-white px-3 py-2 text-sm font-bold text-ink-fixed"
                    onClick={() => moderate(e.id, { delete: true })}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title={`Approved (${live.length})`}>
        {live.length === 0 ? (
          <p className="text-sm font-bold text-ink-fixed/60">Nothing public yet.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {live.slice(0, 30).map((e) => (
              <li
                key={e.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-ink-fixed/25 bg-white/80 px-3 py-2 text-sm text-ink-fixed"
              >
                <span className="font-bold">{e.name}</span>
                <button
                  type="button"
                  className="rounded-lg border-2 border-ink-fixed px-2 py-1 text-xs font-bold text-ink-fixed hover:bg-coral/40"
                  onClick={() => moderate(e.id, { delete: true })}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
