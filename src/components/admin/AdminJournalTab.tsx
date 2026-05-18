"use client";

import type { SiteContent } from "@/lib/types";
import { slugify } from "@/lib/utils";
import { Card, Section, TextArea, TextInput } from "./admin-ui";

type Props = {
  content: SiteContent;
  onChange: (content: SiteContent) => void;
};

export function AdminJournalTab({ content, onChange }: Props) {
  const patch = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) =>
    onChange({ ...content, [key]: value });

  const addPost = () => {
    const title = "New post";
    patch("journalPosts", [
      ...content.journalPosts,
      {
        slug: slugify(title),
        title,
        date: new Date().toLocaleDateString("en-AU", {
          month: "short",
          year: "numeric",
        }),
        tag: "Life",
        excerpt: "Write a short excerpt…",
        body: "Full post content here…",
        emoji: "✍️",
      },
    ]);
  };

  return (
    <Section title="Blog posts" onAdd={addPost} addLabel="Add post">
      {content.journalPosts.map((post, i) => (
        <Card
          key={post.slug}
          title={post.title}
          onRemove={() =>
            patch(
              "journalPosts",
              content.journalPosts.filter((_, j) => j !== i),
            )
          }
        >
          <TextInput
            label="Title"
            value={post.title}
            onChange={(v) => {
              const journalPosts = [...content.journalPosts];
              journalPosts[i] = {
                ...post,
                title: v,
                slug: slugify(v) || post.slug,
              };
              patch("journalPosts", journalPosts);
            }}
          />
          <TextInput
            label="Slug (URL)"
            value={post.slug}
            onChange={(v) => {
              const journalPosts = [...content.journalPosts];
              journalPosts[i] = { ...post, slug: slugify(v) };
              patch("journalPosts", journalPosts);
            }}
          />
          <TextInput
            label="Date"
            value={post.date}
            onChange={(v) => {
              const journalPosts = [...content.journalPosts];
              journalPosts[i] = { ...post, date: v };
              patch("journalPosts", journalPosts);
            }}
          />
          <TextInput
            label="Tag"
            value={post.tag}
            onChange={(v) => {
              const journalPosts = [...content.journalPosts];
              journalPosts[i] = { ...post, tag: v };
              patch("journalPosts", journalPosts);
            }}
          />
          <TextInput
            label="Emoji"
            value={post.emoji}
            onChange={(v) => {
              const journalPosts = [...content.journalPosts];
              journalPosts[i] = { ...post, emoji: v };
              patch("journalPosts", journalPosts);
            }}
          />
          <div className="sm:col-span-2">
            <TextArea
              label="Excerpt (card preview)"
              value={post.excerpt}
              onChange={(v) => {
                const journalPosts = [...content.journalPosts];
                journalPosts[i] = { ...post, excerpt: v };
                patch("journalPosts", journalPosts);
              }}
              rows={2}
            />
          </div>
          <div className="sm:col-span-2">
            <TextArea
              label="Full post body"
              value={post.body}
              onChange={(v) => {
                const journalPosts = [...content.journalPosts];
                journalPosts[i] = { ...post, body: v };
                patch("journalPosts", journalPosts);
              }}
              rows={8}
            />
          </div>
        </Card>
      ))}
    </Section>
  );
}
