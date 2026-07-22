import type { MovieDetails, TmdbMovie } from "./tmdb.types";

/**
 * Adapts the rich `/movie/{id}` detail payload to the list-shaped TmdbMovie the
 * favorites store and cards consume, so a movie favorited from the detail page
 * renders as a card later. `popularity` isn't returned by the detail endpoint;
 * it's zeroed because it only feeds list sort ordering, which favorites don't use.
 */
export function detailsToMovie(movie: MovieDetails): TmdbMovie {
  return {
    id: movie.id,
    title: movie.title,
    overview: movie.overview,
    poster_path: movie.poster_path,
    backdrop_path: movie.backdrop_path,
    release_date: movie.release_date,
    vote_average: movie.vote_average,
    vote_count: movie.vote_count,
    genre_ids: movie.genres.map((genre) => genre.id),
    popularity: 0,
    adult: movie.adult,
    softcore: movie.softcore,
  };
}
