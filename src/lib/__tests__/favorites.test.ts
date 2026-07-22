import { beforeEach, describe, expect, it } from "vitest";

import {
  clearFavorites,
  getFavorites,
  isFavorite,
  toggleFavorite,
} from "../favorites";
import type { TmdbMovie } from "../tmdb.types";

const movie = (id: number, title: string): TmdbMovie => ({
  id,
  title,
  overview: "",
  poster_path: null,
  backdrop_path: null,
  release_date: "2020-01-01",
  vote_average: 7.5,
  vote_count: 1000,
  genre_ids: [],
  popularity: 1,
  adult: false,
  softcore: false,
});

describe("favorites store", () => {
  beforeEach(() => {
    clearFavorites();
  });

  it("starts empty", () => {
    expect(getFavorites()).toEqual([]);
    expect(isFavorite(1)).toBe(false);
  });

  it("adds a movie and reports it as favorited", () => {
    toggleFavorite(movie(1, "Alpha"));
    expect(isFavorite(1)).toBe(true);
    expect(getFavorites()).toHaveLength(1);
  });

  it("removes a movie on the second toggle", () => {
    const alpha = movie(1, "Alpha");
    toggleFavorite(alpha);
    toggleFavorite(alpha);
    expect(isFavorite(1)).toBe(false);
    expect(getFavorites()).toEqual([]);
  });

  it("prepends newly added movies", () => {
    toggleFavorite(movie(1, "Alpha"));
    toggleFavorite(movie(2, "Beta"));
    expect(getFavorites().map((m) => m.id)).toEqual([2, 1]);
  });

  it("persists to localStorage", () => {
    toggleFavorite(movie(42, "Answer"));
    const raw = window.localStorage.getItem("nowshowing:favorites");
    expect(raw).toContain("42");
  });
});
