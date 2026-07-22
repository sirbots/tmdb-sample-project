import Image from "next/image";
import Link from "next/link";

import { movieSlug, releaseYear } from "@/lib/format";
import { posterUrl } from "@/lib/image";
import type { TmdbMovie } from "@/lib/tmdb.types";
import RatingBadge from "./RatingBadge";

type MovieCardProps = {
  movie: TmdbMovie;
  /** Double-sized card for highly rated movies (grid view only). */
  featured?: boolean;
  /** Preload the poster for above-the-fold cards. */
  preloadPoster?: boolean;
};

/**
 * A single movie card: poster, title, release year, and rating badge.
 * Hover lifts the card and gently zooms the poster; clicking opens the
 * movie's detail page.
 */
export default function MovieCard({
  movie,
  featured = false,
  preloadPoster = false,
}: MovieCardProps) {
  const year = releaseYear(movie.release_date);

  return (
    <Link
      href={`/movie/${movieSlug(movie.id, movie.title)}`}
      className="group block h-full rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-lime"
    >
      <article className="h-full overflow-hidden rounded-2xl bg-paper shadow-card transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-card-hover">
        <div className="relative aspect-[2/3] overflow-hidden bg-cream">
          {movie.poster_path ? (
            <Image
              src={posterUrl(movie.poster_path, featured ? "w780" : "w500")}
              alt={`Poster for ${movie.title}`}
              fill
              preload={preloadPoster}
              sizes={
                featured
                  ? "(max-width: 640px) 100vw, (max-width: 1024px) 66vw, 50vw"
                  : "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              }
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center p-4 text-center font-display text-2xl italic text-warm">
              {movie.title}
            </div>
          )}
        </div>
        <div className="flex flex-col gap-2 p-4">
          <h2
            className={`font-display leading-snug text-ink ${
              featured ? "text-2xl" : "text-lg"
            }`}
          >
            {movie.title}
          </h2>
          <div className="flex items-center justify-between text-sm text-warm">
            <span>{year}</span>
            <RatingBadge rating={movie.vote_average} />
          </div>
        </div>
      </article>
    </Link>
  );
}
