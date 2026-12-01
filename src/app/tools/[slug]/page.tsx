import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Sheet } from "@/components/page-header";
import { toolBySlug, toolStages, tools } from "@/data/tools";

export function generateStaticParams() {
  return tools.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/tools/[slug]">): Promise<Metadata> {
  const tool = toolBySlug.get((await params).slug);
  return tool ? { title: `Getting started with ${tool.name}`, description: tool.what } : {};
}

export default function ToolPage({ params }: PageProps<"/tools/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-[60svh]" />}>
      <ToolContent params={params} />
    </Suspense>
  );
}

async function ToolContent({ params }: { params: PageProps<"/tools/[slug]">["params"] }) {
  const tool = toolBySlug.get((await params).slug);
  if (!tool) notFound();
  const stage = toolStages.find((s) => s.id === tool.stage)!;
  const siblings = tools.filter((t) => t.stage === tool.stage && t.slug !== tool.slug);

  return (
    <>
      <div className="mx-auto max-w-6xl px-5 pt-36 pb-12 sm:px-8 sm:pt-44">
        <Link href={`/tools#${stage.id}`} className="text-sm text-muted hover:text-ink">
          Toolkit / {stage.label}
        </Link>
        <h1 className="mt-4 font-serif text-5xl leading-none sm:text-7xl">{tool.name}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink/80">{tool.what}</p>
        <div className="mt-8 flex flex-wrap items-baseline gap-x-8 gap-y-3">
          <a href={tool.url} target="_blank" rel="noopener noreferrer" className="link text-lg font-medium text-gold">
            Open {tool.name}
          </a>
          {tool.learn && (
            <a href={tool.learn.url} target="_blank" rel="noopener noreferrer" className="link text-lg text-ink/80">
              {tool.learn.label}
            </a>
          )}
          <span className="text-sm text-faint">{tool.pricing}</span>
        </div>
      </div>

      <Sheet className="pb-10">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-14 sm:px-8 md:grid-cols-[minmax(0,48rem)_16rem] md:justify-between">
          <section aria-labelledby="steps-h">
            <h2 id="steps-h" className="font-serif text-4xl">
              Your first hour
            </h2>
            <p className="mt-2 text-muted">Best for: {tool.goodFor}</p>
            <ol className="mt-8 space-y-8">
              {tool.steps.map((s, i) => (
                <li key={s.title} className="grid grid-cols-[2.5rem_1fr] gap-4">
                  <span className="font-serif text-3xl leading-none text-gold/80">{i + 1}</span>
                  <div>
                    <h3 className="text-lg font-medium">{s.title}</h3>
                    <p className="mt-1 leading-relaxed text-ink/75">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <aside className="mt-12 border-l-2 border-gold/60 pl-5">
              <p className="font-serif text-2xl leading-snug text-ink/90 italic">{tool.tip}</p>
            </aside>
          </section>

          {siblings.length > 0 && (
            <nav aria-label="Related tools" className="md:pt-3">
              <p className="kicker">Also for this stage</p>
              <ul className="mt-3 space-y-2">
                {siblings.map((t) => (
                  <li key={t.slug}>
                    <Link href={`/tools/${t.slug}`} className="link">
                      {t.name}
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
