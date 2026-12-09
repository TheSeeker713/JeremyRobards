import { defineConfig, devices } from "@playwright/test";

const externalUrl = process.env.PORTFOLIO_TEST_URL;
const port = 8767;
const localUrl = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  workers: process.env.CI ? 2 : 3,
  use: {
    baseURL: externalUrl ?? localUrl,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  webServer: externalUrl ? undefined : {
    command: `npm run preview -- --ip 127.0.0.1 --port ${port}`,
    url: localUrl,
    reuseExistingServer: !process.env.CI,
    env: { WRANGLER_SEND_METRICS: "false" },
  },
});
