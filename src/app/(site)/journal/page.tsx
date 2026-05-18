import { getContent } from "@/lib/content.server";
import { JournalClient } from "@/components/JournalClient";

export default function JournalPage() {
  const { journalProfile, feedPosts } = getContent();
  return <JournalClient profile={journalProfile} feedPosts={feedPosts} />;
}
