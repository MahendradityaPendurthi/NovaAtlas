import { giantPhotos } from "@/data/giant-photos";
import type { Giant } from "@/data/giants";

function initials(name: string) {
  return name
    .replace(/^(Dr\.|N\. R\.)\s*/, "")
    .split(/\s+/)
    .map((w) => w[0])
    .filter((c) => /[A-Z]/.test(c))
    .slice(0, 2)
    .join("");
}

/** A person's photo from Wikimedia Commons, or their initials when no free photo exists. */
export function Portrait({ giant, className = "", eager = false }: { giant: Giant; className?: string; eager?: boolean }) {
  const photo = giantPhotos[giant.slug];
  if (!photo) {
    return (
      <div className={`grid place-items-center bg-gradient-to-br from-white/[0.07] to-white/[0.02] ring-1 ring-line ${className}`} aria-hidden="true">
        <span className="font-serif text-[2.6em] leading-none text-gold/80 italic">{initials(giant.name)}</span>
      </div>
    );
  }
  return (
    // Served from Wikimedia's image servers, which allow embedding.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photo.src}
      alt={`Portrait of ${giant.name}`}
      loading={eager ? "eager" : "lazy"}
      referrerPolicy="no-referrer"
      className={`object-cover object-[50%_22%] ring-1 ring-line ${className}`}
    />
  );
}

/** "Photo: Author, CC BY 4.0, via Wikimedia Commons", linked to the file page. */
export function PhotoCredit({ giant }: { giant: Giant }) {
  const photo = giantPhotos[giant.slug];
  if (!photo) return null;
  return (
    <p className="mt-2 text-xs leading-snug text-faint">
      Photo:{" "}
      <a href={photo.source} target="_blank" rel="noopener noreferrer" className="hover:text-ink">
        {photo.author || "Wikimedia Commons"}, {photo.license}, via Wikimedia Commons
      </a>
    </p>
  );
}
