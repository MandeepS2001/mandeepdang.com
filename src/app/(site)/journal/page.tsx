import { getContent } from "@/lib/content.server";
import { getReactionTallies, mergePostReactions } from "@/lib/reactions.server";
import { JournalClient } from "@/components/JournalClient";

export const dynamic = "force-dynamic";

export default function JournalPage() {
  const { journalProfile, feedPosts } = getContent();
  const tallies = getReactionTallies();
  const withReactions = feedPosts.map((p) => ({
    ...p,
    reactionCounts: mergePostReactions(p.id, tallies),
  }));
  return <JournalClient profile={journalProfile} feedPosts={withReactions} />;
}
