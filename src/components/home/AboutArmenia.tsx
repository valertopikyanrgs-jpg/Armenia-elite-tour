"use client";

import { motion } from "framer-motion";
import { useApp } from "@/context/AppProviders";
import { CoverImage } from "@/components/ui/CoverImage";

export function AboutArmenia() {
  const { t } = useApp();

  return (
    <section id="about" className="relative overflow-hidden bg-ink-900 py-20 md:py-28">
      <div className="absolute inset-0 opacity-25">
        <CoverImage src="/images/hero-2.jpg" alt="" sizes="100vw" />
      </div>
      <div className="absolute inset-0 bg-ink-950/80" />
      <div className="relative mx-auto max-w-7xl px-4 md:px-6">
        <p className="text-xs uppercase tracking-[0.32em] text-gold-400">
          {t.about.kicker}
        </p>
        <h2 className="font-display mt-3 max-w-2xl text-3xl text-gold-50 md:text-5xl">
          {t.about.title}
        </h2>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-gold-100/70">
          {t.about.body}
        </p>
        <div className="mt-12 grid grid-cols-2 gap-6 md:grid-cols-4">
          {t.about.facts.map((fact, i) => (
            <motion.div
              key={fact.label}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <p className="font-display gold-text text-3xl md:text-4xl">
                {fact.value}
              </p>
              <p className="mt-1 text-xs uppercase tracking-[0.16em] text-gold-100/50">
                {fact.label}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
