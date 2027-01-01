import { expect, test } from "@playwright/test";

test("capture dashboard and pipeline theme screenshots", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Open user menu" }).click();
  await page.getByRole("menuitemradio", { name: "Light" }).click();
  await page.screenshot({
    path: "docs/changes/dark-mode/dashboard-light.png",
    fullPage: true,
  });
  await page.getByRole("menuitemradio", { name: "Dark" }).click();
  await page.screenshot({
    path: "docs/changes/dark-mode/dashboard-dark.png",
    fullPage: true,
  });
  await page.getByRole("link", { name: "Pipeline" }).click();
  await page.screenshot({
    path: "docs/changes/dark-mode/pipeline-dark.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Open user menu" }).click();
  await page.getByRole("menuitemradio", { name: "Light" }).click();
  await page.screenshot({
    path: "docs/changes/dark-mode/pipeline-light.png",
    fullPage: true,
  });
  expect(errors).toEqual([]);
});
