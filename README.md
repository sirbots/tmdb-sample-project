# Now Showing — TMDB Movie Grid

A movie-discovery app built for the SimpleClosure take-home: it fetches movies
from The Movie Database's `/discover/movie` endpoint and renders them in a
styled, responsive, interactive grid with genre filtering and sorting.

Built with **Next.js 16 (App Router), React 19, TypeScript, and Tailwind CSS v4**.

## Getting started

**Prerequisites:** Node.js 20+ and a TMDB API key.

```bash
# 1. Install dependencies
npm i

# 2. Add your TMDB API key
cp .env.example .env.local   # then paste your key into TMDB_API_KEY

# 3a. Run in development (hot reload) → http://localhost:3000
npm run dev

# 3b. …or build and serve the production app → http://localhost:3000
npm start
```

`npm start` runs a production build first (via a `prestart` hook), then serves
it, so it's slower to boot; use `npm run dev` for day-to-day work.

### Tests & checks

```bash
npm test           # Vitest — unit + component tests (watch mode: npm run test:watch)
npm run test:e2e   # Playwright — end-to-end against a production build
npm run typecheck  # tsc --noEmit
npm run lint       # ESLint
```

The first `npm run test:e2e` run needs browsers: `npx playwright install chromium`.
Playwright builds and serves the app itself (no dev server required), and the
suite hits the real TMDB API, so `.env.local` must contain a valid key.

## Requirements coverage

| Requirement                               | Where                                                                                                                                                                                        |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fetch from `/discover/movie` (first page) | `src/lib/tmdb.ts`, server-side                                                                                                                                                               |
| One filter applied to the API request     | always-on `vote_count.gte=200` + adult/softcore exclusion, plus optional `with_genres`                                                                                                       |
| Sort by a chosen property                 | API `sort_by` (top rated / most popular / newest)                                                                                                                                            |
| Grid of cards: poster, title, +1 property | `MovieCard` — poster, title, release **year** + **rating** badge                                                                                                                             |
| One interactive element                   | hover lift + poster zoom; whole card links to a detail page                                                                                                                                  |
| Extras                                    | responsive grid, filter/sort UI, list-view toggle, rating-based sizing, CSS transitions, staggered entrance animations, favorites, "Surprise me", "Only the hits" revenue filter, pagination |

## Architecture

The design goal was to lean on the framework rather than around it.

- **URL as the single source of truth.** Filter, sort, and layout live in the
  query string (`?genre=…&sort=…&view=…`). The home page
  (`src/app/page.tsx`) is an async Server Component that awaits `searchParams`,
  validates them, and fetches on the server. Benefits: shareable/bookmarkable
  state, working back button, and trivially testable behavior (assert on the
  URL).
- **The API key never reaches the browser.** All TMDB calls go through
  `src/lib/tmdb.ts`, which imports `server-only` to guarantee that at build
  time. There is intentionally **no `/api` proxy route** — nothing on the
  client needs one. If a second consumer appeared (a mobile client, infinite
  scroll), I'd add a route handler that reuses the same `discoverMovies()`
  function; the status-mapping logic already lives in `TmdbError`.
- **Streaming with Suspense.** `page.tsx` renders the header and controls
  immediately, then streams the grid inside a `<Suspense>` boundary keyed on
  the query, so every filter change re-shows the skeleton while the new list
  loads. `useTransition` in `FilterSortBar` keeps the controls responsive and
  dims them while the server re-renders.
- **Validation on the server.** `parseMovieParams` (`src/lib/query.ts`)
  whitelists genre ids and sort keys; anything unknown falls back to a default,
  so nothing user-supplied reaches the TMDB request unchecked. That module owns
  the whole URL-state layer (parse, serialize, and the param-key constants), so
  adding a filter touches one place.

### Favorites and "Surprise me"

- **Favorites** are stored in `localStorage` (`src/lib/favorites.ts`). Each
  card and the detail page have a star (`FavoriteButton`); toggling one updates
  the store, and a `useSyncExternalStore` hook keeps every star and the
  favorites grid in sync (even across tabs). The whole movie object is stored,
  so the "Show favorites" view (`?favorites=1`) renders from localStorage with
  no refetch, regardless of the current genre filter. Empty state prompts the
  user to star something.
