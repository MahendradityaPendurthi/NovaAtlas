import { giants } from "@/data/giants";
import { terms } from "@/data/terms";
import { tools } from "@/data/tools";
import { findCity, type CityName } from "./cities";
import { slugify } from "./utils";

/** What AMD Quasar understood, and where it wants to take you. */
export type Answer = {
  title?: string;
  text: string;
  href?: string;
  linkLabel?: string;
  city?: CityName;
  /** A dictionary term to scroll to, when the reply is a definition. */
  termSlug?: string;
  suggestions?: string[];
};

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9&/ ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

function distance(a: string, b: string) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 3) return 99;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = tmp;
    }
  }
  return prev[b.length];
}

const allowedTypos = (s: string) => (s.length <= 4 ? 0 : s.length <= 8 ? 1 : 2);

const QUESTION_PREFIX =
  /^(please )?(can you )?(tell me )?(what s|whats|what is|what are|what does|what do you mean by|meaning of|define|definition of|explain|describe|who is|who s|whos|who was|tell me about|about|show me|open|find|search|look up|how do i use|how to use|how do i start with|how to start with|get started with|start with|guide to|how does)\s+/;

function stripQuestion(q: string) {
  let s = q;
  for (let i = 0; i < 3; i++) s = s.replace(QUESTION_PREFIX, "");
  return s
    .replace(/\b(mean|means|stand for|in business|in startups|work|works)$/g, "")
    .replace(/^(a|an|the)\s+/, "")
    .trim();
}

// ---------- indexes ----------
const termIndex = terms.map((t) => ({ t, name: norm(t.term), abbr: t.abbr ? norm(t.abbr) : null, slug: slugify(t.term) }));
const giantIndex = giants.map((g) => ({
  g,
  name: norm(g.name.replace(/^(Dr\.|N\. R\.)\s*/, "")),
  aliases: g.aliases.map(norm),
}));
// Short names people use for some tools.
const toolAliases: Record<string, string> = {
  hubspot: "hubspot",
  zoho: "zoho-books",
  tally: "tallyprime",
  udyam: "udyam",
  "udyam portal": "udyam",
  "gst registration": "gst-portal",
  "dpiit": "startup-india",
  "google analytics": "google-analytics",
  ga4: "google-analytics",
  "business profile": "google-business-profile",
  "google my business": "google-business-profile",
};
const toolIndex = tools.map((t) => ({
  t,
  name: norm(t.name),
  aliases: Object.entries(toolAliases)
    .filter(([, slug]) => slug === t.slug)
    .map(([a]) => a),
}));

function findTerm(q: string) {
  if (!q) return null;
  const exact = termIndex.find((x) => x.name === q || x.abbr === q || x.abbr?.split(" / ").includes(q));
  if (exact) return exact;
  // "retention" -> "Retention Rate", "cac" inside a longer phrase
  const starts = termIndex.find((x) => x.name.startsWith(q + " ") && q.length >= 4);
  if (starts) return starts;
  let best: (typeof termIndex)[number] | null = null;
  let bestD = 99;
  for (const x of termIndex) {
    const d = distance(q, x.name);
    if (d < bestD) {
      bestD = d;
      best = x;
    }
  }
  return best && bestD <= allowedTypos(best.name) ? best : null;
}

function findGiant(q: string) {
  if (!q) return null;
  const words = ` ${q} `;
  const exact = giantIndex.find((x) => words.includes(` ${x.name} `) || x.aliases.some((a) => a.length > 3 && words.includes(` ${a} `)));
  if (exact) return exact;
  let best: (typeof giantIndex)[number] | null = null;
  let bestD = 99;
  for (const x of giantIndex) {
    const d = distance(q, x.name);
    if (d < bestD) {
      bestD = d;
      best = x;
    }
  }
  return best && bestD <= allowedTypos(best.name) ? best : null;
}

function findTool(q: string) {
  if (!q) return null;
  return toolIndex.find((x) => x.name === q || x.aliases.includes(q) || ` ${q} `.includes(` ${x.name} `)) ?? null;
}

export const starterQuestions = ["What is retention rate?", "Dario Amodei", "Events in Hyderabad", "How do I use Razorpay?"];

