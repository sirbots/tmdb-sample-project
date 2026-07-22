import type { Genre } from "./tmdb.types";

/**
 * TMDB's official movie genre list. The ids are stable, so we ship them
 * statically rather than spending a request on /genre/movie/list.
 */
export const GENRES: Genre[] = [
  { id: 28, name: "Action" },
  { id: 12, name: "Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" },
  { id: 99, name: "Documentary" },
  { id: 18, name: "Drama" },
  { id: 10751, name: "Family" },
  { id: 14, name: "Fantasy" },
  { id: 36, name: "History" },
  { id: 27, name: "Horror" },
  { id: 10402, name: "Music" },
  { id: 9648, name: "Mystery" },
  { id: 10749, name: "Romance" },
  { id: 878, name: "Science Fiction" },
  { id: 10770, name: "TV Movie" },
  { id: 53, name: "Thriller" },
  { id: 10752, name: "War" },
  { id: 37, name: "Western" },
];

/** Whitelist of sort options the UI exposes, mapped to TMDB `sort_by` values. */
export const SORT_OPTIONS = {
  rating: { label: "Top rated", sortBy: "vote_average.desc" },
  popularity: { label: "Most popular", sortBy: "popularity.desc" },
  newest: { label: "Newest", sortBy: "primary_release_date.desc" },
} as const;

export type SortKey = keyof typeof SORT_OPTIONS;

export const DEFAULT_SORT: SortKey = "rating";

/**
 * Quality floor applied to every discover request. This is the "one filter
 * applied to the API request" from the assignment (always present), and it
 * keeps obscure two-vote movies from dominating the rating sort.
 */
export const MIN_VOTE_COUNT = 200;

/** "Only the hits" keeps movies grossing more than this (USD). */
export const HITS_MIN_REVENUE = 80_000_000;

/** TMDB caps discover pagination at 500 pages. */
export const MAX_PAGE = 500;

/**
 * Movies shown per UI page. Matches TMDB's own page size, so the unfiltered
 * path maps one TMDB page to one UI page. The hits filter over-fetches to keep
 * each page filled to this count (see discoverMovies).
 */
export const PAGE_SIZE = 20;
