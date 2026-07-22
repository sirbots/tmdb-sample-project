import Link from "next/link";

/** 404 page — reached via notFound() for unknown movie ids or bad URLs. */
export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-warm">
        404
      </p>
      <h1 className="mt-3 font-display text-4xl tracking-tight text-ink sm:text-5xl">
        Not <em>showing.</em>
      </h1>
      <p className="mt-4 max-w-md text-warm-dark">
        We couldn&apos;t find that page — the movie may not exist, or the link
        is off.
      </p>
      <Link
        href="/"
        className="mt-8 rounded-full bg-lime px-6 py-3 text-sm font-semibold text-ink shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
      >
        Back to the grid
      </Link>
    </main>
  );
}
