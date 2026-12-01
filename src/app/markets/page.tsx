import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { MarketsBoard } from "@/components/markets/markets-board";
import { PageHeader, Sheet } from "@/components/page-header";
import { allTracked } from "@/lib/market-symbols";
import { getQuotes } from "@/lib/markets";

export const metadata: Metadata = {
  title: "Markets",
  description: "Live moves in the Nifty 50, Sensex, Nifty Bank, Nifty IT, S&P 500, Nasdaq and the rupee, plus the companies behind our Market Giants.",
};

async function LiveMarkets() {
  const quotes = await getQuotes(
    allTracked.map((t) => t.symbol),
    "1d",
  );
  if (quotes.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-16 text-center sm:px-8">
        <p className="font-serif text-3xl">Market data isn&apos;t reachable right now.</p>
        <p className="mt-2 text-muted">Try again in a minute.</p>
      </div>
    );
  }
  return <MarketsBoard initial={quotes} />;
}

const learn = [
  ["Stock Market Index", "stock-market-index"],
  ["Bull Market", "bull-market"],
  ["Bear Market", "bear-market"],
  ["Volatility", "volatility"],
  ["Market Capitalisation", "market-capitalisation"],
  ["Price-to-Earnings Ratio", "price-to-earnings-ratio"],
  ["Initial Public Offering", "initial-public-offering"],
  ["Dividend", "dividend"],
] as const;

export default function MarketsPage() {
  return (
    <>
      <PageHeader title="The market," accent="moving.">
        Where India&apos;s and America&apos;s markets stand right now, and how the companies behind our Market Giants are trading. Pick any
        index to chart it.
      </PageHeader>
      <Sheet className="pb-10">
        <Suspense
          fallback={
            <div className="mx-auto max-w-6xl px-5 pt-10 sm:px-8" aria-label="Loading market data">
              <div className="h-28 animate-pulse bg-white/5" />
              <div className="mt-10 h-72 animate-pulse bg-white/5" />
            </div>
          }
        >
          <LiveMarkets />
        </Suspense>

        <section className="mx-auto mt-16 max-w-6xl px-5 sm:px-8" aria-labelledby="learn-h">
          <h2 id="learn-h" className="font-serif text-3xl">
            Reading the numbers
          </h2>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            {learn.map(([label, slug]) => (
              <li key={slug}>
                <Link href={`/dictionary#${slug}`} className="link text-ink/80 hover:text-ink">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-10 max-w-3xl text-xs leading-relaxed text-faint">
            Prices come from Yahoo Finance and may be delayed by several minutes. This page is for learning how markets move. It is not
            investment advice and not a recommendation to buy or sell anything.
          </p>
        </section>
      </Sheet>
    </>
  );
}
