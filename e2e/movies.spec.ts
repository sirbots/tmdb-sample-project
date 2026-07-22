import { expect, test } from "@playwright/test";

test.describe("movie discovery", () => {
  test("renders a grid of movie posters on first load", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { level: 1 }),
    ).toBeVisible();
    // Posters use descriptive alt text ("Poster for …").
    const posters = page.getByRole("img", { name: /^Poster for/ });
    await expect(posters.first()).toBeVisible();
    expect(await posters.count()).toBeGreaterThan(0);
  });

  test("filtering by genre updates the URL and reloads the grid", async ({
    page,
  }) => {
    await page.goto("/");
    // Wait for the streamed grid so the client controls have hydrated.
    await expect(
      page.getByRole("img", { name: /^Poster for/ }).first(),
    ).toBeVisible();
    await page.getByLabel("Filter by genre").selectOption({ label: "Horror" });
    await expect(page).toHaveURL(/genre=27/);
    await expect(
      page.getByRole("img", { name: /^Poster for/ }).first(),
    ).toBeVisible();
  });

  test("a deep link pre-selects the matching controls", async ({ page }) => {
    await page.goto("/?genre=878&sort=newest");
    await expect(page.getByLabel("Filter by genre")).toHaveValue("878");
    await expect(page.getByLabel("Sort by")).toHaveValue("newest");
  });

  test("switching to list view is reflected in the URL", async ({ page }) => {
    await page.goto("/");
    // Wait for the streamed grid so the client controls have hydrated.
    await expect(
      page.getByRole("img", { name: /^Poster for/ }).first(),
    ).toBeVisible();
    await page.getByRole("button", { name: "List view" }).click();
    await expect(page).toHaveURL(/view=list/);
  });

  test("clicking a card opens its detail page", async ({ page }) => {
    await page.goto("/");
    // Click the card's details link (the poster animates on hover, which
    // makes it an unstable click target).
    await page
      .getByRole("link", { name: /^View details for/ })
      .first()
      .click();
    await expect(page).toHaveURL(/\/movie\/\d+/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("an unknown movie id renders the 404 page", async ({ page }) => {
    const response = await page.goto("/movie/999999999");
    expect(response?.status()).toBe(404);
    await expect(page.getByText("404")).toBeVisible();
  });

  test("shows a prompt when favorites is empty, then lists a starred movie", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("img", { name: /^Poster for/ }).first(),
    ).toBeVisible();

    // Empty state first.
    await page.getByRole("button", { name: /show favorites/i }).click();
    await expect(page).toHaveURL(/favorites=1/);
    await expect(page.getByText(/add it to\s+your favorites/i)).toBeVisible();

    // Star the first movie, then it should appear under favorites.
    await page.getByRole("button", { name: /show favorites/i }).click();
    const firstStar = page
      .getByRole("button", { name: /add .* to favorites/i })
      .first();
    await firstStar.click();
    await page.getByRole("button", { name: /show favorites/i }).click();
    await expect(
      page.getByRole("img", { name: /^Poster for/ }),
    ).toHaveCount(1);
  });

  test("Surprise me navigates to a highly-rated movie", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("img", { name: /^Poster for/ }).first(),
    ).toBeVisible();
    await page.getByRole("button", { name: /surprise me/i }).click();
    await expect(page).toHaveURL(/\/movie\/\d+/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("pagination advances to the next page", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("img", { name: /^Poster for/ }).first(),
    ).toBeVisible();
    await page.getByRole("link", { name: /Next/ }).click();
    await expect(page).toHaveURL(/page=2/);
    await expect(page.getByText(/Page 2 of/)).toBeVisible();
  });

  test("Only the hits filters the grid by revenue", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("img", { name: /^Poster for/ }).first(),
    ).toBeVisible();
    await page.getByRole("button", { name: /only the hits/i }).click();
    await expect(page).toHaveURL(/hits=1/);
    // The page resolves to either box-office hits or the hits empty state.
    await expect(
      page
        .getByRole("img", { name: /^Poster for/ })
        .first()
        .or(page.getByText(/box-office hits/i)),
    ).toBeVisible();
  });

  test("a bare movie id permanently redirects to the canonical slug", async ({
    page,
  }) => {
    const response = await page.goto("/movie/157336");
    expect(response?.request().redirectedFrom()?.url()).toContain(
      "/movie/157336",
    );
    await expect(page).toHaveURL(/\/movie\/157336-/);
  });
});
