import { CURRENCY_META, formatPrice } from "@/lib/currency";
import { estimateUsd } from "@/lib/estimate";
import { getRuntime } from "@/lib/runtime";
import type { Currency, Locale, Tour, TourInterest, TourType } from "@/types";

function liveTours() {
  return getRuntime().tours;
}

function liveTransfers() {
  return getRuntime().transfers;
}

function liveDictionaries() {
  return getRuntime().dictionaries;
}

function fill(template: string, values: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
}

function bot(locale: Locale) {
  return liveDictionaries()[locale].bot;
}

const TOUR_KEYS: Record<string, string[]> = {
  "garni-geghard": [
    "garni",
    "geghard",
    "գառնի",
    "գեղարդ",
    "гарни",
    "гегард",
    "azat",
    "ազատ",
    "азат",
    "lavash",
    "լավաշ",
    "лаваш",
  ],
  "tatev-cable": [
    "tatev",
    "տաթև",
    "татев",
    "wings of tatev",
    "cable car",
    "cablecar",
    "vorotan",
    "halidzor",
    "syunik",
    "սյունիք",
    "сюник",
    "ճոպան",
    "канат",
  ],
  "sevan-dilijan": [
    "sevan",
    "սևան",
    "севан",
    "dilijan",
    "դիլիջան",
    "дилижан",
    "goshavank",
    "գոշավանք",
    "гошаванк",
    "sevanavank",
    "սևանավանք",
    "севанаванк",
  ],
  "wine-gastro": [
    "areni",
    "արենի",
    "арени",
    "gastro",
    "vayots",
    "վայոց",
    "вайоц",
    "noravank",
    "նորավանք",
    "нораванк",
    "wine",
    "wine tour",
    "wine tasting",
    "cellar",
    "գինու",
    "գինի",
    "вино",
    "дегустац",
  ],
  "vip-week": [
    "signature",
    "ստորագր",
    "фирмен",
    "7 day",
    "7 night",
    "seven day",
    "seven night",
    "vip week",
    "vip package",
    "signature week",
    "full week",
    "concierge week",
    "semaine signature",
    "settimana signature",
    "semana insignia",
    "签名",
  ],
  "yerevan-night": [
    "after dark",
    "night tour",
    "yerevan night",
    "brandy",
    "cognac",
    "cascade",
    "կասկադ",
    "каскад",
    "կոնյակ",
    "коньяк",
    "գիշեր",
    "ночн",
    "rooftop",
    "opera",
    "օպերա",
    "опера",
  ],
};

