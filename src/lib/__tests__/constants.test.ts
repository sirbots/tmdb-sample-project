import { describe, expect, it } from "vitest";

import { DEFAULT_SORT, parseMovieParams } from "../constants";

describe("parseMovieParams", () => {
  it("defaults to no genre, the default sort, and grid view", () => {
    expect(parseMovieParams({})).toEqual({
      genreId: undefined,
      sort: DEFAULT_SORT,
      view: "grid",
      favorites: false,
      hitsOnly: false,
      page: 1,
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

  it("only enables the hits filter for the exact value", () => {
    expect(parseMovieParams({ hits: "1" }).hitsOnly).toBe(true);
    expect(parseMovieParams({ hits: "yes" }).hitsOnly).toBe(false);
  });

  it("parses and clamps the page number", () => {
    expect(parseMovieParams({ page: "5" }).page).toBe(5);
    expect(parseMovieParams({ page: "0" }).page).toBe(1);
    expect(parseMovieParams({ page: "9999" }).page).toBe(500);
    expect(parseMovieParams({ page: "abc" }).page).toBe(1);
  });
});
