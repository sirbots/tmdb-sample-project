/** Types describing the TMDB v3 API wire format (only the fields we consume). */

export interface Genre {
  id: number;
  name: string;
}

export interface TmdbMovie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  /** ISO date string, e.g. "1999-10-15". May be empty for unreleased titles. */
  release_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  popularity: number;
  adult: boolean;
  /** Non-standard flag this environment's TMDB returns; treated like `adult`. */
  softcore: boolean;
  /** Not returned by /discover; attached by enrichment for the "hits" filter. */
  revenue?: number;
}

/** GET /movie/{id} — the fields the detail page consumes. */
export interface MovieDetails {
  id: number;
  title: string;
  tagline: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  runtime: number;
  vote_average: number;
  vote_count: number;
  genres: Genre[];
  adult: boolean;
  softcore: boolean;
  revenue: number;
  original_language: string;
  origin_country: string[];
}

export interface DiscoverMovieResponse {
  page: number;
  results: TmdbMovie[];
  total_pages: number;
  total_results: number;
}
