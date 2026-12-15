/** Allowed query keys on `/tap` — only these are echoed into QR URLs. */
export const TAP_QUERY_KEYS = ["from", "at", "event"] as const;
export type TapQueryKey = (typeof TAP_QUERY_KEYS)[number];

export function sanitizeTapParam(
  value: string | string[] | undefined,
  maxLen = 80,
): string | null {
  if (value === undefined) return null;
  const raw = Array.isArray(value) ? value[0] : value;
  if (typeof raw !== "string") return null;
  let s = raw;
  try {
    s = decodeURIComponent(raw.replace(/\+/g, " "));
  } catch {
    s = raw.replace(/\+/g, " ");
  }
  // Only plain words survive: letters, numbers, spaces and a little punctuation.
  // No URLs, domains, emails or symbols, so a crafted link can't put "Send money to
  // bit.ly/x" or a fake phone number in the banner on my site.
  const cleaned = s
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N} &'.,()!-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
  if (/[\p{L}\p{N}-]\.[\p{L}]{2,}/u.test(cleaned)) return null; // looks like a domain
  if (/\d[\d ()-]{6,}/.test(cleaned)) return null; // looks like a phone number
  return cleaned.length > 0 ? cleaned : null;
}

/** Banner text built from `from`, `at`, and `event` (first two distinct values, max ~96 chars). */
export function tapContextLabel(
  sp: Record<string, string | string[] | undefined>,
): string | null {
  const bits: string[] = [];
  for (const key of TAP_QUERY_KEYS) {
    const v = sanitizeTapParam(sp[key], 48);
    if (v && !bits.includes(v)) bits.push(v);
    if (bits.length >= 2) break;
  }
  return bits.length > 0 ? bits.join(" · ") : null;
}

/** Rebuild `?from=…&at=…` using only allowed keys and sanitized values. */
export function buildTapQueryString(
  sp: Record<string, string | string[] | undefined>,
): string {
  const parts: string[] = [];
  for (const key of TAP_QUERY_KEYS) {
    const v = sanitizeTapParam(sp[key], 80);
    if (v) parts.push(`${key}=${encodeURIComponent(v)}`);
  }
  return parts.length > 0 ? `?${parts.join("&")}` : "";
}
