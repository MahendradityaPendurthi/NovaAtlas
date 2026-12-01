"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { navItems } from "@/lib/site";
import { BrandLogo } from "./logo";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-2 pt-3 sm:pt-5">
      {/* The bar is sized so the logo starts, and the last link ends, exactly on the page content edges at every width. */}
      {/* Soft fade so text scrolling under the floating bar doesn't collide with it. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-24 bg-gradient-to-b from-bg via-bg/70 to-transparent sm:h-28" />
      <div className="glass mx-auto flex h-14 max-w-[calc(72rem-1rem)] items-center gap-2 rounded-full pr-0.5 pl-3 sm:h-16 sm:pr-3.5 sm:pl-6 lg:pr-2">
        <Link href="/" aria-label="NovaAtlas home" className="flex items-center" onClick={() => setOpen(false)}>
          <BrandLogo height={34} priority />
        </Link>

        <nav aria-label="Main" className="ml-auto hidden pr-0.5 lg:block">
          <ul className="flex items-center">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="rounded-full px-3.5 py-2 text-[0.95rem] text-ink/75 transition hover:text-ink aria-[current=page]:text-ink aria-[current=page]:underline aria-[current=page]:decoration-gold aria-[current=page]:underline-offset-8"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          className="ml-auto grid size-10 place-items-center rounded-full text-ink/80 hover:bg-white/10 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 8h16M4 16h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Main" className="glass mx-auto mt-2 max-w-6xl rounded-3xl p-2 lg:hidden">
          <ul>
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="block rounded-2xl px-4 py-3 text-lg text-ink/85 hover:bg-white/5 aria-[current=page]:text-gold"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
