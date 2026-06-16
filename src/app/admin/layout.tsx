import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin — Mandeep Dang",
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-zinc-200 text-ink-fixed [color-scheme:light] pt-[env(safe-area-inset-top,0px)]">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 md:px-8">{children}</div>
    </div>
  );
}
