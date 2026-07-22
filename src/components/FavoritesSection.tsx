"use client";

import { DEFAULT_SORT } from "@/lib/constants";
import { useFavorites } from "@/lib/favorites";
import { movieQueryToParams, type ViewMode } from "@/lib/query";
import EmptyState from "./EmptyState";
import MovieGrid from "./MovieGrid";

/**
 * Client-rendered favorites view. Reads the localStorage-backed store and
 * reuses MovieGrid, so favorites look identical to discover results. Shows a
 * prompt when the user hasn't starred anything yet.
 */
export default function FavoritesSection({ view }: { view: ViewMode }) {
  const favorites = useFavorites();

  if (favorites.length === 0) {
    return (
      <EmptyState>
        Click the <span className="text-ink">★</span> on any movie to add it to
        your favorites.
      </EmptyState>
    );
  }

  const backParams = movieQueryToParams({
    genreId: undefined,
    sort: DEFAULT_SORT,
    view,
    favorites: true,
    hitsOnly: false,
    page: 1,
  }).toString();

  return <MovieGrid movies={favorites} view={view} backParams={backParams} />;
}
