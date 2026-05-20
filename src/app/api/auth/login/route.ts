import { NextResponse } from "next/server";
import {
  constantTimeEqualString,
  createSessionToken,
  getAdminCredentials,
  isSessionSigningConfigured,
  SESSION_COOKIE,
} from "@/lib/auth";

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function POST(request: Request) {
  const creds = getAdminCredentials();
  const secretOk = isSessionSigningConfigured();

  if (!creds || !secretOk) {
    return NextResponse.json(
      { error: "Server authentication is not configured." },
      { status: 503 },
    );
  }

  let body: { username?: string; password?: string };
  try {
    body = (await request.json()) as { username?: string; password?: string };
  } catch {
    await sleep(350);
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const username = typeof body.username === "string" ? body.username : "";
  const password = typeof body.password === "string" ? body.password : "";

  const userOk = constantTimeEqualString(username, creds.username);
  const passOk = constantTimeEqualString(password, creds.password);

  if (!userOk || !passOk) {
    await sleep(350 + Math.floor(Math.random() * 200));
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const token = createSessionToken();
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE.name, token, SESSION_COOKIE);
  return response;
}
