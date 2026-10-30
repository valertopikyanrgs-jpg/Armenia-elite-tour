"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MessageCircle, Mountain, Send, X } from "lucide-react";
import { useApp } from "@/context/AppProviders";
import { answerConcierge } from "@/lib/concierge";

type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  text: string;
};

function StreamingText({
  text,
  active,
  onDone,
}: {
  text: string;
  active: boolean;
  onDone: () => void;
}) {
  const reduce = useReducedMotion();
  const [count, setCount] = useState(active && !reduce ? 0 : text.length);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    if (!active || reduce) {
      setCount(text.length);
      return;
    }

    let current = 0;
    setCount(0);
    const id = window.setInterval(() => {
      current = Math.min(text.length, current + 18);
      setCount(current);
      if (current >= text.length) {
        window.clearInterval(id);
        onDoneRef.current();
      }
    }, 16);

    return () => window.clearInterval(id);
  }, [active, reduce, text]);

  return (
    <>
      {text.slice(0, count)}
      {count < text.length ? (
        <span className="ml-0.5 inline-block h-3 w-px animate-pulse bg-gold-300 align-middle" />
      ) : null}
    </>
  );
}

export function ConciergeChat() {
  const { locale, currency, t, contact } = useApp();
  const ui = t.chat;
  const reduce = useReducedMotion();
  const titleId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const seq = useRef(0);
  const replyTimer = useRef<number | null>(null);

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [handoff, setHandoff] = useState(false);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [lift, setLift] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "welcome", role: "assistant", text: t.chat.welcome },
  ]);

  const nextId = () => {
    seq.current += 1;
    return `m-${seq.current}`;
  };

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0]?.id === "welcome") {
        return [{ id: "welcome", role: "assistant", text: t.chat.welcome }];
      }
      return prev;
    });
  }, [locale, t.chat.welcome]);

  useEffect(() => {
    return () => {
      if (replyTimer.current) window.clearTimeout(replyTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const focusId = window.setTimeout(() => inputRef.current?.focus(), 220);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(focusId);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const viewport = window.visualViewport;
    if (!viewport) return;
    const sync = () => {
      const overlap = window.innerHeight - viewport.height - viewport.offsetTop;
      setLift(overlap > 80 ? overlap : 0);
    };
    sync();
    viewport.addEventListener("resize", sync);
    viewport.addEventListener("scroll", sync);
    return () => {
      viewport.removeEventListener("resize", sync);
      viewport.removeEventListener("scroll", sync);
      setLift(0);
    };
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  }, [messages, pending, handoff, streamingId, open, reduce]);

  const lastQuestion = [...messages]
    .reverse()
    .find((message) => message.role === "user")?.text;

  const send = (raw: string) => {
    const text = raw.trim();
    if (!text || pending) return;
    setStreamingId(null);
    setMessages((prev) => [...prev, { id: nextId(), role: "user", text }]);
    setInput("");
    setPending(true);
    if (replyTimer.current) window.clearTimeout(replyTimer.current);
    replyTimer.current = window.setTimeout(() => {
      const reply = answerConcierge(text, locale, currency);
      const replyId = nextId();
      setMessages((prev) => [
        ...prev,
        { id: replyId, role: "assistant", text: reply },
      ]);
      setStreamingId(reduce ? null : replyId);
      setPending(false);
    }, reduce ? 0 : 480);
  };

  const revealHandoff = () => {
    setHandoff(true);
    setMessages((prev) => {
      if (prev.some((message) => message.id === "handoff")) return prev;
      return [
        ...prev,
        { id: "handoff", role: "assistant", text: ui.handoff },
      ];
    });
  };

  const draft = lastQuestion
    ? ui.draftWith.replaceAll("{question}", lastQuestion)
    : ui.draftEmpty;
  const whatsappHref = `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(draft)}`;
  const telegramHref = `https://t.me/${contact.telegram}`;

  return (
    <div
      className="fixed bottom-5 right-4 z-40 flex flex-col items-end gap-3 sm:bottom-8 sm:right-6"
      style={lift ? { bottom: lift + 12 } : undefined}
    >
      <AnimatePresence>
        {open ? (
          <motion.section
            key="concierge-panel"
            id="concierge-panel"
            role="dialog"
            aria-modal="false"
            aria-labelledby={titleId}
            initial={reduce ? false : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-[min(36rem,calc(100svh-6.5rem))] w-[min(24.5rem,calc(100vw-2rem))] origin-bottom-right flex-col overflow-hidden rounded-3xl border border-gold-500/25 bg-ink-900 shadow-lift"
          >
            <header className="flex items-center gap-3 border-b border-gold-500/15 bg-ink-950 px-4 py-3">
              <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-sheen text-ink-950 shadow-gold">
                <Mountain className="h-5 w-5" />
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-ink-950 bg-emerald-400" />
              </span>
              <span className="min-w-0">
                <span className="block text-[10px] uppercase tracking-[0.22em] text-gold-400">
                  {ui.kicker}
                </span>
                <span
                  id={titleId}
                  className="font-display block truncate text-base text-gold-50"
                >
                  {t.brandShort}
                </span>
                <span className="block text-[10px] text-gold-100/45">{ui.status}</span>
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={ui.close}
                className="ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold-500/20 text-gold-200 transition hover:border-gold-400/50 hover:text-gold-50"
              >
                <X className="h-4 w-4" />
              </button>
            </header>

            <div
              className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4"
              aria-live="polite"
            >
              {messages.map((message) =>
                message.role === "user" ? (
                  <p
                    key={message.id}
                    className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-gold-sheen px-3.5 py-2.5 text-sm font-medium leading-relaxed text-ink-950"
                  >
                    {message.text}
                  </p>
                ) : (
                  <p
                    key={message.id}
                    className="max-w-[95%] whitespace-pre-wrap rounded-2xl rounded-bl-md border border-gold-500/15 bg-ink-800 px-3.5 py-2.5 text-sm leading-relaxed text-gold-50"
                  >
                    <StreamingText
                      text={message.text}
                      active={message.id === streamingId}
                      onDone={() =>
                        setStreamingId((current) =>
                          current === message.id ? null : current
                        )
                      }
                    />
                  </p>
                )
              )}
              {pending ? (
                <p className="flex w-fit items-center gap-1.5 rounded-2xl rounded-bl-md border border-gold-500/15 bg-ink-800 px-3.5 py-3">
                  <span className="sr-only">{ui.thinking}</span>
                  {[0, 1, 2].map((dot) => (
                    <motion.span
                      key={dot}
                      className="h-1.5 w-1.5 rounded-full bg-gold-400"
                      animate={reduce ? undefined : { opacity: [0.3, 1, 0.3] }}
                      transition={{
                        duration: 1,
                        repeat: Infinity,
                        delay: dot * 0.16,
                      }}
                    />
                  ))}
                </p>
              ) : null}
              {messages.length === 1 && !pending ? (
                <div className="flex flex-wrap gap-2 pt-1">
                  {ui.suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => send(suggestion)}
                      className="rounded-full border border-gold-500/25 px-3 py-1.5 text-left text-xs text-gold-100/80 transition hover:border-gold-400/60 hover:text-gold-50"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              ) : null}
              <div ref={endRef} />
            </div>

            <div className="border-t border-gold-500/15 bg-ink-950 p-3">
              <button
                type="button"
                onClick={revealHandoff}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-gold-400/40 px-3 py-2.5 text-center text-xs font-medium leading-snug text-gold-100 transition hover:border-gold-300 hover:bg-gold-400/10"
              >
                <MessageCircle className="h-4 w-4 shrink-0 text-gold-300" />
                <span>{ui.human}</span>
              </button>
              <AnimatePresence>
                {handoff ? (
                  <motion.div
                    key="handoff"
                    initial={reduce ? false : { height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={reduce ? undefined : { height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="grid grid-cols-2 gap-2 pt-2">
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-center gap-2 rounded-full border border-gold-400/35 bg-ink-800 px-3 py-2 text-xs font-semibold text-gold-50 transition hover:border-gold-300 hover:bg-ink-700"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-[#25D366]" />
                        {ui.whatsapp}
                      </a>
                      <a
                        href={telegramHref}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-center gap-2 rounded-full border border-gold-400/35 bg-ink-800 px-3 py-2 text-xs font-semibold text-gold-50 transition hover:border-gold-300 hover:bg-ink-700"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className="h-3.5 w-3.5 fill-[#2AABEE]"
                          aria-hidden
                        >
                          <path d="M21.5 4.3 18.4 19c-.2.9-.8 1.1-1.6.7l-4.5-3.3-2.2 2.1c-.2.2-.4.4-.9.4l.3-4.6 8.3-7.5c.4-.3-.1-.5-.6-.2l-10.3 6.5-4.4-1.4c-1-.3-1-.9.2-1.4L20.2 3.5c.8-.3 1.5.2 1.3.8Z" />
                        </svg>
                        {ui.telegram}
                      </a>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>

              <form
                className="mt-2 flex items-center gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  const data = new FormData(event.currentTarget);
                  send(String(data.get("question") ?? ""));
                }}
              >
                <input
                  ref={inputRef}
                  name="question"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder={ui.placeholder}
                  aria-label={ui.placeholder}
                  autoComplete="off"
                  className="min-w-0 flex-1 rounded-full border border-gold-500/20 bg-ink-900 px-4 py-2.5 text-sm text-gold-50 outline-none placeholder:text-gold-100/35 focus:border-gold-400"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || pending}
                  aria-label={ui.send}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-sheen text-ink-950 shadow-gold transition hover:brightness-110 disabled:opacity-40"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          </motion.section>
        ) : null}
      </AnimatePresence>

      {open ? null : (
        <button
          type="button"
          aria-expanded={false}
          aria-controls="concierge-panel"
          aria-label={ui.open}
          onClick={() => setOpen(true)}
          className="flex items-center gap-3"
        >
          <span className="hidden rounded-full border border-gold-500/30 bg-ink-900/90 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-gold-100 shadow-lift sm:block">
            {ui.launcher}
          </span>
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gold-sheen text-ink-950 shadow-gold transition hover:scale-105 hover:brightness-110">
            <MessageCircle className="h-6 w-6" />
          </span>
        </button>
      )}
    </div>
  );
}
