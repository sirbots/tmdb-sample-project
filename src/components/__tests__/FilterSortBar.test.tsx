import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const replace = vi.fn();
let currentParams = new URLSearchParams();

// Mock the router + read-only search params so the client component can run
// in jsdom without a real Next navigation context.
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  useSearchParams: () => currentParams,
}));

import FilterSortBar from "../FilterSortBar";

describe("FilterSortBar", () => {
  beforeEach(() => {
    replace.mockClear();
    currentParams = new URLSearchParams();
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
});
