import { cacheLife } from "next/cache";

/** Long-form business and tech podcasts on YouTube. Their public channel feeds supply new episodes. */
export const podcastChannels = [
  { name: "People by WTF (Nikhil Kamath)", id: "UCnC8SAZzQiBGYVSKZ_S3y4Q" },
  { name: "The Figuring Out (Raj Shamani)", id: "UCzwCEE_PchiBULMnAJqhGVg" },
  { name: "Y Combinator", id: "UCcefcZRL2oaA_uBNeo5UOWg" },
  { name: "Dwarkesh Patel", id: "UCXl4i9dYBrFOabk0xGmbkRA" },
  { name: "Lex Fridman", id: "UCSHZKyawb77ixDdsGog4iWA" },
  { name: "Think School", id: "UCKZozRVHRYsYHGEyNKuhhdA" },
  { name: "Stanford GSB", id: "UCGwuxdEeCf0TIA2RbPOj-8g" },
];

export type Episode = { id: string; title: string; channel: string; publishedAt: string };

const decode = (s: string) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

async function fetchChannel(channel: (typeof podcastChannels)[number]): Promise<Episode[]> {
  try {
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${channel.id}`, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return [];
    const xml = await res.text();
    return (xml.match(/<entry>[\s\S]*?<\/entry>/g) ?? []).flatMap((entry) => {
      const link = entry.match(/<link rel="alternate" href="([^"]+)"/)?.[1] ?? "";
      if (link.includes("/shorts/")) return []; // full episodes only
      const id = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1];
      const title = entry.match(/<title>([^<]+)<\/title>/)?.[1];
      const published = entry.match(/<published>([^<]+)<\/published>/)?.[1];
      if (!id || !title || !published || /#shorts/i.test(title)) return [];
      return [{ id, title: decode(title), channel: channel.name, publishedAt: published }];
    });
  } catch {
    return [];
  }
}

/** The newest full episodes across all channels. Refreshed about every hour. */
export async function getNewEpisodes(): Promise<Episode[]> {
  "use cache";
  cacheLife("hours");
  const lists = await Promise.all(podcastChannels.map(fetchChannel));
  return lists.flat().sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}
