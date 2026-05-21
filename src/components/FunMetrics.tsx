"use client";

import { motion } from "framer-motion";
import type { FunMetric } from "@/lib/types";

type Props = {
  title: string;
  subtitle: string;
  metrics: FunMetric[];
};

export function FunMetrics({ title, subtitle, metrics }: Props) {
  return (
    <section className="mt-20">
      <h2 className="font-display text-3xl font-extrabold sm:text-4xl md:text-5xl">{title}</h2>
      <p className="mt-2 max-w-xl text-lg opacity-70">{subtitle}</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.map((metric, i) => (
          <motion.article
            key={`${metric.label}-${i}`}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.06 }}
            whileHover={{ rotate: i % 2 === 0 ? -1 : 1, scale: 1.02 }}
            className={`sticker rounded-3xl p-6 ${metric.color} ${
              metric.color.includes("magenta") ? "text-white" : "text-ink-fixed"
            }`}
          >
            <span className="text-4xl">{metric.emoji}</span>
            <p className="font-display mt-4 text-3xl font-extrabold leading-none sm:text-4xl md:text-5xl">
              {metric.value}
            </p>
            <p className="mt-3 font-bold leading-snug">{metric.label}</p>
            {metric.suffix ? (
              <p className="mt-1 text-sm font-medium opacity-70">{metric.suffix}</p>
            ) : null}
          </motion.article>
        ))}
      </div>
    </section>
  );
}
