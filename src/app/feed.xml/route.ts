import { getContent } from "@/lib/content.server";

export const dynamic = "force-dynamic";

function escapeXml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const base =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
    "https://mandeepdang.com";
  const content = getContent();
  const items: { title: string; link: string; desc: string }[] = [];
  const seen = new Set<string>();

  const push = (link: string, title: string, desc: string) => {
    if (seen.has(link)) return;
    seen.add(link);
    items.push({ title, link, desc });
  };

  for (const p of content.feedPosts) {
    if (p.type === "blog" && p.slug) {
      push(
        `${base}/journal/${p.slug}`,
        p.title ?? p.caption,
        p.caption.slice(0, 280),
      );
    }
  }
  for (const p of content.journalPosts ?? []) {
    push(`${base}/journal/${p.slug}`, p.title, p.excerpt.slice(0, 280));
  }

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(content.site.name)} — Journal</title>
    <link>${escapeXml(base)}</link>
    <description>${escapeXml(content.site.tagline)}</description>
    <language>en-au</language>
    ${items
      .map(
        (it) => `
    <item>
      <title>${escapeXml(it.title)}</title>
      <link>${escapeXml(it.link)}</link>
      <guid isPermaLink="true">${escapeXml(it.link)}</guid>
      <description>${escapeXml(it.desc)}</description>
    </item>`,
      )
      .join("")}
  </channel>
</rss>`;

  return new Response(rss, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
