import { defineConfig, devices } from "@playwright/test";

const apiUrl = "http://127.0.0.1:8001";
const frontendUrl = "http://127.0.0.1:5174";

export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  reporter: process.env.CI
    ? [["html", { outputFolder: "playwright-report", open: "never" }]]
    : "list",
  use: {
    baseURL: frontendUrl,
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
      command: "uv run uvicorn backend.app.main:app --port 8001",
      url: `${apiUrl}/docs`,
      reuseExistingServer: false,
      env: {
        ACCOUNTABLE_DB: "accountable-e2e.db",
        ACCOUNTABLE_TEST_AUTH: "1",
      },
    },
    {
      command: "npm run dev -w frontend",
      url: frontendUrl,
      reuseExistingServer: false,
      env: {
        VITE_ACCOUNTABLE_TEST_AUTH: "1",
        VITE_PORT: "5174",
        ACCOUNTABLE_API_URL: apiUrl,
      },
    },
  ],
});
