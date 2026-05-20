import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { getContent } from "@/lib/content.server";
import {
  incrementReaction,
  postIdExistsInFeed,
  REACT_COOKIE,
  REACT_COOKIE_MAX_KEYS,
} from "@/lib/reactions.server";
import { JOURNAL_REACTION_EMOJIS } from "@/lib/types";

function reactionKey(postId: string, emoji: string) {
  return `${postId}|${emoji}`;
}

function parseHist(raw: string | undefined): string[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw) as unknown;
    if (!Array.isArray(v)) return [];
    return v.filter((x): x is string => typeof x === "string");
  } catch {
    return [];
  }
}

export async function POST(request: Request) {
  let body: { postId?: string; emoji?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const postId = typeof body.postId === "string" ? body.postId.trim() : "";
  const emoji = typeof body.emoji === "string" ? body.emoji.trim() : "";
  if (!postId || !emoji || !JOURNAL_REACTION_EMOJIS.includes(emoji as (typeof JOURNAL_REACTION_EMOJIS)[number])) {
    return NextResponse.json({ error: "Invalid reaction" }, { status: 400 });
  }

  const content = getContent();
  if (!postIdExistsInFeed(content, postId)) {
    return NextResponse.json({ error: "Unknown post" }, { status: 404 });
  }

  const key = reactionKey(postId, emoji);
  const store = await cookies();
  const hist = parseHist(store.get(REACT_COOKIE)?.value);
  if (hist.includes(key)) {
    return NextResponse.json({ error: "Already reacted" }, { status: 409 });
  }

  const count = incrementReaction(postId, emoji);
  const nextHist = [...hist, key].slice(-REACT_COOKIE_MAX_KEYS);

  const res = NextResponse.json({ ok: true, count });
  res.cookies.set(REACT_COOKIE, JSON.stringify(nextHist), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 400,
  });
  revalidatePath("/journal");
  return res;
}
