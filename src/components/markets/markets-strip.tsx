import Link from "next/link";
import { DOWN, UP, formatChange, formatPrice, trackedBySymbol } from "@/lib/market-symbols";
import { getQuotes } from "@/lib/markets";
import { Sparkline } from "./sparkline";

const HOME_SYMBOLS = ["^NSEI", "^BSESN", "^GSPC", "INR=X"];

/** A one-line market snapshot for the home page. */
export async function MarketsStrip() {
  const quotes = await getQuotes(HOME_SYMBOLS, "1d");
  if (quotes.length === 0) return null;
  return (
    <section aria-labelledby="markets-h">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="markets-h" className="font-serif text-4xl">
          Markets now
        </h2>
        <Link href="/markets" className="link shrink-0 text-sm text-muted">
          All markets
        </Link>
      </div>
      <ul className="mt-6 grid grid-cols-2 border-y border-line lg:grid-cols-4">
        {quotes.map((q) => {
          const t = trackedBySymbol.get(q.symbol)!;
          const up = q.change >= 0;
          return (
            <li key={q.symbol} className="border-line py-4 pr-4 odd:border-r lg:border-r lg:pl-4 lg:first:pl-0 lg:last:border-r-0 [&:nth-child(n+3)]:border-t lg:[&:nth-child(n+3)]:border-t-0">
              <Link href="/markets" className="group block pl-4 lg:pl-0">
                <span className="text-sm text-muted group-hover:text-ink">{t.label}</span>
                <span className="mt-1 block text-xl font-medium tabular-nums">{formatPrice(q, t.kind)}</span>
                <span className="block text-xs tabular-nums" style={{ color: up ? UP : DOWN }}>
                  <span aria-hidden="true">{up ? "▲" : "▼"}</span> {formatChange(q)}
                  <span className="sr-only">{up ? " up" : " down"} today</span>
                </span>
                <Sparkline points={q.points} base={q.base} className="mt-2 h-8 w-full" />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
