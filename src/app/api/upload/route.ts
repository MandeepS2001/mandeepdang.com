import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import fs from "fs";
import path from "path";
import { verifySessionToken } from "@/lib/auth";
import { matchesDeclaredImageType } from "@/lib/image-bytes";

const PHOTOS_DIR = path.join(process.cwd(), "public/photos");
const MAX_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export async function POST(request: Request) {
  const cookieStore = await cookies();
  if (!verifySessionToken(cookieStore.get("admin_session")?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  if (!ALLOWED.includes(file.type)) {
    return NextResponse.json(
      { error: "Only JPEG, PNG, WebP, and GIF allowed" },
      { status: 400 },
    );
  }

  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "File too large (max 5MB)" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!matchesDeclaredImageType(buffer, file.type)) {
    return NextResponse.json(
      { error: "File content does not match image type" },
      { status: 400 },
    );
  }

  if (!fs.existsSync(PHOTOS_DIR)) {
    fs.mkdirSync(PHOTOS_DIR, { recursive: true });
  }

  const base = path.basename(file.name.replace(/[^a-zA-Z0-9.-]/g, "_"));
  const safeName = base.length > 0 ? base : "upload";
  const filename = `${Date.now()}-${safeName}`;
  const filepath = path.join(PHOTOS_DIR, filename);
  fs.writeFileSync(filepath, buffer);

  return NextResponse.json({ url: `/photos/${filename}` });
}