export function resolve(input: string): Answer {
  const q = norm(input);
  if (!q) return { text: "Ask me about a business word, a founder, events in a city, or a tool.", suggestions: starterQuestions };

  if (/^(hi|hello|hey|hii+|namaste|hola|yo|good (morning|evening|afternoon))\b/.test(q) && q.split(" ").length <= 3) {
    return {
      text: "Hi, I'm Quasar. I can explain a business word, open a founder's story, find startup events in your city or show you how to start with a tool.",
      suggestions: starterQuestions,
    };
  }
  if (/\b(help|what can you do|who are you)\b/.test(q)) {
    return {
      text: "Try a word like “burn rate”, a name like “Falguni Nayar”, “events in Pune”, “latest funding news” or “how to use Zoho Books”.",
      suggestions: starterQuestions,
    };
  }

  // Events: "events in hyderabad", "hackathons bangalore", "what's happening in pune"
  const city = findCity(q);
  if (/\b(events?|meetups?|workshops?|hackathons?|seminars?|conferences?|summits?|happening|networking)\b/.test(q) || (city && /\b(in|near|at|around)\b/.test(q))) {
    return city
      ? { text: `Here's what's coming up for founders and builders in ${city}.`, href: "/events", linkLabel: `Events in ${city}`, city }
      : { text: "Here are upcoming startup events. Pick your city at the top and I'll remember it.", href: "/events", linkLabel: "All events" };
  }

  // Markets
  if (/\b(markets?|stocks?|shares?|share price|nifty|sensex|nasdaq|s ?& ?p|indices|index|trading|stock market)\b/.test(q) && !/^(what|define|meaning|explain)\b/.test(q) && !/giants?/.test(q) && !termIndex.some((x) => x.name === q || x.abbr === q)) {
    return { text: "Here's how the markets are moving right now, including the companies behind our Market Giants.", href: "/markets", linkLabel: "Open Markets" };
  }

  // News
  if (/\b(news|headlines?|latest|today s|this week s)\b/.test(q) && !/\bwho\b/.test(q)) {
    return { text: "Here are today's startup and business headlines.", href: "/news", linkLabel: "Open the news" };
  }

  const wantsPerson = /^(who|tell me about)\b/.test(q);
  const wantsTool = /\b(how (do i|to) (use|start)|get started with|start with|guide to)\b/.test(q);
  const subject = stripQuestion(q);

  const giant = findGiant(subject) ?? (wantsPerson ? findGiant(q) : null);
  const term = findTerm(subject);
  const tool = findTool(subject);

  if (tool && (wantsTool || !term)) {
    return { title: tool.t.name, text: tool.t.what, href: `/tools/${tool.t.slug}`, linkLabel: `How to start with ${tool.t.name}` };
  }
  if (giant && (wantsPerson || !term || giant.name === subject)) {
    const g = giant.g;
    return { title: g.name, text: `${g.role}, ${g.company}. ${g.oneLine}`, href: `/giants/${g.slug}`, linkLabel: `Read ${g.name.split(" ").at(-1)}'s story` };
  }
  if (term) {
    return {
      title: term.t.term + (term.t.abbr ? ` (${term.t.abbr})` : ""),
      text: term.t.definition,
      href: `/dictionary#${term.slug}`,
      linkLabel: "See it in the dictionary",
      termSlug: term.slug,
    };
  }

  if (/\b(tools?|software|apps?)\b/.test(q)) return { text: "Here's the founder's toolkit, organised by stage.", href: "/tools", linkLabel: "Open the toolkit" };
  if (/\b(founders?|ceos?|giants?|leaders?|entrepreneurs?|podcasts?|interviews?)\b/.test(q)) {
    return { text: "Here are the Market Giants: founders and leaders with their stories and interviews.", href: "/giants", linkLabel: "Meet them" };
  }
  if (/\b(dictionary|jargon|glossary|words?|terms?)\b/.test(q)) return { text: "Here's the full dictionary.", href: "/dictionary", linkLabel: "Open the dictionary" };

  return {
    text: `I couldn't place “${input.trim()}”. I know ${terms.length} business words, ${giants.length} founders, events in eight cities, and a set of startup tools.`,
    suggestions: starterQuestions,
  };
}
