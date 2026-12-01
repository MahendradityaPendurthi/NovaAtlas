"use client";

import { useState } from "react";
import { newsTopics, type NewsItem, type NewsTopic } from "@/lib/news-types";
import { Chip } from "./page-header";

const fmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

export function Byline({ item }: { item: NewsItem }) {
  return (
    <p className="text-xs text-faint">
      <span className="text-gold/85">{item.sourceName}</span>
      {item.publishedAt && (
        <>
          {" · "}
          <time dateTime={item.publishedAt}>{fmt.format(new Date(item.publishedAt))}</time>
        </>
      )}
    </p>
  );
}

export function NewsImage({ item, className }: { item: NewsItem; className: string }) {
  if (!item.image) {
    return (
      <div className={`${className} grid place-items-center bg-white/[0.03] ring-1 ring-line`}>
        <span className="font-serif text-2xl text-ink/30 italic">{item.sourceName}</span>
      </div>
    );
  }
  // Publishers' own preview images, loaded directly from their sites.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={item.image} alt="" loading="lazy" referrerPolicy="no-referrer" className={`${className} object-cover ring-1 ring-line`} />;
}

function Story({ item, size }: { item: NewsItem; size: "lead" | "card" | "row" }) {
  const link = { href: item.url, target: "_blank", rel: "noopener noreferrer" };
  if (size === "lead") {
    return (
      <a {...link} className="group grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
        <NewsImage item={item} className="aspect-[16/9] w-full rounded-xl" />
        <div>
          <Byline item={item} />
          <h2 className="mt-3 font-serif text-4xl leading-[1.08] text-balance group-hover:text-gold sm:text-5xl">{item.title}</h2>
          {item.summary && <p className="mt-4 leading-relaxed text-pretty text-ink/75">{item.summary}</p>}
        </div>
      </a>
    );
  }
  if (size === "card") {
    return (
      <a {...link} className="group block">
        <NewsImage item={item} className="aspect-[16/10] w-full rounded-lg" />
        <div className="mt-4">
          <Byline item={item} />
          <h3 className="mt-2 font-serif text-2xl leading-snug text-pretty group-hover:text-gold">{item.title}</h3>
          {item.summary && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{item.summary}</p>}
        </div>
      </a>
    );
  }
  return (
    <a {...link} className="group grid grid-cols-[1fr_6.5rem] gap-4 py-5 sm:grid-cols-[1fr_9rem]">
      <div className="min-w-0">
        <Byline item={item} />
        <h3 className="mt-1.5 leading-snug font-medium text-pretty group-hover:text-gold">{item.title}</h3>
      </div>
      <NewsImage item={item} className="aspect-[4/3] w-full rounded-md" />
    </a>
  );
}

export function NewsBoard({ items }: { items: NewsItem[] }) {
  const [topic, setTopic] = useState<NewsTopic | null>(null);
  const list = topic ? items.filter((i) => i.topic === topic) : items;
  // Lead with stories that have a picture.
  const withImage = list.filter((i) => i.image);
  const lead = withImage[0] ?? list[0];
  const cards = withImage.filter((i) => i !== lead).slice(0, 6);
  const rest = list.filter((i) => i !== lead && !cards.includes(i));

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <div className="flex gap-2 overflow-x-auto border-b border-line py-5" role="group" aria-label="Topic">
        <Chip active={topic === null} onClick={() => setTopic(null)}>
          Top stories
        </Chip>
        {newsTopics.map((t) => (
          <Chip key={t} active={topic === t} onClick={() => setTopic(topic === t ? null : t)}>
            {t}
          </Chip>
        ))}
      </div>

      {!lead ? (
        <p className="py-16 text-center font-serif text-3xl">No {topic?.toLowerCase()} stories right now.</p>
      ) : (
        <>
          <div className="pt-10">
            <Story item={lead} size="lead" />
          </div>
          {cards.length > 0 && (
            <div className="mt-14 grid gap-x-8 gap-y-12 border-t border-line pt-10 sm:grid-cols-2 lg:grid-cols-3">
              {cards.map((i) => (
                <Story key={i.url} item={i} size="card" />
              ))}
            </div>
          )}
          {rest.length > 0 && (
            <section className="mt-16 border-t border-line pt-8" aria-labelledby="more-h">
              <h2 id="more-h" className="font-serif text-3xl">
                More headlines
              </h2>
              <div className="mt-2 grid gap-x-12 divide-y divide-line md:grid-cols-2 md:divide-y-0">
                {rest.map((i) => (
                  <div key={i.url} className="md:border-b md:border-line">
                    <Story item={i} size="row" />
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
