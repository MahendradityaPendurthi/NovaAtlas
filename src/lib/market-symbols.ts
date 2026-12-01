/** What the Markets page tracks. Safe to import in the browser. */

export type Range = "1d" | "5d" | "1mo" | "6mo" | "1y";
export const ranges: { id: Range; label: string }[] = [
  { id: "1d", label: "1D" },
  { id: "5d", label: "5D" },
  { id: "1mo", label: "1M" },
  { id: "6mo", label: "6M" },
  { id: "1y", label: "1Y" },
];

export type Tracked = { symbol: string; label: string; kind: "index" | "currency" | "stock"; giant?: string; note?: string };

export const indices: Tracked[] = [
  { symbol: "^NSEI", label: "Nifty 50", kind: "index", note: "India's 50 largest companies on the NSE" },
  { symbol: "^BSESN", label: "Sensex", kind: "index", note: "30 large companies on the BSE" },
  { symbol: "^NSEBANK", label: "Nifty Bank", kind: "index", note: "Leading Indian banks" },
  { symbol: "^CNXIT", label: "Nifty IT", kind: "index", note: "Indian IT services companies" },
  { symbol: "^GSPC", label: "S&P 500", kind: "index", note: "500 large US companies" },
  { symbol: "^IXIC", label: "Nasdaq", kind: "index", note: "US tech-heavy index" },
  { symbol: "INR=X", label: "USD / INR", kind: "currency", note: "Rupees per US dollar" },
];

/** Listed companies behind the Market Giants profiles. */
export const giantStocks: Tracked[] = [
  { symbol: "NVDA", label: "NVIDIA", kind: "stock", giant: "jensen-huang" },
  { symbol: "AMD", label: "AMD", kind: "stock", giant: "lisa-su" },
  { symbol: "MSFT", label: "Microsoft", kind: "stock", giant: "satya-nadella" },
  { symbol: "GOOGL", label: "Alphabet", kind: "stock", giant: "sundar-pichai" },
  { symbol: "META", label: "Meta", kind: "stock", giant: "mark-zuckerberg" },
  { symbol: "AMZN", label: "Amazon", kind: "stock", giant: "jeff-bezos" },
  { symbol: "TSLA", label: "Tesla", kind: "stock", giant: "elon-musk" },
  { symbol: "ETERNAL.NS", label: "Eternal (Zomato)", kind: "stock", giant: "deepinder-goyal" },
  { symbol: "PAYTM.NS", label: "Paytm", kind: "stock", giant: "vijay-shekhar-sharma" },
  { symbol: "NYKAA.NS", label: "Nykaa", kind: "stock", giant: "falguni-nayar" },
  { symbol: "INFY.NS", label: "Infosys", kind: "stock", giant: "narayana-murthy" },
  { symbol: "TCS.NS", label: "TCS (Tata Group)", kind: "stock", giant: "ratan-tata" },
  { symbol: "BIOCON.NS", label: "Biocon", kind: "stock", giant: "kiran-mazumdar-shaw" },
  { symbol: "THYROCARE.NS", label: "Thyrocare", kind: "stock", giant: "a-velumani" },
];

export const allTracked = [...indices, ...giantStocks];
export const trackedBySymbol = new Map(allTracked.map((t) => [t.symbol, t]));

export type Quote = {
  symbol: string;
  currency: string;
  timezone: string;
  price: number;
  /** What the change is measured from: yesterday's close for 1D, the first point otherwise. */
  base: number;
  change: number;
  changePct: number;
  /** Last trade time, ISO. */
  time: string;
  /** [epoch ms, close] */
  points: [number, number][];
};

const num = new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function formatPrice(q: Pick<Quote, "currency" | "price">, kind: Tracked["kind"]) {
  if (kind === "index") return num.format(q.price);
  const sign = q.currency === "INR" ? "₹" : q.currency === "USD" ? "$" : "";
  return `${sign}${num.format(q.price)}`;
}

export function formatChange(q: Pick<Quote, "change" | "changePct">) {
  const sign = q.change > 0 ? "+" : q.change < 0 ? "−" : "";
  return `${sign}${num.format(Math.abs(q.change))} (${sign}${Math.abs(q.changePct).toFixed(2)}%)`;
}

export const UP = "#1fa7a0";
export const DOWN = "#e8644c";
