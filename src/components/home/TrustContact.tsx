"use client";

import { useState } from "react";
import { Mail, Phone } from "lucide-react";
import { useApp } from "@/context/AppProviders";
import { trackLead } from "@/lib/analytics";
import { DateField } from "@/components/ui/DateField";

export function TrustContact() {
  const { t, contact } = useApp();
  const [sent, setSent] = useState(false);

  return (
    <section id="contact" className="bg-ink-900 py-20 md:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 md:grid-cols-2 md:px-6">
        <div>
          <p className="text-xs uppercase tracking-[0.32em] text-gold-400">
            {t.contact.kicker}
          </p>
          <h2 className="font-display mt-3 text-3xl text-gold-50 md:text-5xl">
            {t.contact.title}
          </h2>
          <p className="mt-4 max-w-md text-gold-100/60">{t.contact.subtitle}</p>

          <div className="mt-10 space-y-4">
            <a
              href={`tel:${contact.phone}`}
              className="flex items-center gap-3 text-gold-100 hover:text-gold-300"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-500/25">
                <Phone className="h-4 w-4" />
              </span>
              <span>
                <span className="block text-[10px] uppercase tracking-[0.16em] text-gold-400">
                  {t.contact.call}
                </span>
                {contact.phone}
              </span>
            </a>
            <a
              href={`mailto:${contact.email}`}
              className="flex items-center gap-3 text-gold-100 hover:text-gold-300"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-500/25">
                <Mail className="h-4 w-4" />
              </span>
              <span>
                <span className="block text-[10px] uppercase tracking-[0.16em] text-gold-400">
                  {t.contact.emailUs}
                </span>
                {contact.email}
              </span>
            </a>
            <p className="pt-2 text-sm text-gold-100/45">{t.contact.hours}</p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            trackLead("contact");
            setSent(true);
          }}
          className="rounded-2xl border border-gold-500/15 bg-ink-800 p-6 shadow-lift md:p-8"
        >
          {sent ? (
            <p className="py-12 text-center text-gold-100">{t.contact.sent}</p>
          ) : (
            <div className="grid gap-4">
              <input
                required
                placeholder={t.contact.name}
                className="rounded-lg border border-gold-500/20 bg-ink-900 px-3 py-3 text-sm outline-none focus:border-gold-400"
              />
              <input
                required
                type="email"
                placeholder={t.contact.email}
                className="rounded-lg border border-gold-500/20 bg-ink-900 px-3 py-3 text-sm outline-none focus:border-gold-400"
              />
              <input
                required
                type="tel"
                placeholder={t.contact.phone}
                className="rounded-lg border border-gold-500/20 bg-ink-900 px-3 py-3 text-sm outline-none focus:border-gold-400"
              />
              <label className="text-xs uppercase tracking-[0.16em] text-gold-400">
                {t.contact.dates}
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <DateField
                    required
                    label={t.contact.dates}
                    className="rounded-lg border border-gold-500/20 bg-ink-900 px-3 py-3 text-sm text-gold-50 outline-none placeholder:text-gold-100/35"
                  />
                  <DateField
                    required
                    label={t.contact.dates}
                    className="rounded-lg border border-gold-500/20 bg-ink-900 px-3 py-3 text-sm text-gold-50 outline-none placeholder:text-gold-100/35"
                  />
                </div>
              </label>
              <textarea
                rows={4}
                placeholder={t.contact.message}
                className="rounded-lg border border-gold-500/20 bg-ink-900 px-3 py-3 text-sm outline-none focus:border-gold-400"
              />
              <button
                type="submit"
                className="rounded-full bg-gold-sheen py-3 text-sm font-semibold text-ink-950 shadow-gold"
              >
                {t.contact.submit}
              </button>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
