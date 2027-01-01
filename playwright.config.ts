import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  reporter: process.env.CI
    ? [["html", { outputFolder: "playwright-report", open: "never" }]]
    : "list",
  use: {
    baseURL: "http://127.0.0.1:5173",
    trace: "retain-on-failure",
    extraHTTPHeaders: { Authorization: "Bearer test-token" },
  },
  projects: [
    {
      name: "chrome",
      use: { ...devices["Desktop Chrome"], channel: "chrome" },
    },
  ],
  webServer: [
    {
      command: "uv run uvicorn backend.app.main:app --port 8000",
      url: "http://127.0.0.1:8000/api/health",
      reuseExistingServer: true,
      env: {
        ACCOUNTABLE_DB: "accountable-e2e.db",
        ACCOUNTABLE_TEST_AUTH: "1",
      },
    },
    {
      command: "npm run dev -w frontend",
      url: "http://127.0.0.1:5173",
      reuseExistingServer: true,
      env: { VITE_ACCOUNTABLE_TEST_AUTH: "1" },
    },
  ],
});
