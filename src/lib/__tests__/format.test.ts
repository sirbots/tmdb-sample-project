import { describe, expect, it } from "vitest";

import {
  countryNames,
  languageName,
  movieSlug,
  parseMovieId,
  releaseYear,
  slugify,
} from "../format";

describe("releaseYear", () => {
  it("extracts the year from an ISO date", () => {
    expect(releaseYear("2014-11-05")).toBe("2014");
  });

  it("returns an em dash for an empty date", () => {
    expect(releaseYear("")).toBe("—");
  });
});

describe("slugify", () => {
  it("lowercases and hyphenates", () => {
    expect(slugify("The Empire Strikes Back")).toBe(
      "the-empire-strikes-back",
    );
  });

  it("strips accents and punctuation", () => {
    expect(slugify("Amélie: a café story!")).toBe("amelie-a-cafe-story");
  });

  it("collapses repeated separators and trims edges", () => {
    expect(slugify("  Spider-Man / Into the  Verse  ")).toBe(
      "spider-man-into-the-verse",
    );
  });

  it("returns an empty string for non-slug-able text", () => {
    expect(slugify("寄生虫")).toBe("");
  });
});

describe("movieSlug", () => {
  it("joins the id and slugified title", () => {
    expect(movieSlug(157336, "Interstellar")).toBe("157336-interstellar");
  });

  it("falls back to the bare id when the title has no slug", () => {
    expect(movieSlug(496243, "寄生虫")).toBe("496243");
  });
});

describe("languageName", () => {
  it("maps an ISO code to a language name", () => {
    expect(languageName("en")).toBe("English");
  });

  it("falls back to the code for unknown values", () => {
    expect(languageName("zz")).toBe("zz");
  });
});

describe("countryNames", () => {
  it("maps ISO codes to country names", () => {
    expect(countryNames(["US"])).toBe("United States");
  });

  it("joins multiple countries", () => {
    expect(countryNames(["US", "GB"])).toBe("United States, United Kingdom");
  });
});

describe("parseMovieId", () => {
  it("reads the leading id from a full slug", () => {
    expect(parseMovieId("157336-interstellar")).toBe(157336);
  });

  it("reads a bare id", () => {
    expect(parseMovieId("157336")).toBe(157336);
  });

  it("rejects slugs that don't start with an id", () => {
    expect(parseMovieId("interstellar")).toBeNull();
    expect(parseMovieId("157336abc")).toBeNull();
  });
});
