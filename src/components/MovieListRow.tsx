import Image from "next/image";
import Link from "next/link";

import { movieSlug, releaseYear } from "@/lib/format";
import { posterUrl } from "@/lib/image";
import type { TmdbMovie } from "@/lib/tmdb.types";
import RatingBadge from "./RatingBadge";

/** Horizontal row for the list layout: small poster, title, overview. */
export default function MovieListRow({ movie }: { movie: TmdbMovie }) {
  const year = releaseYear(movie.release_date);

  return (
    <Link
      href={`/movie/${movieSlug(movie.id, movie.title)}`}
      className="group block rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-lime"
    >
      <article className="flex gap-5 overflow-hidden rounded-2xl bg-paper p-4 shadow-card transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-card-hover">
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
        <div className="flex min-w-0 flex-col justify-center gap-1.5">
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
      </article>
    </Link>
  );
}
