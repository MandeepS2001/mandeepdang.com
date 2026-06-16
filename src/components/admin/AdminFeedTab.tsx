"use client";

import type { FeedPost, FeedPostType, SiteContent } from "@/lib/types";
import { Card, ColorSelect, Section, TextArea, TextInput } from "./admin-ui";

type Props = {
  content: SiteContent;
  onChange: (content: SiteContent) => void;
  onUpload: (file: File) => Promise<string | null>;
};

export function AdminFeedTab({ content, onChange, onUpload }: Props) {
  const patch = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) =>
    onChange({ ...content, [key]: value });

  const setProfile = (field: keyof SiteContent["journalProfile"], value: string) =>
    onChange({
      ...content,
      journalProfile: { ...content.journalProfile, [field]: value },
    });

  const addPost = (type: FeedPostType) => {
    const id = `post-${Date.now()}`;
    const base = {
      id,
      type,
      caption: type === "meme" ? "New meme caption here" : "New caption…",
      date: "Just now",
      likeCount: 0,
      emoji: type === "meme" ? "😂" : type === "blog" ? "📝" : "📷",
      color: type === "meme" ? "bg-coral" : type === "blog" ? "bg-mint" : "bg-lemon",
      hashtags: [] as string[],
    };
    const post =
      type === "blog"
        ? {
            ...base,
            slug: `post-${id}`,
            title: "New story",
            body: "Write your story here…",
          }
        : base;
    patch("feedPosts", [post, ...content.feedPosts]);
  };

  const uploadFor = async (index: number, file: File) => {
    const url = await onUpload(file);
    if (!url) return;
    const feedPosts = [...content.feedPosts];
    feedPosts[index] = { ...feedPosts[index], image: url };
    patch("feedPosts", feedPosts);
  };

  return (
    <div className="flex flex-col gap-8">
      <Section title="Instagram profile">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="Username" value={content.journalProfile.username} onChange={(v) => setProfile("username", v)} />
          <TextInput label="Display name" value={content.journalProfile.displayName} onChange={(v) => setProfile("displayName", v)} />
          <TextInput label="Avatar emoji" value={content.journalProfile.avatarEmoji} onChange={(v) => setProfile("avatarEmoji", v)} />
          <TextInput label="Link text" value={content.journalProfile.linkText ?? ""} onChange={(v) => setProfile("linkText", v)} />
        </div>
        <div className="mt-4">
          <TextArea label="Bio" value={content.journalProfile.bio} onChange={(v) => setProfile("bio", v)} rows={2} />
        </div>
      </Section>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => addPost("photo")} className="rounded-xl border-4 border-ink-fixed bg-mint px-4 py-2 font-bold text-ink-fixed">+ Photo</button>
        <button type="button" onClick={() => addPost("meme")} className="rounded-xl border-4 border-ink-fixed bg-coral px-4 py-2 font-bold text-ink-fixed">+ Meme</button>
        <button type="button" onClick={() => addPost("blog")} className="rounded-xl border-4 border-ink-fixed bg-lemon px-4 py-2 font-bold text-ink-fixed">+ Story</button>
      </div>

      <Section title="Feed posts (newest first)">
        {content.feedPosts.map((post, i) => (
          <Card
            key={post.id}
            title={`${post.type.toUpperCase()} · ${post.id}`}
            onRemove={() => patch("feedPosts", content.feedPosts.filter((_, j) => j !== i))}
          >
            <TextInput label="Type (photo|meme|blog)" value={post.type} onChange={(v) => {
              const feedPosts = [...content.feedPosts];
              feedPosts[i] = { ...post, type: v as FeedPostType };
              patch("feedPosts", feedPosts);
            }} />
            <TextInput label="Date label" value={post.date} onChange={(v) => {
              const feedPosts = [...content.feedPosts];
              feedPosts[i] = { ...post, date: v };
              patch("feedPosts", feedPosts);
            }} />
            <TextInput label="Location" value={post.location ?? ""} onChange={(v) => {
              const feedPosts = [...content.feedPosts];
              feedPosts[i] = { ...post, location: v || undefined };
              patch("feedPosts", feedPosts);
            }} />
            <TextInput label="Like count" value={String(post.likeCount)} onChange={(v) => {
              const feedPosts = [...content.feedPosts];
              feedPosts[i] = { ...post, likeCount: parseInt(v, 10) || 0 };
              patch("feedPosts", feedPosts);
            }} />
            <TextInput label="Emoji fallback" value={post.emoji ?? ""} onChange={(v) => {
              const feedPosts = [...content.feedPosts];
              feedPosts[i] = { ...post, emoji: v };
              patch("feedPosts", feedPosts);
            }} />
            <ColorSelect label="Fallback color" value={post.color ?? "bg-lemon"} onChange={(v) => {
              const feedPosts = [...content.feedPosts];
              feedPosts[i] = { ...post, color: v };
              patch("feedPosts", feedPosts);
            }} />
            <TextInput label="Image path" value={post.image ?? ""} onChange={(v) => {
              const feedPosts = [...content.feedPosts];
              feedPosts[i] = { ...post, image: v || undefined };
              patch("feedPosts", feedPosts);
            }} />
            <div className="sm:col-span-2">
              <label className="block text-sm font-bold text-ink-fixed">
                Upload image / meme
                <input
                  type="file"
                  accept="image/*"
                  className="mt-1 block w-full text-sm text-ink-fixed file:mr-4 file:rounded-lg file:border-4 file:border-ink-fixed file:bg-lemon file:px-3 file:py-2 file:font-bold file:text-ink-fixed"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) uploadFor(i, file);
                  }}
                />
              </label>
            </div>
            <div className="sm:col-span-2">
              <TextArea label="Caption" value={post.caption} onChange={(v) => {
                const feedPosts = [...content.feedPosts];
                feedPosts[i] = { ...post, caption: v };
                patch("feedPosts", feedPosts);
              }} rows={3} />
            </div>
            <TextInput label="Hashtags (comma-separated)" value={(post.hashtags ?? []).join(", ")} onChange={(v) => {
              const feedPosts = [...content.feedPosts];
              feedPosts[i] = { ...post, hashtags: v.split(",").map((h) => h.trim()).filter(Boolean) };
              patch("feedPosts", feedPosts);
            }} />
            {post.type === "blog" ? (
              <>
                <TextInput label="Slug" value={post.slug ?? ""} onChange={(v) => {
                  const feedPosts = [...content.feedPosts];
                  feedPosts[i] = { ...post, slug: v };
                  patch("feedPosts", feedPosts);
                }} />
                <div className="sm:col-span-2">
                  <TextArea label="Full story body" value={post.body ?? ""} onChange={(v) => {
                    const feedPosts = [...content.feedPosts];
                    feedPosts[i] = { ...post, body: v };
                    patch("feedPosts", feedPosts);
                  }} rows={5} />
                </div>
              </>
            ) : null}
          </Card>
        ))}
      </Section>
    </div>
  );
}
