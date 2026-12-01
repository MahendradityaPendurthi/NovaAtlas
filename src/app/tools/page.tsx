import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, Sheet } from "@/components/page-header";
import { toolStages, tools } from "@/data/tools";

export const metadata: Metadata = {
  title: "Founder's Toolkit",
  description: "Tools for each stage of starting a business in India, from testing the idea to registering, selling and keeping the books, with how to get started on each.",
};

export default function ToolsPage() {
  return (
    <>
      <PageHeader title="The founder's" accent="toolkit.">
        Software and government portals for each stage of starting up, most of them free to begin with. Open any tool for a short
        guide to your first hour with it.
      </PageHeader>
      <Sheet className="pb-10">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <ol className="divide-y divide-line">
            {toolStages.map((stage, i) => (
              <li key={stage.id} id={stage.id} className="grid gap-6 py-12 md:grid-cols-[18rem_1fr]">
                <div>
                  <p className="font-serif text-lg text-gold/80">{String(i + 1).padStart(2, "0")}</p>
                  <h2 className="mt-1 font-serif text-4xl leading-tight">{stage.label}</h2>
                  <p className="mt-2 text-muted">{stage.blurb}</p>
                </div>
                <ul className="self-start border-t border-line">
                  {tools
                    .filter((t) => t.stage === stage.id)
                    .map((t) => (
                      <li key={t.slug} className="border-b border-line">
                        <Link href={`/tools/${t.slug}`} className="group grid gap-2 py-5 sm:grid-cols-[12rem_1fr_auto] sm:items-baseline sm:gap-6">
                          <span className="text-lg font-medium group-hover:text-gold">{t.name}</span>
                          <span className="text-sm leading-relaxed text-muted">
                            {t.what} <span className="text-faint">· {t.pricing}</span>
                          </span>
                          <span className="text-sm whitespace-nowrap text-ink/60 group-hover:text-gold">How to start</span>
                        </Link>
                      </li>
                    ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </Sheet>
    </>
  );
}
