"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { resolve, starterQuestions, type Answer } from "@/lib/intent";
import { QUASAR_OPEN } from "@/lib/quasar-events";
import { useAnswerNavigation } from "@/lib/use-answer-navigation";
import { GlassFlower } from "./glass-flower";

type Message = { id: number; from: "you" | "quasar"; text: string; answer?: Answer };

const greeting: Message = {
  id: 0,
  from: "quasar",
  text: "",
  answer: {
    text: "Ask me what a business word means, about a founder, what's on in your city, or how to start with a tool. I'll take you there.",
    suggestions: starterQuestions,
  },
};

function Avatar({ size = 32, animate = false }: { size?: number; animate?: boolean }) {
  return <GlassFlower size={size} animate={animate} className="shrink-0 ring-1 ring-white/20" />;
}

export function QuasarBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([greeting]);
  const [draft, setDraft] = useState("");
  const [hover, setHover] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(1);
  const go = useAnswerNavigation();

  function ask(question: string) {
    const text = question.trim();
    if (!text) return;
    const answer = resolve(text);
    setMessages((m) => [...m, { id: nextId.current++, from: "you", text }, { id: nextId.current++, from: "quasar", text: "", answer }]);
    setDraft("");
    go(answer);
  }

  // Other parts of the site can open the chat, optionally with a question.
  const askRef = useRef(ask);
  useEffect(() => {
    askRef.current = ask;
  });
  useEffect(() => {
    const onOpen = (e: Event) => {
      setOpen(true);
      const q = (e as CustomEvent<string | undefined>).detail;
      if (q) askRef.current(q);
      requestAnimationFrame(() => inputRef.current?.focus());
    };
    window.addEventListener(QUASAR_OPEN, onOpen);
    return () => window.removeEventListener(QUASAR_OPEN, onOpen);
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    // Any press outside the chat window and its button closes the chat.
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="fixed right-4 bottom-4 z-50 flex flex-col items-end sm:right-6 sm:bottom-6">
      {open && (
        <section
          role="dialog"
          aria-label="AMD Quasar chat"
          className="glass mb-3 flex h-[min(34rem,calc(100dvh-7rem))] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl shadow-2xl shadow-black/60 sm:w-96"
          style={{ background: "rgb(8 11 20 / 0.86)" }}
        >
          <header className="flex items-center gap-3 border-b border-line px-5 py-4">
            <Avatar size={36} animate />
            <div className="min-w-0">
              <p className="font-medium">AMD Quasar</p>
              <p className="text-xs text-faint">Words, founders, events and tools</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="ml-auto grid size-8 place-items-center rounded-full text-muted hover:bg-white/10 hover:text-ink"
              aria-label="Close chat"
            >
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </header>

          <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-5" aria-live="polite">
            {messages.map((m) =>
              m.from === "you" ? (
                <p key={m.id} className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-sm text-bg">
                  {m.text}
                </p>
              ) : (
                <div key={m.id} className="flex gap-2.5">
                  <Avatar size={24} />
                  <div className="max-w-[88%] text-sm leading-relaxed">
                    {m.answer?.title && <p className="font-serif text-xl leading-tight">{m.answer.title}</p>}
                    <p className={m.answer?.title ? "mt-1 text-ink/80" : "text-ink/85"}>{m.answer?.text}</p>
                    {m.answer?.href && (
                      <Link href={m.answer.href} onClick={() => m.answer?.city && go(m.answer)} className="link mt-2 inline-block text-gold">
                        {m.answer.linkLabel ?? "Open"}
                      </Link>
                    )}
                    {m.answer?.suggestions && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {m.answer.suggestions.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => ask(s)}
                            className="rounded-full border border-line px-3 py-1 text-xs text-muted hover:border-line-strong hover:text-ink"
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ),
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(draft);
            }}
            className="flex items-center gap-2 border-t border-line p-3"
          >
            <label htmlFor="quasar-input" className="sr-only">
              Ask Quasar
            </label>
            <input
              id="quasar-input"
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask about a word, founder or city"
              autoComplete="off"
              className="min-w-0 flex-1 rounded-full bg-white/5 px-4 py-2.5 text-sm outline-none placeholder:text-faint focus:bg-white/10"
            />
            <button type="submit" className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-bg disabled:opacity-40" disabled={!draft.trim()} aria-label="Send">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          requestAnimationFrame(() => inputRef.current?.focus());
        }}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        aria-expanded={open}
        aria-label={open ? "Close AMD Quasar" : "Chat with AMD Quasar"}
        className={`group glass flex items-center gap-3 rounded-full bg-bg/85 p-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.45),0_0_30px_rgba(160,190,255,0.18)] transition hover:border-white/35 ${open ? "" : "pl-5"}`}
      >
        {!open && (
          <span className="text-left text-sm leading-tight">
            <span className="block text-[0.7rem] tracking-wide text-faint">Ask</span>
            <span className="block font-medium whitespace-nowrap text-ink">AMD Quasar</span>
          </span>
        )}
        <GlassFlower size={48} fast={hover} className="shrink-0 ring-1 ring-white/30 transition group-hover:scale-[1.04]" />
      </button>
    </div>
  );
}
