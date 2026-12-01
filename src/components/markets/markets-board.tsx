"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { giantBySlug } from "@/data/giants";
import {
  DOWN,
  UP,
  formatChange,
  formatPrice,
  giantStocks,
  indices,
  ranges,
  trackedBySymbol,
  type Quote,
  type Range,
} from "@/lib/market-symbols";
import { PriceChart } from "./price-chart";
import { Sparkline } from "./sparkline";

const REFRESH_MS = 60_000;

function Change({ quote, className = "" }: { quote: Quote; className?: string }) {
  const up = quote.change > 0;
  const flat = quote.change === 0;
  return (
    <span className={`tabular-nums ${className}`} style={{ color: flat ? "var(--muted)" : up ? UP : DOWN }}>
      <span aria-hidden="true">{flat ? "■" : up ? "▲" : "▼"}</span> {formatChange(quote)}
      <span className="sr-only">{flat ? " unchanged" : up ? " up" : " down"}</span>
    </span>
  );
}

/** "Live" while the exchange has traded in the last 20 minutes; otherwise when it last traded. */
function MarketStatus({ quote, now }: { quote: Quote | undefined; now: number | null }) {
  if (!quote || now === null) return null;
  const last = new Date(quote.time).getTime();
  const live = now - last < 20 * 60_000;
  const when = new Intl.DateTimeFormat("en-IN", { weekday: "short", hour: "numeric", minute: "2-digit", timeZone: quote.timezone }).format(last);
  return (
    <p className="flex items-center gap-2 text-sm text-muted">
      <span className={`inline-block size-2 rounded-full ${live ? "animate-pulse" : ""}`} style={{ background: live ? UP : "var(--faint)" }} aria-hidden="true" />
      {live ? "Market open · updates every minute" : `Market closed · last trade ${when}`}
    </p>
  );
}

