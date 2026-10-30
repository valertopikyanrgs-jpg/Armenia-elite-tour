import type { L10n, Locale } from "@/types";

export const LOCALES: Locale[] = ["hy", "en", "ru", "zh", "fr", "de", "it", "es"];

export function emptyL10n(fill = ""): L10n {
  return { hy: fill, en: fill, ru: fill, zh: fill, fr: fill, de: fill, it: fill, es: fill };
}

export function fillL10n(value: Partial<L10n> | undefined, fallback = ""): L10n {
  const en = value?.en ?? fallback;
  return {
    hy: value?.hy ?? en,
    en,
    ru: value?.ru ?? en,
    zh: value?.zh ?? en,
    fr: value?.fr ?? en,
    de: value?.de ?? en,
    it: value?.it ?? en,
    es: value?.es ?? en,
  };
}

export function l10n(
  en: string,
  hy: string,
  ru: string,
  zh: string,
  fr: string,
  de: string,
  it: string,
  es: string
): L10n {
  return { en, hy, ru, zh, fr, de, it, es };
}
