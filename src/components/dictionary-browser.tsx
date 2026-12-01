"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { termCategories, terms, type Term, type TermCategory } from "@/data/terms";
import { slugify } from "@/lib/utils";
import { Chip } from "./page-header";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

function matches(t: Term, q: string) {
  if (!q) return true;
  const hay = `${t.term} ${t.abbr ?? ""} ${t.definition}`.toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .every((word) => hay.includes(word));
}

// The URL hash (#retention-rate or #letter-R) as a subscribable value.
const subscribeHash = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};
const getHash = () => decodeURIComponent(window.location.hash.slice(1));

export function DictionaryBrowser() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<TermCategory | null>(null);
  const deferredQuery = useDeferredValue(query.trim());
  const hash = useSyncExternalStore(subscribeHash, getHash, () => "");
  const barRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  // A new #term in the URL (from a link or from Quasar) clears filters so the term is visible.
  useEffect(() => {
    const onHash = () => {
      setQuery("");
      setCategory(null);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // Keep jump targets clear of the fixed header and the sticky search bar.
  useEffect(() => {
    const bar = barRef.current;
    const root = rootRef.current;
    if (!bar || !root) return;
    const update = () => {
      const top = parseFloat(getComputedStyle(bar).top) || 0;
      // The page already has scroll-padding-top; scroll-margin adds to it.
      const pagePadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      root.style.setProperty("--jump-offset", `${Math.max(0, top + bar.offsetHeight + 16 - pagePadding)}px`);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(bar);
    return () => ro.disconnect();
  }, []);

  // Scroll to the term or letter named in the hash once it's on screen.
  useEffect(() => {
    if (!hash) return;
    const frame = requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView({ block: "start", behavior: "instant" }));
    return () => cancelAnimationFrame(frame);
  }, [hash]);

  const groups = useMemo(() => {
    const filtered = terms
      .filter((t) => (category ? t.category === category : true) && matches(t, deferredQuery))
      .sort((a, b) => a.term.localeCompare(b.term));
    const byLetter = new Map<string, Term[]>();
    for (const t of filtered) {
      const letter = t.term[0].toUpperCase();
      byLetter.set(letter, [...(byLetter.get(letter) ?? []), t]);
    }
    return byLetter;
  }, [category, deferredQuery]);

  const count = [...groups.values()].reduce((n, g) => n + g.length, 0);

  function jumpTo(id: string) {
    history.replaceState(null, "", `#${id}`);
    document.getElementById(id)?.scrollIntoView({ block: "start", behavior: "instant" });
  }

  return (
    <div ref={rootRef} className="mx-auto max-w-6xl px-5 sm:px-8" style={{ ["--jump-offset" as string]: "15rem" }}>
      <div ref={barRef} className="sticky top-0 z-30 -mx-5 border-b border-line bg-bg/95 px-5 pt-[84px] pb-3 backdrop-blur-md sm:-mx-8 sm:px-8 sm:pt-[100px]">
        <label htmlFor="term-search" className="sr-only">
          Search terms
        </label>
        <input
          id="term-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search a word, an abbreviation or a meaning"
          className="glass w-full rounded-full px-6 py-3.5 text-base outline-none placeholder:text-faint focus:border-gold/60"
        />
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter by topic">
          <Chip active={category === null} onClick={() => setCategory(null)}>
            Everything
          </Chip>
          {termCategories.map((c) => (
            <Chip key={c} active={category === c} onClick={() => setCategory(category === c ? null : c)}>
              {c}
            </Chip>
          ))}
        </div>
        <nav aria-label="Jump to letter" className="mt-2 flex gap-0.5 overflow-x-auto">
          {ALPHABET.map((l) =>
            groups.has(l) ? (
              <a
                key={l}
                href={`#letter-${l}`}
                onClick={(e) => {
                  e.preventDefault();
                  jumpTo(`letter-${l}`);
                }}
                className="grid h-8 min-w-8 shrink-0 place-items-center rounded-full font-serif text-lg text-ink/85 hover:bg-gold-soft hover:text-gold"
              >
                {l}
              </a>
            ) : (
              <span key={l} className="grid h-8 min-w-8 shrink-0 place-items-center font-serif text-lg text-ink/20" aria-hidden="true">
                {l}
              </span>
            ),
          )}
        </nav>
      </div>

      <p className="mt-8 text-sm text-faint" aria-live="polite">
        {count === terms.length ? `${count} words` : `${count} of ${terms.length} words`}
      </p>

      {count === 0 ? (
        <div className="py-20 text-center">
          <p className="font-serif text-3xl">Nothing for “{deferredQuery}”.</p>
          <p className="mt-2 text-muted">Try a shorter word, or ask Quasar in the corner.</p>
        </div>
      ) : (
        [...groups.entries()].map(([letter, list]) => (
          <section
            key={letter}
            id={`letter-${letter}`}
            aria-labelledby={`h-${letter}`}
            className="mt-10 grid gap-x-10 md:grid-cols-[5rem_1fr]"
            style={{ scrollMarginTop: "var(--jump-offset)" }}
          >
            <h2 id={`h-${letter}`} className="font-serif text-6xl leading-none text-gold/90 md:sticky md:top-[calc(var(--jump-offset)+6rem)] md:self-start">
              {letter}
            </h2>
            <dl className="mt-2 divide-y divide-line border-t border-line md:mt-0">
              {list.map((t) => {
                const slug = slugify(t.term);
                const highlighted = hash === slug;
                return (
                  <div
                    key={t.term}
                    id={slug}
                    style={{ scrollMarginTop: "var(--jump-offset)" }}
                    className={`grid gap-1 py-5 transition-colors duration-700 sm:grid-cols-[minmax(0,15rem)_1fr] sm:gap-8 ${highlighted ? "bg-gold-soft" : ""}`}
                  >
                    <dt>
                      <span className="text-lg font-medium">{t.term}</span>
                      {t.abbr && <span className="ml-2 text-sm text-gold/80">{t.abbr}</span>}
                      <span className="mt-0.5 block text-xs text-faint">{t.category}</span>
                    </dt>
                    <dd className="leading-relaxed text-pretty text-ink/80">
                      {t.definition}
                      {t.example && <span className="mt-2 block font-serif text-lg text-ink/70 italic">{t.example}</span>}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </section>
        ))
      )}
    </div>
  );
}
