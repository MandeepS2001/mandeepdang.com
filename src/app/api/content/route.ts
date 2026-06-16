import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { verifySessionToken } from "@/lib/auth";
import { getContent, saveContent } from "@/lib/content.server";
import type { SiteContent } from "@/lib/types";

const MAX_BODY_BYTES = 2_500_000;

function isSiteContentShape(v: unknown): v is SiteContent {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.site === "object" &&
    o.site !== null &&
    typeof (o.site as Record<string, unknown>).name === "string"
  );
}

function requireAuth() {
  return cookies().then((store) =>
    verifySessionToken(store.get("admin_session")?.value),
  );
}

export async function GET() {
  if (!(await requireAuth())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(getContent());
}

export async function PUT(request: Request) {
  if (!(await requireAuth())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const len = request.headers.get("content-length");
  if (len && Number(len) > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!isSiteContentShape(body)) {
    return NextResponse.json({ error: "Invalid content shape" }, { status: 400 });
  }

  saveContent(body);

  revalidatePath("/", "layout");
  revalidatePath("/about");
  revalidatePath("/resume");
  revalidatePath("/journal");
  revalidatePath("/games");
  revalidatePath("/admin");
  revalidatePath("/tap");
  for (const post of body.journalPosts ?? []) {
    revalidatePath(`/journal/${post.slug}`);
  }
  for (const p of body.feedPosts ?? []) {
    if (p.type === "blog" && p.slug) {
      revalidatePath(`/journal/${p.slug}`);
    }
  }

  return NextResponse.json({ ok: true });
}
