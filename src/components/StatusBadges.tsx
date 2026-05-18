import type { SiteCopy } from "@/lib/types";

export function StatusBadges({ copy }: { copy: SiteCopy }) {
  return (
    <div className="mt-8 flex flex-wrap gap-3">
      <span className="rounded-full border-4 border-ink bg-mint px-4 py-2 text-sm font-bold">
        {copy.currentlyLine}
      </span>
      <span className="rounded-full border-4 border-ink bg-lemon px-4 py-2 text-sm font-bold">
        {copy.deployFridayScore}
      </span>
      <span className="rounded-full border-4 border-ink bg-coral px-4 py-2 text-sm font-bold">
        {copy.availabilityLabel}
      </span>
    </div>
  );
}
