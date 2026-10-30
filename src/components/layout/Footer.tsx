"use client";

import { Mountain } from "lucide-react";
import { useApp } from "@/context/AppProviders";

export function Footer() {
  const { t } = useApp();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-gold-500/15 bg-ink-950">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-12 md:flex-row md:items-start md:justify-between md:px-6">
        <div className="max-w-sm">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold-sheen text-ink-950">
              <Mountain className="h-4 w-4" />
            </span>
            <span className="font-display text-gold-100">{t.brand}</span>
          </div>
          <p className="text-sm leading-relaxed text-gold-100/55">{t.footer.blurb}</p>
        </div>
        <div className="grid grid-cols-2 gap-8 text-sm text-gold-100/70">
          <div className="flex flex-col gap-2">
            <a href="#tours">{t.nav.tours}</a>
            <a href="#vip">{t.nav.vip}</a>
            <a href="#transfers">{t.nav.transfer}</a>
          </div>
          <div className="flex flex-col gap-2">
            <a href="#hotels">{t.nav.hotels}</a>
            <a href="#about">{t.nav.about}</a>
            <a href="#contact">{t.nav.contact}</a>
          </div>
        </div>
      </div>
      <div className="border-t border-gold-500/10 py-4 text-center text-xs text-gold-100/40">
        © {year} {t.brand}. {t.footer.rights}
      </div>
    </footer>
  );
}
