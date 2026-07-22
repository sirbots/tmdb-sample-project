import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// tmdb.ts imports "server-only", whose real module throws outside an RSC
// environment. Stub it so the unit under test can be imported here.
vi.mock("server-only", () => ({}));

import { discoverMovies, getMovie, surpriseMovie, TmdbError } from "../tmdb";

const okResponse = (body: unknown): Response =>
  ({
    ok: true,
    status: 200,
    json: async () => body,
  }) as Response;

const errorResponse = (status: number, body = "nope"): Response =>
  ({
    ok: false,
    status,
    text: async () => body,
  }) as Response;

describe("tmdb data layer", () => {
  beforeEach(() => {
    vi.stubEnv("TMDB_API_KEY", "test-key");
    vi.stubEnv("TMDB_BASE_URL", "https://api.example.test/3");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("builds the discover request with filter, sort, and quality floor", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(okResponse({ results: [] }));

    await discoverMovies({
      genreId: 878,
      sort: "newest",
      view: "grid",
      favorites: false,
    });

    const url = new URL(fetchMock.mock.calls[0][0] as URL);
    expect(url.pathname).toBe("/3/discover/movie");
    expect(url.searchParams.get("with_genres")).toBe("878");
    expect(url.searchParams.get("sort_by")).toBe("primary_release_date.desc");
    expect(url.searchParams.get("vote_count.gte")).toBe("200");
    expect(url.searchParams.get("api_key")).toBe("test-key");
    expect(url.searchParams.get("page")).toBe("1");
  });

  it("omits with_genres when no genre is selected", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(okResponse({ results: [] }));

    await discoverMovies({ sort: "rating", view: "grid", favorites: false });

    const url = new URL(fetchMock.mock.calls[0][0] as URL);
    expect(url.searchParams.has("with_genres")).toBe(false);
  });

  it("logs and throws a typed error carrying the upstream status", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(errorResponse(401));
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    await expect(
      discoverMovies({ sort: "rating", view: "grid", favorites: false }),
    ).rejects.toMatchObject({ status: 401 });
    expect(consoleError).toHaveBeenCalledOnce();
  });

  it("maps a TMDB 404 to a TmdbError(404) for getMovie", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(errorResponse(404));
    vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(getMovie(999999999)).rejects.toBeInstanceOf(TmdbError);
    await expect(getMovie(999999999)).rejects.toHaveProperty("status", 404);
  });

  it("fails fast with a 500 when the API key is missing", async () => {
    vi.stubEnv("TMDB_API_KEY", "");
    const fetchMock = vi.spyOn(globalThis, "fetch");
    vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(
      discoverMovies({ sort: "rating", view: "grid", favorites: false }),
    ).rejects.toMatchObject({ status: 500 });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("surpriseMovie requests only movies rated >= 7 and returns one", async () => {
    const results = [
      { id: 1, title: "One", vote_average: 7.2 },
      { id: 2, title: "Two", vote_average: 8.1 },
      { id: 3, title: "Three", vote_average: 9.0 },
    ];
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(okResponse({ results }));

    const movie = await surpriseMovie(1234567890);

    const url = new URL(fetchMock.mock.calls[0][0] as URL);
    expect(url.searchParams.get("vote_average.gte")).toBe("7");
    expect(results).toContainEqual(movie);
  });

  it("surpriseMovie is deterministic for a given seed", async () => {
    const results = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      title: `Movie ${i}`,
      vote_average: 7 + i / 20,
    }));
    vi.spyOn(globalThis, "fetch").mockResolvedValue(okResponse({ results }));

    const first = await surpriseMovie(42);
    const second = await surpriseMovie(42);
    expect(first).toEqual(second);
  });
});
