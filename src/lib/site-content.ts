import { heroSlides as staticSlides, transfers as staticTransfers } from "@/data/transfers";
import { tours as staticTours } from "@/data/tours";
import { dictionaries } from "@/data/translations";
import { CONCIERGE_EMAIL, CONCIERGE_PHONE, TELEGRAM_HANDLE, WHATSAPP_NUMBER } from "@/lib/contact";
import { RATES } from "@/lib/currency";
import { fillL10n, LOCALES } from "@/lib/l10n";
import type {
  ContactInfo,
  Currency,
  HeroSlide,
  HotelRecord,
  L10n,
  Locale,
  SeoSettings,
  Tour,
  Transfer,
} from "@/types";
import type { Dictionary } from "@/data/translations";

export interface SiteContent {
  contact: ContactInfo;
  rates: Record<Currency, number>;
  dictionaries: Record<Locale, Dictionary>;
  tours: Tour[];
  transfers: Transfer[];
  hotels: HotelRecord[];
  heroSlides: HeroSlide[];
  seo: SeoSettings;
}

const HOTEL_SEED: { id: string; image: string; priceUsd: number }[] = [
  { id: "alexander", image: "/images/hotel-1.jpg", priceUsd: 520 },
  { id: "grand-hotel", image: "/images/hotel-2.jpg", priceUsd: 290 },
  { id: "tufenkian", image: "/images/hotel-3.jpg", priceUsd: 240 },
];

function fieldL10n(index: number, field: "name" | "place" | "note"): L10n {
  const draft: Partial<L10n> = {};
  LOCALES.forEach((locale) => {
    draft[locale] = dictionaries[locale].hotels.items[index]?.[field] ?? "";
  });
  return fillL10n(draft);
}

function titleL10n(): L10n {
  const draft: Partial<L10n> = {};
  LOCALES.forEach((locale) => {
    draft[locale] = `${dictionaries[locale].brand} | VIP`;
  });
  return fillL10n(draft);
}

function descriptionL10n(): L10n {
  const draft: Partial<L10n> = {};
  LOCALES.forEach((locale) => {
    draft[locale] = dictionaries[locale].hero.body;
  });
  return fillL10n(draft);
}

export function buildSeed(): SiteContent {
  const hotels: HotelRecord[] = HOTEL_SEED.map((hotel, index) => ({
    id: hotel.id,
    images: [hotel.image],
    name: fieldL10n(index, "name"),
    place: fieldL10n(index, "place"),
    note: fieldL10n(index, "note"),
    priceUsd: hotel.priceUsd,
  }));

  return normalizeContent({
    contact: {
      phone: CONCIERGE_PHONE,
      email: CONCIERGE_EMAIL,
      whatsapp: WHATSAPP_NUMBER,
      telegram: TELEGRAM_HANDLE,
    },
    rates: { ...RATES },
    dictionaries: structuredClone(dictionaries),
    tours: staticTours.map((tour) => ({
      ...tour,
      gallery: tour.gallery?.length ? tour.gallery : [tour.image],
    })),
    transfers: staticTransfers.map((transfer) => ({
      ...transfer,
      image: transfer.image ?? "",
      gallery: transfer.gallery ?? [],
    })),
    hotels,
    heroSlides: (staticSlides as HeroSlide[]).map((slide) => ({
      image: slide.image,
      caption: fillL10n(slide.caption),
    })),
    seo: {
      title: titleL10n(),
      description: descriptionL10n(),
      ogImage: "/images/hero-1.jpg",
      siteUrl: "",
      gaId: "",
      gtmId: "",
    },
  });
}

function fillMissing(seed: unknown, current: unknown): unknown {
  if (Array.isArray(seed)) return Array.isArray(current) ? current : structuredClone(seed);
  if (seed && typeof seed === "object") {
    const source =
      current && typeof current === "object" && !Array.isArray(current)
        ? (current as Record<string, unknown>)
        : {};
    const out: Record<string, unknown> = { ...source };
    for (const [key, value] of Object.entries(seed as Record<string, unknown>)) {
      out[key] = key in source && source[key] != null ? fillMissing(value, source[key]) : structuredClone(value);
    }
    return out;
  }
  return current == null ? seed : current;
}

export function normalizeContent(input: SiteContent): SiteContent {
  const content = structuredClone(input);
  if (!content.dictionaries) content.dictionaries = {} as SiteContent["dictionaries"];
  LOCALES.forEach((locale) => {
    content.dictionaries[locale] = fillMissing(dictionaries[locale], content.dictionaries?.[locale]) as Dictionary;
  });
  content.rates.USD = 1;
  (Object.keys(content.rates) as Currency[]).forEach((code) => {
    const value = Number(content.rates[code]);
    content.rates[code] = Number.isFinite(value) && value > 0 ? value : RATES[code];
  });

  content.hotels = content.hotels.map((hotel) => ({
    ...hotel,
    images: (hotel.images ?? []).filter(Boolean),
    name: fillL10n(hotel.name),
    place: fillL10n(hotel.place),
    note: fillL10n(hotel.note),
    priceUsd:
      Number(hotel.priceUsd) > 0
        ? Number(hotel.priceUsd)
        : HOTEL_SEED.find((seed) => seed.id === hotel.id)?.priceUsd ?? 0,
  }));

  LOCALES.forEach((locale) => {
    content.dictionaries[locale].hotels.items = content.hotels.map((hotel) => ({
      name: hotel.name[locale],
      place: hotel.place[locale],
      note: hotel.note[locale],
    }));
  });

  content.tours = content.tours.map((tour) => {
    const gallery = (tour.gallery?.length ? tour.gallery : tour.image ? [tour.image] : []).filter(Boolean);
    return {
      ...tour,
      title: fillL10n(tour.title),
      description: fillL10n(tour.description),
      durationLabel: fillL10n(tour.durationLabel),
      highlights: (tour.highlights ?? []).map((item) => fillL10n(item)),
      gallery,
      image: gallery[0] ?? tour.image ?? "",
      priceUsd: Number(tour.priceUsd) || 0,
    };
  });

  content.transfers = content.transfers.map((transfer) => {
    const gallery = (transfer.gallery?.length ? transfer.gallery : transfer.image ? [transfer.image] : []).filter(Boolean);
    return {
      ...transfer,
      vehicle: fillL10n(transfer.vehicle),
      features: (transfer.features ?? []).map((item) => fillL10n(item)),
      gallery,
      image: gallery[0] ?? "",
      priceUsd: Number(transfer.priceUsd) || 0,
      seats: Number(transfer.seats) || 1,
    };
  });

  content.heroSlides = content.heroSlides.map((slide) => ({
    image: slide.image,
    caption: fillL10n(slide.caption),
  }));

  content.seo = {
    ...content.seo,
    title: fillL10n(content.seo?.title),
    description: fillL10n(content.seo?.description),
    ogImage: content.seo?.ogImage || "/images/hero-1.jpg",
    siteUrl: content.seo?.siteUrl || "",
    gaId: content.seo?.gaId || "",
    gtmId: content.seo?.gtmId || "",
  };

  content.contact = {
    phone: content.contact?.phone || CONCIERGE_PHONE,
    email: content.contact?.email || CONCIERGE_EMAIL,
    whatsapp: content.contact?.whatsapp || WHATSAPP_NUMBER,
    telegram: content.contact?.telegram || TELEGRAM_HANDLE,
  };

  return content;
}
