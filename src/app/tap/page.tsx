import type { Metadata } from "next";
import { TapClient } from "@/components/tap/TapClient";
import { getContent } from "@/lib/content.server";
import { buildTapQueryString, tapContextLabel } from "@/lib/tap-query";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hey — Mandeep Dang",
  description: "Quick links and contact from an NFC tap.",
  robots: { index: false, follow: false },
};

export default async function TapPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const { site } = getContent();
  const siteBase =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "https://mandeepdang.com";
  let portfolioHost = "mandeepdang.com";
  try {
    portfolioHost = new URL(siteBase).hostname.replace(/^www\./, "");
  } catch {
    portfolioHost = "mandeepdang.com";
  }

  const query = buildTapQueryString(sp);
  const tapPageUrl = `${siteBase}/tap${query}`;
  const contextLabel = tapContextLabel(sp);
  const instagram = site.instagram ?? "https://www.instagram.com/mandeep_sd/";

  return (
    <TapClient
      site={{
        name: site.name,
        tagline: site.tagline,
        location: site.location,
        email: site.email,
        phone: site.phone,
        linkedin: site.linkedin,
        github: site.github,
        instagram,
      }}
      portfolioUrl={siteBase}
      portfolioHost={portfolioHost}
      tapPageUrl={tapPageUrl}
      contextLabel={contextLabel}
    />
  );
}
