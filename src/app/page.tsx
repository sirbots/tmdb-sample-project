import { Suspense } from "react";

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
  const queryKey = `${query.genreId ?? "all"}-${query.sort}`;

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
          Shutting down a company is stressful. Take some time to relax and
          reflect with a well-rated movie from The Movie Database. Filter by
          genre, sort your way, and find tonight&apos;s watch.
        </p>
      </header>

      <FilterSortBar />

      <Suspense key={queryKey} fallback={<SkeletonGrid />}>
        <MovieGridSection query={query} />
      </Suspense>
    </main>
  );
}
