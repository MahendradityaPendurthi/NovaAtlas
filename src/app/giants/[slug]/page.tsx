import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Sheet } from "@/components/page-header";
import { PhotoCredit, Portrait } from "@/components/portrait";
import { VideoCard } from "@/components/video-card";
import { Byline, NewsImage } from "@/components/news-board";
import { giantBySlug, giants, type Giant } from "@/data/giants";
import { getNews, mentioning } from "@/lib/news";
import { getNewEpisodes } from "@/lib/podcasts";

export function generateStaticParams() {
  return giants.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/giants/[slug]">): Promise<Metadata> {
  const g = giantBySlug.get((await params).slug);
  return g ? { title: `${g.name}: story, work and lessons`, description: g.oneLine } : {};
}

/** Names to look for in headlines and episode titles: full name plus distinctive aliases. */
function searchNames(g: Giant) {
  const plain = g.name.replace(/^(Dr\.|N\. R\.)\s*/, "");
  const surname = plain.split(" ").at(-1)!;
  // A surname alone is only safe when it's distinctive.
  const common = ["Shah", "Su", "Gupta", "Sharma", "Murthy", "Tata", "Agarwal", "Kamath", "Goyal", "Huang"];
  return [plain, ...(common.includes(surname) ? [] : [surname])];
}

async function LiveMentions({ giant }: { giant: Giant }) {
  const [{ items }, episodes] = await Promise.all([getNews(), getNewEpisodes()]);
  const names = searchNames(giant);
  const news = mentioning(items, names).slice(0, 4);
  const ownIds = new Set(giant.videos.map((v) => v.id));
  const fresh = episodes.filter((e) => !ownIds.has(e.id) && names.some((n) => e.title.toLowerCase().includes(n.toLowerCase()))).slice(0, 3);

  if (news.length === 0 && fresh.length === 0) return null;
  return (
    <>
      {fresh.length > 0 && (
        <section aria-labelledby="fresh-h" className="mt-16">
          <h2 id="fresh-h" className="font-serif text-4xl">
            New episodes
          </h2>
          <div className="mt-6 grid gap-8 sm:grid-cols-2">
            {fresh.map((e) => (
              <VideoCard key={e.id} id={e.id} title={e.title} channel={e.channel} publishedAt={e.publishedAt} />
            ))}
          </div>
        </section>
      )}
      {news.length > 0 && (
        <section aria-labelledby="news-h" className="mt-16">
          <h2 id="news-h" className="font-serif text-4xl">
            In the news
          </h2>
          <ul className="mt-4 divide-y divide-line">
            {news.map((n) => (
              <li key={n.url}>
                <a href={n.url} target="_blank" rel="noopener noreferrer" className="group grid grid-cols-[1fr_7rem] gap-4 py-5">
                  <div>
                    <Byline item={n} />
                    <p className="mt-1.5 leading-snug font-medium group-hover:text-gold">{n.title}</p>
                  </div>
                  <NewsImage item={n} className="aspect-[4/3] w-full rounded-md" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

export default function GiantPage({ params }: PageProps<"/giants/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-[60svh]" />}>
      <GiantContent params={params} />
    </Suspense>
  );
}

async function GiantContent({ params }: { params: PageProps<"/giants/[slug]">["params"] }) {
  const giant = giantBySlug.get((await params).slug);
  if (!giant) notFound();
  const others = giants.filter((g) => g.sector === giant.sector && g.slug !== giant.slug).slice(0, 4);

  return (
    <>
      <header className="mx-auto grid max-w-6xl gap-8 px-5 pt-36 pb-14 sm:px-8 sm:pt-44 md:grid-cols-[1fr_15rem] md:items-end">
        <div>
          <Link href="/giants" className="text-sm text-muted hover:text-ink">
            Market Giants / {giant.sector}
          </Link>
          <h1 className="mt-4 font-serif text-6xl leading-[0.95] tracking-tight text-balance sm:text-8xl">{giant.name}</h1>
          <p className="mt-4 text-lg text-ink/70">
            {giant.role},{" "}
            <a href={giant.website} target="_blank" rel="noopener noreferrer" className="link">
              {giant.company}
            </a>
          </p>
          <p className="mt-6 max-w-3xl font-serif text-2xl leading-snug text-pretty text-ink/90 italic sm:text-3xl">{giant.oneLine}</p>
        </div>
        <figure className="order-first w-40 md:order-none md:w-full">
          <Portrait giant={giant} eager className="aspect-[4/5] w-full rounded-xl text-2xl shadow-2xl shadow-black/50" />
          <figcaption>
            <PhotoCredit giant={giant} />
          </figcaption>
        </figure>
      </header>

      <Sheet className="pb-10">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
          <div className="grid gap-14 lg:grid-cols-[1fr_17rem]">
            <section aria-labelledby="story-h">
              <h2 id="story-h" className="font-serif text-4xl">
                The story
              </h2>
              <div className="prose-space mt-2 max-w-3xl text-lg">
                {giant.story.map((p) => (
                  <p key={p.slice(0, 24)}>{p}</p>
                ))}
              </div>
            </section>
            <aside aria-labelledby="work-h">
              <h2 id="work-h" className="kicker">
                Milestones
              </h2>
              <ol className="mt-4 border-l border-line">
                {giant.timeline.map((t) => (
                  <li key={t.year + t.text} className="relative pb-5 pl-5">
                    <span className="absolute top-2 -left-[3px] size-[5px] rounded-full bg-gold" aria-hidden="true" />
                    <span className="font-serif text-xl text-gold/90">{t.year}</span>
                    <span className="block text-sm leading-relaxed text-ink/75">{t.text}</span>
                  </li>
                ))}
              </ol>
            </aside>
          </div>

          <section aria-labelledby="lessons-h" className="mt-16">
            <h2 id="lessons-h" className="font-serif text-4xl">
              What founders can take from it
            </h2>
            <ol className="mt-6 grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3">
              {giant.lessons.map((l, i) => (
                <li key={l.title} className="bg-bg p-6">
                  <span className="font-serif text-2xl text-gold/80">{i + 1}</span>
                  <h3 className="mt-2 text-lg font-medium">{l.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{l.text}</p>
                </li>
              ))}
            </ol>
          </section>

          {giant.videos.length > 0 && (
            <section aria-labelledby="listen-h" className="mt-16">
              <h2 id="listen-h" className="font-serif text-4xl">
                In their own words
              </h2>
              <div className="mt-6 grid gap-8 sm:grid-cols-2">
                {giant.videos.map((v) => (
                  <VideoCard key={v.id} {...v} />
                ))}
              </div>
            </section>
          )}

          <Suspense fallback={null}>
            <LiveMentions giant={giant} />
          </Suspense>

          {giant.reading && (
            <section aria-labelledby="read-h" className="mt-16">
              <h2 id="read-h" className="font-serif text-4xl">
                Read
              </h2>
              <ul className="mt-4 space-y-2">
                {giant.reading.map((r) => (
                  <li key={r.url}>
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="link text-lg">
                      {r.title}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {others.length > 0 && (
            <nav aria-label="More in this sector" className="mt-20 border-t border-line pt-8">
              <p className="kicker">More in {giant.sector}</p>
              <ul className="mt-3 flex flex-wrap gap-x-8 gap-y-2">
                {others.map((g) => (
                  <li key={g.slug}>
                    <Link href={`/giants/${g.slug}`} className="font-serif text-2xl hover:text-gold">
                      {g.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </Sheet>
    </>
  );
}
