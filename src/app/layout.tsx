import type { Metadata, Viewport } from "next";
import { Inter, Instrument_Serif } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { QuasarBot } from "@/components/quasar-bot";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: {
    default: "NovaAtlas · Know it all",
    template: "%s · NovaAtlas",
  },
  description:
    "Business jargon in plain words, the stories of founders and business leaders, startup events in your city and the day's startup news.",
};

export const viewport: Viewport = {
  themeColor: "#04060c",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${instrument.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        {/* The night sky sits behind every page. */}
        <div aria-hidden="true" className="fixed inset-0 -z-10 bg-bg">
          <div className="absolute inset-0 bg-[url(/img/space-1280.webp)] bg-cover bg-[center_bottom] md:bg-[url(/img/space-2400.webp)]" />
          {/* A few comets crossing the sky now and then (CSS only; hidden for reduced motion). */}
          <div className="comets absolute inset-0 overflow-hidden">
            <span className="comet comet-1" />
            <span className="comet comet-2" />
            <span className="comet comet-3" />
            <span className="comet comet-4" />
            <span className="comet comet-great" />
          </div>
        </div>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-bg"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <QuasarBot />
      </body>
    </html>
  );
}
