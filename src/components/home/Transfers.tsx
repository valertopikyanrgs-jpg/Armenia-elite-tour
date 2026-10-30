"use client";

import { motion } from "framer-motion";
import { Users } from "lucide-react";
import { useApp } from "@/context/AppProviders";
import { formatPrice } from "@/lib/currency";
import { CoverImage } from "@/components/ui/CoverImage";

export function Transfers() {
  const { t, locale, currency, transfers, rates } = useApp();

  return (
    <section id="transfers" className="bg-ink-900 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <p className="text-xs uppercase tracking-[0.32em] text-gold-400">
          {t.transfers.kicker}
        </p>
        <h2 className="font-display mt-3 text-3xl text-gold-50 md:text-5xl">
          {t.transfers.title}
        </h2>
        <p className="mt-4 max-w-xl text-gold-100/60">{t.transfers.subtitle}</p>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {transfers.map((car, i) => (
            <motion.article
              key={car.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -6 }}
              className="overflow-hidden rounded-2xl border border-gold-500/15 bg-ink-800"
            >
              {car.image ? (
                <div className="relative h-40">
                  <CoverImage src={car.image} alt={car.vehicle[locale]} sizes="(min-width: 768px) 33vw, 100vw" />
                </div>
              ) : null}
              <div className="p-6">
              <h3 className="font-display text-2xl text-gold-50">
                {car.vehicle[locale]}
              </h3>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-gold-100/50">
                <Users className="h-4 w-4" />
                {car.seats} {t.transfers.seats}
              </p>
              <ul className="mt-5 space-y-2 text-sm text-gold-100/65">
                {car.features.map((f) => (
                  <li key={f.en} className="flex gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-400" />
                    {f[locale]}
                  </li>
                ))}
              </ul>
              <p className="mt-6 font-display text-2xl text-gold-200">
                {t.transfers.from} {formatPrice(car.priceUsd, currency, rates)}
              </p>
              <a
                href="#contact"
                className="mt-4 inline-block text-xs uppercase tracking-[0.16em] text-gold-400 hover:text-gold-200"
              >
                {t.tours.book} →
              </a>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
