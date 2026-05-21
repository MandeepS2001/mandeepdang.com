"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function GuestbookForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "err">("idle");
  const [err, setErr] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErr("");
    const res = await fetch("/api/guestbook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, message, website }),
    });
    setStatus(res.ok ? "ok" : "err");
    if (!res.ok) {
      const j = (await res.json().catch(() => ({}))) as { error?: string };
      setErr(j.error ?? "Something went wrong");
      return;
    }
    setName("");
    setMessage("");
    setWebsite("");
    router.refresh();
  }

  return (
    <form
      onSubmit={onSubmit}
      className="sticker relative max-w-xl rounded-3xl bg-lemon/40 p-6 text-ink-fixed md:p-8 dark:border-cream/20 dark:bg-zinc-900/60 dark:text-zinc-100"
    >
      <p className="font-display text-xl font-extrabold">Leave a message</p>
      <p className="mt-1 text-sm opacity-70">
        Shown after moderation. Max 5 posts per day per connection.
      </p>

      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        className="absolute left-[-9999px] h-0 w-0 opacity-0"
      />

      {status === "ok" ? (
        <p className="mt-4 rounded-xl border-4 border-ink bg-mint px-4 py-3 font-bold text-ink-fixed">
          Thanks! It&apos;s in the queue for review.
        </p>
      ) : null}
      {status === "err" && err ? (
        <p className="mt-4 rounded-xl border-4 border-ink bg-coral px-4 py-3 font-bold text-ink-fixed">{err}</p>
      ) : null}

      <label className="mt-4 block">
        <span className="text-sm font-bold">Name or alias</span>
        <input
          required
          maxLength={48}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1 w-full rounded-xl border-4 border-ink bg-white px-4 py-3 font-medium text-ink-fixed outline-none focus:bg-white/90 dark:border-cream/25 dark:bg-zinc-800 dark:text-zinc-100"
        />
      </label>
      <label className="mt-4 block">
        <span className="text-sm font-bold">Message</span>
        <textarea
          required
          maxLength={600}
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="mt-1 w-full resize-y rounded-xl border-4 border-ink bg-white px-4 py-3 font-medium text-ink-fixed outline-none focus:bg-white/90 dark:border-cream/25 dark:bg-zinc-800 dark:text-zinc-100"
        />
      </label>
      <button
        type="submit"
        disabled={status === "loading"}
        className="sticker mt-6 w-full rounded-2xl bg-ink-fixed py-3 font-bold text-white transition hover:-translate-y-0.5 disabled:opacity-50"
      >
        {status === "loading" ? "Sending…" : "Send to the wall"}
      </button>
    </form>
  );
}
