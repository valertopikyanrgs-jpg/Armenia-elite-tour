"use client";

import { useApp } from "@/context/AppProviders";
import { TourCard } from "./TourCard";

export function FeaturedTours() {
  const { t, tours } = useApp();

  return (
    <section id="tours" className="bg-ink-950 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <p className="text-xs uppercase tracking-[0.32em] text-gold-400">
          {t.tours.kicker}
        </p>
        <h2 className="font-display mt-3 text-3xl text-gold-50 md:text-5xl">
          {t.tours.title}
        </h2>
        <p className="mt-4 max-w-xl text-gold-100/60">{t.tours.subtitle}</p>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tours.map((tour) => (
            <TourCard key={tour.id} tour={tour} />
          ))}
        </div>
      </div>
    </section>
  );
}
