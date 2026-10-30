"use client";

import { useState } from "react";
import { CalendarRange, Users, MapPinned, Plane } from "lucide-react";
import { useApp } from "@/context/AppProviders";
import { trackLead } from "@/lib/analytics";
import { DateField } from "@/components/ui/DateField";

export function QuickBooking() {
  const { t } = useApp();
  const [sent, setSent] = useState(false);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        trackLead("quick-booking");
        setSent(true);
      }}
      className="glass grid gap-3 rounded-2xl border border-gold-500/20 p-4 shadow-lift md:grid-cols-[1.2fr_0.8fr_1fr_1.2fr_auto] md:items-end md:p-5"
    >
      <label className="flex flex-col gap-1.5">
        <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-gold-400">
          <CalendarRange className="h-3.5 w-3.5" />
          {t.booking.dates}
        </span>
        <div className="flex gap-2">
          <DateField
            required
            label={t.booking.dates}
            className="w-full rounded-lg border border-gold-500/20 bg-ink-800 px-3 py-2.5 text-sm text-gold-50 outline-none placeholder:text-gold-100/35 focus:border-gold-400"
          />
          <DateField
            required
            label={t.booking.dates}
            className="w-full rounded-lg border border-gold-500/20 bg-ink-800 px-3 py-2.5 text-sm text-gold-50 outline-none placeholder:text-gold-100/35 focus:border-gold-400"
          />
        </div>
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-gold-400">
          <Users className="h-3.5 w-3.5" />
          {t.booking.guests}
        </span>
        <input
          type="number"
          min={1}
          max={16}
          defaultValue={2}
          className="w-full rounded-lg border border-gold-500/20 bg-ink-800 px-3 py-2.5 text-sm text-gold-50 outline-none focus:border-gold-400"
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-gold-400">
          <MapPinned className="h-3.5 w-3.5" />
          {t.booking.type}
        </span>
        <select className="w-full rounded-lg border border-gold-500/20 bg-ink-800 px-3 py-2.5 text-sm text-gold-50 outline-none focus:border-gold-400">
          <option value="private">{t.booking.private}</option>
          <option value="group">{t.booking.group}</option>
          <option value="vip">{t.booking.vip}</option>
        </select>
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-gold-400">
          <Plane className="h-3.5 w-3.5" />
          {t.booking.pickup}
        </span>
        <select className="w-full rounded-lg border border-gold-500/20 bg-ink-800 px-3 py-2.5 text-sm text-gold-50 outline-none focus:border-gold-400">
          <option value="yes">{t.booking.pickupYes}</option>
          <option value="no">{t.booking.pickupNo}</option>
        </select>
      </label>

      <button
        type="submit"
        className="mt-1 rounded-lg bg-gold-sheen px-5 py-2.5 text-sm font-semibold text-ink-950 shadow-gold transition hover:brightness-110 md:mt-0"
      >
        {sent ? "✓" : t.booking.search}
      </button>
    </form>
  );
}
