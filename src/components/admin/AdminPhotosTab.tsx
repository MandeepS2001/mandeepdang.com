"use client";

import Image from "next/image";
import type { SiteContent } from "@/lib/types";
import { Card, ColorSelect, Section, TextInput } from "./admin-ui";

type Props = {
  content: SiteContent;
  onChange: (content: SiteContent) => void;
  onUpload: (index: number, file: File) => Promise<void>;
  uploading: number | null;
};

export function AdminPhotosTab({
  content,
  onChange,
  onUpload,
  uploading,
}: Props) {
  const patch = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) =>
    onChange({ ...content, [key]: value });

  return (
    <Section
      title="Photo gallery"
      onAdd={() =>
        patch("photos", [
          ...content.photos,
          { caption: "New photo", emoji: "📷", color: "bg-sky" },
        ])
      }
      addLabel="Add photo"
    >
      {content.photos.map((photo, i) => (
        <Card
          key={i}
          title={photo.caption}
          onRemove={() =>
            patch(
              "photos",
              content.photos.filter((_, j) => j !== i),
            )
          }
        >
          <TextInput
            label="Caption"
            value={photo.caption}
            onChange={(v) => {
              const photos = [...content.photos];
              photos[i] = { ...photo, caption: v };
              patch("photos", photos);
            }}
          />
          <TextInput
            label="Emoji (fallback if no image)"
            value={photo.emoji}
            onChange={(v) => {
              const photos = [...content.photos];
              photos[i] = { ...photo, emoji: v };
              patch("photos", photos);
            }}
          />
          <ColorSelect
            label="Card color"
            value={photo.color}
            onChange={(v) => {
              const photos = [...content.photos];
              photos[i] = { ...photo, color: v };
              patch("photos", photos);
            }}
          />
          <div className="sm:col-span-2">
            <p className="text-sm font-bold text-ink-fixed">Image</p>
            {photo.image ? (
              <div className="relative mt-2 aspect-video max-w-xs overflow-hidden rounded-xl border-4 border-ink-fixed">
                <Image
                  src={photo.image}
                  alt={photo.caption}
                  fill
                  className="object-cover"
                />
              </div>
            ) : (
              <p className="mt-1 text-sm text-ink-fixed/60">No image — showing emoji on site</p>
            )}
            <label className="mt-3 inline-block cursor-pointer rounded-xl border-4 border-ink-fixed bg-lemon px-4 py-2 text-sm font-bold text-ink-fixed hover:-translate-y-0.5">
              {uploading === i ? "Uploading…" : "Upload image"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onUpload(i, file);
                }}
              />
            </label>
            {photo.image ? (
              <button
                type="button"
                className="ml-2 text-sm font-bold text-coral underline"
                onClick={() => {
                  const photos = [...content.photos];
                  const { image: _, ...rest } = photos[i];
                  photos[i] = rest;
                  patch("photos", photos);
                }}
              >
                Remove image
              </button>
            ) : null}
          </div>
        </Card>
      ))}
    </Section>
  );
}
