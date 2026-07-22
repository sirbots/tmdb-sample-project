import "server-only";

import {
  HITS_MIN_REVENUE,
  MIN_VOTE_COUNT,
  SORT_OPTIONS,
  type MovieQuery,
} from "./constants";
import type {
  DiscoverMovieResponse,
  MovieDetails,
  TmdbMovie,
} from "./tmdb.types";

/** "Surprise me" only draws from movies rated at least this high. */
const SURPRISE_MIN_RATING = "7";
/** Range of discover pages the surprise pick samples from, for variety. */
const SURPRISE_MAX_PAGE = 20;

/** Overridable so E2E tests can point the app at an unreachable host. */
const BASE_URL = process.env.TMDB_BASE_URL ?? "https://api.themoviedb.org/3";

/** How long TMDB responses are cached by Next's data cache, in seconds. */
const REVALIDATE_SECONDS = 300;

/** Typed error carrying the upstream (or mapped) HTTP status. */
export class TmdbError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "TmdbError";
  }
}

/**
 * Fetches a TMDB endpoint with the API key attached. All failures are logged
 * via console.error here (the single server-side choke point) and re-thrown
 * as TmdbError for the nearest error boundary.
 */
async function tmdbFetch<T>(
  path: string,
  params: Record<string, string>,
): Promise<T> {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    console.error("[tmdb] TMDB_API_KEY is not set — see .env.example");
    throw new TmdbError(500, "TMDB API key is not configured");
  }

  const url = new URL(`${BASE_URL}${path}`);
  url.searchParams.set("api_key", apiKey);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  let res: Response;
  try {
    res = await fetch(url, { next: { revalidate: REVALIDATE_SECONDS } });
  } catch (cause) {
    // Log the path, never the full URL (it contains the API key).
    console.error(`[tmdb] network failure for ${path}:`, cause);
    throw new TmdbError(502, "Could not reach TMDB");
  }

  if (!res.ok) {
    const body = await res.text().catch(() => "<unreadable body>");
    console.error(`[tmdb] ${res.status} from ${path}: ${body}`);
    throw new TmdbError(res.status, `TMDB request failed (${res.status})`);
  }

  return res.json() as Promise<T>;
}

/**
 * Drops anything flagged adult or softcore. `include_adult=false` already tells
 * TMDB to exclude adult titles, but we re-check here (and add softcore, which
 * has no request-level toggle) so a flagged movie never reaches the UI.
 */
function excludeMature<T extends { adult: boolean; softcore: boolean }>(
  movies: T[],
): T[] {
  return movies.filter((m) => m.adult === false && m.softcore === false);
}

/**
 * Attaches each movie's revenue (only available on the details endpoint, not on
 * discover) and keeps the box-office hits. This costs one details request per
 * result, so it only runs when the "Only the hits" filter is on.
 */
async function keepHits(movies: TmdbMovie[]): Promise<TmdbMovie[]> {
  const withRevenue = await Promise.all(
    movies.map(async (movie) => {
      try {
        const details = await getMovie(movie.id);
        return { ...movie, revenue: details.revenue };
      } catch {
        return { ...movie, revenue: 0 };
      }
    }),
  );
  return withRevenue.filter((m) => (m.revenue ?? 0) > HITS_MIN_REVENUE);
}

/**
 * GET /discover/movie with the app's filters applied: an always-on vote-count
 * quality floor, adult/softcore excluded, optional genre, the whitelisted sort,
 * and the requested page. When `hitsOnly` is set, results are enriched with
 * revenue and filtered to box-office hits.
 */
export async function discoverMovies(
  query: MovieQuery,
): Promise<DiscoverMovieResponse> {
  const params: Record<string, string> = {
    include_adult: "false",
    "vote_count.gte": String(MIN_VOTE_COUNT),
    sort_by: SORT_OPTIONS[query.sort].sortBy,
    page: String(query.page),
  };
  if (query.genreId !== undefined) {
    params.with_genres = String(query.genreId);
  }

  const data = await tmdbFetch<DiscoverMovieResponse>(
    "/discover/movie",
    params,
  );
  data.results = excludeMature(data.results);
  if (query.hitsOnly) {
    data.results = await keepHits(data.results);
  }
  return data;
}

/**
 * GET /movie/{id}. Throws TmdbError(404) for unknown ids — the detail page
 * maps that to Next's notFound().
 */
export async function getMovie(id: number): Promise<MovieDetails> {
  return tmdbFetch<MovieDetails>(`/movie/${id}`, {});
}

/**
 * Picks a random movie rated >= 7.0. The `seed` (the click timestamp) drives a
 * tiny deterministic PRNG so a given click maps to a stable page and index;
 * different clicks land on different movies.
 */
export async function surpriseMovie(seed: number): Promise<TmdbMovie | null> {
  const fraction = (n: number) => {
    const x = Math.sin(n) * 10000;
    return x - Math.floor(x);
  };

  const page = Math.floor(fraction(seed) * SURPRISE_MAX_PAGE) + 1;
  const data = await tmdbFetch<DiscoverMovieResponse>("/discover/movie", {
    include_adult: "false",
    "vote_average.gte": SURPRISE_MIN_RATING,
    "vote_count.gte": String(MIN_VOTE_COUNT),
    sort_by: "popularity.desc",
    page: String(page),
  });

  const candidates = excludeMature(data.results);
  if (candidates.length === 0) return null;
  const index = Math.floor(fraction(seed * 1.3 + 7) * candidates.length);
  return candidates[index] ?? candidates[0];
}
