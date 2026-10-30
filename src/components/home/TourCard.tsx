"use client";

import { motion } from "framer-motion";
import { Star, Car, UtensilsCrossed, UserRound, Hotel, Plane } from "lucide-react";
import type { Tour } from "@/types";
import { useApp } from "@/context/AppProviders";
import { formatPrice } from "@/lib/currency";
import { CoverImage } from "@/components/ui/CoverImage";

const INCLUDE_ICON = {
  transport: Car,
  lunch: UtensilsCrossed,
  guide: UserRound,
  hotel: Hotel,
  transfer: Plane,
};

export function TourCard({ tour }: { tour: Tour }) {
  const { locale, currency, t, openBooking, rates } = useApp();

  return (
    <motion.article
      layout
      whileHover={{ y: -8 }}
      transition={{ type: "spring", stiffness: 280, damping: 22 }}
      id={`tour-${tour.id}`}
      className="group flex h-full scroll-mt-28 flex-col overflow-hidden rounded-2xl border border-gold-500/15 bg-ink-800 shadow-lift"
    >
      <div className="relative h-56 overflow-hidden">
        <div className="absolute inset-0 transition duration-700 group-hover:scale-110">
          <CoverImage src={tour.image} alt={tour.title[locale]} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-transparent to-transparent" />
        <span className="absolute left-4 top-4 rounded-full bg-ink-950/80 px-3 py-1 text-[10px] uppercase tracking-[0.16em] text-gold-200">
          {tour.durationLabel[locale]}
        </span>
        <span className="absolute right-4 top-4 rounded-full border border-gold-400/40 bg-ink-950/70 px-2 py-1 text-[10px] uppercase tracking-widest text-gold-300">
          {t.booking[tour.type]}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 text-gold-300">
          <Star className="h-4 w-4 fill-gold-400 text-gold-400" />
          <span className="text-sm font-medium">{tour.rating.toFixed(1)}</span>
          <span className="text-xs text-gold-100/45">
            ({tour.reviews} {t.tours.reviews})
          </span>
        </div>
        <h3 className="font-display mt-2 text-xl text-gold-50">
          {tour.title[locale]}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm text-gold-100/55">
          {tour.description[locale]}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {tour.included.map((key) => {
            const Icon = INCLUDE_ICON[key];
            return (
              <span
                key={key}
                className="inline-flex items-center gap-1 rounded-full border border-gold-500/20 px-2.5 py-1 text-[10px] uppercase tracking-wider text-gold-200/80"
              >
                <Icon className="h-3 w-3" />
                {t.tours[key]}
              </span>
            );
          })}
        </div>
        <div className="mt-auto flex items-end justify-between pt-5">
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-gold-400">
              {t.tours.from}
            </p>
            <p className="font-display text-2xl text-gold-100">
              {formatPrice(tour.priceUsd, currency, rates)}
            </p>
            <p className="text-xs text-gold-100/40">{t.tours.perPerson}</p>
          </div>
          <button
            type="button"
            onClick={() => openBooking(tour)}
            className="rounded-full bg-gold-sheen px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink-950 shadow-gold transition hover:brightness-110"
          >
            {t.tours.book}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
