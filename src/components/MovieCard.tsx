import Image from "next/image";

import { posterUrl } from "@/lib/image";
import type { TmdbMovie } from "@/lib/tmdb.types";
import RatingBadge from "./RatingBadge";

/**
 * A single movie card: poster, title, release year, and rating badge.
 * Hover lifts the card and gently zooms the poster (the assignment's
 * required interactive element).
 */
export default function MovieCard({ movie }: { movie: TmdbMovie }) {
  const year = movie.release_date ? movie.release_date.slice(0, 4) : "—";

  return (
    <article className="group h-full overflow-hidden rounded-2xl bg-paper shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover">
      <div className="relative aspect-[2/3] overflow-hidden bg-cream">
        {movie.poster_path ? (
          <Image
            src={posterUrl(movie.poster_path, "w500")}
            alt={`Poster for ${movie.title}`}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-4 text-center font-display text-2xl italic text-warm">
            {movie.title}
          </div>
        )}
      </div>
      <div className="flex flex-col gap-2 p-4">
        <h2 className="font-display text-lg leading-snug text-ink">
          {movie.title}
        </h2>
        <div className="flex items-center justify-between text-sm text-warm">
          <span>{year}</span>
          <RatingBadge rating={movie.vote_average} />
        </div>
      </div>
    </article>
  );
}
