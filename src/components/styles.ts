/**
 * The card-covering "stretched link": an anchor that fills its positioned
 * parent so the whole card is clickable, while sibling controls (the favorite
 * star) stay above it. Shared by MovieCard and MovieListRow.
 */
export const STRETCHED_LINK =
  "absolute inset-0 z-10 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-lime";
