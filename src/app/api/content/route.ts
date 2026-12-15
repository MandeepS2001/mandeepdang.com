import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAuthenticated } from "@/lib/auth";
import { getContent, saveContent } from "@/lib/content.server";
import { findUnsafeContent } from "@/lib/safe-url";
import { BodyTooLarge, isSameOrigin, readJson } from "@/lib/security";
import type { SiteContent } from "@/lib/types";

const MAX_BODY_BYTES = 1_000_000;
const noStore = { "Cache-Control": "no-store" };

function isSiteContentShape(v: unknown): v is SiteContent {
  if (!v || typeof v !== "object" || Array.isArray(v)) return false;
  const o = v as Record<string, unknown>;
  const site = o.site as Record<string, unknown> | null;
  return (
    !!site &&
    typeof site === "object" &&
    typeof site.name === "string" &&
    typeof site.email === "string" &&
    Array.isArray(o.projects) &&
    Array.isArray(o.experience) &&
    Array.isArray(o.education) &&
    Array.isArray(o.journey)
  );
}

export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: noStore });
  }
  return NextResponse.json(getContent(), { headers: noStore });
}

export async function PUT(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403, headers: noStore });
  }
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: noStore });
  }

  let body: unknown;
  try {
    body = await readJson(request, MAX_BODY_BYTES);
  } catch (err) {
    const tooBig = err instanceof BodyTooLarge;
    return NextResponse.json(
      { error: tooBig ? "Payload too large" : "Invalid JSON" },
      { status: tooBig ? 413 : 400, headers: noStore },
    );
  }

  if (!isSiteContentShape(body)) {
    return NextResponse.json({ error: "Invalid content shape" }, { status: 400, headers: noStore });
  }

  const unsafe = findUnsafeContent(body);
  if (unsafe.length > 0) {
    return NextResponse.json(
      {
        error: `These links or images aren't allowed (links must start with https://, mailto:, tel: or /; images must be site paths): ${unsafe.slice(0, 5).join(", ")}`,
      },
      { status: 400, headers: noStore },
    );
  }

  try {
    saveContent(body);
  } catch {
    // e.g. read-only filesystem on serverless hosting
    return NextResponse.json(
      { error: "Couldn't write content on this server. Edit data/content.json in the repo instead." },
      { status: 500, headers: noStore },
    );
  }

  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true }, { headers: noStore });
}
