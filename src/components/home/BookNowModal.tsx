"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useApp } from "@/context/AppProviders";
import { formatPrice } from "@/lib/currency";
import { trackLead } from "@/lib/analytics";
import { DateField } from "@/components/ui/DateField";
import { CoverImage } from "@/components/ui/CoverImage";

export function BookNowModal() {
  const { bookingTour, closeBooking, t, locale, currency, rates } = useApp();
  const [sent, setSent] = useState(false);

  useEffect(() => {
    setSent(false);
  }, [bookingTour]);

  return (
    <AnimatePresence>
      {bookingTour && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-ink-950/70 p-4 backdrop-blur-sm sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeBooking}
        >
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-gold-500/20 bg-ink-800 shadow-lift"
          >
            <div className="relative h-36">
              <CoverImage src={bookingTour.image} alt="" sizes="32rem" />
            </div>
            <div className="p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-2xl text-gold-50">
                    {t.modal.title}
                  </h3>
                  <p className="mt-1 text-sm text-gold-100/60">
                    {bookingTour.title[locale]} ·{" "}
                    {formatPrice(bookingTour.priceUsd, currency, rates)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeBooking}
                  className="rounded-full border border-gold-500/20 p-2 text-gold-200"
                  aria-label={t.modal.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {sent ? (
                <p className="mt-6 rounded-xl border border-gold-500/30 bg-ink-700 p-4 text-sm text-gold-100">
                  {t.modal.sent}
                </p>
              ) : (
                <form
                  className="mt-5 grid gap-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    trackLead("booking");
                    setSent(true);
                  }}
                >
                  <label className="text-xs uppercase tracking-wider text-gold-400">
                    {t.modal.date}
                    <DateField
                      required
                      label={t.modal.date}
                      className="mt-1 w-full rounded-lg border border-gold-500/20 bg-ink-900 px-3 py-2.5 text-sm text-gold-50 outline-none placeholder:text-gold-100/35"
                    />
                  </label>
                  <label className="text-xs uppercase tracking-wider text-gold-400">
                    {t.modal.guests}
                    <input
                      required
                      type="number"
                      min={1}
                      defaultValue={2}
                      className="mt-1 w-full rounded-lg border border-gold-500/20 bg-ink-900 px-3 py-2.5 text-sm text-gold-50 outline-none"
                    />
                  </label>
                  <label className="text-xs uppercase tracking-wider text-gold-400">
                    {t.modal.notes}
                    <textarea
                      rows={3}
                      placeholder={t.modal.notesPlaceholder}
                      className="mt-1 w-full rounded-lg border border-gold-500/20 bg-ink-900 px-3 py-2.5 text-sm text-gold-50 outline-none placeholder:text-gold-100/35"
                    />
                  </label>
                  <button
                    type="submit"
                    className="mt-2 rounded-full bg-gold-sheen py-3 text-sm font-semibold text-ink-950"
                  >
                    {t.modal.submit}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
