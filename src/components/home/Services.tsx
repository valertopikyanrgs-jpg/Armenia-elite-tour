"use client";

import { motion } from "framer-motion";
import { Plane, Hotel, Car, Wine } from "lucide-react";
import { useApp } from "@/context/AppProviders";

const ICONS = [Plane, Hotel, Car, Wine];

export function Services() {
  const { t } = useApp();

  return (
    <section id="vip" className="relative bg-ink-900 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <p className="text-xs uppercase tracking-[0.32em] text-gold-400">
          {t.services.kicker}
        </p>
        <h2 className="font-display mt-3 max-w-2xl text-3xl text-gold-50 md:text-5xl">
          {t.services.title}
        </h2>
        <p className="mt-4 max-w-xl text-gold-100/60">{t.services.subtitle}</p>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {t.services.items.map((item, i) => {
            const Icon = ICONS[i];
            return (
              <motion.article
                key={item.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -6 }}
                className="group rounded-2xl border border-gold-500/15 bg-ink-800 p-6 shadow-lift"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gold-sheen text-ink-950 shadow-gold">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 font-display text-xl text-gold-50">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-gold-100/55">
                  {item.text}
                </p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
