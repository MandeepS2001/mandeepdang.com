"use client";

import type { SiteContent } from "@/lib/types";
import { Card, ColorSelect, Section, TextArea, TextInput } from "./admin-ui";

type Props = {
  content: SiteContent;
  onChange: (content: SiteContent) => void;
  /** Uploads a file and returns its public URL, or null on failure. */
  onUpload?: (file: File) => Promise<string | null>;
};

export function AdminProjectsTab({ content, onChange, onUpload }: Props) {
  const patch = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) =>
    onChange({ ...content, [key]: value });

  const names = content.projects.map((p) => p.name);

  return (
    <div className="flex flex-col gap-8">
      <Section title="Featured on home">
        <p className="mb-3 text-sm text-ink-fixed/70">
          Pick one project to spotlight above the grid (optional).
        </p>
        <label className="block text-ink-fixed">
          <span className="text-sm font-bold text-ink-fixed">Featured project</span>
          <select
            className="mt-1 w-full max-w-md rounded-xl border-4 border-ink-fixed bg-white px-4 py-3 font-bold text-ink-fixed outline-none focus:bg-lemon/40"
            value={content.featuredProjectName ?? ""}
            onChange={(e) => {
              const v = e.target.value;
              onChange({
                ...content,
                featuredProjectName: v === "" ? undefined : v,
              });
            }}
          >
            <option value="">None</option>
            {names.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </Section>

      <Section
      title="Projects"
      onAdd={() =>
        patch("projects", [
          ...content.projects,
          { name: "Project", stack: "Stack", desc: "Description", color: "bg-sky" },
        ])
      }
    >
      {content.projects.map((project, i) => (
        <Card
          key={i}
          title={project.name}
          onRemove={() =>
            patch(
              "projects",
              content.projects.filter((_, j) => j !== i),
            )
          }
        >
          <TextInput
            label="Name"
            value={project.name}
            onChange={(v) => {
              const projects = [...content.projects];
              projects[i] = { ...project, name: v };
              patch("projects", projects);
            }}
          />
          <TextInput
            label="Stack"
            value={project.stack}
            onChange={(v) => {
              const projects = [...content.projects];
              projects[i] = { ...project, stack: v };
              patch("projects", projects);
            }}
          />
          <TextInput
            label="URL (optional)"
            value={project.url ?? ""}
            onChange={(v) => {
              const projects = [...content.projects];
              projects[i] = { ...project, url: v || undefined };
              patch("projects", projects);
            }}
          />
          <TextInput
            label="Screenshot path (optional, e.g. /projects/name.webp)"
            value={project.image ?? ""}
            onChange={(v) => {
              const projects = [...content.projects];
              projects[i] = { ...project, image: v || undefined };
              patch("projects", projects);
            }}
          />
          {onUpload && (
            <label className="block text-sm font-bold text-ink-fixed">
              Upload a screenshot
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="mt-1 block w-full text-sm"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const url = await onUpload(file);
                  if (!url) return;
                  const projects = [...content.projects];
                  projects[i] = { ...project, image: url };
                  patch("projects", projects);
                }}
              />
            </label>
          )}
          <ColorSelect
            label="Color"
            value={project.color}
            onChange={(v) => {
              const projects = [...content.projects];
              projects[i] = { ...project, color: v };
              patch("projects", projects);
            }}
          />
          <div className="sm:col-span-2">
            <TextArea
              label="Description"
              value={project.desc}
              onChange={(v) => {
                const projects = [...content.projects];
                projects[i] = { ...project, desc: v };
                patch("projects", projects);
              }}
              rows={3}
            />
          </div>
        </Card>
      ))}
    </Section>
    </div>
  );
}
