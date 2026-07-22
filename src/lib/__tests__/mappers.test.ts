import { describe, expect, it } from "vitest";

import { detailsToMovie } from "../mappers";
import type { MovieDetails } from "../tmdb.types";

const details: MovieDetails = {
  id: 157336,
  title: "Interstellar",
  tagline: "Mankind was born on Earth.",
  overview: "A team travels through a wormhole.",
  poster_path: "/poster.jpg",
  backdrop_path: "/backdrop.jpg",
  release_date: "2014-11-05",
  runtime: 169,
  vote_average: 8.4,
  vote_count: 40000,
  genres: [
    { id: 12, name: "Adventure" },
    { id: 18, name: "Drama" },
  ],
  adult: false,
  softcore: false,
  revenue: 700_000_000,
  original_language: "en",
  origin_country: ["US"],
};

describe("detailsToMovie", () => {
  it("flattens genres to ids and copies the shared fields", () => {
    const movie = detailsToMovie(details);
    expect(movie.id).toBe(157336);
    expect(movie.title).toBe("Interstellar");
    expect(movie.genre_ids).toEqual([12, 18]);
    expect(movie.vote_average).toBe(8.4);
    expect(movie.adult).toBe(false);
    expect(movie.softcore).toBe(false);
  });

  it("zeroes popularity, which the detail endpoint doesn't provide", () => {
    expect(detailsToMovie(details).popularity).toBe(0);
  });
});
