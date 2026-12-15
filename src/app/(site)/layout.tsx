import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Cosmos } from "@/components/Cosmos";
import { getContent } from "@/lib/content.server";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { site } = getContent();
  return (
    <>
      <Cosmos />
      <Nav />
      <main className="mx-auto w-full max-w-6xl min-w-0 px-5 pb-8 pt-24 sm:px-8">
        {children}
      </main>
      <Footer site={site} />
    </>
  );
}
