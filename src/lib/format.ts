/** Presentation helpers shared across movie components. */

/** Extracts the four-digit release year, or an em dash when it's unknown. */
export function releaseYear(releaseDate: string): string {
  return releaseDate ? releaseDate.slice(0, 4) : "—";
}

/**
 * Turns arbitrary text into a URL-safe slug: lowercased, accents stripped,
 * and every run of non-alphanumerics collapsed to a single hyphen.
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD") // separate accents from their base letters
    .replace(/[̀-ͯ]/g, "") // drop the separated accent marks
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Builds a movie detail slug of the form `{id}-{title}`, e.g.
 * `157336-interstellar`. The id leads so the route stays unique and parseable;
 * the title tail is cosmetic. Titles with no slug-able characters (e.g.
 * non-Latin scripts) fall back to the bare id.
 */
export function movieSlug(id: number, title: string): string {
  const tail = slugify(title);
  return tail ? `${id}-${tail}` : String(id);
}

/**
 * Builds the detail-page URL for a movie, optionally carrying a serialized home
 * query as `?back=…` so the detail page's "back" link can restore the exact
 * filtered grid the user came from.
 */
export function movieDetailHref(
  movie: { id: number; title: string },
  backParams?: string,
): string {
  const path = `/movie/${movieSlug(movie.id, movie.title)}`;
  return backParams ? `${path}?back=${encodeURIComponent(backParams)}` : path;
}

/**
 * Reads the leading movie id out of a detail slug. Returns null when the slug
 * doesn't start with a run of digits followed by a hyphen or the end, so
 * malformed URLs like `/movie/abc` map to a 404.
 */
export function parseMovieId(slug: string): number | null {
  const match = slug.match(/^(\d+)(?:-|$)/);
  return match ? Number(match[1]) : null;
}

/** Maps an ISO 639-1 code to an English language name, e.g. "en" -> "English". */
export function languageName(code: string): string {
  try {
    return new Intl.DisplayNames(["en"], { type: "language" }).of(code) ?? code;
  } catch {
    return code;
  }
}

/** Maps ISO 3166-1 codes to English country names, e.g. ["US"] -> "United States". */
export function countryNames(codes: string[]): string {
  try {
    const names = new Intl.DisplayNames(["en"], { type: "region" });
    return codes.map((code) => names.of(code) ?? code).join(", ");
  } catch {
    return codes.join(", ");
  }
}
