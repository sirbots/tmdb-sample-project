import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { TmdbMovie } from "@/lib/tmdb.types";
import MovieListRow from "../MovieListRow";

const baseMovie: TmdbMovie = {
  id: 7,
  title: "Se7en",
  overview: "Two detectives hunt a serial killer.",
  poster_path: "/seven.jpg",
  backdrop_path: null,
  release_date: "1995-09-22",
  vote_average: 8.3,
  vote_count: 20000,
  genre_ids: [80],
  popularity: 55,
  adult: false,
  softcore: false,
};

describe("MovieListRow", () => {
  it("shows title, year, rating, overview, and a linked poster", () => {
    render(<MovieListRow movie={baseMovie} />);

    expect(screen.getByText("Se7en")).toBeInTheDocument();
    expect(screen.getByText("1995")).toBeInTheDocument();
    expect(screen.getByText("8.3")).toBeInTheDocument();
    expect(
      screen.getByText("Two detectives hunt a serial killer."),
    ).toBeInTheDocument();
    expect(screen.getByAltText("Poster for Se7en")).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "/movie/7-se7en",
    );
  });

  it("shows a fallback when there is no poster", () => {
    render(<MovieListRow movie={{ ...baseMovie, poster_path: null }} />);
    expect(screen.getByText("No poster")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});
