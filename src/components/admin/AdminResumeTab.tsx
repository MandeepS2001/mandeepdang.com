"use client";

import type { SiteContent } from "@/lib/types";
import { Card, Section, TextArea, TextInput } from "./admin-ui";

type Props = {
  content: SiteContent;
  onChange: (content: SiteContent) => void;
};

export function AdminResumeTab({ content, onChange }: Props) {
  const patch = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) =>
    onChange({ ...content, [key]: value });

  return (
    <div className="flex flex-col gap-8">
      <Section
        title="Experience"
        onAdd={() =>
          patch("experience", [
            ...content.experience,
            {
              role: "Role",
              company: "Company",
              location: "Location",
              period: "Dates",
              highlights: ["Highlight"],
            },
          ])
        }
      >
        {content.experience.map((job, i) => (
          <Card
            key={i}
            title={job.role}
            onRemove={() =>
              patch(
                "experience",
                content.experience.filter((_, j) => j !== i),
              )
            }
          >
            <TextInput
              label="Role"
              value={job.role}
              onChange={(v) => {
                const experience = [...content.experience];
                experience[i] = { ...job, role: v };
                patch("experience", experience);
              }}
            />
            <TextInput
              label="Company"
              value={job.company}
              onChange={(v) => {
                const experience = [...content.experience];
                experience[i] = { ...job, company: v };
                patch("experience", experience);
              }}
            />
            <TextInput
              label="Location"
              value={job.location}
              onChange={(v) => {
                const experience = [...content.experience];
                experience[i] = { ...job, location: v };
                patch("experience", experience);
              }}
            />
            <TextInput
              label="Period"
              value={job.period}
              onChange={(v) => {
                const experience = [...content.experience];
                experience[i] = { ...job, period: v };
                patch("experience", experience);
              }}
            />
            <div className="sm:col-span-2">
              <TextArea
                label="Highlights (one per line)"
                value={job.highlights.join("\n")}
                onChange={(v) => {
                  const experience = [...content.experience];
                  experience[i] = {
                    ...job,
                    highlights: v.split("\n").filter(Boolean),
                  };
                  patch("experience", experience);
                }}
                rows={4}
              />
            </div>
          </Card>
        ))}
      </Section>

      <Section
        title="Education"
        onAdd={() =>
          patch("education", [
            ...content.education,
            {
              school: "School",
              degree: "Degree",
              location: "Location",
              year: "Year",
              badge: "🎓",
            },
          ])
        }
      >
        {content.education.map((edu, i) => (
          <Card
            key={i}
            title={edu.school}
            onRemove={() =>
              patch(
                "education",
                content.education.filter((_, j) => j !== i),
              )
            }
          >
            <TextInput
              label="School"
              value={edu.school}
              onChange={(v) => {
                const education = [...content.education];
                education[i] = { ...edu, school: v };
                patch("education", education);
              }}
            />
            <TextInput
              label="Degree"
              value={edu.degree}
              onChange={(v) => {
                const education = [...content.education];
                education[i] = { ...edu, degree: v };
                patch("education", education);
              }}
            />
            <TextInput
              label="Location"
              value={edu.location}
              onChange={(v) => {
                const education = [...content.education];
                education[i] = { ...edu, location: v };
                patch("education", education);
              }}
            />
            <TextInput
              label="Year"
              value={edu.year}
              onChange={(v) => {
                const education = [...content.education];
                education[i] = { ...edu, year: v };
                patch("education", education);
              }}
            />
            <TextInput
              label="Badge emoji"
              value={edu.badge}
              onChange={(v) => {
                const education = [...content.education];
                education[i] = { ...edu, badge: v };
                patch("education", education);
              }}
            />
            <TextInput
              label="Note (optional)"
              value={edu.note ?? ""}
              onChange={(v) => {
                const education = [...content.education];
                education[i] = { ...edu, note: v || undefined };
                patch("education", education);
              }}
            />
          </Card>
        ))}
      </Section>

      <Section
        title="Skills"
        onAdd={() =>
          patch("skills", [...content.skills, { group: "New group", items: ["Skill"] }])
        }
      >
        {content.skills.map((group, i) => (
          <Card
            key={i}
            title={group.group}
            onRemove={() =>
              patch(
                "skills",
                content.skills.filter((_, j) => j !== i),
              )
            }
          >
            <TextInput
              label="Group name"
              value={group.group}
              onChange={(v) => {
                const skills = [...content.skills];
                skills[i] = { ...group, group: v };
                patch("skills", skills);
              }}
            />
            <div className="sm:col-span-2">
              <TextArea
                label="Skills (comma-separated)"
                value={group.items.join(", ")}
                onChange={(v) => {
                  const skills = [...content.skills];
                  skills[i] = {
                    ...group,
                    items: v.split(",").map((s) => s.trim()).filter(Boolean),
                  };
                  patch("skills", skills);
                }}
              />
            </div>
          </Card>
        ))}
      </Section>

      <Section
        title="Certifications"
        onAdd={() => patch("certifications", [...content.certifications, "New certification"])}
        addLabel="Add cert"
      >
        {content.certifications.map((cert, i) => (
          <Card
            key={i}
            title={`Cert ${i + 1}`}
            onRemove={() =>
              patch(
                "certifications",
                content.certifications.filter((_, j) => j !== i),
              )
            }
          >
            <div className="sm:col-span-2">
              <TextInput
                label="Certification"
                value={cert}
                onChange={(v) => {
                  const certifications = [...content.certifications];
                  certifications[i] = v;
                  patch("certifications", certifications);
                }}
              />
            </div>
          </Card>
        ))}
      </Section>
    </div>
  );
}
