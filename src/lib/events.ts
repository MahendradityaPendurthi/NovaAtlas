import { cacheLife } from "next/cache";
import { cities, type CityName, type EventKind, type LiveEvent } from "./cities";

export type { CityName, EventKind, LiveEvent };

/**
 * Live startup, business and tech events from Luma (luma.com).
 *
 * Luma doesn't publish an official discovery API; this uses the same public, unauthenticated
 * endpoint its "Discover" pages call. Results are cached for about an hour, so the site makes only a
 * handful of requests per hour. If Luma changes the endpoint, the events page falls back to links.
 */

const RELEVANT =
  /\b(start-?ups?|founders?|entrepreneur\w*|business|pitch\w*|investors?|vc|venture|funding|fintech|finance|saas|b2b|d2c|product|growth|marketing|sales|brand\w*|ai|genai|gen ai|llms?|agents?|agentic|machine learning|ml|data|analytics|cloud|devops|developers?|engineer\w*|tech\w*|hackathon|build\w*|code|coding|web3|blockchain|design|ux|leadership|summit|conference|networking|career|innovation|incubat\w*|accelerat\w*|openai|anthropic|google|aws|microsoft|mongodb|postgres\w*|kafka|python|react|kubernetes)\b/i;
const OFF_TOPIC = /\b(run|marathon|walk(ing)? club|yoga|dance|music|party|concert|comedy|dating|love|mafia|wellness|meditation|art|poetry|book club|trek|cricket|football|karaoke|open mic|fitness)\b/i;
const CORE = /\b(start-?ups?|founders?|entrepreneur\w*|investors?|pitch\w*|business)\b/i;

function kindOf(title: string): EventKind {
  if (/hackathon|buildathon|hack\b/i.test(title)) return "Hackathon";
  if (/workshop|bootcamp|masterclass|hands-on|training|session/i.test(title)) return "Workshop";
  if (/summit|conference|conclave|expo|fest|forum|day\b/i.test(title)) return "Conference";
  if (/pitch|investor|networking|mixer|founders?/i.test(title)) return "Pitch & Networking";
  return "Meetup";
}

type LumaEntry = {
  api_id: string;
  event: {
    name: string;
    start_at: string;
    end_at?: string;
    url: string;
    cover_url?: string;
    location_type?: string;
    geo_address_info?: { city?: string; address?: string; sublocality?: string };
  };
  calendar?: { name?: string };
  hosts?: { name?: string }[];
  ticket_info?: { is_free?: boolean };
};

async function fetchCity(city: (typeof cities)[number]): Promise<LiveEvent[]> {
  const out: LiveEvent[] = [];
  let cursor: string | undefined;
  for (let page = 0; page < 3; page++) {
    const url = new URL("https://api.lu.ma/discover/get-paginated-events");
    url.searchParams.set("latitude", String(city.lat));
    url.searchParams.set("longitude", String(city.lng));
    url.searchParams.set("pagination_limit", "50");
    if (cursor) url.searchParams.set("pagination_cursor", cursor);
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; NovaAtlas/1.0)", Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) break;
    const data = (await res.json()) as { entries?: LumaEntry[]; has_more?: boolean; next_cursor?: string };
    for (const e of data.entries ?? []) {
      const ev = e.event;
      if (!ev?.name || !ev.url || ev.location_type === "online") continue;
      const text = `${ev.name} ${e.calendar?.name ?? ""}`;
      if (!RELEVANT.test(text)) continue;
      if (OFF_TOPIC.test(ev.name) && !CORE.test(ev.name)) continue;
      const geo = ev.geo_address_info;
      const host = e.calendar?.name && e.calendar.name !== "Personal" ? e.calendar.name : (e.hosts?.[0]?.name ?? "");
      out.push({
        id: e.api_id,
        title: ev.name.replace(/\s+/g, " ").trim(),
        start: ev.start_at,
        end: ev.end_at ?? null,
        city: city.name,
        venue: [geo?.address, geo?.city].filter((v, i, a) => v && a.indexOf(v) === i).join(", ") || city.name,
        url: `https://luma.com/${ev.url}`,
        cover: ev.cover_url ? ev.cover_url.replace("https://images.lumacdn.com/", "https://images.lumacdn.com/cdn-cgi/image/format=auto,fit=cover,width=480,height=300/") : null,
        host,
        kind: kindOf(ev.name),
        free: e.ticket_info?.is_free ?? null,
      });
    }
    if (!data.has_more || !data.next_cursor) break;
    cursor = data.next_cursor;
  }
  return out;
}

/** Upcoming relevant events for every city, soonest first. Refreshed about every hour. */
export async function getLiveEvents(): Promise<{ events: LiveEvent[]; fetchedAt: string; ok: boolean }> {
  "use cache";
  cacheLife("hours");

  const results = await Promise.allSettled(cities.map(fetchCity));
  const now = Date.now();
  const seen = new Set<string>();
  const events = results
    .flatMap((r) => (r.status === "fulfilled" ? r.value : []))
    .filter((e) => {
      if (seen.has(e.id)) return false;
      seen.add(e.id);
      return new Date(e.end ?? e.start).getTime() > now;
    })
    .sort((a, b) => a.start.localeCompare(b.start));
  return { events, fetchedAt: new Date(now).toISOString(), ok: results.some((r) => r.status === "fulfilled") };
}
