import Link from "next/link";

import { movieQueryToParams, type MovieQuery } from "@/lib/constants";

/**
 * Previous / next pagination rendered server-side as plain links, so it works
 * without client JS and stays prefetchable. Each link preserves the current
 * filter/sort/view state and only changes the page.
 */
export default function PaginationControls({
  query,
  totalPages,
}: {
  query: MovieQuery;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;

  const hrefForPage = (page: number) => {
    const params = movieQueryToParams({ ...query, page });
    const qs = params.toString();
    return qs ? `/?${qs}` : "/";
  };

  const hasPrev = query.page > 1;
  const hasNext = query.page < totalPages;

  return (
    <nav
      className="mt-10 flex items-center justify-center gap-4"
      aria-label="Pagination"
    >
      <PageLink href={hrefForPage(query.page - 1)} disabled={!hasPrev}>
        ← Previous
      </PageLink>
      <span className="text-sm text-warm" aria-current="page">
        Page {query.page} of {totalPages}
      </span>
      <PageLink href={hrefForPage(query.page + 1)} disabled={!hasNext}>
        Next →
      </PageLink>
    </nav>
  );
}

function PageLink({
  href,
  disabled,
  children,
}: {
  href: string;
  disabled: boolean;
  children: React.ReactNode;
}) {
  const className =
    "rounded-full border border-ink/10 bg-paper px-4 py-2 text-sm font-semibold text-ink shadow-card transition-all";

  if (disabled) {
    return (
      <span
        aria-disabled
        className={`${className} pointer-events-none opacity-40`}
      >
        {children}
      </span>
    );
  }

  return (
    <Link
      href={href}
      scroll={false}
      className={`${className} hover:-translate-y-0.5 hover:shadow-card-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-lime`}
    >
      {children}
    </Link>
  );
}
