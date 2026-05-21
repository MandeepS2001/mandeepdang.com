import { getContent } from "@/lib/content.server";
import { getGuestbookEntries } from "@/lib/guestbook.server";
import { GuestbookForm } from "@/components/GuestbookForm";
import { PageHeader } from "@/components/PageHeader";

export const dynamic = "force-dynamic";

function formatWhen(iso: string) {
  try {
    return new Intl.DateTimeFormat("en-AU", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function GuestbookPage() {
  const { copy } = getContent();
  const entries = getGuestbookEntries({ approvedOnly: true });

  return (
    <>
      <PageHeader
        title={copy.guestbookTitle}
        subtitle={copy.guestbookSubtitle}
        accent="bg-coral"
      />

      <GuestbookForm />

      <section className="mt-16">
        <h2 className="font-display text-2xl font-extrabold md:text-3xl">On the wall</h2>
        {entries.length === 0 ? (
          <p className="mt-6 rounded-2xl border-4 border-dashed border-ink/30 py-12 text-center font-bold opacity-60">
            Crickets… be the first entry.
          </p>
        ) : (
          <ul className="mt-6 flex flex-col gap-6">
            {entries.map((e) => (
              <li key={e.id} className="sticker rounded-3xl bg-white p-6 text-ink-fixed md:p-8 dark:border-cream/25 dark:bg-zinc-900 dark:text-zinc-100">
                <p className="font-display text-xl font-extrabold">{e.name}</p>
                <p className="mt-3 whitespace-pre-wrap leading-relaxed">{e.message}</p>
                <p className="mt-4 text-xs font-bold uppercase tracking-wider opacity-40">
                  {formatWhen(e.createdAt)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
