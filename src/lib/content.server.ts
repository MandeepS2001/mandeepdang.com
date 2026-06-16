import "server-only";
import fs from "fs";
import path from "path";
import type { SiteContent } from "./types";

const CONTENT_PATH = path.join(process.cwd(), "data/content.json");

const DEFAULT_PROFILE = {
  username: "mandeepdang",
  displayName: "Mandeep Dang",
  bio: "Photos, memes & stories",
  avatarEmoji: "😎",
};

export function getContent(): SiteContent {
  const raw = fs.readFileSync(CONTENT_PATH, "utf-8");
  const data = JSON.parse(raw) as SiteContent;
  if (!data.site.instagram) {
    data.site.instagram = "https://www.instagram.com/mandeep_sd/";
  }
  if (!data.journalProfile) data.journalProfile = DEFAULT_PROFILE;
  if (!data.feedPosts) data.feedPosts = [];
  data.copy = {
    ...data.copy,
    guestbookTitle: data.copy.guestbookTitle ?? "Wall of hype",
    guestbookSubtitle:
      data.copy.guestbookSubtitle ??
      "Drop a note — moderated before it goes live.",
    featuredProjectTitle: data.copy.featuredProjectTitle ?? "Featured build",
  };
  return data;
}

export function getBlogBySlug(
  slug: string,
  content: SiteContent,
): { title: string; body: string; date: string; emoji: string } | null {
  const fromFeed = content.feedPosts.find(
    (p) => p.type === "blog" && p.slug === slug,
  );
  if (fromFeed) {
    return {
      title: fromFeed.title ?? fromFeed.caption,
      body: fromFeed.body ?? fromFeed.caption,
      date: fromFeed.date,
      emoji: fromFeed.emoji ?? "📝",
    };
  }
  const legacy = content.journalPosts?.find((p) => p.slug === slug);
  if (!legacy) return null;
  return {
    title: legacy.title,
    body: legacy.body,
    date: legacy.date,
    emoji: legacy.emoji,
  };
}

export function saveContent(content: SiteContent): void {
  fs.writeFileSync(CONTENT_PATH, `${JSON.stringify(content, null, 2)}\n`, "utf-8");
}
