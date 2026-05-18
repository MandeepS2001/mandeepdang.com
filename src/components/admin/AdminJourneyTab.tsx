"use client";

import type { SiteContent } from "@/lib/types";
import { Card, ColorSelect, Section, TextArea, TextInput } from "./admin-ui";

type Props = {
  content: SiteContent;
  onChange: (content: SiteContent) => void;
};

export function AdminJourneyTab({ content, onChange }: Props) {
  const patch = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) =>
    onChange({ ...content, [key]: value });

  return (
    <Section
      title="Journey stops"
      onAdd={() =>
        patch("journey", [
          ...content.journey,
          {
            country: "New stop",
            emoji: "✈️",
            years: "Year",
            color: "bg-sky",
            blurb: "Your story here…",
          },
        ])
      }
      addLabel="Add stop"
    >
      {content.journey.map((stop, i) => (
        <Card
          key={i}
          title={`Stop ${i + 1}: ${stop.country}`}
          onRemove={() =>
            patch(
              "journey",
              content.journey.filter((_, j) => j !== i),
            )
          }
        >
          <TextInput
            label="Country"
            value={stop.country}
            onChange={(v) => {
              const journey = [...content.journey];
              journey[i] = { ...stop, country: v };
              patch("journey", journey);
            }}
          />
          <TextInput
            label="Emoji"
            value={stop.emoji}
            onChange={(v) => {
              const journey = [...content.journey];
              journey[i] = { ...stop, emoji: v };
              patch("journey", journey);
            }}
          />
          <TextInput
            label="Years"
            value={stop.years}
            onChange={(v) => {
              const journey = [...content.journey];
              journey[i] = { ...stop, years: v };
              patch("journey", journey);
            }}
          />
          <ColorSelect
            label="Color"
            value={stop.color}
            onChange={(v) => {
              const journey = [...content.journey];
              journey[i] = { ...stop, color: v };
              patch("journey", journey);
            }}
          />
          <div className="sm:col-span-2">
            <TextArea
              label="Story"
              value={stop.blurb}
              onChange={(v) => {
                const journey = [...content.journey];
                journey[i] = { ...stop, blurb: v };
                patch("journey", journey);
              }}
              rows={4}
            />
          </div>
        </Card>
      ))}
    </Section>
  );
}
