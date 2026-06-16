import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "admin_session";
const MAX_AGE_SEC = 60 * 60 * 24 * 7; // 7 days

const isProd = process.env.NODE_ENV === "production";

/** Compare strings in constant time (length differences still leak a bit; good enough for login). */
export function constantTimeEqualString(a: string, b: string): boolean {
  const maxLen = Math.max(a.length, b.length, 64);
  const bufA = Buffer.alloc(maxLen, 0);
  const bufB = Buffer.alloc(maxLen, 0);
  bufA.write(a, "utf8");
  bufB.write(b, "utf8");
  let diff = a.length === b.length ? 0 : 1;
  diff |= timingSafeEqual(bufA, bufB) ? 0 : 1;
  return diff === 0;
}

export function isSessionSigningConfigured(): boolean {
  return getSecretForSigning() !== null;
}

function getSecretForSigning(): string | null {
  if (isProd) {
    const s = process.env.ADMIN_SECRET;
    if (!s || s.length < 16) return null;
    return s;
  }
  return process.env.ADMIN_SECRET ?? "change-me-in-production-mandeepdang";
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
    if (!username || !password || password.length < 8) {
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
    throw new Error("ADMIN_SECRET must be set (16+ chars) before issuing sessions.");
  }
  const exp = Date.now() + MAX_AGE_SEC * 1000;
  const payload = JSON.stringify({ exp });
  const signature = hmacSign(payload, secret);
  return Buffer.from(`${payload}.${signature}`).toString("base64url");
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const secret = getSecretForSigning();
  if (!secret) return false;
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf-8");
    const lastDot = decoded.lastIndexOf(".");
    if (lastDot === -1) return false;
    const payload = decoded.slice(0, lastDot);
    const signature = decoded.slice(lastDot + 1);
    const expected = hmacSign(payload, secret);
    const a = Buffer.from(signature);
    const b = Buffer.from(expected);
    if (a.length !== b.length) return false;
    if (!timingSafeEqual(a, b)) return false;
    const { exp } = JSON.parse(payload) as { exp: number };
    return Date.now() < exp;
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
