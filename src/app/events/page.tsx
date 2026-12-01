import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader, Sheet } from "@/components/page-header";
import { EventsBoard } from "@/components/events-board";
import { getLiveEvents } from "@/lib/events";

export const metadata: Metadata = {
  title: "Startup events near you",
  description: "Upcoming startup, business and tech meetups, workshops and hackathons in Hyderabad, Bengaluru, Mumbai, Delhi NCR and more.",
};

const directories = [
  { name: "Luma", url: "https://luma.com/discover", note: "Where these listings come from" },
  { name: "Startup India", url: "https://www.startupindia.gov.in", note: "Government programmes and challenges" },
  { name: "T-Hub", url: "https://t-hub.co", note: "Hyderabad's startup campus" },
  { name: "Meetup", url: "https://www.meetup.com", note: "Community groups in every city" },
];

async function LiveBoard() {
  const { events, ok } = await getLiveEvents();
  if (!ok || events.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-16 text-center sm:px-8">
        <p className="font-serif text-3xl">We couldn&apos;t reach the events feed just now.</p>
        <p className="mt-2 text-muted">Try again in a little while, or browse the directories below.</p>
      </div>
    );
  }
  return <EventsBoard events={events} />;
}

export default function EventsPage() {
  return (
    <>
      <PageHeader title="Rooms worth" accent="walking into.">
        Meetups, workshops, pitch nights and hackathons for founders and builders, pulled live from Luma and refreshed every hour.
        Pick your city and we&apos;ll remember it.
      </PageHeader>
      <Sheet className="pb-10">
        <Suspense
          fallback={
            <div className="mx-auto max-w-6xl space-y-4 px-5 py-10 sm:px-8" aria-label="Loading events">
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} className="h-20 animate-pulse rounded-lg bg-white/5" />
              ))}
            </div>
          }
        >
          <LiveBoard />
        </Suspense>

        <section className="mx-auto mt-16 max-w-6xl px-5 sm:px-8" aria-labelledby="dirs">
          <h2 id="dirs" className="font-serif text-3xl">
            Looking for more?
          </h2>
          <ul className="mt-5 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
            {directories.map((d) => (
              <li key={d.name} className="bg-bg">
                <a href={d.url} target="_blank" rel="noopener noreferrer" className="block h-full p-5 hover:bg-white/[0.03]">
                  <span className="font-medium">{d.name}</span>
                  <span className="mt-1 block text-sm text-muted">{d.note}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </Sheet>
    </>
  );
}
