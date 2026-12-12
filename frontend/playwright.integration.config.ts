import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e-integration",
  timeout: 30_000,
  globalTimeout: 120_000,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:4174",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: [
    {
      command: "node ./e2e-integration/startBackend.mjs",
      url: "http://127.0.0.1:5001/api/health",
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      command: "node ./e2e-integration/startFrontend.mjs",
      url: "http://127.0.0.1:4174",
      reuseExistingServer: false,
      timeout: 60_000,
    },
  ],
});
