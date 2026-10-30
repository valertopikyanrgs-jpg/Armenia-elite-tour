const STORAGE_KEY = "ae-recent-searches";
const MAX_RECENTS = 8;

function normalize(query: string) {
  return query.trim().replace(/\s+/g, " ").slice(0, 80);
}

export function readRecentSearches(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === "string" && normalize(item).length >= 2)
      .map((item) => normalize(item))
      .slice(0, MAX_RECENTS);
  } catch {
    return [];
  }
}

export function rememberSearch(query: string): string[] {
  const term = normalize(query);
  const current = readRecentSearches();
  if (term.length < 2) return current;
  const next = [term, ...current.filter((item) => item.toLocaleLowerCase() !== term.toLocaleLowerCase())].slice(
    0,
    MAX_RECENTS
  );
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    return current;
  }
  return next;
}

export function clearRecentSearches() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage unavailable */
  }
}
