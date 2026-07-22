import { describe, expect, it } from "vitest";

import { releaseYear } from "../format";

describe("releaseYear", () => {
  it("extracts the year from an ISO date", () => {
    expect(releaseYear("2014-11-05")).toBe("2014");
  });

  it("returns an em dash for an empty date", () => {
    expect(releaseYear("")).toBe("—");
  });
});
