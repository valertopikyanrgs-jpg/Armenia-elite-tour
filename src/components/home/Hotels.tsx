"use client";

import { motion } from "framer-motion";
import { useApp } from "@/context/AppProviders";
import { formatPrice } from "@/lib/currency";
import { CoverImage } from "@/components/ui/CoverImage";

export function Hotels() {
  const { t, locale, hotels, currency, rates } = useApp();

  return (
    <section id="hotels" className="bg-ink-950 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <p className="text-xs uppercase tracking-[0.32em] text-gold-400">
          {t.hotels.kicker}
        </p>
        <h2 className="font-display mt-3 text-3xl text-gold-50 md:text-5xl">
          {t.hotels.title}
        </h2>
        <p className="mt-4 max-w-xl text-gold-100/60">{t.hotels.subtitle}</p>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {hotels.map((hotel) => (
            <motion.article
              key={hotel.id}
              whileHover={{ y: -6 }}
              id={`hotel-${hotel.id}`}
              className="scroll-mt-28 overflow-hidden rounded-2xl border border-gold-500/15 bg-ink-800"
            >
              <div className="flex h-48">
                {(hotel.images.length ? hotel.images : [""]).slice(0, 3).map((image, index) => (
                  <div key={`${hotel.id}-${index}`} className="relative h-full flex-1">
                    {image ? (
                      <CoverImage src={image} alt={hotel.name[locale]} sizes="(min-width: 768px) 22vw, 50vw" />
                    ) : null}
                  </div>
                ))}
              </div>
              <div className="p-5">
                <h3 className="font-display text-xl text-gold-50">{hotel.name[locale]}</h3>
                <p className="mt-1 text-xs uppercase tracking-[0.16em] text-gold-400">
                  {hotel.place[locale]}
                </p>
                <p className="mt-3 text-sm text-gold-100/55">{hotel.note[locale]}</p>
                {hotel.priceUsd > 0 ? (
                  <p className="mt-4 text-sm text-gold-100">
                    <span className="text-[10px] uppercase tracking-[0.18em] text-gold-400">{t.transfers.from}</span>
                    <span className="mt-1 block font-display text-2xl text-gold-50">
                      {formatPrice(hotel.priceUsd, currency, rates)}
                    </span>
                    <span className="text-xs text-gold-100/50">/ {t.hotels.night}</span>
                  </p>
                ) : null}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
