"use client";

import type { SiteContent } from "@/lib/types";
import { Card, ColorSelect, Section, TextArea, TextInput } from "./admin-ui";

type Props = {
  content: SiteContent;
  onChange: (content: SiteContent) => void;
};

export function AdminVibesTab({ content, onChange }: Props) {
  const patch = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) =>
    onChange({ ...content, [key]: value });

  const setCopy = (field: keyof SiteContent["copy"], value: string) =>
    onChange({ ...content, copy: { ...content.copy, [field]: value } });

  return (
    <div className="flex flex-col gap-8">
      <Section title="Playful copy & labels">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="Hero badge" value={content.copy.heroBadge} onChange={(v) => setCopy("heroBadge", v)} />
          <TextInput label="Currently line" value={content.copy.currentlyLine} onChange={(v) => setCopy("currentlyLine", v)} />
          <TextInput label="Friday deploy score" value={content.copy.deployFridayScore} onChange={(v) => setCopy("deployFridayScore", v)} />
          <TextInput label="Availability label" value={content.copy.availabilityLabel} onChange={(v) => setCopy("availabilityLabel", v)} />
          <TextInput label="Metrics section title" value={content.copy.metricsTitle} onChange={(v) => setCopy("metricsTitle", v)} />
          <TextInput label="Metrics subtitle" value={content.copy.metricsSubtitle} onChange={(v) => setCopy("metricsSubtitle", v)} />
          <TextInput label="Projects title" value={content.copy.projectsTitle} onChange={(v) => setCopy("projectsTitle", v)} />
          <TextInput label="Projects subtitle" value={content.copy.projectsSubtitle} onChange={(v) => setCopy("projectsSubtitle", v)} />
          <TextInput label="Certs title" value={content.copy.certsTitle} onChange={(v) => setCopy("certsTitle", v)} />
          <TextInput label="Guestbook page title" value={content.copy.guestbookTitle} onChange={(v) => setCopy("guestbookTitle", v)} />
          <TextInput label="Guestbook subtitle" value={content.copy.guestbookSubtitle} onChange={(v) => setCopy("guestbookSubtitle", v)} />
          <TextInput label="Featured project section title" value={content.copy.featuredProjectTitle} onChange={(v) => setCopy("featuredProjectTitle", v)} />
          <TextInput label="About journey title" value={content.copy.aboutJourneyTitle} onChange={(v) => setCopy("aboutJourneyTitle", v)} />
        </div>
        <div className="mt-4 grid gap-4">
          <TextArea label="About paragraph 1" value={content.copy.aboutParagraph1} onChange={(v) => setCopy("aboutParagraph1", v)} rows={3} />
          <TextArea label="About paragraph 2" value={content.copy.aboutParagraph2} onChange={(v) => setCopy("aboutParagraph2", v)} rows={3} />
        </div>
      </Section>

      <Section
        title="Fun metrics"
        onAdd={() =>
          patch("metrics", [
            ...content.metrics,
            { label: "New stat", value: "0", emoji: "📊", color: "bg-sky" },
          ])
        }
        addLabel="Add metric"
      >
        {content.metrics.map((metric, i) => (
          <Card
            key={i}
            title={metric.label}
            onRemove={() => patch("metrics", content.metrics.filter((_, j) => j !== i))}
          >
            <TextInput label="Label" value={metric.label} onChange={(v) => {
              const metrics = [...content.metrics];
              metrics[i] = { ...metric, label: v };
              patch("metrics", metrics);
            }} />
            <TextInput label="Value" value={metric.value} onChange={(v) => {
              const metrics = [...content.metrics];
              metrics[i] = { ...metric, value: v };
              patch("metrics", metrics);
            }} />
            <TextInput label="Emoji" value={metric.emoji} onChange={(v) => {
              const metrics = [...content.metrics];
              metrics[i] = { ...metric, emoji: v };
              patch("metrics", metrics);
            }} />
            <ColorSelect label="Color" value={metric.color} onChange={(v) => {
              const metrics = [...content.metrics];
              metrics[i] = { ...metric, color: v };
              patch("metrics", metrics);
            }} />
            <TextInput label="Suffix (optional)" value={metric.suffix ?? ""} onChange={(v) => {
              const metrics = [...content.metrics];
              metrics[i] = { ...metric, suffix: v || undefined };
              patch("metrics", metrics);
            }} />
          </Card>
        ))}
      </Section>

      <Section
        title="Hot takes (rotating quotes)"
        onAdd={() => patch("hotTakes", [...content.hotTakes, { text: "New hot take", emoji: "🔥" }])}
        addLabel="Add take"
      >
        {content.hotTakes.map((take, i) => (
          <Card
            key={i}
            title={`Take ${i + 1}`}
            onRemove={() => patch("hotTakes", content.hotTakes.filter((_, j) => j !== i))}
          >
            <TextInput label="Emoji" value={take.emoji} onChange={(v) => {
              const hotTakes = [...content.hotTakes];
              hotTakes[i] = { ...take, emoji: v };
              patch("hotTakes", hotTakes);
            }} />
            <div className="sm:col-span-2">
              <TextArea label="Text" value={take.text} onChange={(v) => {
                const hotTakes = [...content.hotTakes];
                hotTakes[i] = { ...take, text: v };
                patch("hotTakes", hotTakes);
              }} />
            </div>
          </Card>
        ))}
      </Section>

      <Section
        title="About pillars (Build / Fix / Experiment)"
        onAdd={() =>
          patch("pillars", [
            ...content.pillars,
            { emoji: "✨", title: "New", text: "Description", color: "bg-lemon" },
          ])
        }
      >
        {content.pillars.map((pillar, i) => (
          <Card
            key={i}
            title={pillar.title}
            onRemove={() => patch("pillars", content.pillars.filter((_, j) => j !== i))}
          >
            <TextInput label="Title" value={pillar.title} onChange={(v) => {
              const pillars = [...content.pillars];
              pillars[i] = { ...pillar, title: v };
              patch("pillars", pillars);
            }} />
            <TextInput label="Emoji" value={pillar.emoji} onChange={(v) => {
              const pillars = [...content.pillars];
              pillars[i] = { ...pillar, emoji: v };
              patch("pillars", pillars);
            }} />
            <ColorSelect label="Color" value={pillar.color} onChange={(v) => {
              const pillars = [...content.pillars];
              pillars[i] = { ...pillar, color: v };
              patch("pillars", pillars);
            }} />
            <div className="sm:col-span-2">
              <TextArea
                label="Description"
                value={pillar.text}
                onChange={(v) => {
                  const pillars = [...content.pillars];
                  pillars[i] = { ...pillar, text: v };
                  patch("pillars", pillars);
                }}
              />
            </div>
          </Card>
        ))}
      </Section>
    </div>
  );
}
