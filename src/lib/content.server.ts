import "server-only";
import fs from "fs";
import path from "path";
import type { SiteContent } from "./types";
import { scrubUnsafeContent } from "./safe-url";

const CONTENT_PATH = path.join(process.cwd(), "data/content.json");

export function getContent(): SiteContent {
  const raw = fs.readFileSync(CONTENT_PATH, "utf-8");
  // Strip any unsafe link or image path before it can reach a page (defence in depth).
  const data = scrubUnsafeContent(JSON.parse(raw) as SiteContent);
  if (!data.site.instagram) {
    data.site.instagram = "https://www.instagram.com/mandeep_sd/";
  }
  data.copy = {
    ...data.copy,
    featuredProjectTitle: data.copy.featuredProjectTitle ?? "Featured build",
  };
  return data;
}

export function saveContent(content: SiteContent): void {
  fs.writeFileSync(CONTENT_PATH, `${JSON.stringify(content, null, 2)}\n`, "utf-8");
}
