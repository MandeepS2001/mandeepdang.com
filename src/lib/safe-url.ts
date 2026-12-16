/**
 * Allow-lists for links and image paths that come from editable content.
 * Anything else (javascript:, data:, protocol-relative //evil.com, …) is rejected.
 */

const CONTROL_OR_SPACE = /[\u0000- \u007F]/;

/** http(s), mailto, tel, same-site paths and in-page anchors. */
export function isSafeHref(value: string): boolean {
  const v = value.trim();
  if (!v) return true;
  if (CONTROL_OR_SPACE.test(v)) return false;
  if (/^https?:\/\/[a-z0-9.-]+(:\d+)?([/?#]\S*)?$/i.test(v)) return true;
  if (/^mailto:[^<>"]+@[^<>"]+$/i.test(v)) return true;
  if (/^tel:\+?[0-9()-]{3,}$/i.test(v)) return true;
  if (/^\/(?![/\\])\S*$/.test(v)) return true; // "/x", but not "//evil.com" or "/\evil.com"
  if (/^#[\w-]*$/.test(v)) return true;
  return false;
}

/** Images must be files this site serves itself (uploads or /public). */
export function isSafeImagePath(value: string): boolean {
  const v = value.trim();
  if (!v) return true;
  return /^\/(?![/\\])[\w./-]+\.(png|jpe?g|webp|gif|avif)$/i.test(v) && !v.includes("..");
}

const URL_KEYS = new Set(["url", "href", "link", "linkedin", "github", "instagram", "website"]);
const IMAGE_KEYS = new Set(["image", "avatar", "screenshot"]);
const BAD_KEYS = new Set(["__proto__", "constructor", "prototype"]);

/** Lists every unsafe link or image path, e.g. `projects[2].url`. */
export function findUnsafeContent(value: unknown, path = ""): string[] {
  const problems: string[] = [];
  if (Array.isArray(value)) {
    value.forEach((v, i) => problems.push(...findUnsafeContent(v, `${path}[${i}]`)));
  } else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      const here = path ? `${path}.${k}` : k;
      if (BAD_KEYS.has(k)) {
        problems.push(here);
      } else if (typeof v === "string") {
        if (URL_KEYS.has(k) && !isSafeHref(v)) problems.push(here);
        if (IMAGE_KEYS.has(k) && !isSafeImagePath(v)) problems.push(here);
      } else {
        problems.push(...findUnsafeContent(v, here));
      }
    }
  }
  return problems;
}

/** Returns a copy with unsafe links and image paths blanked. Used on every read. */
export function scrubUnsafeContent<T>(value: T): T {
  if (Array.isArray(value)) return value.map((v) => scrubUnsafeContent(v)) as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (BAD_KEYS.has(k)) continue;
      if (typeof v === "string") {
        if (URL_KEYS.has(k) && !isSafeHref(v)) out[k] = "";
        else if (IMAGE_KEYS.has(k) && !isSafeImagePath(v)) out[k] = "";
        else out[k] = v;
      } else {
        out[k] = scrubUnsafeContent(v);
      }
    }
    return out as T;
  }
  return value;
}
