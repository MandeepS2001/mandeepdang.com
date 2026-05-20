import "server-only";
import fs from "fs";
import path from "path";
import { createHash, randomUUID } from "crypto";
import type { GuestbookEntry } from "./types";

const GUESTBOOK_PATH = path.join(process.cwd(), "data/guestbook.json");

type Store = { entries: GuestbookEntry[] };

function readStore(): Store {
  if (!fs.existsSync(GUESTBOOK_PATH)) {
    return { entries: [] };
  }
  try {
    const raw = fs.readFileSync(GUESTBOOK_PATH, "utf-8");
    const data = JSON.parse(raw) as Store;
    if (!Array.isArray(data.entries)) return { entries: [] };
    return data;
  } catch {
    return { entries: [] };
  }
}

function writeStore(store: Store) {
  fs.mkdirSync(path.dirname(GUESTBOOK_PATH), { recursive: true });
  fs.writeFileSync(GUESTBOOK_PATH, `${JSON.stringify(store, null, 2)}\n`, "utf-8");
}

export function getGuestbookEntries(options: { approvedOnly: boolean }): GuestbookEntry[] {
  const { entries } = readStore();
  const sorted = [...entries].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  if (options.approvedOnly) {
    return sorted.filter((e) => e.approved);
  }
  return sorted;
}

export function appendGuestbookEntry(input: {
  name: string;
  message: string;
  ipHash: string;
}): GuestbookEntry {
  const entry: GuestbookEntry = {
    id: randomUUID(),
    name: input.name,
    message: input.message,
    createdAt: new Date().toISOString(),
    approved: false,
    ipHash: input.ipHash,
  };
  const store = readStore();
  store.entries.push(entry);
  writeStore(store);
  return entry;
}

export function countRecentSubmissionsByIp(ipHash: string, withinMs: number): number {
  const since = Date.now() - withinMs;
  return readStore().entries.filter(
    (e) => e.ipHash === ipHash && new Date(e.createdAt).getTime() > since,
  ).length;
}

export function setGuestbookApproved(id: string, approved: boolean): boolean {
  const store = readStore();
  const i = store.entries.findIndex((e) => e.id === id);
  if (i === -1) return false;
  store.entries[i] = { ...store.entries[i], approved };
  writeStore(store);
  return true;
}

export function deleteGuestbookEntry(id: string): boolean {
  const store = readStore();
  const next = store.entries.filter((e) => e.id !== id);
  if (next.length === store.entries.length) return false;
  store.entries = next;
  writeStore(store);
  return true;
}

export function hashIp(ip: string | null): string {
  if (!ip) return "unknown";
  return createHash("sha256").update(ip.trim()).digest("hex").slice(0, 24);
}
