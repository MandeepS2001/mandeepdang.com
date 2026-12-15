"use client";

import { motion } from "framer-motion";

type PageHeaderProps = {
  title: string;
  subtitle?: string;
  /** Legacy prop from the old sticker design; ignored. */
  accent?: string;
};

export function PageHeader({ title, subtitle }: PageHeaderProps) {
  return (
    <motion.header
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="mb-14 border-b border-white/10 pb-10 pt-10 md:mb-20 md:pt-16"
    >
      <p className="font-mono-label text-amber">{subtitle ?? "Page"}</p>
      <h1 className="font-serif mt-4 text-6xl leading-[0.92] text-paper md:text-8xl">{title}</h1>
    </motion.header>
  );
}
