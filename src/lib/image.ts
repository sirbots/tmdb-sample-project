const IMAGE_BASE = "https://image.tmdb.org/t/p";

export type PosterSize = "w185" | "w342" | "w500" | "w780" | "original";

/** Builds a TMDB image CDN URL from an API-supplied path like "/abc123.jpg". */
export function posterUrl(path: string, size: PosterSize = "w500"): string {
  return `${IMAGE_BASE}/${size}${path}`;
}
