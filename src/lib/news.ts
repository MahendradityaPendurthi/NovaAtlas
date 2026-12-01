import { cacheLife } from "next/cache";
import type { NewsItem, NewsTopic } from "./news-types";

export { newsTopics, type NewsItem, type NewsTopic } from "./news-types";

export type NewsSource = { id: string; name: string; feeds: string[] };

/** Business and startup desks only, so headlines stay on topic. */
export const newsSources: NewsSource[] = [
  { id: "inc42", name: "Inc42", feeds: ["https://inc42.com/category/startups/feed/"] },
  { id: "yourstory", name: "YourStory", feeds: ["https://yourstory.com/feed"] },
  { id: "techcrunch", name: "TechCrunch", feeds: ["https://techcrunch.com/category/startups/feed/", "https://techcrunch.com/category/venture/feed/"] },
  { id: "mint", name: "Mint", feeds: ["https://www.livemint.com/rss/companies"] },
];

const TOPIC_RULES: [NewsTopic, RegExp][] = [
  ["Funding", /\b(raises?|raised|funding|series [a-f]|seed|pre-seed|investors?|backed|valuation|crore|\$\d+\s?(m|mn|million|b|bn|billion)|venture|vc|fund\b|funds)\b/i],
  ["AI & Tech", /\b(ai|genai|llms?|agents?|chips?|semiconductor|software|saas|cloud|robot\w*|data cent(er|re)s?|openai|anthropic|nvidia|google|microsoft|apple|meta|tech)\b/i],
  ["Policy", /\b(rbi|sebi|government|govt|policy|tax|gst|ministry|regulat\w*|court|ban|law|rules?|compliance)\b/i],
  ["Markets", /\b(shares?|ipo|listing|stock|market|profit|revenue|quarter|q[1-4]|results|earnings|losses?|acquir\w*|acquisition|merger|deal)\b/i],
  ["Startups", /\b(start-?ups?|founders?|unicorn|d2c|layoffs?|shut(s|ting)? down|pivot|entrepreneur\w*|incubat\w*|accelerat\w*)\b/i],
];

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", hellip: "…", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", ndash: "–", mdash: "—" };

function decode(text: string) {
  return text
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, name) => ENTITIES[name.toLowerCase()] ?? m);
}

const uncdata = (raw: string) => raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");

function clean(raw: string | undefined) {
  if (!raw) return "";
  return decode(uncdata(raw).replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function tag(xml: string, name: string) {
  return xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "i"))?.[1];
}

function truncate(text: string, max: number) {
  if (text.length <= max) return text;
  return text.slice(0, text.lastIndexOf(" ", max)).replace(/[,.;:]$/, "") + "…";
}

function findImage(item: string): string | null {
  const media =
    item.match(/<media:content[^>]*url="([^"]+)"[^>]*medium="image"/i)?.[1] ??
    item.match(/<media:content[^>]*medium="image"[^>]*url="([^"]+)"/i)?.[1] ??
    item.match(/<media:thumbnail[^>]*url="([^"]+)"/i)?.[1] ??
    item.match(/<enclosure[^>]*url="([^"]+)"[^>]*type="image/i)?.[1] ??
    item.match(/<enclosure[^>]*type="image[^"]*"[^>]*url="([^"]+)"/i)?.[1];
  if (media) return decode(media);
  // Otherwise, the first real image inside the article body (skip tracking pixels).
  const body = uncdata(tag(item, "content:encoded") ?? tag(item, "description") ?? "");
  for (const m of body.matchAll(/<img[^>]+src="([^"]+)"[^>]*>/gi)) {
    if (/width="1"|height="1"|display:\s*none/i.test(m[0])) continue;
    return decode(m[1]);
  }
  return null;
}

function topicOf(text: string): NewsTopic | null {
  for (const [topic, re] of TOPIC_RULES) if (re.test(text)) return topic;
  return null;
}

function parseFeed(xml: string, source: NewsSource): NewsItem[] {
  const items = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) ?? [];
  return items.flatMap((item) => {
    const title = clean(tag(item, "title"));
    const url = clean(tag(item, "link"));
    if (!title || !/^https?:\/\//.test(url)) return [];
    const summary = clean(tag(item, "description"))
      .replace(/The post .* appeared first on .*$/i, "")
      .trim();
    const topic = topicOf(`${title} ${summary}`);
    if (!topic) return []; // not about business, startups or tech
    const date = tag(item, "pubDate");
    const parsed = date ? new Date(clean(date)) : null;
    return [
      {
        title,
        url,
        summary: truncate(summary, 240),
        image: findImage(item),
        publishedAt: parsed && !Number.isNaN(parsed.getTime()) ? parsed.toISOString() : null,
        sourceId: source.id,
        sourceName: source.name,
        topic,
      },
    ];
  });
}

const UA = { "User-Agent": "Mozilla/5.0 (compatible; NovaAtlas/1.0)" };

async function fetchFeed(source: NewsSource, feed: string): Promise<NewsItem[]> {
  try {
    const res = await fetch(feed, { headers: { ...UA, Accept: "application/rss+xml, application/xml, text/xml" }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) return [];
    return parseFeed(await res.text(), source).slice(0, 20);
  } catch {
    return [];
  }
}

/** Feeds without images: read the article's own preview image (og:image), like a link preview. */
async function previewImage(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, { headers: UA, signal: AbortSignal.timeout(5000) });
    if (!res.ok || !res.body) return null;
    // The <head> is enough; stop reading after ~150 KB.
    const reader = res.body.getReader();
    let html = "";
    const decoder = new TextDecoder();
    while (html.length < 150_000) {
      const { done, value } = await reader.read();
      if (done) break;
      html += decoder.decode(value, { stream: true });
      if (html.includes("</head>")) break;
    }
    reader.cancel().catch(() => {});
    const m =
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ??
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i) ??
      html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i);
    return m ? decode(m[1]) : null;
  } catch {
    return null;
  }
}

/** Latest on-topic headlines from all sources, newest first, each with a picture where one exists. */
export async function getNews(): Promise<{ items: NewsItem[]; fetchedAt: string }> {
  "use cache";
  cacheLife("hours");

  const lists = await Promise.all(newsSources.flatMap((s) => s.feeds.map((f) => fetchFeed(s, f))));
  const seen = new Set<string>();
  const items = lists
    .flat()
    .filter((i) => {
      const key = i.url.split("?")[0];
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""))
    .slice(0, 60);

  const missing = items.filter((i) => !i.image).slice(0, 30);
  const found = await Promise.all(missing.map((i) => previewImage(i.url)));
  missing.forEach((item, k) => (item.image = found[k]));

  return { items, fetchedAt: new Date().toISOString() };
}

/** Headlines that mention someone, for the "In the news" part of a Market Giants profile. */
export function mentioning(items: NewsItem[], names: string[]) {
  const patterns = names.map((n) => new RegExp(`\\b${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i"));
  return items.filter((i) => patterns.some((p) => p.test(`${i.title} ${i.summary}`)));
}
