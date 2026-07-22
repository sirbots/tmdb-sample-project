import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { TmdbMovie } from "@/lib/tmdb.types";
import MovieCard from "../MovieCard";

const baseMovie: TmdbMovie = {
  id: 42,
  title: "Interstellar",
  overview: "A team travels through a wormhole.",
  poster_path: "/poster.jpg",
  backdrop_path: "/backdrop.jpg",
  release_date: "2014-11-05",
  vote_average: 8.4,
  vote_count: 40000,
  genre_ids: [878],
  popularity: 123,
  adult: false,
  softcore: false,
};

describe("MovieCard", () => {
  it("shows title, release year, rating, and a poster with descriptive alt", () => {
    render(<MovieCard movie={baseMovie} />);

    expect(screen.getByText("Interstellar")).toBeInTheDocument();
    expect(screen.getByText("2014")).toBeInTheDocument();
    expect(screen.getByText("8.4")).toBeInTheDocument();
    expect(
      screen.getByAltText("Poster for Interstellar"),
    ).toBeInTheDocument();
  });

  it("links to the movie's detail page using an id-led slug", () => {
    render(<MovieCard movie={baseMovie} />);
    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "/movie/42-interstellar",
    );
  });

  it("carries the home query into the detail link as a back param", () => {
    render(<MovieCard movie={baseMovie} backParams="genre=878" />);
    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "/movie/42-interstellar?back=genre%3D878",
    );
  });

  it("falls back to a dash when the release date is missing", () => {
    render(<MovieCard movie={{ ...baseMovie, release_date: "" }} />);
    expect(screen.getByText("—")).toBeInTheDocument();
  });

  it("renders the title as a poster stand-in when there is no image", () => {
    render(<MovieCard movie={{ ...baseMovie, poster_path: null }} />);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getAllByText("Interstellar").length).toBeGreaterThan(0);
  });
});
