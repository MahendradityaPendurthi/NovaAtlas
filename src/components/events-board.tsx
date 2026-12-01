"use client";

import { useState } from "react";
import { cityNames, eventKinds, type EventKind, type LiveEvent } from "@/lib/cities";
import { useCity } from "@/lib/use-city";
import { Chip } from "./page-header";

const day = new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
const time = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

export function EventRow({ event }: { event: LiveEvent }) {
  const start = new Date(event.start);
  return (
    <a
      href={event.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group grid grid-cols-[4.5rem_1fr] gap-4 py-5 sm:grid-cols-[6rem_1fr_9rem] sm:gap-6"
    >
      <div className="font-serif leading-tight">
        <span className="block text-2xl text-ink">{day.format(start).split(",")[1]?.trim() ?? day.format(start)}</span>
        <span className="block text-sm text-faint">
          {day.format(start).split(",")[0]} · {time.format(start)}
        </span>
      </div>
      <div className="min-w-0">
        <p className="text-xs text-gold/80">
          {event.kind}
          {event.free === true && <span className="text-faint"> · Free</span>}
        </p>
        <h3 className="mt-1 text-lg leading-snug font-medium text-pretty group-hover:underline group-hover:decoration-gold/60 group-hover:underline-offset-4">
          {event.title}
        </h3>
        <p className="mt-1 truncate text-sm text-muted">
          {event.venue}
          {event.host && <span className="text-faint"> · by {event.host}</span>}
        </p>
      </div>
      {event.cover ? (
        // Cover art comes from Luma's CDN; a plain img avoids proxying every event image.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={event.cover}
          alt=""
          loading="lazy"
          className="col-span-2 hidden aspect-[16/10] w-full rounded-lg object-cover opacity-90 ring-1 ring-line transition group-hover:opacity-100 sm:col-span-1 sm:block"
        />
      ) : (
        <span className="hidden sm:block" />
      )}
    </a>
  );
}

export function EventsBoard({ events }: { events: LiveEvent[] }) {
  const [city, setCity] = useCity();
  const [kind, setKind] = useState<EventKind | null>(null);
  const [limit, setLimit] = useState(30);

  const inCity = city ? events.filter((e) => e.city === city) : events;
  const list = kind ? inCity.filter((e) => e.kind === kind) : inCity;

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <div className="flex flex-col gap-4 border-b border-line py-6 md:flex-row md:items-center">
        <label htmlFor="city" className="sr-only">
          City
        </label>
        <select
          id="city"
          value={city ?? ""}
          onChange={(e) => setCity((e.target.value || null) as typeof city)}
          className="glass w-full rounded-full px-5 py-3 font-serif text-xl md:w-64"
        >
          <option value="">All cities</option>
          {cityNames.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Kind of event">
          <Chip active={kind === null} onClick={() => setKind(null)}>
            All kinds
          </Chip>
          {eventKinds.map((k) => (
            <Chip key={k} active={kind === k} onClick={() => setKind(kind === k ? null : k)}>
              {k}
            </Chip>
          ))}
        </div>
      </div>

      <p className="mt-6 text-sm text-faint" aria-live="polite">
        {list.length} upcoming {list.length === 1 ? "event" : "events"}
        {city ? ` in ${city}` : " across India"}
      </p>

      {list.length === 0 ? (
        <div className="py-16 text-center">
          <p className="font-serif text-3xl">Quiet week{city ? ` in ${city}` : ""}.</p>
          <p className="mt-2 text-muted">Try another city or kind of event, or check back tomorrow.</p>
        </div>
      ) : (
        <>
          <div className="divide-y divide-line">
            {list.slice(0, limit).map((e) => (
              <EventRow key={e.id} event={e} />
            ))}
          </div>
          {list.length > limit && (
            <div className="mt-8 text-center">
              <button type="button" className="pill" onClick={() => setLimit((l) => l + 30)}>
                Show more
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
