import type { TmdbMovie } from "@/lib/tmdb.types";
import MovieCard from "./MovieCard";

/** Responsive grid of movie cards: 2 columns on mobile, up to 4 on desktop. */
export default function MovieGrid({ movies }: { movies: TmdbMovie[] }) {
  return (
    <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
      {movies.map((movie) => (
        <li key={movie.id}>
          <MovieCard movie={movie} />
        </li>
      ))}
    </ul>
  );
}
