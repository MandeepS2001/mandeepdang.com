"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { SiteContent } from "@/lib/types";
import { Section, TextInput } from "./admin-ui";
import { AdminJourneyTab } from "./AdminJourneyTab";
import { AdminResumeTab } from "./AdminResumeTab";
import { AdminProjectsTab } from "./AdminProjectsTab";
import { AdminVibesTab } from "./AdminVibesTab";
import { AdminFeedTab } from "./AdminFeedTab";
import { AdminGuestbookTab } from "./AdminGuestbookTab";

const TABS = [
  { id: "site", label: "Site", emoji: "🏠" },
  { id: "guestbook", label: "Guestbook", emoji: "✍️" },
  { id: "feed", label: "Feed", emoji: "📱" },
  { id: "vibes", label: "Vibes", emoji: "✨" },
  { id: "journey", label: "Journey", emoji: "🌍" },
  { id: "resume", label: "Resume", emoji: "📄" },
  { id: "projects", label: "Projects", emoji: "🚀" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function AdminDashboard({
  initialContent,
}: {
  initialContent: SiteContent;
}) {
  const router = useRouter();
  const [content, setContent] = useState<SiteContent>(initialContent);
  const [tab, setTab] = useState<TabId>("site");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const save = async () => {
    setSaving(true);
    setMessage("");
    const res = await fetch("/api/content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(content),
    });
    setSaving(false);
    if (res.ok) {
      setMessage("Saved! Your site is updated.");
      router.refresh();
    } else {
      setMessage("Save failed — make sure you are still logged in.");
    }
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.refresh();
  };

  const uploadFile = async (file: File): Promise<string | null> => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    if (!res.ok) return null;
    const { url } = (await res.json()) as { url: string };
    return url;
  };

  return (
    <div className="pb-20">
      <div className="sticky top-0 z-40 mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border-4 border-ink-fixed bg-white p-4 text-ink-fixed shadow-[6px_6px_0_0_#0f0f1a]">
        <div>
          <p className="font-display text-2xl font-extrabold text-ink-fixed">Admin panel</p>
          <p className="text-sm text-ink-fixed/60">Edit everything, then save</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border-4 border-ink-fixed bg-white px-4 py-2 text-sm font-bold text-ink-fixed hover:bg-lemon"
          >
            View site
          </a>
          <button
            type="button"
            onClick={logout}
            className="rounded-xl border-4 border-ink-fixed bg-white px-4 py-2 text-sm font-bold text-ink-fixed hover:bg-coral/50"
          >
            Log out
          </button>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="rounded-xl border-4 border-ink-fixed bg-mint px-6 py-2 font-bold text-ink-fixed hover:-translate-y-0.5 disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save all"}
          </button>
        </div>
      </div>

      {message ? (
        <p className="mb-6 rounded-xl border-4 border-ink-fixed bg-lemon px-4 py-3 font-bold text-ink-fixed">
          {message}
        </p>
      ) : null}

      <div className="mb-8 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-xl border-4 border-ink-fixed px-4 py-2 font-bold text-ink-fixed transition ${
              tab === t.id ? "bg-ink-fixed text-white" : "bg-white hover:bg-lemon"
            }`}
          >
            {t.emoji} {t.label}
          </button>
        ))}
      </div>

      {tab === "site" && (
        <Section title="Site info">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Name"
              value={content.site.name}
              onChange={(v) =>
                setContent({ ...content, site: { ...content.site, name: v } })
              }
            />
            <TextInput
              label="Tagline"
              value={content.site.tagline}
              onChange={(v) =>
                setContent({ ...content, site: { ...content.site, tagline: v } })
              }
            />
            <TextInput
              label="Email"
              type="email"
              value={content.site.email}
              onChange={(v) =>
                setContent({ ...content, site: { ...content.site, email: v } })
              }
            />
            <TextInput
              label="Phone"
              value={content.site.phone}
              onChange={(v) =>
                setContent({ ...content, site: { ...content.site, phone: v } })
              }
            />
            <TextInput
              label="Location"
              value={content.site.location}
              onChange={(v) =>
                setContent({
                  ...content,
                  site: { ...content.site, location: v },
                })
              }
            />
            <TextInput
              label="LinkedIn URL"
              value={content.site.linkedin}
              onChange={(v) =>
                setContent({
                  ...content,
                  site: { ...content.site, linkedin: v },
                })
              }
            />
            <TextInput
              label="GitHub URL"
              value={content.site.github}
              onChange={(v) =>
                setContent({ ...content, site: { ...content.site, github: v } })
              }
            />
            <TextInput
              label="Instagram URL"
              value={content.site.instagram ?? ""}
              onChange={(v) =>
                setContent({
                  ...content,
                  site: { ...content.site, instagram: v || undefined },
                })
              }
            />
          </div>
        </Section>
      )}

      {tab === "guestbook" && <AdminGuestbookTab />}
      {tab === "feed" && (
        <AdminFeedTab content={content} onChange={setContent} onUpload={uploadFile} />
      )}
      {tab === "vibes" && (
        <AdminVibesTab content={content} onChange={setContent} />
      )}
      {tab === "journey" && (
        <AdminJourneyTab content={content} onChange={setContent} />
      )}
      {tab === "resume" && (
        <AdminResumeTab content={content} onChange={setContent} />
      )}
      {tab === "projects" && (
        <AdminProjectsTab content={content} onChange={setContent} />
      )}
    </div>
  );
}
