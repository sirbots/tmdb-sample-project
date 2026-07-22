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
      hitsOnly: false,
      page: 1,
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

    await discoverMovies({
      sort: "rating",
      view: "grid",
      favorites: false,
      hitsOnly: false,
      page: 1,
    });

    const url = new URL(fetchMock.mock.calls[0][0] as URL);
    expect(url.searchParams.has("with_genres")).toBe(false);
  });

  it("logs and throws a typed error carrying the upstream status", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(errorResponse(401));
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    await expect(
      discoverMovies({
      sort: "rating",
      view: "grid",
      favorites: false,
      hitsOnly: false,
      page: 1,
    }),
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
      discoverMovies({
      sort: "rating",
      view: "grid",
      favorites: false,
      hitsOnly: false,
      page: 1,
    }),
    ).rejects.toMatchObject({ status: 500 });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("surpriseMovie requests only movies rated >= 7 and returns one", async () => {
    const results = [
      { id: 1, title: "One", vote_average: 7.2, adult: false, softcore: false },
      { id: 2, title: "Two", vote_average: 8.1, adult: false, softcore: false },
      { id: 3, title: "Three", vote_average: 9, adult: false, softcore: false },
    ];
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(okResponse({ results }));

    const movie = await surpriseMovie(1234567890);

    const url = new URL(fetchMock.mock.calls[0][0] as URL);
    expect(url.searchParams.get("vote_average.gte")).toBe("7");
    expect(results).toContainEqual(movie);
  });

  it("surpriseMovie skips softcore/adult candidates", async () => {
    const results = [
      { id: 1, title: "Clean", vote_average: 8, adult: false, softcore: false },
      { id: 2, title: "Nope", vote_average: 9, adult: false, softcore: true },
    ];
    vi.spyOn(globalThis, "fetch").mockResolvedValue(okResponse({ results }));

    // Every seed must resolve to the one non-softcore candidate.
    for (const seed of [1, 2, 3, 100, 12345]) {
      const movie = await surpriseMovie(seed);
      expect(movie?.id).toBe(1);
    }
  });

  it("discoverMovies drops adult and softcore results", async () => {
    const results = [
      { id: 1, title: "Clean", adult: false, softcore: false },
      { id: 2, title: "Adult", adult: true, softcore: false },
      { id: 3, title: "Softcore", adult: false, softcore: true },
    ];
    vi.spyOn(globalThis, "fetch").mockResolvedValue(okResponse({ results }));

    const data = await discoverMovies({
      sort: "rating",
      view: "grid",
      favorites: false,
      hitsOnly: false,
      page: 3,
    });

    expect(data.results.map((m) => m.id)).toEqual([1]);
  });

  it("discoverMovies passes the requested page", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(okResponse({ results: [] }));

    await discoverMovies({
      sort: "rating",
      view: "grid",
      favorites: false,
      hitsOnly: false,
      page: 4,
    });

    const url = new URL(fetchMock.mock.calls[0][0] as URL);
    expect(url.searchParams.get("page")).toBe("4");
  });

  it("hitsOnly enriches with revenue and keeps only box-office hits", async () => {
    const discover = okResponse({
      page: 1,
      total_pages: 1,
      total_results: 2,
      results: [
        { id: 10, title: "Blockbuster", adult: false, softcore: false },
        { id: 11, title: "Flop", adult: false, softcore: false },
      ],
    });
    const details: Record<number, unknown> = {
      10: { id: 10, revenue: 500_000_000 },
      11: { id: 11, revenue: 1_000_000 },
    };
    vi.spyOn(globalThis, "fetch").mockImplementation((input) => {
      const url = new URL(input as URL);
      if (url.pathname.startsWith("/3/movie/")) {
        const id = Number(url.pathname.split("/").pop());
        return Promise.resolve(okResponse(details[id]));
      }
      return Promise.resolve(discover);
    });

    const data = await discoverMovies({
      sort: "rating",
      view: "grid",
      favorites: false,
      hitsOnly: true,
      page: 1,
    });

    expect(data.results.map((m) => m.id)).toEqual([10]);
    expect(data.results[0].revenue).toBe(500_000_000);
  });

  it("hitsOnly over-fetches TMDB pages to fill a full UI page", async () => {
    // Each TMDB page yields 10 movies, but only the even-id half are hits — so
    // one TMDB page can't fill a 20-movie UI page. discoverMovies should walk
    // multiple pages and slice out exactly PAGE_SIZE (20) hits.
    const PER_TMDB_PAGE = 10;
    const TOTAL_TMDB_PAGES = 20;
    vi.spyOn(globalThis, "fetch").mockImplementation((input) => {
      const url = new URL(input as URL);
      if (url.pathname.startsWith("/3/movie/")) {
        const id = Number(url.pathname.split("/").pop());
        // Even ids are hits (high revenue), odd ids are flops.
        return Promise.resolve(
          okResponse({ id, revenue: id % 2 === 0 ? 500_000_000 : 1_000 }),
        );
      }
      const page = Number(url.searchParams.get("page"));
      const results = Array.from({ length: PER_TMDB_PAGE }, (_, i) => {
        const id = (page - 1) * PER_TMDB_PAGE + i;
        return { id, title: `Movie ${id}`, adult: false, softcore: false };
      });
      return Promise.resolve(
        okResponse({
          page,
          total_pages: TOTAL_TMDB_PAGES,
          total_results: PER_TMDB_PAGE * TOTAL_TMDB_PAGES,
          results,
        }),
      );
    });

    const data = await discoverMovies({
      sort: "rating",
      view: "grid",
      favorites: false,
      hitsOnly: true,
      page: 1,
    });

    expect(data.results).toHaveLength(20);
    expect(data.results.every((m) => m.id % 2 === 0)).toBe(true);
  });

  it("surpriseMovie is deterministic for a given seed", async () => {
    const results = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      title: `Movie ${i}`,
      vote_average: 7 + i / 20,
      adult: false,
      softcore: false,
    }));
    vi.spyOn(globalThis, "fetch").mockResolvedValue(okResponse({ results }));

    const first = await surpriseMovie(42);
    const second = await surpriseMovie(42);
    expect(first).toEqual(second);
  });
});
