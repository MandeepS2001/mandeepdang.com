import type { FeedPost, JournalProfile as Profile } from "@/lib/types";

type Props = {
  profile: Profile;
  posts: readonly FeedPost[];
};

export function JournalProfileHeader({ profile, posts }: Props) {
  const photos = posts.filter((p) => p.type === "photo").length;
  const memes = posts.filter((p) => p.type === "meme").length;

  return (
    <header className="mb-8 border-b-4 border-ink pb-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-10">
        <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-full border-4 border-ink bg-lemon text-5xl shadow-[4px_4px_0_0_#0f0f1a]">
          {profile.avatarEmoji}
        </div>
        <div className="flex-1">
          <div className="flex flex-wrap gap-8 text-center sm:text-left">
            <div>
              <p className="font-display text-2xl font-extrabold">{posts.length}</p>
              <p className="text-sm font-bold opacity-70">posts</p>
            </div>
            <div>
              <p className="font-display text-2xl font-extrabold">{photos}</p>
              <p className="text-sm font-bold opacity-70">photos</p>
            </div>
            <div>
              <p className="font-display text-2xl font-extrabold">{memes}</p>
              <p className="text-sm font-bold opacity-70">memes</p>
            </div>
          </div>
          <p className="font-display mt-4 text-xl font-extrabold">{profile.displayName}</p>
          <p className="mt-1 font-bold text-magenta">@{profile.username}</p>
          <p className="mt-3 max-w-md leading-relaxed">{profile.bio}</p>
          {profile.linkText ? (
            <p className="mt-2 text-sm font-bold text-sky">{profile.linkText}</p>
          ) : null}
        </div>
      </div>
    </header>
  );
}
