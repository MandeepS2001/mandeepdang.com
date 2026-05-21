"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FeedPostWithReactions, JournalProfile } from "@/lib/types";
import { JOURNAL_REACTION_EMOJIS } from "@/lib/types";

type Props = {
  post: FeedPostWithReactions;
  profile: JournalProfile;
};

export function FeedPostCard({ post, profile }: Props) {
  const router = useRouter();
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showHeart, setShowHeart] = useState(false);
  const [reacting, setReacting] = useState<string | null>(null);
  const displayLikes = post.likeCount + (liked ? 1 : 0);

  const onDoubleTap = () => {
    if (!liked) setLiked(true);
    setShowHeart(true);
    setTimeout(() => setShowHeart(false), 700);
  };

  const sendReaction = async (emoji: string) => {
    setReacting(emoji);
    try {
      const res = await fetch("/api/reactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: post.id, emoji }),
      });
      if (res.ok) router.refresh();
    } finally {
      setReacting(null);
    }
  };

  const typeLabel =
    post.type === "meme" ? "MEME" : post.type === "blog" ? "STORY" : null;

  return (
    <article className="overflow-hidden rounded-2xl border-4 border-ink bg-white text-ink-fixed shadow-[6px_6px_0_0_#0f0f1a] dark:border-cream/20 dark:bg-zinc-900/80 dark:text-zinc-100 dark:shadow-[6px_6px_0_0_rgb(0_0_0/0.4)]">
      <div className="flex items-center justify-between border-b border-ink/10 px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-ink bg-lemon text-lg">
            {profile.avatarEmoji}
          </span>
          <div>
            <p className="text-sm font-bold">{profile.username}</p>
            {post.location ? (
              <p className="text-xs opacity-60">{post.location}</p>
            ) : null}
          </div>
        </div>
        {typeLabel ? (
          <span className="rounded-md bg-magenta px-2 py-0.5 text-xs font-bold text-white">
            {typeLabel}
          </span>
        ) : (
          <span className="text-xl font-bold opacity-40">···</span>
        )}
      </div>

      <button
        type="button"
        className={`relative block w-full aspect-square overflow-hidden ${post.color ?? "bg-cream"}`}
        onDoubleClick={onDoubleTap}
        aria-label="Double tap to like"
      >
        {post.image ? (
          <Image
            src={post.image}
            alt={post.caption}
            fill
            className="object-cover"
            sizes="(max-width: 480px) 100vw, 480px"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-8xl">
            {post.emoji ?? "📷"}
          </span>
        )}
        {showHeart ? (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-8xl animate-ping">
            ❤️
          </span>
        ) : null}
      </button>

      <div className="flex flex-wrap items-center gap-3 border-b border-ink/10 px-3 py-2">
        {JOURNAL_REACTION_EMOJIS.map((emoji) => {
          const n = post.reactionCounts[emoji] ?? 0;
          const busy = reacting === emoji;
          return (
            <button
              key={emoji}
              type="button"
              disabled={busy}
              onClick={() => void sendReaction(emoji)}
              className="flex items-center gap-1 rounded-full border-2 border-ink/20 bg-white/80 px-2 py-1 text-sm font-bold text-ink-fixed transition hover:border-ink hover:bg-lemon/50 disabled:opacity-50 dark:border-cream/20 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
              title="Tap once — one vote per device per emoji"
            >
              <span>{emoji}</span>
              <span className="tabular-nums opacity-80">{n}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-4 px-4 pb-2 pt-3">
        <button
          type="button"
          onClick={() => setLiked((l) => !l)}
          className="text-2xl transition hover:scale-110"
          aria-label="Like"
        >
          {liked ? "❤️" : "🤍"}
        </button>
        {post.slug ? (
          <Link href={`/journal/${post.slug}`} className="text-2xl" aria-label="Comment">
            💬
          </Link>
        ) : (
          <span className="text-2xl opacity-50">💬</span>
        )}
        <button type="button" className="text-2xl opacity-50" aria-label="Share">
          ↗️
        </button>
        <button
          type="button"
          onClick={() => setSaved((v) => !v)}
          className="ml-auto text-2xl transition hover:scale-110"
          aria-label="Save"
        >
          {saved ? "🔖" : "📑"}
        </button>
      </div>

      <p className="px-4 pb-1 text-sm font-bold">{displayLikes.toLocaleString()} likes</p>

      <p className="px-4 pb-2 text-sm leading-relaxed">
        <span className="font-bold">{profile.username}</span> {post.caption}
      </p>

      {post.hashtags && post.hashtags.length > 0 ? (
        <p className="px-4 pb-2 text-sm text-magenta">
          {post.hashtags.map((h) => `#${h}`).join(" ")}
        </p>
      ) : null}

      {post.type === "blog" && post.slug ? (
        <Link
          href={`/journal/${post.slug}`}
          className="mx-4 mb-3 inline-block text-sm font-bold text-ink/70 hover:text-magenta dark:text-zinc-300"
        >
          Read full story →
        </Link>
      ) : null}

      <p className="px-4 pb-4 text-[10px] font-bold uppercase tracking-wider opacity-40">
        {post.date}
      </p>
    </article>
  );
}
