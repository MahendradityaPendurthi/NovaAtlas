import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader, Sheet } from "@/components/page-header";
import { NewsBoard } from "@/components/news-board";
import { getNews, newsSources } from "@/lib/news";

export const metadata: Metadata = {
  title: "Startup & Business News",
  description: "Funding rounds, startup stories, AI and tech, markets and policy, from Inc42, YourStory, TechCrunch and Mint.",
};

async function LatestNews() {
  const { items } = await getNews();
  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-16 text-center sm:px-8">
        <p className="font-serif text-3xl">The presses are quiet right now.</p>
        <p className="mt-2 text-muted">We couldn&apos;t reach the news sources. Try again shortly.</p>
      </div>
    );
  }
  return <NewsBoard items={items} />;
}

export default function NewsPage() {
  return (
    <>
      <PageHeader title="The day in" accent="business.">
        Funding rounds, founders, AI and markets from {newsSources.map((s) => s.name).join(", ").replace(/, ([^,]*)$/, " and $1")}. Updated
        through the day. Every story opens on the publisher&apos;s site.
      </PageHeader>
      <Sheet className="pb-10">
        <Suspense
          fallback={
            <div className="mx-auto max-w-6xl px-5 pt-10 sm:px-8" aria-label="Loading headlines">
              <div className="aspect-[21/9] animate-pulse rounded-xl bg-white/5" />
            </div>
          }
        >
          <LatestNews />
        </Suspense>
      </Sheet>
    </>
  );
}
