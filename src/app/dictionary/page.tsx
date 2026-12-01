import type { Metadata } from "next";
import { PageHeader, Sheet } from "@/components/page-header";
import { DictionaryBrowser } from "@/components/dictionary-browser";
import { terms } from "@/data/terms";

export const metadata: Metadata = {
  title: "Business Jargon Dictionary",
  description: "Plain-English definitions of the startup, finance and business words you'll hear in meetings, pitches and podcasts.",
};

export default function DictionaryPage() {
  return (
    <>
      <PageHeader title="Say it like" accent="you mean it.">
        {terms.length} words from pitch meetings, term sheets and quarterly calls, each explained in a sentence or two. Search, browse by
        topic or jump to a letter.
      </PageHeader>
      <Sheet className="pb-10">
        <DictionaryBrowser />
      </Sheet>
    </>
  );
}
