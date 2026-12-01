import Link from "next/link";
import { Suspense } from "react";
import { ComingUp, WordAndGiant } from "@/components/home-parts";
import { DailyManifesto, StaticManifesto } from "@/components/daily-manifesto";
import { MarketsStrip } from "@/components/markets/markets-strip";
import { Byline, NewsImage } from "@/components/news-board";
import { Sheet } from "@/components/page-header";
import { getLiveEvents } from "@/lib/events";
import { getNews } from "@/lib/news";

async function Headlines() {
  const { items } = await getNews();
  const withImage = items.filter((i) => i.image);
  const lead = withImage[0] ?? items[0];
  if (!lead) return <p className="text-muted">Headlines are unavailable right now.</p>;
  const rest = items.filter((i) => i !== lead).slice(0, 4);

  return (
    <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
      <a href={lead.url} target="_blank" rel="noopener noreferrer" className="group block">
        <NewsImage item={lead} className="aspect-[16/9] w-full rounded-xl" />
        <div className="mt-5">
          <Byline item={lead} />
          <h3 className="mt-2 font-serif text-4xl leading-[1.08] text-balance group-hover:text-gold">{lead.title}</h3>
        </div>
      </a>
      <ul className="divide-y divide-line self-start border-y border-line">
        {rest.map((i) => (
          <li key={i.url}>
            <a href={i.url} target="_blank" rel="noopener noreferrer" className="group grid grid-cols-[1fr_6rem] gap-4 py-4">
              <div>
                <Byline item={i} />
                <p className="mt-1.5 leading-snug font-medium text-pretty group-hover:text-gold">{i.title}</p>
              </div>
              <NewsImage item={i} className="aspect-[4/3] w-full rounded-md" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

async function Events() {
  const { events } = await getLiveEvents();
  return <ComingUp events={events} />;
}

export default function Home() {
  return (
    <>
      <section className="relative flex min-h-[100svh] flex-col items-center justify-center px-5 pt-32 pb-20 text-center sm:pt-36">
        <h1 className="font-serif text-[clamp(4.5rem,15vw,11.5rem)] leading-[0.9] tracking-[-0.02em] [text-shadow:0_4px_40px_rgba(0,0,0,0.6)]">
          Know it <em>all</em>.
        </h1>
        <h2 className="mt-10 font-serif text-3xl leading-tight text-balance [text-shadow:0_2px_14px_rgba(0,0,0,0.85)] sm:text-4xl">
          The sky was never the limit. <em className="text-gold">It was the starting line.</em>
        </h2>
        <div className="mt-14 w-full max-w-5xl rounded-3xl border border-white/10 bg-bg/45 px-6 py-9 backdrop-blur-sm sm:px-10 [text-shadow:0_2px_14px_rgba(0,0,0,0.85)]">
          <div className="grid gap-6 text-left text-[0.98rem] leading-relaxed text-ink/80 md:grid-cols-3 md:gap-10">
            {/* Rewritten every day from the dictionary, Market Giants and live events. */}
            <Suspense fallback={<StaticManifesto />}>
              <DailyManifesto />
            </Suspense>
          </div>
        </div>
      </section>

      <Sheet>
        <div className="mx-auto max-w-6xl space-y-24 px-5 py-20 sm:px-8">
          <WordAndGiant />

          <Suspense fallback={<div className="h-36 animate-pulse bg-white/5" />}>
            <MarketsStrip />
          </Suspense>

          <section aria-labelledby="headlines-h">
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="headlines-h" className="font-serif text-4xl">
                Today in business
              </h2>
              <Link href="/news" className="link shrink-0 text-sm text-muted">
                All news
              </Link>
            </div>
            <div className="mt-8">
              <Suspense fallback={<div className="aspect-[21/9] animate-pulse rounded-xl bg-white/5" />}>
                <Headlines />
              </Suspense>
            </div>
          </section>

          <section aria-label="Upcoming events">
            <Suspense fallback={<div className="h-72 animate-pulse rounded-xl bg-white/5" />}>
              <Events />
            </Suspense>
          </section>
        </div>
      </Sheet>
    </>
  );
}
