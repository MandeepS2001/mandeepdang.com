import { getContent } from "@/lib/content.server";
import { HomeClient } from "@/components/HomeClient";

export default function HomePage() {
  const { site, copy, metrics, hotTakes, projects, certifications } = getContent();
  return (
    <HomeClient
      site={site}
      copy={copy}
      metrics={metrics}
      hotTakes={hotTakes}
      projects={projects}
      certifications={certifications}
    />
  );
}
