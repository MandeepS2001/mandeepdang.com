"use client";

import { useMemo, useState } from "react";
import type { FeedPostType, FeedPostWithReactions, JournalProfile } from "@/lib/types";
import { JournalProfileHeader } from "@/components/journal/JournalProfile";
import { FeedPostCard } from "@/components/journal/FeedPostCard";

type Filter = "all" | FeedPostType;

const FILTERS: { id: Filter; label: string; emoji: string }[] = [
  { id: "all", label: "All", emoji: "✨" },
  { id: "photo", label: "Photos", emoji: "📸" },
  { id: "meme", label: "Memes", emoji: "😂" },
  { id: "blog", label: "Stories", emoji: "📝" },
];

type Props = {
  profile: JournalProfile;
  feedPosts: FeedPostWithReactions[];
};

export function JournalClient({ profile, feedPosts }: Props) {
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = useMemo(() => {
    if (filter === "all") return feedPosts;
    return feedPosts.filter((p) => p.type === filter);
  }, [feedPosts, filter]);

  return (
    <div className="mx-auto max-w-[480px] w-full min-w-0 px-1 sm:px-0">
      <div className="mb-6 text-center md:text-left">
        <p className="font-display text-5xl font-extrabold md:text-6xl">Journal</p>
        <p className="mt-2 font-bold text-magenta">@{profile.username}</p>
        <p className="mt-1 text-sm opacity-70">
          Your feed — photos, memes & stories. Double-tap to like. Reactions stick (one per emoji per
          device).{" "}
          <a href="/feed.xml" className="font-bold text-magenta underline hover:no-underline">
            RSS
          </a>
        </p>
      </div>

      <JournalProfileHeader profile={profile} posts={feedPosts} />

      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`shrink-0 rounded-full border-4 border-ink px-4 py-2 text-sm font-bold transition ${
              filter === f.id ? "bg-ink-fixed text-white" : "bg-white text-ink-fixed hover:bg-lemon dark:border-cream/25 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            }`}
          >
            {f.emoji} {f.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-10">
        {filtered.length === 0 ? (
          <p className="rounded-2xl border-4 border-dashed border-ink/30 py-12 text-center font-bold opacity-60">
            Nothing here yet — add posts in /admin → Feed
          </p>
        ) : (
          filtered.map((post) => (
            <FeedPostCard key={post.id} post={post} profile={profile} />
          ))
        )}
      </div>
    </div>
  );
}
