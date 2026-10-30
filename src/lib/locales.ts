import type { Locale } from "@/types";

export const HTML_LANG: Record<Locale, string> = {
  hy: "hy",
  en: "en",
  ru: "ru",
  zh: "zh-Hans",
  fr: "fr",
  de: "de",
  it: "it",
  es: "es",
};

export function isLocale(value: string | null | undefined): value is Locale {
  return (
    value === "hy" ||
    value === "en" ||
    value === "ru" ||
    value === "zh" ||
    value === "fr" ||
    value === "de" ||
    value === "it" ||
    value === "es"
  );
}

export function safeGaId(value: string) {
  const id = value.trim();
  return /^G-[A-Z0-9]+$/i.test(id) ? id : "";
}

export function safeGtmId(value: string) {
  const id = value.trim();
  return /^GTM-[A-Z0-9]+$/i.test(id) ? id : "";
}