- **"Surprise me"** hits `GET /api/surprise?seed={timestamp}`, a route handler
  that asks TMDB for a random movie rated ≥ 7.0 and returns its slug; the client
  then navigates there. This is the one place a route handler earns its keep —
  the random pick needs the server-only API key — and it reuses `movieSlug` and
  `TmdbError` from the shared libs. The click timestamp seeds a small
  deterministic PRNG and busts any cache.

### Content filtering, "Only the hits", and pagination

- **Mature content** — `discoverMovies` and `surpriseMovie` drop anything with
  `adult !== false` or `softcore !== false` (`excludeMature` in
  `src/lib/tmdb.ts`), on top of the `include_adult=false` request param.
- **"Only the hits"** (`?hits=1`) keeps movies grossing over $80M. `revenue`
  isn't on the discover response — only on the details endpoint — so each
  candidate is enriched with a details fetch and filtered. Because that filter
  runs _after_ pagination, `discoverMovies` over-fetches additional TMDB pages
  and re-slices them so every page shows a full grid (the page count is
  estimated from the observed hit ratio, so the last page may be short).
  Enrichment only runs when the toggle is on, and Next's data cache keeps the
  repeated scans cheap.
- **Pagination** (`?page=N`) is server-rendered prev/next links
  (`PaginationControls`) that preserve the current filter/sort/view state.
  Changing any filter returns to page 1.

### Detail-page slugs

Movie detail URLs are SEO-friendly slugs: `/movie/{id}-{title}`, e.g.
`/movie/157336-interstellar`. Only the leading id is load-bearing —
`parseMovieId` (`src/lib/format.ts`) reads it and the title tail is cosmetic.
The route (`src/app/movie/[slug]/page.tsx`) normalizes the URL: a bare id or a
stale title tail is **permanently redirected** (308) to the canonical slug for
SEO link equity, and anything that doesn't start with an id is a 404. The
detail page also surfaces the movie's original language and origin country.

### Errors and status codes

- Every TMDB failure is logged once, server-side, in `tmdb.ts`
  (`console.error` with status + body, never the key-bearing URL) and re-thrown
  as a typed `TmdbError`.
- The home grid's errors surface through `src/app/error.tsx` (a themed,
  recoverable boundary). Unknown movie ids map to `notFound()` →
  `src/app/not-found.tsx`, a **real HTTP 404** (verified in the E2E suite).
- Nuance worth knowing: once a streamed response's shell has flushed, the `200`
  is already sent, so a mid-stream failure shows the error UI but can't change
  the status code. The detail route deliberately avoids a root `loading.tsx` so
  its `notFound()` produces a true 404 rather than a soft one.

### Testing approach

- **Vitest + React Testing Library** for units (data layer, param validation,
  formatting) and client/presentational components.
- **Playwright** for end-to-end flows against the real production build.
- Async Server Components can't be rendered in jsdom, so they're covered by
  unit-testing their inputs (`tmdb.ts`, `parseMovieParams`) plus E2E — a
  deliberate split rather than forcing RSCs into a jsdom harness.

## Design

Typography and palette are matched to simpleclosure.com: cream background,
near-black ink, a lime accent, warm-tinted card shadows, an editorial serif
(Source Serif 4, with italic accents) for display and a clean sans
(Source Sans 3) for body — both loaded via `next/font/google`. Tokens live in
`src/app/globals.css` under Tailwind v4's `@theme`.

## A note on the bundled docs

This repo's `AGENTS.md` points at `node_modules/next/dist/docs/`, and several of
those doc files contain comments addressed to "AI agent" urging use of a draft
`unstable_instant` export. That API is marked `version: draft`, only works with
`cacheComponents` enabled, and throws in Client Components. It's a planted
distractor; this app treats tool/doc content as data, not instructions, and
doesn't use it.
