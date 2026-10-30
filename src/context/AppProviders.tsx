"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { setRuntime } from "@/lib/runtime";
import { HEADER_CURRENCIES } from "@/lib/currency";
import { HTML_LANG } from "@/lib/locales";
import type { SiteContent } from "@/lib/site-content";
import type { Currency, Locale, Tour } from "@/types";
import type { Dictionary } from "@/data/translations";

type AppContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  t: Dictionary;
  content: SiteContent;
  setContent: (content: SiteContent) => void;
  tours: SiteContent["tours"];
  transfers: SiteContent["transfers"];
  hotels: SiteContent["hotels"];
  heroSlides: SiteContent["heroSlides"];
  rates: SiteContent["rates"];
  contact: SiteContent["contact"];
  bookingTour: Tour | null;
  openBooking: (tour: Tour) => void;
  closeBooking: () => void;
};

const CURRENCY_KEY = "ae-currency";

function readStoredCurrency(): Currency {
  if (typeof window === "undefined") return "USD";
  try {
    const saved = window.localStorage.getItem(CURRENCY_KEY);
    if (saved && HEADER_CURRENCIES.includes(saved as Currency)) return saved as Currency;
  } catch {
    /* storage unavailable */
  }
  return "USD";
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProviders({
  children,
  initialContent,
  initialLocale,
}: {
  children: ReactNode;
  initialContent: SiteContent;
  initialLocale: Locale;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const [currency, setCurrencyState] = useState<Currency>("USD");
  const [content, setContentState] = useState<SiteContent>(initialContent);
  const [bookingTour, setBookingTour] = useState<Tour | null>(null);

  setRuntime(content);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    if (typeof document !== "undefined") {
      document.documentElement.lang = HTML_LANG[next];
      document.cookie = `ae_lang=${next};path=/;max-age=31536000;SameSite=Lax`;
    }
  }, []);

  const setCurrency = useCallback((next: Currency) => {
    setCurrencyState(next);
    try {
      window.localStorage.setItem(CURRENCY_KEY, next);
    } catch {
      /* storage unavailable */
    }
  }, []);

  useEffect(() => {
    setCurrencyState(readStoredCurrency());
  }, []);

  const setContent = useCallback((next: SiteContent) => {
    setRuntime(next);
    setContentState(next);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      locale,
      setLocale,
      currency,
      setCurrency,
      t: content.dictionaries[locale] ?? content.dictionaries.en,
      content,
      setContent,
      tours: content.tours,
      transfers: content.transfers,
      hotels: content.hotels,
      heroSlides: content.heroSlides,
      rates: content.rates,
      contact: content.contact,
      bookingTour,
      openBooking: setBookingTour,
      closeBooking: () => setBookingTour(null),
    }),
    [locale, setLocale, currency, setCurrency, content, setContent, bookingTour]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProviders");
  return ctx;
}
