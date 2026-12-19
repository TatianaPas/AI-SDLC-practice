import { test, expect } from "@playwright/test";

test("dashboard starts with sample data", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /sales/ })).toBeVisible();
  await expect(page.getByText("Weighted pipeline")).toBeVisible();
  await expect(page.getByRole("link", { name: "Organizations" })).toBeVisible();
  expect(errors).toEqual([]);
});
