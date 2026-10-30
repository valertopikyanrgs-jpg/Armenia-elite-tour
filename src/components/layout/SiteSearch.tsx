"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Clock, Search, X } from "lucide-react";
import { useApp } from "@/context/AppProviders";
import { CoverImage } from "@/components/ui/CoverImage";
import { clearRecentSearches, readRecentSearches, rememberSearch } from "@/lib/recent-searches";
import { createCatalogSearch, type SearchResult } from "@/lib/search";

export function SiteSearch() {
  const { t, tours, hotels, locale } = useApp();
  const copy = t.search;
  const search = useMemo(() => createCatalogSearch(tours, hotels, locale), [tours, hotels, locale]);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [recent, setRecent] = useState<string[]>([]);
  const [headerEl, setHeaderEl] = useState<HTMLElement | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const queryRef = useRef(query);
  queryRef.current = query;
  const closeRef = useRef<() => void>(() => {});
  const listId = useId();
  const groups = useMemo(() => (open ? search(query) : []), [open, query, search]);
  const flat = groups.flatMap((group) => group.items);
  const showResults = query.trim().length >= 2;
  const showRecent = !showResults && recent.length > 0;

  useEffect(() => {
    setHeaderEl(document.getElementById("site-header"));
    setRecent(readRecentSearches());
  }, []);

  useEffect(() => {
    const term = query.trim();
    if (term.length < 2) return;
    const id = window.setTimeout(() => setRecent(rememberSearch(term)), 700);
    return () => window.clearTimeout(id);
  }, [query]);

  useEffect(() => {
    setActive(0);
  }, [query, locale]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onPointer = (event: MouseEvent) => {
      const target = event.target as Node;
      if (rootRef.current?.contains(target) || panelRef.current?.contains(target)) return;
      closeRef.current();
    };
    window.addEventListener("mousedown", onPointer);
    return () => window.removeEventListener("mousedown", onPointer);
  }, [open]);

  function close() {
    const term = queryRef.current.trim();
    if (term.length >= 2) setRecent(rememberSearch(term));
    setOpen(false);
    setQuery("");
  }
  closeRef.current = close;

  function choose(item: SearchResult) {
    close();
    document.getElementById(item.href)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function runRecent(term: string) {
    setQuery(term);
    setRecent(rememberSearch(term));
    setActive(0);
    inputRef.current?.focus();
  }

  function clearHistory() {
    clearRecentSearches();
    setRecent([]);
    setActive(0);
    inputRef.current?.focus();
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    const options = showRecent ? recent.length : flat.length;
    if (!options) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => Math.min(index + 1, options - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (showRecent) {
        const term = recent[active];
        if (term) runRecent(term);
        return;
      }
      const item = flat[active];
      if (item) choose(item);
    }
  }

  const kindLabel = {
    tour: copy.tours,
    destination: copy.destinations,
    hotel: copy.hotels,
  };

  const panel =
    open && headerEl
      ? createPortal(
          <div ref={panelRef} className="absolute inset-x-0 top-full z-50 px-4 pb-4 pt-2">
            <div className="mx-auto max-w-3xl rounded-3xl border border-gold-400/35 bg-ink-950/90 p-3 shadow-lift backdrop-blur-xl">
              <label className="flex items-center gap-3 rounded-full border border-gold-300/40 bg-ink-900/80 px-4 py-3 shadow-gold">
                <Search className="h-4 w-4 shrink-0 text-gold-300" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={onKeyDown}
                  placeholder={copy.placeholder}
                  aria-label={copy.label}
                  aria-controls={listId}
                  aria-expanded={showResults || showRecent}
                  aria-activedescendant={
                    showResults && flat[active]
                      ? `${listId}-${flat[active].id}`
                      : showRecent && recent[active]
                        ? `${listId}-recent-${active}`
                        : undefined
                  }
                  role="combobox"
                  autoComplete="off"
                  className="w-full bg-transparent text-sm text-gold-50 outline-none placeholder:text-gold-100/40"
                />
                <button type="button" onClick={close} className="text-gold-300" aria-label={copy.close}>
                  <X className="h-4 w-4" />
                </button>
              </label>

              {showRecent ? (
                <div id={listId} role="listbox" aria-label={copy.recent} className="mt-3">
                  <div className="flex items-center justify-between gap-3 px-3 pb-1 pt-2">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-gold-400">{copy.recent}</p>
                    <button
                      type="button"
                      onClick={clearHistory}
                      className="shrink-0 text-[10px] uppercase tracking-[0.16em] text-gold-300/80 transition hover:text-gold-100"
                    >
                      {copy.clearHistory}
                    </button>
                  </div>
                  {recent.map((term, index) => {
                    const selected = index === active;
                    return (
                      <button
                        key={term}
                        id={`${listId}-recent-${index}`}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onMouseEnter={() => setActive(index)}
                        onClick={() => runRecent(term)}
                        className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition ${
                          selected ? "bg-gold-500/15" : "hover:bg-gold-500/10"
                        }`}
                      >
                        <Clock className="h-4 w-4 shrink-0 text-gold-400" />
                        <span className="truncate text-sm text-gold-50">{term}</span>
                      </button>
                    );
                  })}
                </div>
              ) : null}

              {showResults ? (
                <div id={listId} role="listbox" className="mt-3 max-h-[min(24rem,60vh)] overflow-auto">
                  {flat.length === 0 ? (
                    <p className="px-3 py-6 text-center text-sm text-gold-100/55">{copy.empty}</p>
                  ) : (
                    groups.map((group) => (
                      <div key={group.kind} className="mb-2">
                        <p className="px-3 pb-1 pt-2 text-[10px] uppercase tracking-[0.22em] text-gold-400">
                          {kindLabel[group.kind]}
                        </p>
                        {group.items.map((item) => {
                          const index = flat.findIndex((entry) => entry.id === item.id);
                          const selected = index === active;
                          return (
                            <button
                              key={item.id}
                              id={`${listId}-${item.id}`}
                              type="button"
                              role="option"
                              aria-selected={selected}
                              onMouseEnter={() => setActive(index)}
                              onClick={() => choose(item)}
                              className={`flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-left transition ${
                                selected ? "bg-gold-500/15" : "hover:bg-gold-500/10"
                              }`}
                            >
                              <span className="relative h-14 w-[4.5rem] shrink-0 overflow-hidden rounded-xl bg-ink-700">
                                {item.image ? <CoverImage src={item.image} alt="" sizes="72px" /> : null}
                              </span>
                              <span className="min-w-0">
                                <span className="block truncate font-display text-lg text-gold-50">{item.title}</span>
                                {item.subtitle ? (
                                  <span className="mt-0.5 block truncate text-xs text-gold-100/50">{item.subtitle}</span>
                                ) : null}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    ))
                  )}
                </div>
              ) : null}
            </div>
          </div>,
          headerEl
        )
      : null;

  return (
    <div ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="hidden min-w-0 max-w-[9.5rem] items-center gap-2 rounded-full border border-gold-500/35 bg-ink-950/45 px-3 py-2 text-left text-xs text-gold-100/70 shadow-gold transition hover:border-gold-300/70 2xl:inline-flex"
        aria-label={copy.label}
        aria-expanded={open}
      >
        <Search className="h-3.5 w-3.5 shrink-0 text-gold-300" />
        <span className="truncate">{copy.placeholder}</span>
      </button>
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold-500/30 text-gold-200 2xl:hidden"
        aria-label={copy.label}
        aria-expanded={open}
      >
        <Search className="h-4 w-4" />
      </button>
      {panel}
    </div>
  );
}
