import { describe, expect, it } from "vitest";

import { DEFAULT_SORT, parseMovieParams } from "../constants";

describe("parseMovieParams", () => {
  it("defaults to no genre, the default sort, and grid view", () => {
    expect(parseMovieParams({})).toEqual({
      genreId: undefined,
      sort: DEFAULT_SORT,
      view: "grid",
      favorites: false,
    });
  });

  it("accepts a known genre id", () => {
    expect(parseMovieParams({ genre: "878" }).genreId).toBe(878);
  });

  it("drops unknown or malformed genre ids", () => {
    expect(parseMovieParams({ genre: "99999" }).genreId).toBeUndefined();
    expect(parseMovieParams({ genre: "sci-fi" }).genreId).toBeUndefined();
  });

  it("accepts whitelisted sort keys and rejects others", () => {
    expect(parseMovieParams({ sort: "newest" }).sort).toBe("newest");
    expect(parseMovieParams({ sort: "vote_average.desc" }).sort).toBe(
      DEFAULT_SORT,
    );
  });

  it("only enables list view for the exact value", () => {
    expect(parseMovieParams({ view: "list" }).view).toBe("list");
    expect(parseMovieParams({ view: "table" }).view).toBe("grid");
  });

  it("takes the first value when a param repeats", () => {
    expect(parseMovieParams({ genre: ["878", "27"] }).genreId).toBe(878);
  });
});
