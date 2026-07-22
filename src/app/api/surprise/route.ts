import { movieSlug } from "@/lib/format";
import { surpriseMovie, TmdbError } from "@/lib/tmdb";

/**
 * GET /api/surprise?seed={timestamp}
 *
 * Returns the slug of a random highly-rated movie. This lives in a route
 * handler (not a client fetch) because picking the movie requires calling
 * TMDB with the server-only API key. GET route handlers are uncached by
 * default in Next 16, so each click gets a fresh pick; the `seed` (the click
 * timestamp) also drives the randomness and busts any intermediate cache.
 */
export async function GET(request: Request) {
  const seedParam = new URL(request.url).searchParams.get("seed");
  const seed = Number(seedParam) || Date.now();

  try {
    const movie = await surpriseMovie(seed);
    if (!movie) {
      return Response.json({ error: "No movie found" }, { status: 404 });
    }
    return Response.json({ slug: movieSlug(movie.id, movie.title) });
  } catch (error) {
    const status = error instanceof TmdbError ? error.status : 500;
    console.error("[api/surprise] failed:", error);
    return Response.json({ error: "Could not pick a movie" }, { status });
  }
}
