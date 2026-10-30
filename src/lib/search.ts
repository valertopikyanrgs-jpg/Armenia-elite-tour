import Fuse from "fuse.js";
import { LOCALES } from "@/lib/l10n";
import type { HotelRecord, L10n, Locale, Tour } from "@/types";

export type SearchKind = "tour" | "hotel" | "destination";

export type SearchResult = {
  id: string;
  kind: SearchKind;
  title: string;
  subtitle: string;
  href: string;
  image: string;
};

export type SearchGroup = {
  kind: SearchKind;
  items: SearchResult[];
};

type TokenEntry = {
  token: string;
  docId: string;
  weight: number;
};

type Scored = { score: number; weight: number };

const KIND_ORDER: SearchKind[] = ["tour", "destination", "hotel"];
const STOP = new Set([
  "the",
  "and",
  "of",
  "de",
  "la",
  "le",
  "les",
  "et",
  "di",
  "da",
  "del",
  "und",
  "и",
  "եւ",
  "և",
  "a",
  "an",
  "to",
  "for",
]);

function tokenize(value: string) {
  return value
    .toLocaleLowerCase()
    .split(/[^0-9a-z\u00c0-\u024f\u0400-\u04ff\u0530-\u058f\u4e00-\u9fff]+/i)
    .map((token) => token.trim())
    .filter((token) => token.length >= 2 && !STOP.has(token));
}

function addText(bucket: Record<string, number>, value: string, weight: number) {
  tokenize(value).forEach((token) => {
    if (bucket[token] == null || weight > bucket[token]) bucket[token] = weight;
  });
}

function addL10n(bucket: Record<string, number>, value: L10n | undefined, weight: number) {
  if (!value) return;
  LOCALES.forEach((locale) => addText(bucket, value[locale] || "", weight));
}

function docFrom(
  id: string,
  kind: SearchKind,
  title: string,
  subtitle: string,
  href: string,
  image: string,
  tokens: Record<string, number>
): { result: SearchResult; tokens: Record<string, number> } {
  return { result: { id, kind, title, subtitle, href, image }, tokens };
}

export function createCatalogSearch(tours: Tour[], hotels: HotelRecord[], locale: Locale) {
  const docs: Record<string, SearchResult> = {};
  const entries: TokenEntry[] = [];

  const push = (built: { result: SearchResult; tokens: Record<string, number> }) => {
    docs[built.result.id] = built.result;
    Object.keys(built.tokens).forEach((token) => {
      entries.push({ token, docId: built.result.id, weight: built.tokens[token] });
    });
  };

  tours.forEach((tour) => {
    const href = `tour-${tour.id}`;
    const title = tour.title[locale] || tour.title.en;
    const tokens: Record<string, number> = {};
    addL10n(tokens, tour.title, 1);
    addL10n(tokens, tour.durationLabel, 0.7);
    addL10n(tokens, tour.description, 0.55);
    tour.highlights.forEach((highlight) => addL10n(tokens, highlight, 0.85));
    push(docFrom(`tour:${tour.id}`, "tour", title, tour.durationLabel[locale] || "", href, tour.image, tokens));

    tour.highlights.forEach((highlight, index) => {
      const place = (highlight[locale] || highlight.en || "").trim();
      if (!place || place.toLocaleLowerCase() === title.toLocaleLowerCase()) return;
      const placeTokens: Record<string, number> = {};
      addL10n(placeTokens, highlight, 1);
      push(docFrom(`destination:${tour.id}:${index}`, "destination", place, title, href, tour.image, placeTokens));
    });
  });

  hotels.forEach((hotel) => {
    const href = `hotel-${hotel.id}`;
    const name = hotel.name[locale] || hotel.name.en;
    const place = hotel.place[locale] || hotel.place.en;
    const tokens: Record<string, number> = {};
    addL10n(tokens, hotel.name, 1);
    addL10n(tokens, hotel.place, 0.9);
    addL10n(tokens, hotel.note, 0.55);
    push(docFrom(`hotel:${hotel.id}`, "hotel", name, place, href, hotel.images[0] || "", tokens));

    const destination = place.trim();
    if (!destination || destination.toLocaleLowerCase() === name.toLocaleLowerCase()) return;
    const placeTokens: Record<string, number> = {};
    addL10n(placeTokens, hotel.place, 1);
    push(
      docFrom(`destination:hotel:${hotel.id}`, "destination", destination, name, href, hotel.images[0] || "", placeTokens)
    );
  });

  const fuse = new Fuse(entries, {
    keys: ["token"],
    includeScore: true,
    shouldSort: true,
    threshold: 0.26,
    ignoreLocation: false,
    distance: 16,
    minMatchCharLength: 2,
  });

  return (query: string): SearchGroup[] => {
    const words = tokenize(query);
    const required = words.filter((word) => word.length >= 3);
    const needles = required.length ? required : words;
    if (query.trim().length < 2 || !needles.length) return [];

    let matched: Record<string, Scored> | null = null;

    needles.forEach((word) => {
      if (matched && !Object.keys(matched).length) return;
      const best: Record<string, Scored> = {};
      fuse.search(word).forEach((hit) => {
        const weighted = (hit.score ?? 1) + (1 - hit.item.weight) * 0.05;
        const previous = best[hit.item.docId];
        if (!previous || weighted < previous.score) {
          best[hit.item.docId] = { score: weighted, weight: hit.item.weight };
        }
      });

      const next: Record<string, Scored> = {};
      Object.keys(best).forEach((id) => {
        if (matched && !matched[id]) return;
        const previous = matched?.[id];
        next[id] = {
          score: (previous?.score ?? 0) + best[id].score,
          weight: Math.max(previous?.weight ?? 0, best[id].weight),
        };
      });
      matched = next;
    });

    const ranked = Object.keys(matched ?? {})
      .map((id) => ({ result: docs[id], ...(matched as Record<string, Scored>)[id] }))
      .filter((item) => item.result)
      .sort(
        (a, b) =>
          a.score - b.score ||
          b.weight - a.weight ||
          KIND_ORDER.indexOf(a.result.kind) - KIND_ORDER.indexOf(b.result.kind)
      );

    const groups: Partial<Record<SearchKind, SearchResult[]>> = {};
    ranked.forEach((item) => {
      const list = groups[item.result.kind] ?? [];
      if (list.length >= 3) return;
      list.push(item.result);
      groups[item.result.kind] = list;
    });

    return KIND_ORDER.filter((kind) => groups[kind]?.length).map((kind) => ({
      kind,
      items: (groups[kind] ?? []).slice(0, 3),
    }));
  };
}
