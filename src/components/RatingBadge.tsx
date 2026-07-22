/** Lime pill showing a movie's average vote, e.g. "★ 8.4". */
export default function RatingBadge({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-lime px-2.5 py-0.5 text-xs font-semibold text-ink">
      <span aria-hidden>★</span>
      <span aria-label={`Rated ${rating.toFixed(1)} out of 10`}>
        {rating.toFixed(1)}
      </span>
    </span>
  );
}
