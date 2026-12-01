import type { ReactNode } from "react";

/** Top of every inner page: a large serif title over the sky, with a short intro. */
export function PageHeader({ title, accent, children }: { title: string; accent?: string; children?: ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl px-5 pt-36 pb-12 sm:px-8 sm:pt-44">
      <h1 className="font-serif text-5xl leading-[1.02] tracking-tight text-balance sm:text-7xl">
        {title}
        {accent && (
          <>
            {" "}
            <em className="text-gold">{accent}</em>
          </>
        )}
      </h1>
      {children && <div className="mt-5 max-w-2xl text-lg leading-relaxed text-pretty text-ink/75">{children}</div>}
    </div>
  );
}

/** The dark sheet that inner-page content sits on, so text stays readable over the stars. */
export function Sheet({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`border-t border-line bg-bg/85 backdrop-blur-sm ${className}`}>{children}</div>;
}

export function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="shrink-0 rounded-full border border-line px-3.5 py-1.5 text-sm text-muted transition hover:border-line-strong hover:text-ink aria-pressed:border-gold/70 aria-pressed:bg-gold-soft aria-pressed:text-gold"
    >
      {children}
    </button>
  );
}
