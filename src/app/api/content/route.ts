import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { verifySessionToken } from "@/lib/auth";
import { getContent, saveContent } from "@/lib/content.server";
import type { SiteContent } from "@/lib/types";

export async function GET() {
  return NextResponse.json(getContent());
}

export async function PUT(request: Request) {
  const cookieStore = await cookies();
  if (!verifySessionToken(cookieStore.get("admin_session")?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as SiteContent;
  saveContent(body);

  revalidatePath("/", "layout");
  revalidatePath("/about");
  revalidatePath("/resume");
  revalidatePath("/journal");
  revalidatePath("/games");
  for (const post of body.journalPosts) {
    revalidatePath(`/journal/${post.slug}`);
  }

  return NextResponse.json({ ok: true });
}
