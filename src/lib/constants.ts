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

/** Movies rated at or above this get a double-sized card in the grid. */
export const FEATURED_RATING_THRESHOLD = 8.5;

/** "Only the hits" keeps movies grossing more than this (USD). */
export const HITS_MIN_REVENUE = 80_000_000;

/** TMDB caps discover pagination at 500 pages. */
export const MAX_PAGE = 500;

export type ViewMode = "grid" | "list";

/** Normalized, validated query state derived from the URL. */
export interface MovieQuery {
  genreId?: number;
  sort: SortKey;
  view: ViewMode;
  /** When true, show the user's localStorage favorites instead of TMDB results. */
  favorites: boolean;
  /** When true, keep only high-grossing movies (revenue > HITS_MIN_REVENUE). */
  hitsOnly: boolean;
  /** 1-based discover page, clamped to [1, MAX_PAGE]. */
  page: number;
}

const first = (value: string | string[] | undefined): string | undefined =>
  Array.isArray(value) ? value[0] : value;

/**
 * Validates raw searchParams into a MovieQuery. Unknown or malformed values
 * fall back to defaults, so nothing user-supplied reaches the TMDB request
 * unchecked.
 */
export function parseMovieParams(
  searchParams: Record<string, string | string[] | undefined>,
): MovieQuery {
  const rawGenre = first(searchParams.genre);
  const genreId =
    rawGenre && /^\d+$/.test(rawGenre) ? Number(rawGenre) : undefined;
  const validGenreId = GENRES.some((g) => g.id === genreId)
    ? genreId
    : undefined;

  const rawSort = first(searchParams.sort);
  const sort =
    rawSort && rawSort in SORT_OPTIONS ? (rawSort as SortKey) : DEFAULT_SORT;

  const view: ViewMode = first(searchParams.view) === "list" ? "list" : "grid";

  const favorites = first(searchParams.favorites) === "1";

  const hitsOnly = first(searchParams.hits) === "1";

  const rawPage = first(searchParams.page);
  const parsedPage = rawPage && /^\d+$/.test(rawPage) ? Number(rawPage) : 1;
  const page = Math.min(Math.max(parsedPage, 1), MAX_PAGE);

  return { genreId: validGenreId, sort, view, favorites, hitsOnly, page };
}

/**
 * Serializes a MovieQuery back into URL params (omitting defaults), so
 * server-rendered links like pagination can preserve the current state.
 */
export function movieQueryToParams(query: MovieQuery): URLSearchParams {
  const params = new URLSearchParams();
  if (query.genreId !== undefined) params.set("genre", String(query.genreId));
  if (query.sort !== DEFAULT_SORT) params.set("sort", query.sort);
  if (query.view !== "grid") params.set("view", query.view);
  if (query.favorites) params.set("favorites", "1");
  if (query.hitsOnly) params.set("hits", "1");
  if (query.page > 1) params.set("page", String(query.page));
  return params;
}
