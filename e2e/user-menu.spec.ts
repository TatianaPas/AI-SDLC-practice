import { expect, test } from "@playwright/test";

test("initials menu signs out and persists themes", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open user menu" }).click();
  await page.getByRole("menuitemradio", { name: "Dark" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await page.getByRole("button", { name: "Open user menu" }).click();
  await page.getByRole("menuitemradio", { name: "System" }).click();
  await page.getByRole("menuitem", { name: "Sign out" }).click();
  await expect(
    page.getByRole("heading", { name: "Sign in to Accountable" }),
  ).toBeVisible();
});
