const { defineConfig, devices } = require("@playwright/test");

const port = process.env.PLAYWRIGHT_PORT || "3100";
const baseURL = `http://127.0.0.1:${port}`;

module.exports = defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: "html",
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: `npm.cmd run ${process.env.PLAYWRIGHT_PRODUCTION === "1" ? "start" : "dev"} -- --hostname 127.0.0.1 --port ${port}`,
    env: { DEVSTACK_UI_AUDIT: "1" },
    url: baseURL,
    reuseExistingServer: false,
  },
});
