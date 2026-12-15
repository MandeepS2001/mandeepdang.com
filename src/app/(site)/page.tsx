import { getContent } from "@/lib/content.server";
import { buildChapters } from "@/lib/journey";
import { HomeClient } from "@/components/HomeClient";

export default function HomePage() {
  const {
    site,
    copy,
    journey,
    experience,
    education,
    projects,
    skills,
    certifications,
    featuredProjectName,
  } = getContent();
  const featuredProject = featuredProjectName
    ? projects.find((p) => p.name === featuredProjectName)
    : undefined;
  return (
    <HomeClient
      site={site}
      copy={copy}
      chapters={buildChapters(journey, experience, education)}
      projects={projects}
      skills={skills}
      certifications={certifications}
      featuredProject={featuredProject}
    />
  );
}
