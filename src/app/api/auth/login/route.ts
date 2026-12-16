import { NextResponse } from "next/server";
import {
  constantTimeEqualString,
  createSessionToken,
  getAdminCredentials,
  isSessionSigningConfigured,
  SESSION_COOKIE,
} from "@/lib/auth";
import { BodyTooLarge, clientKey, createRateLimiter, isSameOrigin, readJson } from "@/lib/security";

// Brute-force protection: 5 failed attempts per visitor per 15 minutes, and a global
// ceiling of 30 failures per 15 minutes across everyone (slows distributed guessing).
const perVisitor = createRateLimiter(5, 15 * 60 * 1000);
const global = createRateLimiter(30, 15 * 60 * 1000);

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const noStore = { "Cache-Control": "no-store" };

function deny(status: number, error: string) {
  return NextResponse.json({ error }, { status, headers: noStore });
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return deny(403, "Forbidden");

  const creds = getAdminCredentials();
  if (!creds || !isSessionSigningConfigured()) {
    return deny(503, "Server authentication is not configured.");
  }

  const key = clientKey(request, "login");
  if (perVisitor.count(key) >= 5 || global.count("all") >= 30) {
    await sleep(1000);
    return deny(429, "Too many attempts. Try again in 15 minutes.");
  }

  let body: { username?: unknown; password?: unknown };
  try {
    body = (await readJson(request, 2_000)) as typeof body;
  } catch (err) {
    return deny(err instanceof BodyTooLarge ? 413 : 400, "Invalid request");
  }

  const username = typeof body?.username === "string" ? body.username : "";
  const password = typeof body?.password === "string" ? body.password : "";

  // Evaluate both, always, so timing doesn't reveal which one was wrong.
  const userOk = constantTimeEqualString(username, creds.username);
  const passOk = constantTimeEqualString(password, creds.password);

  if (!(userOk && passOk)) {
    perVisitor.hit(key);
    global.hit("all");
    await sleep(400 + Math.floor(Math.random() * 300));
    return deny(401, "Invalid credentials");
  }

  perVisitor.reset(key);
  const response = NextResponse.json({ ok: true }, { headers: noStore });
  response.cookies.set(SESSION_COOKIE.name, createSessionToken(), SESSION_COOKIE);
  return response;
}
