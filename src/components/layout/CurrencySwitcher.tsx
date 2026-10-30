"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { CURRENCY_META, HEADER_CURRENCIES } from "@/lib/currency";
import { useApp } from "@/context/AppProviders";
import type { Currency } from "@/types";

export function CurrencySwitcher() {
  const { currency, setCurrency, t } = useApp();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const current = HEADER_CURRENCIES.includes(currency) ? currency : "USD";
  const meta = CURRENCY_META[current];

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousedown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function choose(next: Currency) {
    setCurrency(next);
    setOpen(false);
  }

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-label={t.currency}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-1 rounded-full border border-gold-500/25 bg-ink-800/80 py-1.5 pl-2.5 pr-2 text-[11px] tracking-wider text-gold-100"
      >
        <span className="text-gold-300">{meta.symbol}</span>
        <span>{meta.label}</span>
        <ChevronDown className="h-3 w-3 text-gold-400" />
      </button>
      {open ? (
        <ul
          role="listbox"
          aria-label={t.currency}
          className="absolute right-0 z-50 mt-2 w-36 overflow-hidden rounded-xl border border-gold-500/25 bg-ink-900 py-1 shadow-lift"
        >
          {HEADER_CURRENCIES.map((code) => {
            const option = CURRENCY_META[code];
            const selected = code === current;
            return (
              <li key={code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => choose(code)}
                  className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm ${
                    selected ? "bg-gold-500/15 text-gold-50" : "text-gold-100/80 hover:bg-ink-800"
                  }`}
                >
                  <span className="w-5 text-center text-gold-300">{option.symbol}</span>
                  <span className="flex-1">{option.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
