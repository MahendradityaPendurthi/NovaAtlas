import { cacheLife } from "next/cache";
import type { Quote, Range } from "./market-symbols";

/**
 * Prices and intraday points from Yahoo Finance's public chart endpoint (the one its own charts
 * use). It isn't an official, documented API, and quotes can be delayed by a few minutes, so this
 * is for learning, not trading. Results are cached for about a minute.
 */

const INTERVAL: Record<Range, string> = { "1d": "5m", "5d": "15m", "1mo": "60m", "6mo": "1d", "1y": "1d" };

type ChartResponse = {
  chart?: {
    result?: {
      meta: { regularMarketPrice: number; chartPreviousClose?: number; previousClose?: number; currency: string; exchangeTimezoneName: string; regularMarketTime: number };
      timestamp?: number[];
      indicators: { quote: { close: (number | null)[] }[] };
    }[];
  };
};

async function fetchQuote(symbol: string, range: Range): Promise<Quote | null> {
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=${range}&interval=${INTERVAL[range]}`;
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; NovaAtlas/1.0)", Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as ChartResponse;
    const r = data.chart?.result?.[0];
    if (!r) return null;
    const closes = r.indicators.quote[0]?.close ?? [];
    const points = (r.timestamp ?? []).flatMap((t, i) => (closes[i] == null ? [] : [[t * 1000, closes[i] as number] as [number, number]]));
    const price = r.meta.regularMarketPrice;
    const base = range === "1d" ? (r.meta.chartPreviousClose ?? r.meta.previousClose ?? points[0]?.[1] ?? price) : (points[0]?.[1] ?? price);
    return {
      symbol,
      currency: r.meta.currency,
      timezone: r.meta.exchangeTimezoneName,
      price,
      base,
      change: price - base,
      changePct: base ? ((price - base) / base) * 100 : 0,
      time: new Date(r.meta.regularMarketTime * 1000).toISOString(),
      points,
    };
  } catch {
    return null;
  }
}

/** Quotes for several symbols over one range. Cached for about a minute per (symbols, range). */
export async function getQuotes(symbols: string[], range: Range): Promise<Quote[]> {
  "use cache";
  cacheLife("minutes");
  const quotes = await Promise.all(symbols.map((s) => fetchQuote(s, range)));
  return quotes.filter((q): q is Quote => q !== null);
}
