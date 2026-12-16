import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const isProd = process.env.NODE_ENV === "production";

// "__Host-" cookies must be Secure, path=/ and host-only, so a subdomain can never set or read them.
const COOKIE_NAME = isProd ? "__Host-admin_session" : "admin_session";
const MAX_AGE_SEC = 60 * 60 * 12; // 12 hours

/**
 * Constant-time string comparison. Both sides are hashed first, so neither the
 * content nor the length of the secret leaks through timing.
 */
export function constantTimeEqualString(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a, "utf8").digest();
  const hb = createHash("sha256").update(b, "utf8").digest();
  return timingSafeEqual(ha, hb);
}

export function isSessionSigningConfigured(): boolean {
  return getSecretForSigning() !== null;
}

function getSecretForSigning(): string | null {
  if (isProd) {
    const s = process.env.ADMIN_SECRET;
    if (!s || s.length < 32) return null;
    return s;
  }
  return process.env.ADMIN_SECRET ?? "change-me-in-production-mandeepdang";
}

/** Short fingerprint of the current credentials, embedded in each session. */
function credentialVersion(secret: string): string {
  const c = getAdminCredentials();
  return hmacSign(`v1|${c?.username ?? ""}|${c?.password ?? ""}`, secret).slice(0, 16);
}

function hmacSign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

export type AdminCredentials = { username: string; password: string };

/** In production, credentials must come from env (no defaults). */
export function getAdminCredentials(): AdminCredentials | null {
  if (isProd) {
    const username = process.env.ADMIN_USERNAME?.trim();
    const password = process.env.ADMIN_PASSWORD?.trim();
    if (!username || !password || password.length < 12) {
      return null;
    }
    return { username, password };
  }
  return {
    username: process.env.ADMIN_USERNAME?.trim() || "admin",
    password: process.env.ADMIN_PASSWORD?.trim() || "local-dev-password",
  };
}

export function createSessionToken(): string {
  const secret = getSecretForSigning();
  if (!secret) {
    throw new Error("ADMIN_SECRET must be set (32+ chars) before issuing sessions.");
  }
  const exp = Date.now() + MAX_AGE_SEC * 1000;
  const payload = JSON.stringify({ exp, v: credentialVersion(secret), n: randomBytes(8).toString("hex") });
  const signature = hmacSign(payload, secret);
  return Buffer.from(`${payload}.${signature}`).toString("base64url");
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const secret = getSecretForSigning();
  if (!secret) return false;
  if (token.length > 512 || !/^[A-Za-z0-9_-]+$/.test(token)) return false;
  try {
    const raw = Buffer.from(token, "base64url");
    // Reject non-canonical encodings (e.g. stray trailing characters) outright.
    if (raw.toString("base64url") !== token) return false;
    const decoded = raw.toString("utf-8");
    const lastDot = decoded.lastIndexOf(".");
    if (lastDot === -1) return false;
    const payload = decoded.slice(0, lastDot);
    const signature = decoded.slice(lastDot + 1);
    const expected = hmacSign(payload, secret);
    const a = Buffer.from(signature);
    const b = Buffer.from(expected);
    if (a.length !== b.length) return false;
    if (!timingSafeEqual(a, b)) return false;
    const { exp, v } = JSON.parse(payload) as { exp: number; v?: string };
    if (typeof exp !== "number" || Date.now() >= exp) return false;
    // Changing ADMIN_USERNAME / ADMIN_PASSWORD / ADMIN_SECRET signs every existing session out.
    return typeof v === "string" && v === credentialVersion(secret);
  } catch {
    return false;
  }
}

export async function isAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(COOKIE_NAME)?.value);
}

export const SESSION_COOKIE = {
  name: COOKIE_NAME,
  maxAge: MAX_AGE_SEC,
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: isProd ? "strict" : "lax",
  path: "/",
} as const;
