import { describe, expect, it } from "vitest";

import { DEFAULT_SORT } from "../constants";
import {
  movieQueryToParams,
  movieResultKey,
  parseMovieParams,
  type MovieQuery,
} from "../query";

const defaultQuery: MovieQuery = {
  genreId: undefined,
  sort: DEFAULT_SORT,
  view: "grid",
  favorites: false,
  hitsOnly: false,
  page: 1,
};

describe("parseMovieParams", () => {
  it("defaults to no genre, the default sort, and grid view", () => {
    expect(parseMovieParams({})).toEqual(defaultQuery);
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

describe("movieQueryToParams", () => {
  it("omits every default so a pristine query serializes to nothing", () => {
    expect(movieQueryToParams(defaultQuery).toString()).toBe("");
  });

  it("serializes only the non-default values", () => {
    const params = movieQueryToParams({
      ...defaultQuery,
      genreId: 878,
      sort: "newest",
      view: "list",
      favorites: true,
      hitsOnly: true,
      page: 3,
    });
    expect(params.get("genre")).toBe("878");
    expect(params.get("sort")).toBe("newest");
    expect(params.get("view")).toBe("list");
    expect(params.get("favorites")).toBe("1");
    expect(params.get("hits")).toBe("1");
    expect(params.get("page")).toBe("3");
  });

  it("round-trips back to the same query via parseMovieParams", () => {
    const query: MovieQuery = {
      ...defaultQuery,
      genreId: 27,
      sort: "popularity",
      view: "list",
      hitsOnly: true,
      page: 4,
    };
    const roundTripped = parseMovieParams(
      Object.fromEntries(movieQueryToParams(query)),
    );
    expect(roundTripped).toEqual(query);
  });
});

describe("movieResultKey", () => {
  it("ignores the layout-only view so a grid/list toggle keeps the same key", () => {
    const grid = movieResultKey({ ...defaultQuery, genreId: 878, page: 2 });
    const list = movieResultKey({
      ...defaultQuery,
      genreId: 878,
      page: 2,
      view: "list",
    });
    expect(grid).toBe(list);
  });

  it("changes when the fetched result set changes", () => {
    const base = movieResultKey(defaultQuery);
    expect(movieResultKey({ ...defaultQuery, page: 2 })).not.toBe(base);
    expect(movieResultKey({ ...defaultQuery, genreId: 878 })).not.toBe(base);
    expect(movieResultKey({ ...defaultQuery, hitsOnly: true })).not.toBe(base);
  });
});
