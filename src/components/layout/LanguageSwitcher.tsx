"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { useApp } from "@/context/AppProviders";
import type { Locale } from "@/types";

const OPTIONS: { id: Locale; flag: string; native: string; code: string }[] = [
  { id: "hy", flag: "🇦🇲", native: "Հայերեն", code: "HY" },
  { id: "en", flag: "🇬🇧", native: "English", code: "EN" },
  { id: "ru", flag: "🇷🇺", native: "Русский", code: "RU" },
  { id: "zh", flag: "🇨🇳", native: "中文", code: "ZH" },
  { id: "fr", flag: "🇫🇷", native: "Français", code: "FR" },
  { id: "de", flag: "🇩🇪", native: "Deutsch", code: "DE" },
  { id: "it", flag: "🇮🇹", native: "Italiano", code: "IT" },
  { id: "es", flag: "🇪🇸", native: "Español", code: "ES" },
];

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useApp();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const current = OPTIONS.find((option) => option.id === locale) ?? OPTIONS[0];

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

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-label={t.language}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-1.5 rounded-full border border-gold-500/25 bg-ink-800/80 py-1.5 pl-2 pr-2 text-[11px] tracking-wider text-gold-100"
      >
        <span aria-hidden="true">{current.flag}</span>
        <span className="hidden 2xl:inline">{current.native}</span>
        <span className="2xl:hidden">{current.code}</span>
        <ChevronDown className="h-3 w-3 text-gold-400" />
      </button>
      {open ? (
        <ul
          role="listbox"
          aria-label={t.language}
          className="absolute right-0 z-50 mt-2 max-h-80 w-48 overflow-auto rounded-xl border border-gold-500/25 bg-ink-900 py-1 shadow-lift"
        >
          {OPTIONS.map((option) => (
            <li key={option.id}>
              <button
                type="button"
                role="option"
                aria-selected={locale === option.id}
                onClick={() => {
                  setLocale(option.id);
                  setOpen(false);
                  router.replace(`/${option.id}`, { scroll: false });
                }}
                className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm ${
                  locale === option.id
                    ? "bg-gold-500/15 text-gold-50"
                    : "text-gold-100/80 hover:bg-ink-800"
                }`}
              >
                <span aria-hidden="true">{option.flag}</span>
                <span className="flex-1">{option.native}</span>
                <span className="text-[10px] tracking-widest text-gold-400">
                  {option.code}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
