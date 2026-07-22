import { FEATURED_RATING_THRESHOLD, type ViewMode } from "@/lib/constants";
import type { TmdbMovie } from "@/lib/tmdb.types";
import MovieCard from "./MovieCard";
import MovieListRow from "./MovieListRow";

/** Cards above the fold get their posters preloaded. */
const PRELOAD_COUNT = 4;

/** Cap the entrance-stagger so late cards don't feel sluggish. */
const MAX_STAGGER_MS = 480;

type MovieGridProps = {
  movies: TmdbMovie[];
  view?: ViewMode;
};

/**
 * Responsive movie layout. Grid view: 2–4 columns, with highly rated movies
 * spanning a 2×2 area (grid-flow-dense backfills the gaps). List view:
 * stacked rows with poster + overview. Cards fade up with a slight stagger.
 */
export default function MovieGrid({ movies, view = "grid" }: MovieGridProps) {
  const stagger = (index: number) => ({
    animationDelay: `${Math.min(index * 40, MAX_STAGGER_MS)}ms`,
  });

  if (view === "list") {
    return (
      <ul className="flex flex-col gap-4">
        {movies.map((movie, index) => (
          <li key={movie.id} className="animate-fade-up" style={stagger(index)}>
            <MovieListRow movie={movie} />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="grid grid-flow-dense grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
      {movies.map((movie, index) => {
        const featured = movie.vote_average >= FEATURED_RATING_THRESHOLD;
        return (
          <li
            key={movie.id}
            className={`animate-fade-up ${
              featured ? "col-span-2 row-span-2" : ""
            }`}
            style={stagger(index)}
          >
            <MovieCard
              movie={movie}
              featured={featured}
              preloadPoster={index < PRELOAD_COUNT}
            />
          </li>
        );
      })}
    </ul>
  );
}
