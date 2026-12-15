"use client";

import type { NowItem, NowSection, SiteContent } from "@/lib/types";
import { Card, Section, TextArea, TextInput } from "./admin-ui";

type Props = {
  content: SiteContent;
  onChange: (content: SiteContent) => void;
};

export function AdminNowTab({ content, onChange }: Props) {
  const now: NowSection = content.now ?? { updated: "", items: [] };
  const setNow = (next: NowSection) => onChange({ ...content, now: next });
  const setItem = (i: number, patch: Partial<NowItem>) => {
    const items = [...now.items];
    items[i] = { ...items[i], ...patch };
    setNow({ ...now, items });
  };

  return (
    <div className="flex flex-col gap-8">
      <Section title="Now — last updated">
        <TextInput
          label="Shown as “Updated …” (e.g. December 2026)"
          value={now.updated}
          onChange={(v) => setNow({ ...now, updated: v })}
        />
      </Section>
      <Section
        title="What you're working on"
        onAdd={() =>
          setNow({
            ...now,
            items: [...now.items, { title: "New thing", text: "What it is and why…", status: "Building" }],
          })
        }
        addLabel="Add item"
      >
        {now.items.map((item, i) => (
          <Card
            key={i}
            title={`${i + 1}. ${item.title}`}
            onRemove={() => setNow({ ...now, items: now.items.filter((_, j) => j !== i) })}
          >
            <TextInput label="Title" value={item.title} onChange={(v) => setItem(i, { title: v })} />
            <TextInput
              label="Status (e.g. Building, Shipping, Learning)"
              value={item.status ?? ""}
              onChange={(v) => setItem(i, { status: v || undefined })}
            />
            <TextInput
              label="Link (optional)"
              value={item.url ?? ""}
              onChange={(v) => setItem(i, { url: v || undefined })}
            />
            <div className="sm:col-span-2">
              <TextArea label="Description" value={item.text} onChange={(v) => setItem(i, { text: v })} />
            </div>
          </Card>
        ))}
      </Section>
    </div>
  );
}
