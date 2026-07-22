import Image from "next/image";
import Link from "next/link";

import { movieDetailHref, releaseYear } from "@/lib/format";
import { posterUrl } from "@/lib/image";
import type { TmdbMovie } from "@/lib/tmdb.types";
import FavoriteButton from "./FavoriteButton";
import RatingBadge from "./RatingBadge";
import { STRETCHED_LINK } from "./styles";

/**
 * Horizontal row for the list layout: small poster, title, overview, and a
 * favorite star. Uses the same stretched-link pattern as MovieCard so the
 * whole row navigates while the star stays independently clickable.
 */
export default function MovieListRow({
  movie,
  backParams,
}: {
  movie: TmdbMovie;
  backParams?: string;
}) {
  const year = releaseYear(movie.release_date);
  const href = movieDetailHref(movie, backParams);

  return (
    <article className="group relative flex gap-5 overflow-hidden rounded-2xl bg-paper p-4 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card-hover">
      <div className="relative aspect-[2/3] w-20 shrink-0 overflow-hidden rounded-lg bg-cream sm:w-24">
        {movie.poster_path ? (
          <Image
            src={posterUrl(movie.poster_path, "w185")}
            alt={`Poster for ${movie.title}`}
            fill
            sizes="96px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs italic text-warm">
            No poster
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-col justify-center gap-1.5 pr-12">
        <h2 className="font-display text-xl leading-snug text-ink">
          {movie.title}
        </h2>
        <div className="flex items-center gap-3 text-sm text-warm">
          <span>{year}</span>
          <RatingBadge rating={movie.vote_average} />
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-warm-dark">
          {movie.overview}
        </p>
      </div>

      <FavoriteButton
        movie={movie}
        className="absolute right-3 top-3 z-20"
      />

      <Link
        href={href}
        aria-label={`View details for ${movie.title}`}
        className={STRETCHED_LINK}
      />
    </article>
  );
}
