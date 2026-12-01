/** Shared news types, safe to import in the browser. */
export const newsTopics = ["Funding", "Startups", "AI & Tech", "Markets", "Policy"] as const;
export type NewsTopic = (typeof newsTopics)[number];

export type NewsItem = {
  title: string;
  url: string;
  summary: string;
  image: string | null;
  publishedAt: string | null;
  sourceId: string;
  sourceName: string;
  topic: NewsTopic;
};
