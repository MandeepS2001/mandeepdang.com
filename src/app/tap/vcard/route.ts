import { NextResponse } from "next/server";
import { getContent } from "@/lib/content.server";

function vcardEscape(s: string) {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

/** vCard 3.0 N: Family;Given;Additional;Prefix;Suffix */
function nField(fullName: string) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2) {
    const one = vcardEscape(parts[0] ?? "Contact");
    return `${one};${one};;;`;
  }
  const family = vcardEscape(parts[parts.length - 1]!);
  const given = vcardEscape(parts.slice(0, -1).join(" "));
  return `${family};${given};;;`;
}

export function GET() {
  const { site } = getContent();
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "https://mandeepdang.com";
  const instagram = site.instagram ?? "https://www.instagram.com/mandeep_sd/";
  const noteLines = [
    `Portfolio: ${siteUrl}`,
    `LinkedIn: ${site.linkedin}`,
    `Instagram: ${instagram}`,
    `GitHub: ${site.github}`,
  ];
  const note = vcardEscape(noteLines.join("\n"));

  const body = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${vcardEscape(site.name)}`,
    `N:${nField(site.name)}`,
    `EMAIL;TYPE=INTERNET:${vcardEscape(site.email)}`,
    `TEL;TYPE=CELL:${vcardEscape(site.phone.replace(/\s/g, ""))}`,
    `URL;TYPE=portfolio:${vcardEscape(siteUrl)}`,
    `NOTE:${note}`,
    "END:VCARD",
  ].join("\r\n");

  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": 'attachment; filename="mandeep-dang.vcf"',
      "Cache-Control": "private, max-age=300",
    },
  });
}
