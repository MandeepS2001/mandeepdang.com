import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import fs from "fs";
import path from "path";
import { isAuthenticated } from "@/lib/auth";
import { matchesDeclaredImageType } from "@/lib/image-bytes";
import { isSameOrigin } from "@/lib/security";

const PHOTOS_DIR = path.join(process.cwd(), "public/photos");
const MAX_SIZE = 5 * 1024 * 1024; // 5MB
// The extension is chosen from the verified type — never from the uploaded file name —
// so a file can't be served as HTML/SVG/JS.
const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};
const noStore = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403, headers: noStore });
  }
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: noStore });
  }
  if (Number(request.headers.get("content-length") ?? "0") > MAX_SIZE + 64 * 1024) {
    return NextResponse.json({ error: "File too large (max 5MB)" }, { status: 413, headers: noStore });
  }

  let file: FormDataEntryValue | null;
  try {
    file = (await request.formData()).get("file");
  } catch {
    return NextResponse.json({ error: "Invalid upload" }, { status: 400, headers: noStore });
  }
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400, headers: noStore });
  }

  const ext = EXT[file.type];
  if (!ext) {
    return NextResponse.json({ error: "Only JPEG, PNG, WebP, and GIF allowed" }, { status: 400, headers: noStore });
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "File too large (max 5MB)" }, { status: 413, headers: noStore });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!matchesDeclaredImageType(buffer, file.type)) {
    return NextResponse.json({ error: "File content does not match image type" }, { status: 400, headers: noStore });
  }

  const stem =
    path
      .parse(file.name)
      .name.toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "upload";
  const filename = `${Date.now()}-${randomBytes(4).toString("hex")}-${stem}.${ext}`;

  try {
    fs.mkdirSync(PHOTOS_DIR, { recursive: true });
    fs.writeFileSync(path.join(PHOTOS_DIR, filename), buffer, { flag: "wx" });
  } catch {
    return NextResponse.json(
      { error: "Couldn't save the file on this server (uploads only work when running locally)." },
      { status: 500, headers: noStore },
    );
  }

  return NextResponse.json({ url: `/photos/${filename}` }, { headers: noStore });
}
