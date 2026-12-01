import Link from "next/link";
import { navItems } from "@/lib/site";
import { BrandLogo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-bg">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-5 py-14 sm:px-8 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link href="/" aria-label="NovaAtlas home">
              <BrandLogo height={36} />
            </Link>
            <span className="text-sm text-muted">
              by{" "}
              <a
                href="https://www.linkedin.com/in/mahendraditya-pendurthi/"
                target="_blank"
                rel="noopener noreferrer"
                title="Mahendraditya Pendurthi on LinkedIn"
                className="link text-gold decoration-gold hover:text-gold/80 hover:decoration-gold/80"
              >
                Mahendraditya Pendurthi
              </a>
            </span>
          </div>
          <p className="mt-5 max-w-sm font-serif text-2xl leading-snug text-ink/90">
            The sky was never the limit. <em className="text-gold">Keep going.</em>
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-ink">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 pt-6 pb-24 text-xs leading-relaxed text-faint sm:px-8 md:flex-row md:items-center md:justify-between">
          <p>
            © 2024 NovaAtlas. All rights reserved.
          </p>
          <p className="max-w-xl md:text-right">
            A student project for learning, not financial advice. Events from Luma, headlines from their publishers, videos from YouTube
            and portraits from Wikimedia Commons belong to their owners.
          </p>
        </div>
      </div>
    </footer>
  );
}
