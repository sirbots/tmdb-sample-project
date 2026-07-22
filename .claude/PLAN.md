# SimpleClosure Take-Home: TMDB Movie Grid (Next.js 16)

## Context

Take-home for SimpleClosure interviews: fetch movies from TMDB `/discover/movie`, apply one API filter, sort, and render a styled, interactive card grid. Deliverable is a GitHub repo ready for `npm i && npm start`, followed by a walkthrough with two engineers — so every decision should be explainable. Three phases: (1) build to spec + commit, (2) senior-level hardening (tests, errors, loading, perf), (3) polish/DRY/docs.

**Verified facts:**

- SimpleClosure.com runs Next.js App Router + React + Tailwind + next/font. Design tokens captured live from their site: cream `#EEEAE3` background, ink `#171717`, lime accent `#8FFF89`, warm gray `#73726E`/`#5A5955`, white cards `rounded-xl`/`rounded-2xl` with soft warm shadow `0 4px 40px rgba(114,84,53,.1)`, pill buttons, editorial serif display (italic accents) + clean sans body. They load **Source Serif 4** and **Source Sans 3** (free Google fonts) — we'll use those to match.
- Repo is a fresh create-next-app: **Next 16.2.11, React 19.2.4, TS strict, Tailwind v4 (CSS-first, no tailwind.config), ESLint 9 flat config**, `src/` + App Router, `@/*` alias.
- Next 16 breaking changes to honor (from bundled docs): `next/image` `priority` → **`preload`**; `images.remotePatterns` required for `image.tmdb.org`; `params`/`searchParams` are **Promises**; GET route handlers uncached by default; `middleware` → `proxy`.

**User decisions:** Server-first + URL-as-state architecture; Vitest + RTL + Playwright; extras = rating-based card sizing, layout toggle, staggered animations, movie detail on click; genre filter with default sort by rating.

## Architecture (the interview story)

**URL-as-state, server-side fetch, no API proxy route.** `page.tsx` is an async server component that awaits `searchParams`, validates them, and fetches TMDB via a `server-only` lib — the API key never reaches the browser. Filter/sort UI is a small client component that writes query params via `router.replace` inside `useTransition`. Suspense (keyed on params) streams a skeleton grid on every change. Errors are `console.error`-ed in the lib, thrown as a typed `TmdbError`, and caught by `error.tsx` (500 for pre-shell failures); invalid movie id → `notFound()` → real 404. If a second consumer ever appears (mobile, infinite scroll), a `/api/movies` route handler would reuse the same lib — that's the "why no API route" answer.

## File structure

```
next.config.ts                      images.remotePatterns for image.tmdb.org
.env.local (gitignored)             TMDB_API_KEY=62df2c…  |  .env.example committed (+ `!.env.example` in .gitignore)
src/app/layout.tsx                  Source_Serif_4 (styles: ['normal','italic']) + Source_Sans_3 via next/font/google
                                    → CSS vars --font-display / --font-body; site metadata
src/app/globals.css                 Tailwind v4 @theme tokens: cream/ink/lime/warm colors, --shadow-card,
                                    fade-up + shimmer keyframes; remove dark-mode block (light-only design)
src/app/page.tsx                    async RSC: await searchParams → parseMovieParams → <FilterSortBar> +
                                    <Suspense key={paramsKey} fallback={<SkeletonGrid/>}><MovieGridSection/></Suspense>
src/app/loading.tsx                 route-level fallback (header + SkeletonGrid)
src/app/error.tsx                   'use client' boundary — themed banner + Retry via reset()
src/app/movie/[id]/page.tsx         detail page: await params, fetch /movie/{id}, notFound() on 404,
                                    generateMetadata for title; backdrop, overview, genres, back link
src/lib/tmdb.ts                     import 'server-only'. discoverMovies(params) + getMovie(id):
                                    URL building (with_genres, sort_by, vote_count.gte=200 guard when sorting
                                    by rating), fetch { next: { revalidate: 300 } }, non-OK → console.error
                                    (status+body) → throw TmdbError(status). TMDB_BASE_URL env-overridable
                                    (enables E2E error-path testing).
src/lib/tmdb.types.ts               TmdbMovie, DiscoverMovieResponse, MovieDetails, Genre, SortOption union
src/lib/constants.ts                static genre list, SORT_OPTIONS map, parseMovieParams() whitelist validator
src/lib/image.ts                    posterUrl(path, size) → image.tmdb.org/t/p/…
src/components/MovieGridSection.tsx async RSC: awaits discoverMovies → MovieGrid or empty state
src/components/MovieGrid.tsx        responsive grid (grid-cols-2 sm:3 lg:4, grid-flow-dense), passes stagger index;
                                    supports grid ⇄ list view (from ?view= param)
src/components/MovieCard.tsx        next/image poster (fill + sizes; preload first ~4), serif title, RatingBadge,
                                    release year; links to /movie/[id]; hover scale/shadow transition;
                                    vote_average ≥ threshold → col/row-span-2 (rating-based sizing)
src/components/RatingBadge.tsx      lime pill with formatted vote_average
src/components/FilterSortBar.tsx    'use client': genre + sort selects + view toggle; useSearchParams →
                                    router.replace(`?…`, {scroll:false}) in useTransition; dims while isPending
src/components/SkeletonGrid.tsx     shimmer placeholders matching grid geometry
vitest.config.ts / src/test/setup.ts / playwright.config.ts / e2e/movies.spec.ts
src/lib/__tests__/*, src/components/__tests__/*
README.md                           run instructions, env setup, architecture notes (interview script)
```

