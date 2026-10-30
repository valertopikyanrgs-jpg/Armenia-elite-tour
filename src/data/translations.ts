import type { Locale } from "@/types";
import { de } from "./locales/de";
import { en, type Dictionary } from "./locales/en";
import { es } from "./locales/es";
import { fr } from "./locales/fr";
import { hy } from "./locales/hy";
import { it } from "./locales/it";
import { ru } from "./locales/ru";
import { zh } from "./locales/zh";

export type { Dictionary };

export const dictionaries: Record<Locale, Dictionary> = {
  hy,
  en,
  ru,
  zh,
  fr,
  de,
  it,
  es,
};
