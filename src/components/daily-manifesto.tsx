import { cacheLife } from "next/cache";
import Link from "next/link";
import { giants } from "@/data/giants";
import { terms } from "@/data/terms";
import { getLiveEvents } from "@/lib/events";
import { slugify } from "@/lib/utils";

/**
 * The manifesto's three paragraphs, rewritten every day (India time) from the site's own data:
 * 1. four dictionary words of the day, 2. a Market Giant of the day, 3. this week's live event count.
 * The opening and closing lines stay fixed so it still reads as a manifesto.
 */

type Daily = {
  words: { label: string; slug: string }[];
  giant: { name: string; slug: string; role: string; company: string; oneLine: string };
  events: { count: number; topCity: string | null; topCount: number } | null;
};

/** Days since 1970 for today's date in India, so the content changes at midnight IST. */
function indiaDayNumber() {
  const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  return Math.floor(Date.parse(`${ymd}T00:00:00Z`) / 86_400_000);
}

async function getDaily(): Promise<Daily> {
  "use cache";
  cacheLife("hours"); // re-checked hourly, so the new day's text appears within an hour of midnight

  const day = indiaDayNumber();

  // Four short words, spread through the dictionary and different from the "Word of the day" card.
  const short = terms.filter((t) => t.term.length <= 24);
  const words: Daily["words"] = [];
  for (let k = 0; words.length < 4 && k < 40; k++) {
    const t = short[(day * 7 + k * 37 + 3) % short.length];
    if (!words.some((w) => w.slug === slugify(t.term))) words.push({ label: t.abbr && t.abbr.length <= 5 ? t.abbr : t.term, slug: slugify(t.term) });
  }

  // A different giant from the "Story of the day" card.
  const g = giants[(day + 13) % giants.length];

  // This week's founder events across India, and the busiest city.
  let events: Daily["events"] = null;
  try {
    const { events: list, ok } = await getLiveEvents();
    if (ok) {
      const weekAhead = Date.now() + 7 * 86_400_000;
      const week = list.filter((e) => new Date(e.start).getTime() <= weekAhead);
      const byCity = new Map<string, number>();
      for (const e of week) byCity.set(e.city, (byCity.get(e.city) ?? 0) + 1);
      const [topCity, topCount] = [...byCity.entries()].sort((a, b) => b[1] - a[1])[0] ?? [null, 0];
      events = { count: week.length, topCity, topCount };
    }
  } catch {
    events = null;
  }

  return { words, giant: { name: g.name, slug: g.slug, role: g.role, company: g.company, oneLine: g.oneLine }, events };
}

/** "Co-founder and CEO" -> "co-founder and CEO"; drops bracketed years. */
function roleLower(role: string) {
  const r = role.replace(/\s*\(.*?\)/, "");
  const first = r.split(/[\s,]/)[0];
  if (first === first.toUpperCase()) return r; // an acronym like "CEO" stays as it is
  return r.charAt(0).toLowerCase() + r.slice(1);
}

const linkClass = "text-ink underline decoration-gold/50 underline-offset-4 hover:decoration-gold";

function joinWithOr(items: React.ReactNode[]) {
  return items.flatMap((item, i) => (i === 0 ? [item] : i === items.length - 1 ? [" or ", item] : [", ", item]));
}

export async function DailyManifesto() {
  const { words, giant, events } = await getDaily();

  return (
    <>
      <p>
        Every founder starts out not knowing the words. Today it might be{" "}
        {joinWithOr(
          words.map((w) => (
            <Link key={w.slug} href={`/dictionary#${w.slug}`} className={linkClass}>
              {w.label}
            </Link>
          )),
        )}
        . They aren&apos;t hard ideas; they&apos;re just rarely explained. So we explain them, plainly.
      </p>
      <p>
        Nobody builds alone. Today&apos;s story is{" "}
        <Link href={`/giants/${giant.slug}`} className={linkClass}>
          {giant.name}
        </Link>
        , {roleLower(giant.role)} of {giant.company}. {giant.oneLine} We tell stories like this properly, with the interviews in their own words.
      </p>
      <p>
        And the next company starts in a room, a few kilometres from you.{" "}
        {events && events.count > 0 ? (
          <>
            This week there are{" "}
            <Link href="/events" className={linkClass}>
              {events.count} founder and tech events
            </Link>{" "}
            across India{events.topCity ? `, ${events.topCount} of them in ${events.topCity}` : ""}.
          </>
        ) : (
          <>Meetups, workshops and hackathons happen every week.</>
        )}{" "}
        We find those rooms every hour. Learn the language, meet the people, then go further than the sky.
      </p>
    </>
  );
}

/** Shown while today's version loads, and if the live data can't be reached. */
export function StaticManifesto() {
  return (
    <>
      <p>
        Every founder starts out not knowing the words. Runway, dilution, CAC, term sheet. They aren&apos;t hard ideas; they&apos;re just rarely
        explained. So we explain them, plainly.
      </p>
      <p>
        Nobody builds alone. Satya Nadella grew up in Hyderabad. Falguni Nayar started Nykaa at around fifty. Their stories are worth more
        than any listicle, so we tell them properly, with the interviews in their own words.
      </p>
      <p>
        And the next company starts in a room, at a meetup or a hackathon, a few kilometres from you. We find those rooms every hour. Learn
        the language, meet the people, then go further than the sky.
      </p>
    </>
  );
}
