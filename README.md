<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/img/brand/NovaAtlas_gold_horizontal_dark.svg">
    <img alt="NovaAtlas" src="public/img/brand/NovaAtlas_gold_horizontal_light.svg" width="420">
  </picture>
</h1>

**Live site: [novaatlas.vercel.app](https://novaatlas.vercel.app)**

NovaAtlas(formerly known as Fin-Edumate) is a starting point for aspiring entrepreneurs: business jargon in plain words, the stories of founders and business leaders, live startup events in your city, the day's business news and how the markets are moving. AMD Quasar, the chat assistant in the corner, takes you to any of it.

Made by [Mahendraditya Pendurthi](https://www.linkedin.com/in/mahendraditya-pendurthi/).

![NovaAtlas home page, 2026](docs/screenshots/novaatlas-2026.png)

## Versions

### 2026: NovaAtlas (current)

A full rebuild as a Next.js app with a space theme, live data and the AMD Quasar assistant. Everything below this section describes this version.

### 2024: Fin-Edumate (first version)

The project started in November 2024 as **Fin-Edumate**, a static HTML and CSS website: a home page linking to a business jargon dictionary, podcast videos, startup and financial planning tools, and networking events in Hyderabad.

![Fin-Edumate home page, 2024](docs/screenshots/fin-edumate-2024.png)

- The original pages are kept in [`legacy/`](legacy/).
- The first version is still online at [fin-edumate.vercel.app/fp.html](https://fin-edumate.vercel.app/fp.html).
- Old links such as `/bjd.html`, `/net.html` and `/articles.html` redirect to the matching NovaAtlas pages.

| | 2024 · Fin-Edumate | 2026 · NovaAtlas |
| --- | --- | --- |
| Built with | Static HTML and CSS | Next.js 16, React 19, TypeScript, Tailwind CSS 4 |
| Dictionary | ~100 terms on one page | 250 terms with search, topics and A–Z jumps |
| Podcasts | 6 video links | Market Giants: 23 profiles with stories, lessons and interviews |
| Events | 6 hand-written Hyderabad events | Live events in 8 Indian cities, refreshed hourly |
| News | None | Live headlines with images from four publishers |
| Markets | None | Live Indian and US indices, USD/INR and the Giants' stocks |
| Tools | Two pages of tool links | 18 tools with a getting-started guide for each |
| Assistant | None | AMD Quasar |

## Run it locally

Needs Node.js 24 or newer (the live site builds on Node 26).

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm run lint
```

## Pages

| Route | What it does | Where the content comes from |
| --- | --- | --- |
| `/` | "Know it all." hero, a manifesto rewritten every day, word and story of the day, markets snapshot, headlines and upcoming events | All of the below |
| `/dictionary` | 250 terms, search, topic filters, A–Z jumps, deep links like `/dictionary#retention-rate` | `src/data/terms.ts`, `src/data/terms-more.ts` |
| `/giants`, `/giants/[slug]` | Market Giants: 23 founders and leaders with portrait, story, milestones, lessons, interviews, new podcast episodes and news mentions | `src/data/giants.ts`, `src/data/giant-photos.ts` + live feeds |
| `/events` | Upcoming startup, business and tech events in 8 Indian cities | Live from Luma, refreshed hourly (`src/lib/events.ts`) |
| `/news` | Image-led front page: funding, startups, AI & tech, markets, policy | Live RSS from Inc42, YourStory, TechCrunch and Mint (`src/lib/news.ts`) |
| `/markets` | Nifty 50, Sensex, Nifty Bank, Nifty IT, S&P 500, Nasdaq and USD/INR with a 1D–1Y chart, plus the listed companies behind the Market Giants | Yahoo Finance chart data, refreshed every minute (`src/lib/markets.ts`) |
| `/tools`, `/tools/[slug]` | Tools for each stage of starting up, each with a first-hour guide | `src/data/tools.ts` |

## AMD Quasar

A rule-based assistant (`src/lib/intent.ts`), with no AI API and no running cost. It understands things like:

- "what is retention rate", "define CAC", or typos like "retension rate" → the dictionary entry
- "Dario Amodei", "who is Falguni Nayar" → their profile
- "events in Hyderabad", "hackathons in bangalore" → events, filtered to that city
- "how do I use Razorpay" → the tool's getting-started guide
- "how is the Nifty doing" → the Markets page
- "latest news" → the News page

## Live data notes

- **Events** use the public endpoint behind Luma's Discover pages. It isn't an official API, so it could change; the page falls back to event directories if it fails.
- **News** comes from publishers' public RSS feeds. Stories without a feed image use the article's own preview image. Every story links to the publisher.
- **Markets** use Yahoo Finance's public chart data, which isn't an official API and may be delayed by a few minutes. For learning only, not investment advice.
- **New podcast episodes** come from public YouTube channel feeds.
- **Portraits** come from Wikimedia Commons under free licences, credited on each profile.
- Live data is cached (about an hour for most pages, a minute for markets), so the site makes only a few requests.

## Deployment

The site deploys to Vercel from the `main` branch. `vercel.json` marks it as a Next.js project, and `package.json` pins Node.js 26.x.

## Artwork and branding

- **Logo:** the NovaAtlas files are in `public/img/brand/`. The site uses the dark-background horizontal logo, and the light icon as the browser tab icon.
- **Background:** `public/img/space-*.webp` is generated by `node scripts/generate-space.mjs`: a starfield, the Milky Way and a planet's sunrise horizon.
- **AMD Quasar logo:** a glass flower drawn live on a canvas (`src/components/glass-flower.tsx`), with petals of light that turn in 3D.

© 2024 NovaAtlas. A student project for learning, not financial advice.
