"use client";

import { useEffect, useState } from "react";

const TOPICS = ["Job opportunity", "Freelance project", "Collaboration", "Just saying hi"] as const;

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "error"; message: string; fallback?: string };

const WEB3FORMS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY ?? "";

// Gentle per-browser limit (3 per hour) so the form can't be hammered from one tab.
const LIMIT_KEY = "md-contact-sent";
function sentTimes(): number[] {
  try {
    const hour = Date.now() - 60 * 60 * 1000;
    return (JSON.parse(localStorage.getItem(LIMIT_KEY) ?? "[]") as number[]).filter((t) => t > hour);
  } catch {
    return [];
  }
}
const overLocalLimit = () => sentTimes().length >= 3;
function recordLocalSend() {
  try {
    localStorage.setItem(LIMIT_KEY, JSON.stringify([...sentTimes(), Date.now()]));
  } catch {
    /* ignore */
  }
}

const field =
  "mt-2 w-full rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3 text-paper placeholder:text-muted/60 outline-none transition focus:border-amber/70 focus:bg-white/[0.06]";

export function ContactForm({ email }: { email: string }) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [topic, setTopic] = useState<string>(TOPICS[0]);
  const [startedAt, setStartedAt] = useState(0);
  useEffect(() => setStartedAt(Date.now()), []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;

    // Bots: filled the hidden field or submitted inhumanly fast. Pretend it worked.
    if (data.website || Date.now() - startedAt < 2500) {
      form.reset();
      setStatus({ kind: "sent" });
      return;
    }

    const name = (data.name ?? "").trim().replace(/\s+/g, " ").slice(0, 80);
    const from = (data.email ?? "").trim().slice(0, 254);
    const message = (data.message ?? "").trim().slice(0, 4000);
    if (!name) return setStatus({ kind: "error", message: "Please add your name." });
    if (!/^[^\s@<>"(),;:]+@[^\s@<>"(),;:]+\.[^\s@<>"(),;:]{2,}$/.test(from)) {
      return setStatus({ kind: "error", message: "That email address doesn't look right." });
    }
    if (message.length < 10) return setStatus({ kind: "error", message: "Your message is a little short." });
    if (overLocalLimit()) {
      return setStatus({
        kind: "error",
        message: "That's a few messages already — please email me directly.",
        fallback: email,
      });
    }

    setStatus({ kind: "sending" });
    try {
      if (WEB3FORMS_KEY) {
        // Web3Forms delivers straight to my inbox. The access key is public by design:
        // it can only send email to the address it was issued for.
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: WEB3FORMS_KEY,
            subject: `[mandeepdang.com] ${topic} — ${name}`,
            from_name: "mandeepdang.com",
            name,
            email: from,
            replyto: from,
            topic,
            message,
            botcheck: "",
          }),
        });
        const json = (await res.json().catch(() => ({}))) as { success?: boolean };
        if (!res.ok || !json.success) {
          setStatus({ kind: "error", message: "Something went wrong sending that — please email me directly.", fallback: email });
          return;
        }
      } else {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...data, topic, startedAt }),
        });
        const json = (await res.json().catch(() => ({}))) as { error?: string; fallback?: string };
        if (!res.ok) {
          setStatus({ kind: "error", message: json.error ?? "Something went wrong.", fallback: json.fallback });
          return;
        }
      }
      recordLocalSend();
      form.reset();
      setStatus({ kind: "sent" });
    } catch {
      setStatus({ kind: "error", message: "Couldn't send that — please email me directly.", fallback: email });
    }
  }

  if (status.kind === "sent") {
    return (
      <div className="rounded-2xl border border-amber/40 bg-night/60 p-8 backdrop-blur-sm" role="status">
        <p className="font-mono-label text-amber">Message sent</p>
        <p className="font-serif mt-4 text-4xl text-paper">Thanks — it&apos;s on its way.</p>
        <p className="mt-3 text-paper/75">I read everything and usually reply within a couple of days.</p>
        <button
          type="button"
          onClick={() => setStatus({ kind: "idle" })}
          className="font-mono-label mt-6 text-paper underline decoration-amber underline-offset-4 hover:text-amber"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="relative rounded-2xl border border-white/10 bg-night/60 p-6 backdrop-blur-sm md:p-8"
    >
      <fieldset>
        <legend className="font-mono-label text-muted">What&apos;s it about?</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {TOPICS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTopic(t)}
              aria-pressed={topic === t}
              className={`rounded-full border px-4 py-1.5 text-sm transition ${
                topic === t
                  ? "border-amber bg-amber text-night"
                  : "border-white/15 text-paper/80 hover:border-amber/60 hover:text-paper"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="font-mono-label text-muted">Name</span>
          <input name="name" required maxLength={80} autoComplete="name" className={field} placeholder="Your name" />
        </label>
        <label className="block">
          <span className="font-mono-label text-muted">Email</span>
          <input
            name="email"
            type="email"
            required
            maxLength={200}
            autoComplete="email"
            className={field}
            placeholder="you@example.com"
          />
        </label>
      </div>
      <label className="mt-5 block">
        <span className="font-mono-label text-muted">Message</span>
        <textarea
          name="message"
          required
          minLength={10}
          maxLength={4000}
          rows={5}
          className={`${field} resize-y`}
          placeholder="Tell me a little about it…"
        />
      </label>

      {/* Honeypot: hidden from people, tempting to bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status.kind === "sending"}
          className="rounded-full bg-amber px-7 py-3 font-medium text-night transition hover:bg-[#ffbf63] disabled:opacity-60"
        >
          {status.kind === "sending" ? "Sending…" : "Send message →"}
        </button>
        <span className="text-sm text-muted">
          or email{" "}
          <a href={`mailto:${email}`} className="text-paper/80 underline decoration-white/30 underline-offset-4 hover:text-amber">
            {email}
          </a>
        </span>
      </div>

      {status.kind === "error" && (
        <p role="alert" className="mt-5 rounded-xl border border-ember/40 bg-ember/10 px-4 py-3 text-sm text-paper">
          {status.message}{" "}
          {status.fallback && (
            <a href={`mailto:${status.fallback}`} className="underline underline-offset-4 hover:text-amber">
              {status.fallback}
            </a>
          )}
        </p>
      )}
    </form>
  );
}
