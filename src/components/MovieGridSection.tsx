import { discoverMovies } from "@/lib/tmdb";
import type { MovieQuery } from "@/lib/constants";
import MovieGrid from "./MovieGrid";

/**
 * Async server component: fetches the movie list for the current query and
 * renders the grid (or an empty state). Lives below a Suspense boundary so
 * the page shell streams immediately.
 */
export default async function MovieGridSection({
  query,
}: {
  query: MovieQuery;
}) {
  const { results } = await discoverMovies(query);

  if (results.length === 0) {
    return (
      <p className="rounded-2xl bg-paper p-10 text-center text-warm shadow-card">
        No movies matched this filter. Try another genre.
      </p>
    );
  }

  return <MovieGrid movies={results} view={query.view} />;
}
