"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Landmark, Trees, Wine, Mountain } from "lucide-react";
import type { TourInterest } from "@/types";
import { useApp } from "@/context/AppProviders";
import { formatPrice } from "@/lib/currency";
import { estimateUsd } from "@/lib/estimate";
import { trackLead } from "@/lib/analytics";

const INTERESTS: {
  id: TourInterest;
  icon: typeof Landmark;
  labelKey: "historical" | "nature" | "wine" | "adventure";
}[] = [
  { id: "historical", icon: Landmark, labelKey: "historical" },
  { id: "nature", icon: Trees, labelKey: "nature" },
  { id: "wine", icon: Wine, labelKey: "wine" },
  { id: "adventure", icon: Mountain, labelKey: "adventure" },
];

export function TripCalculator() {
  const { t, currency, rates } = useApp();
  const [step, setStep] = useState(0);
  const [nights, setNights] = useState(5);
  const [guests, setGuests] = useState(2);
  const [interests, setInterests] = useState<TourInterest[]>(["historical"]);
  const [sent, setSent] = useState(false);

  const quote = useMemo(
    () => estimateUsd(nights, guests, interests),
    [nights, guests, interests]
  );

  const toggle = (id: TourInterest) => {
    setInterests((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const steps = 4;

  return (
    <section id="planner" className="bg-ink-950 py-20 md:py-28">
      <div className="mx-auto max-w-3xl px-4 md:px-6">
        <p className="text-xs uppercase tracking-[0.32em] text-gold-400">
          {t.planner.kicker}
        </p>
        <h2 className="font-display mt-3 text-3xl text-gold-50 md:text-5xl">
          {t.planner.title}
        </h2>
        <p className="mt-4 text-gold-100/60">{t.planner.subtitle}</p>

        <div className="mt-8 flex gap-2">
          {Array.from({ length: steps }).map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full ${
                i <= step ? "bg-gold-400" : "bg-gold-100/15"
              }`}
            />
          ))}
        </div>
        <p className="mt-3 text-xs uppercase tracking-[0.18em] text-gold-100/40">
          {t.planner.step} {step + 1} {t.planner.of} {steps}
        </p>

        <div className="mt-8 min-h-[280px] rounded-2xl border border-gold-500/15 bg-ink-800 p-6 md:p-8">
          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div
                key="d"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
              >
                <h3 className="font-display text-2xl text-gold-50">
                  {t.planner.duration}
                </h3>
                <input
                  type="range"
                  min={3}
                  max={14}
                  value={nights}
                  onChange={(e) => setNights(Number(e.target.value))}
                  className="mt-8 w-full accent-gold-400"
                />
                <p className="mt-3 font-display text-4xl text-gold-200">
                  {nights}{" "}
                  <span className="text-lg text-gold-100/50">
                    {t.planner.nights}
                  </span>
                </p>
              </motion.div>
            )}
            {step === 1 && (
              <motion.div
                key="p"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
              >
                <h3 className="font-display text-2xl text-gold-50">
                  {t.planner.party}
                </h3>
                <div className="mt-8 flex items-center gap-6">
                  <button
                    type="button"
                    onClick={() => setGuests((g) => Math.max(1, g - 1))}
                    className="h-12 w-12 rounded-full border border-gold-500/30 text-2xl text-gold-200"
                  >
                    −
                  </button>
                  <span className="font-display text-5xl text-gold-50">
                    {guests}
                  </span>
                  <button
                    type="button"
                    onClick={() => setGuests((g) => Math.min(12, g + 1))}
                    className="h-12 w-12 rounded-full border border-gold-500/30 text-2xl text-gold-200"
                  >
                    +
                  </button>
                </div>
              </motion.div>
            )}
            {step === 2 && (
              <motion.div
                key="i"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
              >
                <h3 className="font-display text-2xl text-gold-50">
                  {t.planner.interests}
                </h3>
                <div className="mt-6 grid grid-cols-2 gap-3">
                  {INTERESTS.map(({ id, icon: Icon, labelKey }) => {
                    const on = interests.includes(id);
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => toggle(id)}
                        className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                          on
                            ? "border-gold-400 bg-gold-500/10 text-gold-100"
                            : "border-gold-500/15 text-gold-100/60"
                        }`}
                      >
                        <Icon className="h-5 w-5 text-gold-400" />
                        {t.planner[labelKey]}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
            {step === 3 && (
              <motion.div
                key="e"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
              >
                <h3 className="font-display text-2xl text-gold-50">
                  {t.planner.estimate}
                </h3>
                <p className="mt-2 text-sm text-gold-100/50">
                  {nights} {t.planner.nights} · {guests} {t.planner.guests}
                </p>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-gold-500/20 p-4">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-gold-400">
                      {t.planner.perPerson}
                    </p>
                    <p className="font-display mt-1 text-3xl text-gold-100">
                      {formatPrice(quote.perPerson, currency, rates)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-gold-400/40 bg-gold-500/10 p-4">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-gold-400">
                      {t.planner.total}
                    </p>
                    <p className="font-display mt-1 text-3xl text-gold-50">
                      {formatPrice(quote.total, currency, rates)}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-xs leading-relaxed text-gold-100/45">
                  {t.planner.includes}
                </p>
                {sent ? (
                  <p className="mt-6 rounded-xl border border-gold-500/30 p-4 text-sm">
                    {t.planner.sent}
                  </p>
                ) : (
                  <form
                    className="mt-6 grid gap-3"
                    onSubmit={(e) => {
                      e.preventDefault();
                      trackLead("planner");
                      setSent(true);
                    }}
                  >
                    <p className="text-sm font-medium text-gold-200">
                      {t.planner.request}
                    </p>
                    <input
                      required
                      placeholder={t.planner.name}
                      className="rounded-lg border border-gold-500/20 bg-ink-900 px-3 py-2.5 text-sm outline-none"
                    />
                    <input
                      required
                      type="email"
                      placeholder={t.planner.email}
                      className="rounded-lg border border-gold-500/20 bg-ink-900 px-3 py-2.5 text-sm outline-none"
                    />
                    <input
                      required
                      type="tel"
                      placeholder={t.planner.phone}
                      className="rounded-lg border border-gold-500/20 bg-ink-900 px-3 py-2.5 text-sm outline-none"
                    />
                    <textarea
                      placeholder={t.planner.notes}
                      rows={3}
                      className="rounded-lg border border-gold-500/20 bg-ink-900 px-3 py-2.5 text-sm outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-full bg-gold-sheen py-3 text-sm font-semibold text-ink-950"
                    >
                      {t.planner.send}
                    </button>
                  </form>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-8 flex justify-between">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="text-sm text-gold-100/50 disabled:opacity-30"
            >
              {t.planner.back}
            </button>
            {step < 3 && (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(3, s + 1))}
                className="rounded-full bg-gold-sheen px-5 py-2 text-xs font-semibold uppercase tracking-wider text-ink-950"
              >
                {t.planner.next}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
