"use client";

import Link from "next/link";
import { giants } from "@/data/giants";
import { terms } from "@/data/terms";
import type { LiveEvent } from "@/lib/cities";
import { useCity } from "@/lib/use-city";
import { pickForDay, useToday } from "@/lib/use-today";
import { slugify } from "@/lib/utils";
import { EventRow } from "./events-board";

export function WordAndGiant() {
  const day = useToday();
  const term = pickForDay(terms, day);
  const giant = pickForDay(giants, day, 7);

  return (
    <div className={`grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-2 ${day ? "" : "invisible"}`}>
      <Link href={`/dictionary#${slugify(term.term)}`} className="group bg-bg p-8 hover:bg-white/[0.02] sm:p-10">
        <p className="kicker">Word of the day</p>
        <p className="mt-4 font-serif text-5xl leading-none group-hover:text-gold">
          {term.term}
          {term.abbr && <span className="ml-3 align-middle font-sans text-base text-gold/80">{term.abbr}</span>}
        </p>
        <p className="mt-4 leading-relaxed text-pretty text-ink/75">{term.definition}</p>
      </Link>
      <Link href={`/giants/${giant.slug}`} className="group bg-bg p-8 hover:bg-white/[0.02] sm:p-10">
        <p className="kicker">Story of the day</p>
        <p className="mt-4 font-serif text-5xl leading-none group-hover:text-gold">{giant.name}</p>
        <p className="mt-2 text-sm text-faint">
          {giant.role}, {giant.company}
        </p>
        <p className="mt-3 leading-relaxed text-pretty text-ink/75">{giant.oneLine}</p>
      </Link>
    </div>
  );
}

export function ComingUp({ events }: { events: LiveEvent[] }) {
  const [city] = useCity();
  const list = (city ? events.filter((e) => e.city === city) : events).slice(0, 4);

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-serif text-4xl">Coming up{city ? ` in ${city}` : ""}</h2>
        <Link href="/events" className="link shrink-0 text-sm text-muted">
          All events
        </Link>
      </div>
      {list.length === 0 ? (
        <p className="mt-6 text-muted">Nothing listed yet{city ? ` in ${city}` : ""}. Check the events page for other cities.</p>
      ) : (
        <div className="mt-2 divide-y divide-line">
          {list.map((e) => (
            <EventRow key={e.id} event={e} />
          ))}
        </div>
      )}
    </div>
  );
}
