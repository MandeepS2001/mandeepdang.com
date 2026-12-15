import "server-only";
import { createHash } from "crypto";

/**
 * Small, dependency-free security helpers shared by the API routes.
 */

/** Best-effort client IP. On Vercel `x-real-ip` is set by the edge and can't be spoofed by the client. */
export function clientIp(request: Request): string {
  return (
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",").pop()?.trim() ||
    "unknown"
  );
}

/** Hash the IP so we never keep raw addresses in memory or logs. */
export function clientKey(request: Request, scope: string): string {
  return createHash("sha256").update(`${scope}:${clientIp(request)}`).digest("hex").slice(0, 32);
}

/**
 * Fixed-window, in-memory rate limiter. Per server instance only — on serverless it
 * slows abuse down rather than stopping it outright, which is fine for a portfolio.
 */
export function createRateLimiter(limit: number, windowMs: number, maxKeys = 5000) {
  const hits = new Map<string, number[]>();
  return {
    /** Returns true when the caller is over the limit. Records the attempt otherwise. */
    hit(key: string): boolean {
      const now = Date.now();
      const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
      if (recent.length >= limit) {
        hits.set(key, recent);
        return true;
      }
      recent.push(now);
      hits.set(key, recent);
      if (hits.size > maxKeys) {
        // drop the oldest entries so memory can't grow without bound
        for (const k of hits.keys()) {
          hits.delete(k);
          if (hits.size <= maxKeys / 2) break;
        }
      }
      return false;
    },
    /** Counts recent attempts without recording one. */
    count(key: string): number {
      const now = Date.now();
      return (hits.get(key) ?? []).filter((t) => now - t < windowMs).length;
    },
    reset(key: string) {
      hits.delete(key);
    },
  };
}

/**
 * Rejects cross-site requests to state-changing endpoints (CSRF defence in depth,
 * on top of SameSite cookies). Same-origin browser requests always send Origin on POST/PUT.
 */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) {
    // Some browsers omit Origin on same-origin fetches; fall back to Sec-Fetch-Site.
    const site = request.headers.get("sec-fetch-site");
    return site === "same-origin" || site === "none";
  }
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Reads a JSON body with a hard byte cap (Content-Length can lie or be missing). */
export async function readJson(request: Request, maxBytes: number): Promise<unknown> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > maxBytes) throw new BodyTooLarge();
  const buf = await request.arrayBuffer();
  if (buf.byteLength > maxBytes) throw new BodyTooLarge();
  return JSON.parse(new TextDecoder().decode(buf));
}

export class BodyTooLarge extends Error {}
