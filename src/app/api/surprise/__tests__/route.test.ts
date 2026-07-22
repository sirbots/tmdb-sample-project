import { afterEach, describe, expect, it, vi } from "vitest";

// Mock the server-only data layer so the route can be exercised in isolation.
vi.mock("@/lib/tmdb", () => {
  class TmdbError extends Error {
    constructor(
      public readonly status: number,
      message: string,
    ) {
      super(message);
      this.name = "TmdbError";
    }
  }
  return { surpriseMovie: vi.fn(), TmdbError };
});

import { surpriseMovie, TmdbError } from "@/lib/tmdb";
import { GET } from "../route";

const mockSurprise = vi.mocked(surpriseMovie);

const call = (seed = 123) =>
  GET(new Request(`http://localhost/api/surprise?seed=${seed}`));

afterEach(() => {
  vi.restoreAllMocks();
  mockSurprise.mockReset();
});

describe("GET /api/surprise", () => {
  it("returns the canonical slug of the picked movie", async () => {
    mockSurprise.mockResolvedValue({
      id: 157336,
      title: "Interstellar",
    } as Awaited<ReturnType<typeof surpriseMovie>>);

    const res = await call(123);
    expect(mockSurprise).toHaveBeenCalledWith(123);
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({ slug: "157336-interstellar" });
  });

  it("responds 404 when no movie can be picked", async () => {
    mockSurprise.mockResolvedValue(null);
    const res = await call();
    expect(res.status).toBe(404);
  });

  it("maps a TmdbError to its status and logs the failure", async () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    mockSurprise.mockRejectedValue(new TmdbError(502, "upstream down"));

    const res = await call();
    expect(res.status).toBe(502);
    expect(consoleError).toHaveBeenCalledOnce();
  });

  it("falls back to 500 for unexpected errors", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mockSurprise.mockRejectedValue(new Error("boom"));

    const res = await call();
    expect(res.status).toBe(500);
  });
});
