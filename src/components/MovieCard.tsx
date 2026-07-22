import Image from "next/image";
import Link from "next/link";

import { movieDetailHref, releaseYear } from "@/lib/format";
import { posterUrl } from "@/lib/image";
import type { TmdbMovie } from "@/lib/tmdb.types";
import FavoriteButton from "./FavoriteButton";
import RatingBadge from "./RatingBadge";
import { STRETCHED_LINK } from "./styles";

type MovieCardProps = {
  movie: TmdbMovie;
  /** Preload the poster for above-the-fold cards. */
  preloadPoster?: boolean;
  /** Serialized home query, carried so the detail page can link back to it. */
  backParams?: string;
};

/**
 * A single movie card: poster, title, release year, and rating badge, with a
 * favorite star. The whole card is a "stretched link" — the anchor covers the
 * card via `absolute inset-0`, while the star sits above it as a sibling, so
 * neither element is nested inside the other. Hover lifts the card and zooms
 * the poster.
 */
export default function MovieCard({
  movie,
  preloadPoster = false,
  backParams,
}: MovieCardProps) {
  const year = releaseYear(movie.release_date);
  const href = movieDetailHref(movie, backParams);

  return (
    <article className="group relative h-full overflow-hidden rounded-2xl bg-paper shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover">
      <div className="relative aspect-[2/3] overflow-hidden bg-cream">
        {movie.poster_path ? (
          <Image
            src={posterUrl(movie.poster_path, "w500")}
            alt={`Poster for ${movie.title}`}
            fill
            preload={preloadPoster}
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

      {/* Sits above the stretched link so the star stays independently clickable. */}
      <FavoriteButton movie={movie} className="absolute right-2 top-2 z-20" />

      <Link
        href={href}
        aria-label={`View details for ${movie.title}`}
        className={STRETCHED_LINK}
      />
    </article>
  );
}
