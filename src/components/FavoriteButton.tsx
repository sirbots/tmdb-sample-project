"use client";

import { toggleFavorite, useIsFavorite } from "@/lib/favorites";
import type { TmdbMovie } from "@/lib/tmdb.types";

/**
 * Star toggle overlaid on a movie card. It sits above the card's stretched
 * link (as a sibling, not nested inside the anchor), so clicking it toggles
 * the favorite without triggering navigation.
 */
export default function FavoriteButton({
  movie,
  className = "",
}: {
  movie: TmdbMovie;
  className?: string;
}) {
  const favorited = useIsFavorite(movie.id);

  return (
    <button
      type="button"
      aria-pressed={favorited}
      aria-label={
        favorited
          ? `Remove ${movie.title} from favorites`
          : `Add ${movie.title} to favorites`
      }
      onClick={(event) => {
        event.preventDefault();
        toggleFavorite(movie);
      }}
      className={`grid h-9 w-9 place-items-center rounded-full text-lg leading-none shadow-card backdrop-blur transition-transform hover:scale-110 ${
        favorited ? "bg-lime text-ink" : "bg-paper/90 text-warm hover:text-ink"
      } ${className}`}
    >
      <span aria-hidden>{favorited ? "★" : "☆"}</span>
    </button>
  );
}
