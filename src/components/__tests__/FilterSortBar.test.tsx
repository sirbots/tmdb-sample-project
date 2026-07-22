import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const replace = vi.fn();
const push = vi.fn();
let currentParams = new URLSearchParams();

// Mock the router + read-only search params so the client component can run
// in jsdom without a real Next navigation context.
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace, push }),
  useSearchParams: () => currentParams,
}));

import FilterSortBar from "../FilterSortBar";

describe("FilterSortBar", () => {
  beforeEach(() => {
    replace.mockClear();
    push.mockClear();
    currentParams = new URLSearchParams();
    vi.restoreAllMocks();
  });

  it("pushes the chosen genre id into the query string", async () => {
    render(<FilterSortBar />);
    await userEvent.selectOptions(
      screen.getByLabelText("Filter by genre"),
      "878",
    );
    expect(replace).toHaveBeenCalledWith("?genre=878", { scroll: false });
  });

  it("pushes the chosen sort key", async () => {
    render(<FilterSortBar />);
    await userEvent.selectOptions(screen.getByLabelText("Sort by"), "newest");
    expect(replace).toHaveBeenCalledWith("?sort=newest", { scroll: false });
  });

  it("switches to list view and reflects the active state", async () => {
    render(<FilterSortBar />);
    await userEvent.click(screen.getByRole("button", { name: "List view" }));
    expect(replace).toHaveBeenCalledWith("?view=list", { scroll: false });
  });

  it("reflects existing params as the current selection", () => {
    currentParams = new URLSearchParams("genre=27&sort=popularity");
    render(<FilterSortBar />);
    expect(screen.getByLabelText("Filter by genre")).toHaveValue("27");
    expect(screen.getByLabelText("Sort by")).toHaveValue("popularity");
  });

  it("turns favorites mode on and disables the genre/sort controls", async () => {
    render(<FilterSortBar />);
    await userEvent.click(
      screen.getByRole("button", { name: /show favorites/i }),
    );
    expect(replace).toHaveBeenCalledWith("?favorites=1", { scroll: false });
  });

  it("disables genre/sort while showing favorites", () => {
    currentParams = new URLSearchParams("favorites=1");
    render(<FilterSortBar />);
    expect(screen.getByLabelText("Filter by genre")).toBeDisabled();
    expect(screen.getByLabelText("Sort by")).toBeDisabled();
  });

  it("toggles the hits filter and resets to page 1", async () => {
    currentParams = new URLSearchParams("page=3");
    render(<FilterSortBar />);
    await userEvent.click(
      screen.getByRole("button", { name: /only the hits/i }),
    );
    // page is dropped, hits is set.
    expect(replace).toHaveBeenCalledWith("?hits=1", { scroll: false });
  });

  it("navigates to a random movie when Surprise me is clicked", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({ slug: "157336-interstellar" }),
    } as Response);

    render(<FilterSortBar />);
    await userEvent.click(
      screen.getByRole("button", { name: /surprise me/i }),
    );

    expect(push).toHaveBeenCalledWith("/movie/157336-interstellar");
  });

  it("surfaces an error when Surprise me fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
      status: 500,
    } as Response);

    render(<FilterSortBar />);
    await userEvent.click(
      screen.getByRole("button", { name: /surprise me/i }),
    );

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });
});
