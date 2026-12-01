import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader, Sheet } from "@/components/page-header";
import { Portrait } from "@/components/portrait";
import { VideoCard } from "@/components/video-card";
import { giants, sectors } from "@/data/giants";
import { getNewEpisodes } from "@/lib/podcasts";

export const metadata: Metadata = {
  title: "Market Giants",
  description: "The stories, work and lessons of founders and business leaders, from Indian bootstrappers to the people building AI, with their best interviews.",
};

async function NewEpisodes() {
  const episodes = (await getNewEpisodes()).slice(0, 6);
  if (episodes.length === 0) return null;
  return (
    <section className="mx-auto max-w-6xl px-5 pt-14 sm:px-8" aria-labelledby="new-h">
      <h2 id="new-h" className="font-serif text-4xl">
        New this week
      </h2>
      <p className="mt-2 text-muted">The latest long-form episodes from the business podcasts founders actually listen to.</p>
      <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {episodes.map((e) => (
          <VideoCard key={e.id} id={e.id} title={e.title} channel={e.channel} publishedAt={e.publishedAt} />
        ))}
      </div>
    </section>
  );
}

export default function GiantsPage() {
  return (
    <>
      <PageHeader title="Market" accent="giants.">
        How {giants.length} founders and leaders got where they are, what they built, and what you can take from it. Each profile has
        their best interviews and their latest mentions in the news.
      </PageHeader>
      <Sheet className="pb-10">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          {sectors.map((sector) => {
            const people = giants.filter((g) => g.sector === sector);
            if (people.length === 0) return null;
            return (
              <section key={sector} className="grid gap-6 border-b border-line py-12 md:grid-cols-[14rem_1fr]" aria-labelledby={`s-${sector}`}>
                <h2 id={`s-${sector}`} className="font-serif text-3xl text-gold/90">
                  {sector}
                </h2>
                <ul className="grid gap-x-10 sm:grid-cols-2">
                  {people.map((g) => (
                    <li key={g.slug} className="border-t border-line first:border-t-0 sm:[&:nth-child(2)]:border-t-0">
                      <Link href={`/giants/${g.slug}`} className="group grid grid-cols-[5.5rem_1fr] gap-5 py-5">
                        <Portrait giant={g} className="aspect-[4/5] w-full rounded-lg text-sm grayscale-[35%] transition group-hover:grayscale-0" />
                        <span>
                          <span className="font-serif text-3xl leading-tight group-hover:text-gold">{g.name}</span>
                          <span className="mt-1 block text-sm text-faint">
                            {g.role}, {g.company}
                          </span>
                          <span className="mt-2 block text-sm leading-relaxed text-pretty text-muted">{g.oneLine}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
        <Suspense fallback={null}>
          <NewEpisodes />
        </Suspense>
      </Sheet>
    </>
  );
}
