import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { verifySessionToken } from "@/lib/auth";
import {
  appendGuestbookEntry,
  countRecentSubmissionsByIp,
  deleteGuestbookEntry,
  getGuestbookEntries,
  hashIp,
  setGuestbookApproved,
} from "@/lib/guestbook.server";
import type { GuestbookEntry } from "@/lib/types";

function clientIp(request: Request): string | null {
  const xf = request.headers.get("x-forwarded-for");
  if (xf) return xf.split(",")[0]?.trim() ?? null;
  return request.headers.get("x-real-ip");
}

async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get("admin_session")?.value);
}

function scrub(s: string, max: number): string {
  return s
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export async function GET() {
  const admin = await isAdmin();
  const entries = getGuestbookEntries({ approvedOnly: !admin });
  return NextResponse.json({ entries } satisfies { entries: GuestbookEntry[] });
}

export async function POST(request: Request) {
  let body: {
    name?: string;
    message?: string;
    website?: string;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (body.website && String(body.website).trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const name = scrub(typeof body.name === "string" ? body.name : "", 48);
  const message = scrub(typeof body.message === "string" ? body.message : "", 600);
  if (name.length < 1 || message.length < 1) {
    return NextResponse.json({ error: "Name and message required" }, { status: 400 });
  }

  const ip = clientIp(request);
  const ipHash = hashIp(ip);
  const recent = countRecentSubmissionsByIp(ipHash, 86_400_000);
  if (recent >= 5) {
    return NextResponse.json({ error: "Too many messages — try again tomorrow." }, { status: 429 });
  }

  const entry = appendGuestbookEntry({ name, message, ipHash });
  revalidatePath("/guestbook");
  return NextResponse.json({ ok: true, id: entry.id });
}

export async function PATCH(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { id?: string; approved?: boolean; delete?: boolean };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const id = typeof body.id === "string" ? body.id : "";
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  if (body.delete === true) {
    if (!deleteGuestbookEntry(id)) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
  } else if (typeof body.approved === "boolean") {
    if (!setGuestbookApproved(id, body.approved)) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
  } else {
    return NextResponse.json({ error: "Nothing to do" }, { status: 400 });
  }

  revalidatePath("/guestbook");
  return NextResponse.json({ ok: true });
}
