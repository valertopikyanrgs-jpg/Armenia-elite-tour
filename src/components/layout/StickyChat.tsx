"use client";

import { MessageCircle } from "lucide-react";

const WHATSAPP = "37499111222";
const TELEGRAM = "armeniaelite";

export function StickyChat() {
  return (
    <div className="fixed bottom-5 right-4 z-40 flex flex-col gap-3 sm:bottom-8 sm:right-6">
      <a
        href={`https://wa.me/${WHATSAPP}`}
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lift transition hover:scale-105"
      >
        <MessageCircle className="h-6 w-6" />
      </a>
      <a
        href={`https://t.me/${TELEGRAM}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Telegram"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-[#2AABEE] text-white shadow-lift transition hover:scale-105"
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current" aria-hidden>
          <path d="M21.5 4.3 18.4 19c-.2.9-.8 1.1-1.6.7l-4.5-3.3-2.2 2.1c-.2.2-.4.4-.9.4l.3-4.6 8.3-7.5c.4-.3-.1-.5-.6-.2l-10.3 6.5-4.4-1.4c-1-.3-1-.9.2-1.4L20.2 3.5c.8-.3 1.5.2 1.3.8Z" />
        </svg>
      </a>
    </div>
  );
}