function norm(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[-_/]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function has(haystack: string, keys: string[]) {
  return keys.some((key) => {
    if (/^[a-z0-9]+$/.test(key) && key.length <= 3) {
      return new RegExp(`(?:^|\\s)${key}(?:\\s|$)`).test(haystack);
    }
    return haystack.includes(key);
  });
}

function matchTours(query: string) {
  return liveTours().filter((tour) => has(query, TOUR_KEYS[tour.id] ?? []));
}

function typeLabel(type: TourType, locale: Locale) {
  const booking = liveDictionaries()[locale].booking;
  if (type === "private") return booking.private;
  if (type === "group") return booking.group;
  return booking.vip;
}

function money(amountUsd: number, currency: Currency) {
  return formatPrice(amountUsd, currency, getRuntime().rates);
}

function includedLine(tour: Tour, locale: Locale) {
  const labels = liveDictionaries()[locale].tours;
  return tour.included.map((key) => labels[key]).join(", ");
}

function tourDetail(tour: Tour, locale: Locale, currency: Currency) {
  const labels = liveDictionaries()[locale].tours;
  const highlights = tour.highlights.map((item) => item[locale]).join(", ");
  return [
    `${tour.title[locale]} — ${tour.durationLabel[locale]}, ${typeLabel(tour.type, locale)}.`,
    `${labels.from} ${money(tour.priceUsd, currency)} ${labels.perPerson}. ${tour.description[locale]}`,
    `${labels.included}: ${includedLine(tour, locale)}.`,
    `${highlights}.`,
    `${tour.rating.toFixed(1)} · ${tour.reviews} ${labels.reviews}.`,
  ].join(" ");
}

function tourBrief(tour: Tour, locale: Locale, currency: Currency) {
  const labels = liveDictionaries()[locale].tours;
  return `• ${tour.title[locale]} (${tour.durationLabel[locale]}, ${typeLabel(tour.type, locale)}) — ${labels.from} ${money(tour.priceUsd, currency)} ${labels.perPerson}`;
}

function catalog(list: Tour[], locale: Locale, currency: Currency) {
  return list.map((tour) => tourBrief(tour, locale, currency)).join("\n");
}

function filterByType(query: string): Tour[] | null {
  const wantPrivate = has(query, ["private", "մասնավոր", "частн"]);
  const wantGroup = has(query, [
    "small group",
    "group tour",
    "խմբային",
    "групп",
  ]);
  const wantVip = has(query, ["vip week", "vip package", "vip tour", "signature"]);
  if (wantPrivate && !wantGroup && !wantVip) {
    return liveTours().filter((tour) => tour.type === "private");
  }
  if (wantGroup && !wantPrivate && !wantVip) {
    return liveTours().filter((tour) => tour.type === "group");
  }
  if (wantVip && !wantPrivate && !wantGroup) {
    return liveTours().filter((tour) => tour.type === "vip");
  }
  return null;
}

function transferBlock(locale: Locale, currency: Currency, query: string) {
  const copy = liveDictionaries()[locale].transfers;
  const lines = liveTransfers().map((car) => {
    const features = car.features.map((feature) => feature[locale]).join("; ");
    return `• ${car.vehicle[locale]} — ${car.seats} ${copy.seats}, ${copy.from} ${money(car.priceUsd, currency)}. ${features}.`;
  });
  const child = has(query, ["child", "baby", "infant", "մանկ", "дет", "реб", "enfant", "kind", "bambin", "niño", "儿童"]);
  const childNote = child ? `\n\n${bot(locale).childSeat}` : "";
  return `${copy.title}. ${copy.subtitle} ${bot(locale).transferIntro}\n${lines.join("\n")}${childNote}`;
}

function hotelBlock(locale: Locale, currency: Currency) {
  const hotels = liveDictionaries()[locale].hotels;
  const records = getRuntime().hotels;
  const signature = liveTours().find((tour) => tour.id === "vip-week");
  const lines = records
    .map((hotel) => {
      const nightly =
        hotel.priceUsd > 0
          ? ` ${liveDictionaries()[locale].transfers.from} ${money(hotel.priceUsd, currency)} / ${hotels.night}.`
          : "";
      return `• ${hotel.name[locale]} — ${hotel.place[locale]}.${nightly} ${hotel.note[locale]}`;
    })
    .join("\n");
  const signatureLine =
    signature && signature.included.includes("hotel")
      ? `\n\n${fill(bot(locale).signatureStay, {
          title: signature.title[locale],
          price: money(signature.priceUsd, currency),
        })}`
      : "";
  return `${hotels.title}. ${hotels.subtitle}\n${lines}\n\n${bot(locale).hotelNote}${signatureLine}`;
}

function aboutBlock(locale: Locale) {
  const about = liveDictionaries()[locale].about;
  const facts = about.facts
    .map((fact) => `${fact.value} ${fact.label}`)
    .join(" · ");
  return `${about.title}. ${about.body}\n${facts}.`;
}

function contactBlock(locale: Locale) {
  return fill(bot(locale).contact, { phone: getRuntime().contact.phone, email: getRuntime().contact.email });
}

function parseCount(query: string, keys: string[]) {
  const joined = keys.join("|");
  const match = query.match(new RegExp(`(\\d{1,2})\\s*(?:${joined})`));
  if (!match) return null;
  const value = Number(match[1]);
  if (!Number.isFinite(value) || value < 1) return null;
  return value;
}

function interestsFrom(query: string): TourInterest[] {
  const found: TourInterest[] = [];
  if (has(query, ["histor", "պատմ", "истор", "monaster", "վանք", "монаст"])) {
    found.push("historical");
  }
  if (has(query, ["nature", "բնութ", "природ", "lake", "forest", "անտառ", "лес"])) {
    found.push("nature");
  }
  if (has(query, ["wine", "gastro", "food", "գին", "вино", "гастро"])) {
    found.push("wine");
  }
  if (has(query, ["adventure", "արկած", "приключ", "hike", "hiking"])) {
    found.push("adventure");
  }
  return found.length ? found : ["historical"];
}

function plannerBlock(
  locale: Locale,
  currency: Currency,
  query: string,
  explicit: boolean
) {
  const nights =
    parseCount(query, [
      "nights?",
      "days?",
      "nuit",
      "nacht",
      "nott",
      "noche",
      "晚",
      "օր",
      "дней",
      "дня",
      "ночи",
      "ночей",
    ]) ?? (explicit ? 5 : null);
  const guests =
    parseCount(query, [
      "guests?",
      "people",
      "persons?",
      "pax",
      "adults?",
      "personne",
      "gäste",
      "gaste",
      "ospiti",
      "huesped",
      "位",
      "հոգի",
      "человек",
      "гостя",
      "гостей",
    ]) ?? (explicit ? 2 : null);

  if (nights == null || guests == null) return bot(locale).plannerAsk;

  const safeNights = Math.min(nights, 21);
  const safeGuests = Math.min(guests, 16);
  const interests = interestsFrom(query);
  const quote = estimateUsd(safeNights, safeGuests, interests);
  const planner = liveDictionaries()[locale].planner;
  const interestLabel = interests.map((interest) => planner[interest]).join(", ");
  return fill(bot(locale).plannerQuote, {
    nights: String(safeNights),
    guests: String(safeGuests),
    interests: interestLabel,
    per: money(quote.perPerson, currency),
    total: money(quote.total, currency),
    includes: planner.includes,
  });
}

function priceNote(locale: Locale, currency: Currency) {
  return fill(bot(locale).priceNote, { code: CURRENCY_META[currency].label });
}

const LATIN_HINTS: Record<"en" | "fr" | "de" | "it" | "es", string[]> = {
  en: ["what", "which", "your", "price", "hotel", "tour", "hello", "the"],
  fr: ["quels", "bonjour", "vous", "prix", "hôtel", "circuit", "aéroport", "bonjour"],
  de: ["welche", "preis", "guten", "touren", "flughafen", "hotel", "sie"],
  it: ["quali", "prezzo", "buongiorno", "voi", "aeroporto", "hotel"],
  es: ["qué", "cuales", "precio", "hola", "traslado", "hoteles", "aeropuerto"],
};

function replyLocale(query: string, siteLocale: Locale): Locale {
  if (/[\u0530-\u058F]/.test(query)) return "hy";
  if (/[\u4e00-\u9fff]/.test(query)) return "zh";
  if (/[\u0400-\u04FF]/.test(query)) return "ru";
  const lower = query.toLowerCase();
  let best: Locale | null = null;
  let bestScore = 0;
  (Object.keys(LATIN_HINTS) as Array<keyof typeof LATIN_HINTS>).forEach((locale) => {
    const score = LATIN_HINTS[locale].reduce((sum, word) => sum + (lower.includes(word) ? 1 : 0), 0);
    if (score > bestScore) {
      best = locale;
      bestScore = score;
    }
  });
  return best ?? siteLocale;
}

function nameAnswer(locale: Locale) {
  return fill(bot(locale).name, { phone: getRuntime().contact.phone, email: getRuntime().contact.email });
}

function helpAnswer(locale: Locale, currency: Currency) {
  const dayTours = liveTours().filter((tour) => tour.durationDays === 1);
  const low = Math.min(...dayTours.map((tour) => tour.priceUsd));
  const signature = liveTours().find((tour) => tour.id === "vip-week");
  const car = Math.min(...liveTransfers().map((item) => item.priceUsd));
  const hotels = liveDictionaries()[locale].hotels.items.map((hotel) => hotel.name).join(", ");
  return fill(bot(locale).help, {
    low: money(low, currency),
    week: signature ? money(signature.priceUsd, currency) : "",
    car: money(car, currency),
    hotels,
    phone: getRuntime().contact.phone,
    email: getRuntime().contact.email,
  });
}

function rangeLine(locale: Locale, currency: Currency) {
  const dayTours = liveTours().filter((tour) => tour.durationDays === 1);
  const low = Math.min(...dayTours.map((tour) => tour.priceUsd));
  const signature = liveTours().find((tour) => tour.id === "vip-week");
  return fill(bot(locale).range, {
    low: money(low, currency),
    weekTitle: signature?.title[locale] ?? "",
    week: signature ? money(signature.priceUsd, currency) : "",
  });
}

function contextualFallback(query: string, locale: Locale, currency: Currency) {
  return fill(bot(locale).fallback, {
    question: query.trim().replace(/\s+/g, " ").slice(0, 160),
    range: rangeLine(locale, currency),
    phone: getRuntime().contact.phone,
    email: getRuntime().contact.email,
  });
}

function intentsOf(query: string) {
  return {
    greeting: has(query, [
      "hello",
      "hi",
      "hey",
      "good morning",
      "good evening",
      "good afternoon",
      "how are you",
      "բարև",
      "բարեւ",
      "ողջույն",
      "ինչպես ես",
      "ինչպես եք",
      "привет",
      "здравствуй",
      "добрый",
      "как дела",
      "bonjour",
      "salut",
      "hola",
      "buongiorno",
      "guten tag",
      "你好",
      "您好",
    ]),
    name: has(query, [
      "your name",
      "who are you",
      "what are you called",
      "whats your name",
      "what's your name",
      "what is your name",
      "bot name",
      "are you a bot",
      "are you ai",
      "are you human",
      "introduce yourself",
      "անունդ",
      "անունը",
      "քո անուն",
      "ձեր անուն",
      "ով ես",
      "ով եք",
      "կոչվում",
      "как тебя зовут",
      "как вас зовут",
      "кто ты",
      "кто вы",
      "твоё имя",
      "твое имя",
      "ваше имя",
      "comment vous appelez",
      "qui êtes",
      "wie heißen",
      "wer sind sie",
      "come ti chiami",
      "chi sei",
      "cómo te llamas",
      "quién eres",
      "你叫",
      "你的名字",
    ]),
    help: has(query, [
      "what can you",
      "how can you",
      "can you help",
      "help me",
      "your services",
      "what do you offer",
      "what do you do",
      "how does this work",
      "how do you work",
      "ինչ կարող",
      "ինչպես կարող",
      "օգնիր",
      "օգնել",
      "ծառայ",
      "что умеешь",
      "чем можешь",
      "что вы предлага",
      "чем занима",
    ]),
    thanks: has(query, [
      "thank",
      "thanks",
      "merci",
      "gracias",
      "grazie",
      "danke",
      "谢谢",
      "շնորհակալ",
      "спасибо",
      "благодар",
    ]),
    tours: has(query, [
      "tour",
      "tours",
      "itinerary",
      "package",
      "excursion",
      "տուր",
      "փաթեթ",
      "тур",
      "экскурс",
      "маршрут",
      "пакет",
      "circuit",
      "touren",
      "viaje",
      "行程",
      "旅游",
    ]),
    transfer: has(query, [
      "transfer",
      "airport",
      "zvartnots",
      "evn",
      "mercedes",
      "sprinter",
      "pickup",
      "pick up",
      "meet and greet",
      "flight",
      "տրանսֆեր",
      "օդանավ",
      "զվարթնոց",
      "трансфер",
      "аэропорт",
      "звартноц",
      "встреч",
      "aéroport",
      "flughafen",
      "aeroporto",
      "traslado",
      "接送",
      "机场",
    ]),
    hotel: has(query, [
      "hotel",
      "hotels",
      "accommodation",
      "villa",
      "villas",
      "alexander",
      "tufenkian",
      "grand hotel",
      "հյուրանոց",
      "վիլլա",
      "отел",
      "гостиниц",
      "вилл",
      "размещен",
      "hôtel",
      "hoteles",
      "酒店",
    ]),
    price: has(query, [
      "price",
      "prices",
      "pricing",
      "cost",
      "costs",
      "how much",
      "rate",
      "rates",
      "quote",
      "գին",
      "արժե",
      "արժեք",
      "որքան",
      "ինչքան",
      "сколько",
      "цена",
      "цены",
      "стоимость",
      "prix",
      "precio",
      "prezzo",
      "preis",
      "价格",
      "多少钱",
    ]),
    planner: has(query, [
      "custom",
      "tailor",
      "calculator",
      "estimate",
      "quote",
      "plan my",
      "how many nights",
      "անհատական",
      "հաշվիչ",
      "գնահատ",
      "индивидуал",
      "калькулятор",
      "расчет",
      "расчёт",
      "смет",
    ]),
    about: has(query, [
      "about armenia",
      "first christian",
      "301",
      "6000",
      "6,000",
      "wine culture",
      "հայաստանի մասին",
      "քրիստոն",
      "история армен",
      "христиан",
      "винодел",
    ]),
    contact: has(query, [
      "contact",
      "phone",
      "email",
      "whatsapp",
      "telegram",
      "manager",
      "human",
      "call",
      "reach",
      "կապ",
      "հեռախոս",
      "զանգ",
      "телефон",
      "менеджер",
      "позвон",
      "связ",
      "téléphone",
      "correo",
      "telefon",
      "e-mail",
      "邮箱",
      "电话",
    ]),
    booking: has(query, [
      "booking",
      "book now",
      "book a",
      "book the",
      "want to book",
      "how to book",
      "how do i book",
      "reserve",
      "reservation",
      "availability",
      "ամրագր",
      "брон",
      "заброни",
    ]),
    cheap: has(query, [
      "cheap",
      "cheapest",
      "budget",
      "affordable",
      "lowest",
      "էժան",
      "մատչելի",
      "дешев",
      "недорог",
      "бюджет",
    ]),
    premium: has(query, [
      "most expensive",
      "luxury week",
      "best tour",
      "premium",
      "ամենաթանկ",
      "լավագույն տուր",
      "самый дорог",
      "премиум",
    ]),
  };
}

function onlySmallTalk(
  flags: ReturnType<typeof intentsOf>,
  key: "greeting" | "thanks"
) {
  const others = Object.entries(flags).filter(
    ([name, on]) => name !== key && name !== "greeting" && on
  );
  return flags[key] && others.length === 0;
}

export function answerConcierge(
  query: string,
  siteLocale: Locale,
  currency: Currency
) {
  const q = norm(query);
  const locale = replyLocale(query, siteLocale);
  const copy = bot(locale);
  const flags = intentsOf(q);
  const matched = matchTours(q);

  if (!q || onlySmallTalk(flags, "greeting")) return copy.greeting;
  if (onlySmallTalk(flags, "thanks")) return copy.thanks;
  if (flags.name && !matched.length && !flags.tours && !flags.price && !flags.hotel && !flags.transfer) {
    return nameAnswer(locale);
  }

  const parts: string[] = [];
  let priced = false;

  if (matched.length) {
    parts.push(matched.map((tour) => tourDetail(tour, locale, currency)).join("\n\n"));
    priced = true;
  } else if (flags.cheap && !flags.transfer && !flags.hotel) {
    const cheapest = [...liveTours()].sort((a, b) => a.priceUsd - b.priceUsd)[0];
    parts.push(`${copy.cheapLead}\n${tourDetail(cheapest, locale, currency)}\n${rangeLine(locale, currency)}`);
    priced = true;
  } else if (flags.premium) {
    const signature = liveTours().find((tour) => tour.id === "vip-week") ?? liveTours()[0];
    parts.push(tourDetail(signature, locale, currency));
    priced = true;
  } else if (flags.tours) {
    const list = filterByType(q) ?? liveTours();
    parts.push(`${copy.toursIntro}\n${catalog(list, locale, currency)}`);
    priced = true;
  }

  if (flags.transfer) {
    parts.push(transferBlock(locale, currency, q));
    priced = true;
  }

  if (flags.hotel) {
    parts.push(hotelBlock(locale, currency));
    priced = true;
  }

  const nightsMentioned = parseCount(q, [
    "nights?",
    "days?",
    "nuit",
    "nacht",
    "nott",
    "noche",
    "晚",
    "օր",
    "дней",
    "дня",
    "ночи",
    "ночей",
  ]);
  const guestsMentioned = parseCount(q, [
    "guests?",
    "people",
    "persons?",
    "pax",
    "adults?",
    "personne",
    "gäste",
    "gaste",
    "ospiti",
    "huesped",
    "位",
    "հոգի",
    "человек",
    "гостя",
    "гостей",
  ]);
  const stayQuote =
    flags.planner || (nightsMentioned != null && guestsMentioned != null);

  const generalPrice =
    flags.price &&
    !stayQuote &&
    !matched.length &&
    !flags.tours &&
    !flags.transfer &&
    !flags.hotel &&
    !flags.cheap &&
    !flags.premium;

  if (generalPrice) {
    parts.push(
      `${copy.toursIntro}\n${catalog(liveTours(), locale, currency)}\n${rangeLine(locale, currency)}`
    );
    parts.push(transferBlock(locale, currency, q));
    parts.push(hotelBlock(locale, currency));
    priced = true;
  }

  if (stayQuote) {
    parts.push(plannerBlock(locale, currency, q, flags.planner));
    priced = true;
  }

  if (flags.about) {
    parts.push(aboutBlock(locale));
  }

  if (flags.booking || flags.contact) {
    parts.push(contactBlock(locale));
  }

  if (flags.name) parts.unshift(nameAnswer(locale));

  if (!parts.length && flags.help) {
    return helpAnswer(locale, currency);
  }

  if (!parts.length) return contextualFallback(query, locale, currency);
  if (priced) parts.push(priceNote(locale, currency));
  return parts.join("\n\n");
}
