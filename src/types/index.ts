export type Locale = "hy" | "en" | "ru" | "zh" | "fr" | "de" | "it" | "es";
export type Currency = "USD" | "EUR" | "AMD" | "CNY" | "RUB";

export type L10n = Record<Locale, string>;

export type TourInterest =
  | "historical"
  | "nature"
  | "wine"
  | "adventure";

export type TourType = "private" | "group" | "vip";

export interface Tour {
  id: string;
  slug: string;
  durationDays: number;
  durationLabel: L10n;
  title: L10n;
  description: L10n;
  image: string;
  gallery?: string[];
  priceUsd: number;
  rating: number;
  reviews: number;
  type: TourType;
  included: ("transport" | "lunch" | "guide" | "hotel" | "transfer")[];
  highlights: L10n[];
}

export interface Transfer {
  id: string;
  vehicle: L10n;
  seats: number;
  priceUsd: number;
  features: L10n[];
  image?: string;
  gallery?: string[];
}

export interface HotelRecord {
  id: string;
  images: string[];
  name: L10n;
  place: L10n;
  note: L10n;
  /** Published starting rate per night, in USD. */
  priceUsd: number;
}

export interface HeroSlide {
  image: string;
  caption: L10n;
}

export interface ContactInfo {
  phone: string;
  email: string;
  whatsapp: string;
  telegram: string;
}

export interface SeoSettings {
  title: L10n;
  description: L10n;
  ogImage: string;
  siteUrl: string;
  gaId: string;
  gtmId: string;
}
