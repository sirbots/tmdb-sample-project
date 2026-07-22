import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DEFAULT_SORT } from "@/lib/constants";
import { type MovieQuery } from "@/lib/query";
import PaginationControls from "../PaginationControls";

const query = (overrides: Partial<MovieQuery> = {}): MovieQuery => ({
  genreId: undefined,
  sort: DEFAULT_SORT,
  view: "grid",
  favorites: false,
  hitsOnly: false,
  page: 1,
  ...overrides,
});

describe("PaginationControls", () => {
  it("renders nothing when there is only one page", () => {
    const { container } = render(
      <PaginationControls query={query()} totalPages={1} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("shows the current page position", () => {
    render(<PaginationControls query={query({ page: 2 })} totalPages={5} />);
    expect(screen.getByText("Page 2 of 5")).toBeInTheDocument();
  });

  it("disables Previous on the first page", () => {
    render(<PaginationControls query={query({ page: 1 })} totalPages={5} />);
    expect(
      screen.queryByRole("link", { name: /previous/i }),
    ).not.toBeInTheDocument();
    expect(screen.getByText(/previous/i)).toHaveAttribute("aria-disabled");
  });

  it("disables Next on the last page", () => {
    render(<PaginationControls query={query({ page: 5 })} totalPages={5} />);
    expect(
      screen.queryByRole("link", { name: /next/i }),
    ).not.toBeInTheDocument();
    expect(screen.getByText(/next/i)).toHaveAttribute("aria-disabled");
  });

  it("preserves the current filters in the page links", () => {
    render(
      <PaginationControls query={query({ genreId: 878, page: 2 })} totalPages={5} />,
    );
    expect(screen.getByRole("link", { name: /previous/i })).toHaveAttribute(
      "href",
      "/?genre=878",
    );
    expect(screen.getByRole("link", { name: /next/i })).toHaveAttribute(
      "href",
      "/?genre=878&page=3",
    );
  });
});
