import type { Metadata } from "next";
import { GamesClient } from "@/components/games/GamesClient";

export const metadata: Metadata = {
  title: "Games",
  description:
    "Seven small games built into mandeepdang.com: Meteor run, an atlas quiz of the 13 countries on my globe, a code typing race, and more.",
  alternates: { canonical: "/games" },
};

export default function GamesPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-24 pt-32 md:px-8">
      <header className="mb-12 max-w-2xl">
        <p className="font-mono-label text-amber">Arcade · seven games</p>
        <h1 className="font-serif mt-3 text-6xl leading-[0.95] text-paper md:text-7xl">
          Take a break<span className="text-amber">.</span>
        </h1>
        <p className="mt-5 text-lg text-paper/75">
          Small games I built into the site, from dodging meteors to naming the flags of every
          country I&apos;m connected to. Your best scores stick around.
        </p>
      </header>
      <GamesClient />
    </div>
  );
}
