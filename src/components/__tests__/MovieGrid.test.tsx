import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { TmdbMovie } from "@/lib/tmdb.types";
import MovieGrid from "../MovieGrid";

const movie = (overrides: Partial<TmdbMovie> = {}): TmdbMovie => ({
  id: 1,
  title: "First",
  overview: "The first movie overview.",
  poster_path: "/first.jpg",
  backdrop_path: null,
  release_date: "2020-01-01",
  vote_average: 7.5,
  vote_count: 1000,
  genre_ids: [],
  popularity: 1,
  adult: false,
  softcore: false,
  ...overrides,
});

const movies = [
  movie(),
  movie({
    id: 2,
    title: "Second",
    overview: "The second movie overview.",
  }),
];

describe("MovieGrid", () => {
  it("renders one linked card per movie in grid view", () => {
    render(<MovieGrid movies={movies} view="grid" />);
    expect(screen.getAllByRole("link")).toHaveLength(2);
    expect(screen.getByText("First")).toBeInTheDocument();
    expect(screen.getByText("Second")).toBeInTheDocument();
    // Grid cards don't show the overview — that's the list row's job.
    expect(
      screen.queryByText("The first movie overview."),
    ).not.toBeInTheDocument();
  });

  it("renders overview-bearing rows in list view", () => {
    render(<MovieGrid movies={movies} view="list" />);
    expect(
      screen.getByText("The first movie overview."),
    ).toBeInTheDocument();
  });
});
