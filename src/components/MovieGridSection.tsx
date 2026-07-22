import { MAX_PAGE, type MovieQuery } from "@/lib/constants";
import { discoverMovies } from "@/lib/tmdb";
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
  const data = await discoverMovies(query);
  const totalPages = Math.min(data.total_pages, MAX_PAGE);

  return (
    <>
      {data.results.length === 0 ? (
        <p className="rounded-2xl bg-paper p-10 text-center text-warm shadow-card">
          {query.hitsOnly
            ? "No box-office hits on this page. Try another page or turn off “Only the hits.”"
            : "No movies matched this filter. Try another genre."}
        </p>
      ) : (
        <MovieGrid movies={data.results} view={query.view} />
      )}
      <PaginationControls query={query} totalPages={totalPages} />
    </>
  );
}
