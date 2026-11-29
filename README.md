# Next Show

The website for NextShow.ai: Tamil and Tamil-dubbed movies, new OTT releases, theatre releases, TV premieres, box office and positive, fact-checked cinema news. Content is in English.

Built with Next.js (App Router), React and TypeScript. Every page is pre-rendered and refreshed hourly (ISR), so each URL is a real, indexable page.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # unit tests
npm run build      # production build
```

Copy `.env.example` to `.env.local` to set options. Nothing is required to run locally.

## Pages

| URL | Page |
| --- | --- |
| `/` | This Week |
| `/streaming-now` | Streaming Now, with the OTT countdown |
| `/in-theatres` | Now showing and coming soon |
| `/tv-premieres` | Satellite TV premieres (shows an empty state until a premiere is confirmed) |
| `/news`, `/news/[slug]` | News index and reader |
| `/ott/[platform]` | Release schedule per platform, e.g. `/ott/netflix-tamil` |
| `/movie/[slug]` | Movie page. Opening a card from a grid shows it as a quick-view modal over the grid instead. |
| `/star/[slug]` | Cast and crew pages |
| `/search` | Search |
| `/admin` | Protected quick-add (see below) |

## Data

Only verified data is shown. `lib/data.ts` reads Firestore when it is configured, otherwise the verified seed in `data/`:

- `data/movies.json`: one record per film (one movie ID across every language version and dub)
- `data/news.json`: news articles, each linked to a film
- `data/people.json`: cast and crew

The seed is exported from the NextShow verification pipeline with `scripts/export_seed.py`. It is real verified data, not sample data. The model is in `types/movie.ts`.

Fields the pipeline has not confirmed stay `null` and the site says "Not announced" or "Not confirmed". The site never invents an estimate: the OTT window estimate shows only when `expectedOttWindowDays` is set.

### Firestore

Set `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL` and `FIREBASE_PRIVATE_KEY`. Collections:

- `movies`: `Movie` documents. Only documents with `verified == true` are shown.
- `news`: `NewsArticle` documents.
- `people`: `Person` documents.
- `users`: `UserDoc` documents, reserved for when accounts launch.

If Firestore fails, the site falls back to the seed instead of going down.

## Admin quick-add

Set `ADMIN_USER` and `ADMIN_PASSWORD` to switch on `/admin` (HTTP Basic auth via `proxy.ts`). Without them `/admin` returns 404.

The drawer builds the slug automatically and shows a live card preview. Saving needs Firestore and requires two or more source links. New films are saved with `verified: false`, so they appear on the site only after the verification agent approves them.

## What is not live yet

- **Login, alerts and the live vote split** need accounts. Until then the watchlist, bell alerts and votes are saved in the visitor's browser only, and the site says so.
- **Posters**: no licensed artwork yet, so each film gets a generated title card.
- **Booking links**: Book Tickets opens BookMyShow Chennai until a film has its own `bookingUrl`.
- **Watch links**: Watch opens the platform's home page until a film has its own `ottUrl` deep link.
- **Hosting and the nextshow.ai domain** are not set up.

## SEO

- `generateMetadata` on every page, with canonical URLs. Movie titles follow "[Movie] OTT Release Date, Platform, Cast & Review | Next Show".
- JSON-LD: WebSite with SearchAction, Organization, BreadcrumbList, ItemList, Movie with WatchAction, NewsArticle and Person. `<` is escaped as `<` (`lib/site.ts`).
- `app/sitemap.ts` and `app/robots.ts`. `/admin` and `/api` are disallowed.

Set `NEXT_PUBLIC_SITE_URL` if the site is served from a domain other than `https://nextshow.ai`.
