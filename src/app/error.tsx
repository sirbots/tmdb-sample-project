"use client";

import { useEffect } from "react";

/**
 * Error boundary for the app. Server-side failures (e.g. TMDB unreachable)
 * are logged in detail on the server by lib/tmdb.ts; here we log for
 * client-side debugging and show a themed, recoverable message.
 */
export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[app] render error:", error);
  }, [error]);

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-warm">
        Something went wrong
      </p>
      <h1 className="mt-3 font-display text-4xl tracking-tight text-ink sm:text-5xl">
        The reel <em>snapped.</em>
      </h1>
      <p className="mt-4 max-w-md text-warm-dark">
        We couldn&apos;t load movies right now. This is usually temporary —
        give it another try.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 cursor-pointer rounded-full bg-lime px-6 py-3 text-sm font-semibold text-ink shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
      >
        Try again
      </button>
    </main>
  );
}
