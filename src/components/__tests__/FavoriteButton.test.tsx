import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { clearFavorites, isFavorite } from "@/lib/favorites";
import type { TmdbMovie } from "@/lib/tmdb.types";
import FavoriteButton from "../FavoriteButton";

const movie: TmdbMovie = {
  id: 7,
  title: "Se7en",
  overview: "",
  poster_path: null,
  backdrop_path: null,
  release_date: "1995-09-22",
  vote_average: 8.4,
  vote_count: 20000,
  genre_ids: [],
  popularity: 1,
  adult: false,
  softcore: false,
};

describe("FavoriteButton", () => {
  beforeEach(() => {
    clearFavorites();
  });

  it("starts unpressed with an 'add' label", () => {
    render(<FavoriteButton movie={movie} />);
    const button = screen.getByRole("button");
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(button).toHaveAccessibleName(/add se7en to favorites/i);
  });

  it("toggles the favorite and updates its pressed state on click", async () => {
    render(<FavoriteButton movie={movie} />);
    const button = screen.getByRole("button");

    await userEvent.click(button);
    expect(isFavorite(7)).toBe(true);
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(button).toHaveAccessibleName(/remove se7en from favorites/i);

    await userEvent.click(button);
    expect(isFavorite(7)).toBe(false);
    expect(button).toHaveAttribute("aria-pressed", "false");
  });
});
