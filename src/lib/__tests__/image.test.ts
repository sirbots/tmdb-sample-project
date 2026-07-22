import { describe, expect, it } from "vitest";

import { posterUrl } from "../image";

describe("posterUrl", () => {
  it("builds a CDN url at the default size", () => {
    expect(posterUrl("/abc.jpg")).toBe(
      "https://image.tmdb.org/t/p/w500/abc.jpg",
    );
  });

  it("honors an explicit size", () => {
    expect(posterUrl("/abc.jpg", "w780")).toBe(
      "https://image.tmdb.org/t/p/w780/abc.jpg",
    );
  });
});
