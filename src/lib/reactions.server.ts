import "server-only";
import fs from "fs";
import path from "path";
import type { SiteContent } from "./types";

const REACTIONS_PATH = path.join(process.cwd(), "data/reactions.json");

type Store = { tallies: Record<string, Record<string, number>> };

function readStore(): Store {
  if (!fs.existsSync(REACTIONS_PATH)) {
    return { tallies: {} };
  }
  try {
    const raw = fs.readFileSync(REACTIONS_PATH, "utf-8");
    const data = JSON.parse(raw) as Store;
    if (!data.tallies || typeof data.tallies !== "object") return { tallies: {} };
    return data;
  } catch {
    return { tallies: {} };
  }
}

function writeStore(store: Store) {
  fs.mkdirSync(path.dirname(REACTIONS_PATH), { recursive: true });
  fs.writeFileSync(REACTIONS_PATH, `${JSON.stringify(store, null, 2)}\n`, "utf-8");
}

export function getReactionTallies(): Record<string, Record<string, number>> {
  return readStore().tallies;
}

export function mergePostReactions(
  postId: string,
  tallies: Record<string, Record<string, number>>,
): Record<string, number> {
  return { ...(tallies[postId] ?? {}) };
}

export function incrementReaction(postId: string, emoji: string): number {
  const store = readStore();
  if (!store.tallies[postId]) store.tallies[postId] = {};
  const prev = store.tallies[postId][emoji] ?? 0;
  const next = prev + 1;
  store.tallies[postId][emoji] = next;
  writeStore(store);
  return next;
}

export function postIdExistsInFeed(content: SiteContent, postId: string): boolean {
  return content.feedPosts.some((p) => p.id === postId);
}

export const REACT_COOKIE = "md_react_hist";
export const REACT_COOKIE_MAX_KEYS = 80;
