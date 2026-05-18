"use client";

import type { SiteContent } from "@/lib/types";
import { Card, ColorSelect, Section, TextArea, TextInput } from "./admin-ui";

type Props = {
  content: SiteContent;
  onChange: (content: SiteContent) => void;
};

export function AdminProjectsTab({ content, onChange }: Props) {
  const patch = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) =>
    onChange({ ...content, [key]: value });

  return (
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
  );
}
