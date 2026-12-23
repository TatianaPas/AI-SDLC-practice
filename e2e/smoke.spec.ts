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

test("theme toggle is persistent and renders both dashboard and pipeline", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/");

  await expect(
    page.getByRole("button", { name: "Switch to dark mode" }),
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.screenshot({
    path: "docs/changes/dark-mode/dashboard-light.png",
    fullPage: true,
  });

  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(
    page.getByRole("button", { name: "Switch to light mode" }),
  ).toBeVisible();
  await page.screenshot({
    path: "docs/changes/dark-mode/dashboard-dark.png",
    fullPage: true,
  });

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(
    page.getByRole("button", { name: "Switch to light mode" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Pipeline" }).click();
  await expect(page.getByRole("heading", { name: "Pipeline" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.screenshot({
    path: "docs/changes/dark-mode/pipeline-dark.png",
    fullPage: true,
  });

  await page.getByRole("button", { name: "Switch to light mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.screenshot({
    path: "docs/changes/dark-mode/pipeline-light.png",
    fullPage: true,
  });

  expect(errors).toEqual([]);
});
