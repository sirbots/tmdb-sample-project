import {
  DEFAULT_SORT,
  GENRES,
  MAX_PAGE,
  SORT_OPTIONS,
  type SortKey,
} from "./constants";

/**
 * Canonical URL parameter keys. Defined once so the parser, the serializer, and
 * the filter UI can never drift out of sync — add a filter here and the rest of
 * this module is the only other place that needs to know about it.
 */
export const PARAM = {
  genre: "genre",
  sort: "sort",
  view: "view",
  favorites: "favorites",
  hits: "hits",
  page: "page",
} as const;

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
  const rawGenre = first(searchParams[PARAM.genre]);
  const genreId =
    rawGenre && /^\d+$/.test(rawGenre) ? Number(rawGenre) : undefined;
  const validGenreId = GENRES.some((g) => g.id === genreId)
    ? genreId
    : undefined;

  const rawSort = first(searchParams[PARAM.sort]);
  const sort =
    rawSort && rawSort in SORT_OPTIONS ? (rawSort as SortKey) : DEFAULT_SORT;

  const view: ViewMode =
    first(searchParams[PARAM.view]) === "list" ? "list" : "grid";

  const favorites = first(searchParams[PARAM.favorites]) === "1";

  const hitsOnly = first(searchParams[PARAM.hits]) === "1";

  const rawPage = first(searchParams[PARAM.page]);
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
  if (query.genreId !== undefined)
    params.set(PARAM.genre, String(query.genreId));
  if (query.sort !== DEFAULT_SORT) params.set(PARAM.sort, query.sort);
  if (query.view !== "grid") params.set(PARAM.view, query.view);
  if (query.favorites) params.set(PARAM.favorites, "1");
  if (query.hitsOnly) params.set(PARAM.hits, "1");
  if (query.page > 1) params.set(PARAM.page, String(query.page));
  return params;
}

/**
 * A stable identity for the movie result set: the serialized query minus the
 * layout-only `view`. Used to key the Suspense boundary so the skeleton
 * re-shows whenever the fetched list changes (but not on a grid/list toggle).
 */
export function movieResultKey(query: MovieQuery): string {
  const params = movieQueryToParams(query);
  params.delete(PARAM.view);
  return params.toString() || "default";
}
