/**
 * Pulsing placeholder cards shown while the movie list streams in.
 * Mirrors MovieGrid's geometry so the swap doesn't shift layout.
 */
export default function SkeletonGrid({ count = 8 }: { count?: number }) {
  return (
    <ul
      aria-hidden
      className="grid animate-pulse grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4"
    >
      {Array.from({ length: count }, (_, i) => (
        <li key={i}>
          <div className="overflow-hidden rounded-2xl bg-paper shadow-card">
            <div className="aspect-[2/3] bg-ink/5" />
            <div className="flex flex-col gap-2.5 p-4">
              <div className="h-4 w-3/4 rounded bg-ink/10" />
              <div className="flex items-center justify-between">
                <div className="h-3 w-10 rounded bg-ink/5" />
                <div className="h-5 w-12 rounded-full bg-lime/40" />
              </div>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
