"use client";

import { useFavorites } from "@/lib/favorites";
import type { ViewMode } from "@/lib/constants";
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
      <p className="rounded-2xl bg-paper p-10 text-center text-warm shadow-card">
        Click the <span className="text-ink">★</span> on any movie to add it to
        your favorites.
      </p>
    );
  }

  return <MovieGrid movies={favorites} view={view} />;
}
