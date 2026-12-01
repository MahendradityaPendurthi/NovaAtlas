import { type NextRequest, NextResponse } from "next/server";
import { allTracked, ranges, trackedBySymbol, type Range } from "@/lib/market-symbols";
import { getQuotes } from "@/lib/markets";

/** GET /api/markets?range=1d&symbols=^NSEI,TCS.NS  (only symbols the site tracks) */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const range = (ranges.some((r) => r.id === params.get("range")) ? params.get("range") : "1d") as Range;
  const requested = params.get("symbols")?.split(",").filter((s) => trackedBySymbol.has(s));
  const symbols = requested && requested.length > 0 ? requested : allTracked.map((t) => t.symbol);
  const quotes = await getQuotes(symbols, range);
  return NextResponse.json({ quotes, fetchedAt: new Date().toISOString() }, { headers: { "Cache-Control": "no-store" } });
}
