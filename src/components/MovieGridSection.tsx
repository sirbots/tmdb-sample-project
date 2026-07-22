import { movieQueryToParams, type MovieQuery } from "@/lib/query";
import { discoverMovies } from "@/lib/tmdb";
import EmptyState from "./EmptyState";
import MovieGrid from "./MovieGrid";
import PaginationControls from "./PaginationControls";

/**
 * Async server component: fetches the movie list for the current query and
 * renders the grid plus pagination (or an empty state). Lives below a Suspense
 * boundary so the page shell streams immediately.
 */
export default async function MovieGridSection({
  query,
}: {
  query: MovieQuery;
}) {
  const { results, totalPages } = await discoverMovies(query);
  const backParams = movieQueryToParams(query).toString();

  return (
    <>
      {results.length === 0 ? (
        <EmptyState>
          {query.hitsOnly
            ? "No box-office hits on this page. Try another page or turn off “Only the hits.”"
            : "No movies matched this filter. Try another genre."}
        </EmptyState>
      ) : (
        <MovieGrid
          movies={results}
          view={query.view}
          backParams={backParams}
        />
      )}
      <PaginationControls query={query} totalPages={totalPages} />
    </>
  );
}
