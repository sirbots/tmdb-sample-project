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
 * Reads the leading movie id out of a detail slug. Returns null when the slug
 * doesn't start with a run of digits followed by a hyphen or the end, so
 * malformed URLs like `/movie/abc` map to a 404.
 */
export function parseMovieId(slug: string): number | null {
  const match = slug.match(/^(\d+)(?:-|$)/);
  return match ? Number(match[1]) : null;
}
