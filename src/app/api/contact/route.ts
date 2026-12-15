import { NextResponse } from "next/server";
import { createHash } from "crypto";

/**
 * Contact form → email, via Resend's HTTP API (https://resend.com).
 *
 * Env:
 *   RESEND_API_KEY      required; without it the route answers 503 and the form
 *                       shows a direct email link instead
 *   CONTACT_TO_EMAIL    where messages go (default md@mandeepdang.com)
 *   CONTACT_FROM_EMAIL  sender; must be on a domain verified in Resend,
 *                       e.g. "Portfolio <contact@mandeepdang.com>"
 */

const TO = process.env.CONTACT_TO_EMAIL || "md@mandeepdang.com";
const FROM = process.env.CONTACT_FROM_EMAIL || "Portfolio contact <onboarding@resend.dev>";

const TOPICS = ["Job opportunity", "Freelance project", "Collaboration", "Just saying hi"] as const;

// Best-effort, per-instance rate limit: 5 messages per visitor per hour.
const WINDOW_MS = 60 * 60 * 1000;
const LIMIT = 5;
const hits = new Map<string, number[]>();

function visitorKey(request: Request): string {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  return createHash("sha256").update(ip).digest("hex").slice(0, 32);
}

function rateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= LIMIT) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return false;
}

const clean = (v: unknown, max: number) =>
  (typeof v === "string" ? v : "").replace(/\r/g, "").trim().slice(0, max);

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot and too-fast submissions: pretend success so bots move on.
  const startedAt = Number(body.startedAt);
  if (clean(body.website, 200) || (Number.isFinite(startedAt) && Date.now() - startedAt < 2500)) {
    return NextResponse.json({ ok: true });
  }

  const name = clean(body.name, 80).replace(/\s+/g, " ");
  const email = clean(body.email, 200);
  const message = clean(body.message, 4000);
  const topic = TOPICS.includes(body.topic as (typeof TOPICS)[number])
    ? (body.topic as string)
    : "Just saying hi";

  if (!name) return NextResponse.json({ error: "Please add your name." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return NextResponse.json({ error: "That email address doesn't look right." }, { status: 400 });
  }
  if (message.length < 10) {
    return NextResponse.json({ error: "Your message is a little short." }, { status: 400 });
  }

  if (rateLimited(visitorKey(request))) {
    return NextResponse.json(
      { error: "That's a lot of messages — please try again in an hour, or email me directly." },
      { status: 429 },
    );
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    return NextResponse.json(
      { error: "The contact form isn't switched on yet — please email me directly.", fallback: TO },
      { status: 503 },
    );
  }

  const subject = `[mandeepdang.com] ${topic} — ${name}`;
  const text = `${message}\n\n— ${name} <${email}>\nTopic: ${topic}`;
  const html = `<div style="font-family:system-ui,sans-serif;line-height:1.55;color:#111">
<p style="white-space:pre-wrap;margin:0 0 20px">${escapeHtml(message)}</p>
<p style="margin:0;color:#555">— ${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;<br>Topic: ${escapeHtml(topic)}</p>
</div>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [TO], reply_to: email, subject, text, html }),
    });
    if (!res.ok) {
      console.error("Contact email failed", res.status, await res.text().catch(() => ""));
      return NextResponse.json(
        { error: "Something went wrong sending that — please email me directly.", fallback: TO },
        { status: 502 },
      );
    }
  } catch (err) {
    console.error("Contact email failed", err);
    return NextResponse.json(
      { error: "Something went wrong sending that — please email me directly.", fallback: TO },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
