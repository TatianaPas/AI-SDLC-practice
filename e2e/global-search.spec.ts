import { expect, test } from "@playwright/test";

test("search finds and navigates organization, contact and deal records", async ({
  page,
}) => {
  await page.goto("/");
  const search = page.getByRole("searchbox", { name: "Global search" });
  await search.fill("aPe");
  await expect(page.getByText("Apex Labs").first()).toBeVisible();

  await search.fill("MoRg");
  await expect(page.getByText("Morgan Ellis").first()).toBeVisible();
  await page.getByText("Morgan Ellis").first().click();
  await expect(page).toHaveURL(/\/contacts\/\d+/);

  await page.goto("/");
  await search.fill("ReN");
  await expect(page.getByText(/renewal/i).first()).toBeVisible();
});
