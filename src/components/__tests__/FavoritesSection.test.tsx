import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { clearFavorites, toggleFavorite } from "@/lib/favorites";
import type { TmdbMovie } from "@/lib/tmdb.types";
import FavoritesSection from "../FavoritesSection";

const movie: TmdbMovie = {
  id: 99,
  title: "Saved Movie",
  overview: "A starred favorite.",
  poster_path: "/fav.jpg",
  backdrop_path: null,
  release_date: "2010-07-16",
  vote_average: 8.8,
  vote_count: 30000,
  genre_ids: [],
  popularity: 10,
  adult: false,
  softcore: false,
};

afterEach(() => {
  clearFavorites();
});

describe("FavoritesSection", () => {
  it("prompts the user when nothing has been favorited", () => {
    render(<FavoritesSection view="grid" />);
    expect(screen.getByText(/add it to/i)).toBeInTheDocument();
    expect(screen.queryByText("Saved Movie")).not.toBeInTheDocument();
  });

  it("renders the favorited movies once some are starred", () => {
    toggleFavorite(movie);
    render(<FavoritesSection view="grid" />);
    expect(screen.getByText("Saved Movie")).toBeInTheDocument();
  });
});
