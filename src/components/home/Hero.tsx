"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/context/AppProviders";
import { CoverImage } from "@/components/ui/CoverImage";
import { QuickBooking } from "./QuickBooking";

export function Hero() {
  const { t, locale, heroSlides } = useApp();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!heroSlides.length) return;
    const id = setInterval(
      () => setIndex((i) => (i + 1) % heroSlides.length),
      6500
    );
    return () => clearInterval(id);
  }, [heroSlides.length]);

  return (
    <section
      id="top"
      className="relative min-h-[100svh] overflow-hidden bg-[#1a140c]"
    >
      {heroSlides.map((slide, i) => (
        <div
          key={`${slide.image}-${i}`}
          className="absolute inset-0 transition-opacity duration-1000"
          style={{ opacity: i === index ? 1 : 0 }}
        >
          <CoverImage
            src={slide.image}
            alt=""
            priority={i === 0}
            sizes="100vw"
          />
        </div>
      ))}
      <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/35 to-ink-950" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink-950/70 via-transparent to-ink-950/30" />

      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-end px-4 pb-8 pt-28 md:justify-center md:px-6 md:pb-24 md:pt-24">
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 text-xs uppercase tracking-[0.32em] text-gold-300"
        >
          {t.hero.kicker}
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="font-display max-w-4xl text-4xl leading-[1.08] text-balance text-white drop-shadow-[0_8px_32px_rgba(0,0,0,0.65)] sm:text-5xl md:text-7xl"
        >
          {t.hero.title}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16 }}
          className="mt-5 max-w-2xl text-base text-white/85 md:text-lg"
        >
          {t.hero.subtitle}
        </motion.p>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.24 }}
          className="mt-3 max-w-xl text-sm text-white/70"
        >
          {t.hero.body}
        </motion.p>
        <p className="mt-6 text-[11px] uppercase tracking-[0.22em] text-gold-300">
          {heroSlides[index]?.caption[locale]}
        </p>

        <div className="mt-8 flex gap-2">
          {heroSlides.map((s, i) => (
            <button
              key={`${s.image}-${i}`}
              type="button"
              aria-label={`${i + 1}`}
              onClick={() => setIndex(i)}
              className={`h-1 rounded-full transition-all ${
                i === index ? "w-10 bg-gold-400" : "w-4 bg-white/30"
              }`}
            />
          ))}
        </div>

        <div className="mt-10">
          <QuickBooking />
        </div>
      </div>
    </section>
  );
}
