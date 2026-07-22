/** Presentation helpers shared across movie components. */

/** Extracts the four-digit release year, or an em dash when it's unknown. */
export function releaseYear(releaseDate: string): string {
  return releaseDate ? releaseDate.slice(0, 4) : "—";
}