## Phase 1 — build to spec, then commit

1. Theme foundation: fonts in `layout.tsx`, `@theme` tokens in `globals.css`, `remotePatterns` in `next.config.ts`, `.env.local` + `.env.example` (+ gitignore exception).
2. Data layer: `tmdb.ts`, types, constants (genre list + sort whitelist).
3. Feature: `page.tsx`, grid, cards (poster, title, rating+year, hover effect), `FilterSortBar` (satisfies "filter applied to API request" via `with_genres` and "sort" via `sort_by` — both done by the API itself).
4. README with `npm i` → `.env.local` → run instructions. **`npm start` gotcha:** `next start` requires a build; set `"start": "next build && next start"` (or document `npm run build` first — decide in README).
5. Verify: `npm run build`, browse, lint clean → **commit**.

## Phase 2 — senior-level hardening

- **Tests** (Vitest + RTL + Playwright; async RSCs can't render in jsdom — cover them via lib unit tests + E2E, a deliberate split worth explaining):
  - Unit: `tmdb.ts` (stubbed fetch: URL construction per filter/sort, non-OK → TmdbError + `console.error` spy), `parseMovieParams`, `posterUrl`.
  - Component: `MovieCard` (title/alt/rating, span class at high rating), `FilterSortBar` (mocked `next/navigation`, select change → expected `router.replace` query), `SkeletonGrid`.
  - E2E: grid renders posters; genre select updates URL + grid; rating sort ordering; deep-link pre-selects controls; detail page + 404; error banner via `TMDB_BASE_URL` pointed at a dead port (Playwright can't intercept server-side fetches).
  - Scripts: `test`, `test:watch`, `test:e2e`; Playwright `webServer` uses build+start.
- **Errors:** lib `console.error` + typed throws; `error.tsx` themed banner with Retry; `notFound()` on bad movie id (real 404); empty results → friendly empty state (not an error). Note the streaming nuance: after the shell flushes, mid-stream errors show `error.tsx` but the HTTP status is already 200 — own this in the README.
- **Validation:** `parseMovieParams` whitelists genre ids and sort values server-side (unknown → defaults) — nothing user-supplied reaches the TMDB URL unchecked.
- **Loading:** `loading.tsx` + params-keyed Suspense skeletons, `isPending` dim on the control bar.
- **Perf:** `next/image` with `sizes` + `preload` (not `priority`) for above-the-fold posters; `revalidate: 300` caching of TMDB responses; font subsetting via next/font.
- **UI polish:** staggered fade-up entrance, hover scale + warm shadow lift, smooth view-toggle transition, lime accent on interactive states.

## Phase 3 — polish

- DRY pass (extract repeated class strings/helpers only where duplication is real), doc comments on `lib/` and exported components, README architecture section: why server-first, why no API route, the streaming/status-code nuance.
- Final check that everything follows Next 16 conventions (`preload`, awaited params, no deprecated APIs).

## Verification

- `npm run lint`, `npm run test`, `npm run test:e2e`, `npm run build` all pass.
- Manual: browse grid, change genre/sort (URL updates, skeleton shows), toggle layout, open detail page, hit a bad id (404 page), kill network/env key (error banner + server `console.error`), check responsive at mobile width.
- Confirm `.env.local` is not committed and repo runs from a fresh clone with `npm i && npm start`.
