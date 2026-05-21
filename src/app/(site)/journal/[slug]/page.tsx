import Link from "next/link";
import { notFound } from "next/navigation";
import { getBlogBySlug, getContent } from "@/lib/content.server";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const content = getContent();
  const slugs = new Set<string>();
  content.feedPosts
    .filter((p) => p.type === "blog" && p.slug)
    .forEach((p) => slugs.add(p.slug!));
  content.journalPosts?.forEach((p) => slugs.add(p.slug));
  return [...slugs].map((slug) => ({ slug }));
}

export default async function JournalPostPage({ params }: Props) {
  const { slug } = await params;
  const content = getContent();
  const post = getBlogBySlug(slug, content);
  if (!post) notFound();

  const paragraphs = post.body.split("\n").filter(Boolean);

  return (
    <article className="mx-auto max-w-[480px] pt-8">
      <Link
        href="/journal"
        className="font-bold text-magenta hover:underline"
      >
        ← Back to feed
      </Link>
      <div className="mt-8 flex items-center gap-3">
        <span className="text-5xl">{post.emoji}</span>
        <span className="rounded-lg bg-lemon px-3 py-1 font-bold text-ink-fixed">STORY</span>
      </div>
      <h1 className="font-display mt-6 text-4xl font-extrabold md:text-5xl">
        {post.title}
      </h1>
      <p className="mt-2 text-sm opacity-60">{post.date}</p>
      <div className="sticker mt-10 rounded-3xl bg-white p-8 text-ink-fixed md:p-10 dark:border-cream/25 dark:bg-zinc-900 dark:text-zinc-100">
        <div className="space-y-4 leading-relaxed">
          {paragraphs.map((para) => (
            <p key={para.slice(0, 40)}>{para}</p>
          ))}
        </div>
      </div>
    </article>
  );
}
