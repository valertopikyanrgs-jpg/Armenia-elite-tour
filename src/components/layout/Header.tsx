"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, Mountain } from "lucide-react";
import { useApp } from "@/context/AppProviders";
import { CurrencySwitcher } from "./CurrencySwitcher";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { SiteSearch } from "./SiteSearch";

const LINKS = [
  { href: "#tours", key: "tours" as const },
  { href: "#vip", key: "vip" as const },
  { href: "#transfers", key: "transfer" as const },
  { href: "#hotels", key: "hotels" as const },
  { href: "#about", key: "about" as const },
  { href: "#contact", key: "contact" as const },
];

export function Header() {
  const { t } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      id="site-header"
      className={`fixed inset-x-0 top-0 z-50 w-full max-w-full transition-all duration-500 ${
        scrolled
          ? "glass border-b border-gold-500/20 shadow-gold"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex w-full min-w-0 items-center gap-2 px-3 py-3 sm:px-4 lg:gap-3 lg:px-6">
        <a href="#top" className="flex min-w-0 shrink items-center gap-2">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-sheen text-ink-950 shadow-gold">
            <Mountain className="h-5 w-5" />
          </span>
          <span className="hidden min-w-0 flex-col leading-tight sm:flex">
            <span className="truncate font-display text-sm tracking-wide text-gold-100 md:text-base">
              {t.brandShort}
            </span>
            <span className="hidden truncate text-[10px] uppercase tracking-[0.18em] text-gold-400/80 2xl:block">
              {t.brandTag}
            </span>
          </span>
        </a>

        <nav className="hidden min-w-0 flex-1 items-center justify-center gap-x-2 xl:flex xl:gap-x-3">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap text-[11px] uppercase tracking-[0.06em] text-gold-100/70 transition hover:text-gold-300"
            >
              {t.nav[link.key]}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <SiteSearch />
          <LanguageSwitcher />
          <CurrencySwitcher />
          <a
            href="#planner"
            className="hidden whitespace-nowrap rounded-full bg-gold-sheen px-3 py-2 text-[11px] font-semibold uppercase text-ink-950 shadow-gold transition hover:brightness-110 md:inline-flex"
          >
            {t.nav.cta}
          </a>
          <button
            type="button"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold-500/30 text-gold-200 xl:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? t.nav.closeMenu : t.nav.menu}
          >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-gold-500/15 glass xl:hidden"
          >
            <div className="flex flex-col gap-4 px-6 py-6">
              {LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="text-sm uppercase tracking-[0.18em] text-gold-100"
                >
                  {t.nav[link.key]}
                </a>
              ))}
              <a
                href="#planner"
                onClick={() => setOpen(false)}
                className="rounded-full bg-gold-sheen px-4 py-3 text-center text-xs font-semibold uppercase tracking-[0.14em] text-ink-950"
              >
                {t.nav.cta}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
