import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { getContent } from "@/lib/content.server";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { site } = getContent();
  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-6xl min-w-0 px-4 pb-8 sm:px-6 md:px-8">
        {children}
      </main>
      <Footer site={site} />
    </>
  );
}
