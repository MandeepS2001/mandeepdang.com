"use client";

import { motion } from "framer-motion";

type PageHeaderProps = {
  title: string;
  subtitle?: string;
  accent?: string;
};

export function PageHeader({
  title,
  subtitle,
  accent = "bg-coral",
}: PageHeaderProps) {
  return (
    <motion.header
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mb-12 md:mb-16"
    >
      <span
        className={`inline-block rounded-full border-4 border-ink px-4 py-1 text-sm font-bold uppercase tracking-wider ${accent}`}
      >
        {subtitle ?? "Page"}
      </span>
      <h1 className="font-display mt-4 text-4xl font-extrabold leading-[0.95] tracking-tight sm:text-5xl md:text-7xl">
        {title}
      </h1>
    </motion.header>
  );
}
