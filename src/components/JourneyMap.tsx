"use client";

import { motion } from "framer-motion";
import type { JourneyStop } from "@/lib/types";

export function JourneyMap({ journey }: { journey: JourneyStop[] }) {
  return (
    <div className="relative">
      <div className="absolute left-8 top-0 hidden h-full w-1 bg-ink md:block" />
      <div className="flex flex-col gap-8 md:gap-12">
        {journey.map((stop, i) => (
          <motion.article
            key={stop.country}
            initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.15 }}
            className={`relative md:ml-16 ${i % 2 === 1 ? "md:-rotate-1" : "md:rotate-1"}`}
          >
            <span className="absolute -left-2 top-8 hidden h-5 w-5 rounded-full border-4 border-ink bg-white md:-left-[3.35rem] md:block" />
            <div className={`sticker grain rounded-3xl p-6 md:p-8 ${stop.color}`}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="text-4xl">{stop.emoji}</span>
                  <h3 className="font-display mt-2 text-3xl font-extrabold md:text-4xl">
                    {stop.country}
                  </h3>
                  <p className="mt-1 font-bold opacity-70">{stop.years}</p>
                </div>
                <span className="rounded-xl border-4 border-ink bg-white px-3 py-1 text-sm font-bold">
                  Stop {i + 1}
                </span>
              </div>
              <p className="mt-4 max-w-xl text-lg leading-relaxed">{stop.blurb}</p>
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  );
}
