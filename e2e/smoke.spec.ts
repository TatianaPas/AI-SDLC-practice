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

test("follow-ups due today use the local calendar date", async ({
  browser,
}) => {
  const context = await browser.newContext({
    baseURL: "http://127.0.0.1:5173",
    timezoneId: "Pacific/Honolulu",
  });
  const page = await context.newPage();
  try {
    await page.clock.install({ time: new Date("2026-12-25T06:00:00Z") });
    const localToday = await page.evaluate(() => {
      const date = new Date();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${date.getFullYear()}-${month}-${day}`;
    });
    await page.route("**/api/dashboard", async (route) => {
      const response = await route.fetch();
      const dashboard = await response.json();
      dashboard.followups = [
        {
          id: 9999,
          type: "Call",
          description: "Timezone boundary follow-up",
          happened_at: "2026-12-24T12:00:00Z",
          follow_up_date: localToday,
          done: false,
          contact_id: 1,
        },
      ];
      await route.fulfill({ response, json: dashboard });
    });

    await page.goto("/");
    const followup = page
      .locator(".follow")
      .filter({ hasText: "Timezone boundary follow-up" });
    await expect(followup).toHaveClass(/upcoming/);
  } finally {
    await context.close();
  }
});

test("pipeline drop position determines same-column card order", async ({
  page,
}) => {
  const apiUrl = "http://127.0.0.1:8000";
  const response = await page.request.get(`${apiUrl}/api/pipeline`);
  expect(response.ok()).toBe(true);
  const originalPipeline = (await response.json()) as {
    stage: string;
    cards: { id: number; name: string }[];
  }[];
  const originalColumn = originalPipeline.find(
    (column) => column.stage === "New",
  );
  if (!originalColumn || originalColumn.cards.length < 2) {
    throw new Error("The New pipeline column must contain at least two cards");
  }

  try {
    await page.goto("/pipeline");
    const newColumn = page
      .locator(".pipeline-column")
      .filter({ hasText: "New" });
    const cards = newColumn.locator(".pipeline-card");
    const source = cards.nth(0);
    const target = cards.nth(1);
    await expect(source).toBeVisible();
    await expect(target).toBeVisible();
    const targetBox = await target.boundingBox();
    if (!targetBox) throw new Error("Pipeline target card has no bounding box");

    await source.dragTo(target, {
      targetPosition: { x: targetBox.width / 2, y: targetBox.height - 2 },
    });

    await expect(cards.nth(0)).toContainText(originalColumn.cards[1].name);
    await expect(cards.nth(1)).toContainText(originalColumn.cards[0].name);
  } finally {
    for (const column of originalPipeline) {
      for (const [position, card] of column.cards.entries()) {
        const restoreResponse = await page.request.put(
          `${apiUrl}/api/pipeline/${card.id}`,
          { data: { stage: column.stage, position } },
        );
        expect(restoreResponse.ok()).toBe(true);
      }
    }
  }
});
