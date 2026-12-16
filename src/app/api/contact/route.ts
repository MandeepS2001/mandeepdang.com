import { NextResponse } from "next/server";
import { BodyTooLarge, clientKey, createRateLimiter, isSameOrigin, readJson } from "@/lib/security";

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

// Best-effort, per-instance limits: 5 messages per visitor per hour, and 40 per hour
// overall so the form can't be turned into a spam cannon against my inbox or Resend quota.
const perVisitor = createRateLimiter(5, 60 * 60 * 1000);
const global = createRateLimiter(40, 60 * 60 * 1000);

const clean = (v: unknown, max: number) =>
  (typeof v === "string" ? v : "").replace(/\r/g, "").trim().slice(0, max);

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    const parsed = await readJson(request, 16_000);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("shape");
    body = parsed as Record<string, unknown>;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof BodyTooLarge ? "That message is too long." : "Invalid request." },
      { status: err instanceof BodyTooLarge ? 413 : 400 },
    );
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
  if (email.length > 254 || !/^[^\s@<>"(),;:]+@[^\s@<>"(),;:]+\.[^\s@<>"(),;:]{2,}$/.test(email)) {
    return NextResponse.json({ error: "That email address doesn't look right." }, { status: 400 });
  }
  if (message.length < 10) {
    return NextResponse.json({ error: "Your message is a little short." }, { status: 400 });
  }

  if (perVisitor.hit(clientKey(request, "contact")) || global.hit("all")) {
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
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({ from: FROM, to: [TO], reply_to: email, subject, text, html }),
    });
    if (!res.ok) {
      // Log status only — never the visitor's message or email address.
      console.error("Contact email failed", res.status);
      return NextResponse.json(
        { error: "Something went wrong sending that — please email me directly.", fallback: TO },
        { status: 502 },
      );
    }
  } catch (err) {
    console.error("Contact email failed", err instanceof Error ? err.name : "unknown");
    return NextResponse.json(
      { error: "Something went wrong sending that — please email me directly.", fallback: TO },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
