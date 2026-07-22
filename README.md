# Now Showing — TMDB Movie Grid

A small movie-discovery app built for the SimpleClosure take-home assignment:
it fetches movies from TMDB's `/discover/movie` endpoint and renders them in a
styled, responsive grid with genre filtering and sorting.

## Getting started

```bash
npm i
cp .env.example .env.local   # then paste in the TMDB API key
npm start                    # builds and serves the production app
```

`npm start` runs a production build first (via `prestart`), then serves it on
http://localhost:3000. For development with hot reload use `npm run dev`.

## Requirements coverage

- **Fetch from `/discover/movie`** — done server-side in `src/lib/tmdb.ts`
  (first page), so the API key never reaches the browser.
- **One filter applied to the API request** — every request carries a
  `vote_count.gte=200` quality floor, and the UI adds an optional
  `with_genres` filter.
- **Sorting** — done by the API via a whitelisted `sort_by` (top rated /
  most popular / newest); defaults to rating.
- **Grid of cards** — poster (`next/image`), title, release year + rating
  badge (the "additional property"), and a hover lift/zoom (the
  "interactive element").
- **Extras** — responsive grid, filter & sort UI with shareable URL state.

## Architecture notes

- URL-as-state: `?genre=…&sort=…` is the single source of truth. The page is
  an async server component that validates the params
  (`src/lib/constants.ts`) and streams the grid through Suspense.
- Design language borrowed from simpleclosure.com: cream background, ink
  text, lime accent, warm shadows, Source Serif 4 display + Source Sans 3
  body.
