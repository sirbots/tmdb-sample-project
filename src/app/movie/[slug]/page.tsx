import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";

import FavoriteButton from "@/components/FavoriteButton";
import RatingBadge from "@/components/RatingBadge";
import {
  countryNames,
  languageName,
  movieSlug,
  parseMovieId,
  releaseYear,
} from "@/lib/format";
import { posterUrl } from "@/lib/image";
import { detailsToMovie } from "@/lib/mappers";
import { getMovie, TmdbError } from "@/lib/tmdb";
import type { MovieDetails } from "@/lib/tmdb.types";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * Resolves the [slug] segment to a movie. Only the leading id is load-bearing;
 * a malformed slug or a TMDB 404 maps to Next's notFound() (a real 404). Called
 * from both the page and generateMetadata — Next's data cache dedupes the fetch.
 *
 * Adult/softcore titles are treated as notFound() too: unlike the discover grid,
 * this page fetches a movie by id directly, so this is the only spot that keeps
 * a flagged title (and its data) from reaching the client via a direct URL.
 */
async function resolveMovie(slug: string): Promise<MovieDetails> {
  const id = parseMovieId(slug);
  if (id === null) notFound();
  try {
    const movie = await getMovie(id);
    if (movie.adult || movie.softcore) notFound();
    return movie;
  } catch (error) {
    if (error instanceof TmdbError && error.status === 404) notFound();
    throw error;
  }
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const movie = await resolveMovie(slug);

  // Dev logging - so I can see what the movie object looks like
  if (process.env.NODE_ENV === "development") {
    console.log("movie:", movie);
  }
  return {
    title: `${movie.title} — Now Showing`,
    description: movie.overview || undefined,
  };
}

export default async function MoviePage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const movie = await resolveMovie(slug);

  // The grid encodes its current filter state into ?back=… when linking here,
  // so "Back to the grid" can return to the exact filtered view (falling back
  // to the unfiltered home when arrived at directly).
  const back = (await searchParams).back;
  const backQuery = Array.isArray(back) ? back[0] : back;
  const backHref = backQuery ? `/?${backQuery}` : "/";

  // Normalize the URL: a bare id or a stale title tail redirects to the
  // canonical `{id}-{title}` slug. Permanent (308) since the id is the stable
  // key — better for SEO link equity.
  const canonical = movieSlug(movie.id, movie.title);
  if (slug !== canonical) permanentRedirect(`/movie/${canonical}`);

  const year = releaseYear(movie.release_date);
  const asMovie = detailsToMovie(movie);

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12 sm:py-16">
      <Link
        href={backHref}
        className="text-sm font-semibold text-warm transition-colors hover:text-ink"
      >
        ← Back to the grid
      </Link>

      <article className="mt-8 animate-fade-up overflow-hidden rounded-2xl bg-paper shadow-card">
        {movie.backdrop_path && (
          <div className="relative aspect-21/9 bg-cream">
            <Image
              src={posterUrl(movie.backdrop_path, "w780")}
              alt=""
              fill
              preload
              sizes="(max-width: 1024px) 100vw, 1024px"
              className="object-cover"
            />
          </div>
        )}

        <div className="flex flex-col gap-6 p-6 sm:flex-row sm:p-10">
          {movie.poster_path && (
            <div className="relative -mt-20  aspect-2/3 w-32 shrink-0 self-start overflow-hidden rounded-xl shadow-card sm:-mt-28 sm:w-44">
              <Image
                src={posterUrl(movie.poster_path, "w342")}
                alt={`Poster for ${movie.title}`}
                fill
                sizes="176px"
                className="object-cover"
              />
            </div>
          )}

          <div className="min-w-0">
            <div className="flex items-start justify-between gap-4">
              <h1 className="font-display text-3xl tracking-tight text-ink sm:text-5xl">
                {movie.title}
              </h1>
              <FavoriteButton movie={asMovie} className="shrink-0" />
            </div>
            {movie.tagline && (
              <p className="mt-2 font-display italic text-warm-dark">
                {movie.tagline}
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-warm">
              <RatingBadge rating={movie.vote_average} />
              <span>{year}</span>
              {movie.runtime > 0 && <span>{movie.runtime} min</span>}
              <span>{movie.vote_count.toLocaleString()} votes</span>
              {movie.original_language && (
                <span>{languageName(movie.original_language)}</span>
              )}
              {movie.origin_country.length > 0 && (
                <span>{countryNames(movie.origin_country)}</span>
              )}
            </div>

            {movie.genres.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2">
                {movie.genres.map((genre) => (
                  <li
                    key={genre.id}
                    className="rounded-full border border-ink/10 px-3 py-1 text-xs text-warm-dark"
                  >
                    {genre.name}
                  </li>
                ))}
              </ul>
            )}

            {movie.overview && (
              <p className="mt-6 max-w-2xl leading-relaxed text-warm-dark">
                {movie.overview}
              </p>
            )}
          </div>
        </div>
      </article>
    </main>
  );
}
