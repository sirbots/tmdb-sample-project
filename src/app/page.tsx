import { Suspense } from "react";

import FavoritesSection from "@/components/FavoritesSection";
import FilterSortBar from "@/components/FilterSortBar";
import MovieGridSection from "@/components/MovieGridSection";
import SkeletonGrid from "@/components/SkeletonGrid";
import { parseMovieParams } from "@/lib/constants";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function Home({ searchParams }: PageProps) {
  const query = parseMovieParams(await searchParams);
  // Keying the boundary on the query re-shows the fallback for each new list.
  const queryKey = `${query.genreId ?? "all"}-${query.sort}-${query.hitsOnly}-${query.page}`;

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-12 sm:py-16">
      <header className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-warm">
          Step 91: Movie discovery
        </p>
        <h1 className="mt-3 font-display text-5xl tracking-tight text-ink sm:text-7xl">
          Find inspiration for your <em>next startup.</em>
        </h1>
        <p className="mt-4 max-w-xl text-warm-dark">
          Shutting down a company is stressful. Take some time to reflect and
          find a new narrative with The Movie Database. Filter by genre, sort
          your way, and find tonight&apos;s watch.
        </p>
      </header>

      <FilterSortBar />

      {/* Favorites live in localStorage, so that view is client-rendered and
          skips the server fetch; discover results stream through Suspense. */}
      {query.favorites ? (
        <FavoritesSection view={query.view} />
      ) : (
        <Suspense key={queryKey} fallback={<SkeletonGrid />}>
          <MovieGridSection query={query} />
        </Suspense>
      )}
    </main>
  );
}
