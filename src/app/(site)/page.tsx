import { getContent } from "@/lib/content.server";
import { HomeClient } from "@/components/HomeClient";

export default function HomePage() {
  const { site, copy, metrics, hotTakes, projects, certifications, featuredProjectName } =
    getContent();
  const featuredProject = featuredProjectName
    ? projects.find((p) => p.name === featuredProjectName)
    : undefined;
  return (
    <HomeClient
      site={site}
      copy={copy}
      metrics={metrics}
      hotTakes={hotTakes}
      projects={projects}
      certifications={certifications}
      featuredProject={featuredProject}
    />
  );
}
