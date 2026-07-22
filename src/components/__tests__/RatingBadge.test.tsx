import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import RatingBadge from "../RatingBadge";

describe("RatingBadge", () => {
  it("formats the rating to one decimal place", () => {
    render(<RatingBadge rating={8} />);
    expect(screen.getByText("8.0")).toBeInTheDocument();
  });

  it("rounds to one decimal and exposes an accessible label", () => {
    render(<RatingBadge rating={7.26} />);
    expect(
      screen.getByLabelText("Rated 7.3 out of 10"),
    ).toBeInTheDocument();
  });
});
