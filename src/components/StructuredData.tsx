import { getContent } from "@/lib/content.server";
import { SITE_URL } from "@/lib/site-url";

/** schema.org Person + WebSite, so search engines know who the site is about. */
export function StructuredData() {
  const { site, education, skills, experience } = getContent();
  const current = experience[0];
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#person`,
        name: site.name,
        url: SITE_URL,
        email: `mailto:${site.email}`,
        image: `${SITE_URL}/opengraph-image`,
        jobTitle: current?.role ?? "Full-stack developer",
        ...(current?.company ? { worksFor: { "@type": "Organization", name: current.company } } : {}),
        address: { "@type": "PostalAddress", addressLocality: "Clayton", addressRegion: "VIC", addressCountry: "AU" },
        alumniOf: education.map((e) => ({ "@type": "CollegeOrUniversity", name: e.school })),
        knowsAbout: skills.flatMap((g) => g.items),
        sameAs: [site.linkedin, site.github, site.instagram].filter(Boolean),
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: site.name,
        publisher: { "@id": `${SITE_URL}/#person` },
        inLanguage: "en-AU",
      },
    ],
  };
  return (
    <script
      type="application/ld+json"
      // JSON from our own content file; escape "<" so it can't close the tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
