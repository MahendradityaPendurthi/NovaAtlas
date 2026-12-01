/** Cities the events page covers, with the names people type for them. Safe to use in the browser. */
export const cities = [
  { name: "Hyderabad", aliases: ["hyderabad", "hyd", "secunderabad", "hitec city", "cyberabad"], lat: 17.385, lng: 78.4867 },
  { name: "Bengaluru", aliases: ["bengaluru", "bangalore", "blr"], lat: 12.9716, lng: 77.5946 },
  { name: "Mumbai", aliases: ["mumbai", "bombay", "navi mumbai", "thane"], lat: 19.076, lng: 72.8777 },
  { name: "Delhi NCR", aliases: ["delhi", "new delhi", "ncr", "gurgaon", "gurugram", "noida"], lat: 28.6139, lng: 77.209 },
  { name: "Pune", aliases: ["pune", "poona"], lat: 18.5204, lng: 73.8567 },
  { name: "Chennai", aliases: ["chennai", "madras"], lat: 13.0827, lng: 80.2707 },
  { name: "Kolkata", aliases: ["kolkata", "calcutta"], lat: 22.5726, lng: 88.3639 },
  { name: "Ahmedabad", aliases: ["ahmedabad", "gandhinagar"], lat: 23.0225, lng: 72.5714 },
] as const;

export type CityName = (typeof cities)[number]["name"];
export const cityNames = cities.map((c) => c.name) as CityName[];

export const eventKinds = ["Meetup", "Workshop", "Conference", "Hackathon", "Pitch & Networking"] as const;
export type EventKind = (typeof eventKinds)[number];

export type LiveEvent = {
  id: string;
  title: string;
  start: string;
  end: string | null;
  city: CityName;
  venue: string;
  url: string;
  cover: string | null;
  host: string;
  kind: EventKind;
  free: boolean | null;
};

/** Match free text like "bangalore" or "events in hyd" to a city. */
export function findCity(text: string): CityName | null {
  const t = ` ${text.toLowerCase().replace(/[^a-z ]/g, " ")} `;
  for (const c of cities) if (c.aliases.some((a) => t.includes(` ${a} `))) return c.name;
  return null;
}