export function MarketsBoard({ initial }: { initial: Quote[] }) {
  const [daily, setDaily] = useState<Record<string, Quote>>(() => Object.fromEntries(initial.map((q) => [q.symbol, q])));
  const [featured, setFeatured] = useState(indices[0].symbol);
  const [range, setRange] = useState<Range>("1d");
  const [rangeQuote, setRangeQuote] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(false);
  const [now, setNow] = useState<number | null>(null);
  const [sort, setSort] = useState<"default" | "gainers" | "losers">("default");
  const request = useRef(0);

  // Poll the 1D quotes while the page is visible.
  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/markets?range=1d", { cache: "no-store" });
      if (!res.ok) return;
      const { quotes } = (await res.json()) as { quotes: Quote[] };
      setDaily((d) => ({ ...d, ...Object.fromEntries(quotes.map((q) => [q.symbol, q])) }));
    } catch {
      // keep showing the last good data
    } finally {
      setNow(Date.now());
    }
  }, []);

  useEffect(() => {
    const first = window.setTimeout(() => setNow(Date.now()), 0);
    const id = window.setInterval(() => {
      if (!document.hidden) refresh();
    }, REFRESH_MS);
    const onVisible = () => !document.hidden && refresh();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);

  // Longer ranges are fetched on demand for the featured chart.
  async function loadRange(symbol: string, r: Range) {
    setRange(r);
    setFeatured(symbol);
    if (r === "1d") {
      setRangeQuote(null);
      return;
    }
    const id = ++request.current;
    setLoading(true);
    try {
      const res = await fetch(`/api/markets?range=${r}&symbols=${encodeURIComponent(symbol)}`);
      const { quotes } = (await res.json()) as { quotes: Quote[] };
      if (id === request.current) setRangeQuote(quotes[0] ?? null);
    } finally {
      if (id === request.current) setLoading(false);
    }
  }

  const featuredInfo = trackedBySymbol.get(featured)!;
  const chartQuote = range === "1d" ? daily[featured] : (rangeQuote ?? daily[featured]);

  const stocks = giantStocks.filter((s) => daily[s.symbol]);
  const sorted =
    sort === "default"
      ? stocks
      : [...stocks].sort((a, b) => (sort === "gainers" ? 1 : -1) * (daily[b.symbol].changePct - daily[a.symbol].changePct));

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      {/* Index cards: pick one to chart */}
      <div className="flex items-center justify-between gap-4 pt-8">
        <MarketStatus quote={daily["^NSEI"]} now={now} />
      </div>
      <ul className="mt-5 grid grid-cols-2 gap-px overflow-hidden border-y border-line bg-line sm:grid-cols-4 lg:grid-cols-7">
        {indices.map((t) => {
          const q = daily[t.symbol];
          const selected = featured === t.symbol;
          return (
            <li key={t.symbol} className="bg-bg">
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => loadRange(t.symbol, range)}
                className="block h-full w-full px-4 py-4 text-left transition hover:bg-white/[0.03] aria-pressed:bg-white/[0.05]"
              >
                <span className={`block text-sm ${selected ? "text-gold" : "text-muted"}`}>{t.label}</span>
                {q ? (
                  <>
                    <span className="mt-1 block text-lg font-medium tabular-nums">{formatPrice(q, t.kind)}</span>
                    <Change quote={q} className="block text-xs" />
                    <Sparkline points={q.points} base={q.base} className="mt-2 h-8 w-full" />
                  </>
                ) : (
                  <span className="mt-1 block text-sm text-faint">Unavailable</span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      {/* Featured chart */}
      {chartQuote && (
        <section className="mt-10" aria-labelledby="chart-h">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 id="chart-h" className="font-serif text-4xl">
                {featuredInfo.label}
              </h2>
              <p className="mt-1 text-sm text-faint">{featuredInfo.note}</p>
              <p className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span className="text-3xl font-medium tabular-nums">{formatPrice(chartQuote, featuredInfo.kind)}</span>
                <Change quote={chartQuote} className="text-base" />
                <span className="text-sm text-faint">{ranges.find((r) => r.id === range)?.label === "1D" ? "today" : `over ${ranges.find((r) => r.id === range)?.label}`}</span>
              </p>
            </div>
            <div className="flex gap-1" role="group" aria-label="Time range">
              {ranges.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  aria-pressed={range === r.id}
                  onClick={() => loadRange(featured, r.id)}
                  className="px-3 py-1.5 text-sm text-muted transition hover:text-ink aria-pressed:text-gold aria-pressed:underline aria-pressed:decoration-gold aria-pressed:underline-offset-8"
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-6">
            <PriceChart quote={chartQuote} range={range} label={featuredInfo.label} loading={loading} />
          </div>
        </section>
      )}

      {/* Giants' companies */}
      <section className="mt-16" aria-labelledby="giants-h">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="giants-h" className="font-serif text-4xl">
              The giants, priced
            </h2>
            <p className="mt-1 text-muted">How the companies behind our Market Giants are trading today.</p>
          </div>
          <div className="flex gap-1" role="group" aria-label="Sort">
            {(
              [
                ["default", "A–Z"],
                ["gainers", "Top gainers"],
                ["losers", "Top losers"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={sort === id}
                onClick={() => setSort(id)}
                className="px-3 py-1.5 text-sm text-muted transition hover:text-ink aria-pressed:text-gold aria-pressed:underline aria-pressed:decoration-gold aria-pressed:underline-offset-8"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* `relative` keeps the table's screen-reader-only labels inside the scroll box on phones. */}
        <div className="relative mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left">
            <thead>
              <tr className="border-b border-line text-xs text-faint">
                <th scope="col" className="py-3 pr-4 font-normal">Company</th>
                <th scope="col" className="py-3 pr-4 font-normal">Giant</th>
                <th scope="col" className="py-3 pr-4 text-right font-normal">Price</th>
                <th scope="col" className="py-3 pr-4 text-right font-normal">Today</th>
                <th scope="col" className="py-3 font-normal">
                  <span className="sr-only">Today&apos;s trend</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((s) => {
                const q = daily[s.symbol];
                const g = s.giant ? giantBySlug.get(s.giant) : undefined;
                return (
                  <tr key={s.symbol} className="border-b border-line">
                    <td className="py-4 pr-4">
                      <span className="font-medium">{s.label}</span>
                      <span className="ml-2 text-xs text-faint">{s.symbol.replace(".NS", "")}</span>
                    </td>
                    <td className="py-4 pr-4 text-sm">
                      {g && (
                        <Link href={`/giants/${g.slug}`} className="link text-ink/80 hover:text-ink">
                          {g.name}
                        </Link>
                      )}
                    </td>
                    <td className="py-4 pr-4 text-right tabular-nums">{formatPrice(q, s.kind)}</td>
                    <td className="py-4 pr-4 text-right text-sm">
                      <Change quote={q} />
                    </td>
                    <td className="w-32 py-4">
                      <Sparkline points={q.points} base={q.base} className="h-8 w-32" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
