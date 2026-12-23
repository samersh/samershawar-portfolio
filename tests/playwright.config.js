// Playwright configuration for samershawar.com. Run: npm test
const path = require("path");
const { defineConfig, devices } = require("@playwright/test");

module.exports = defineConfig({
  testDir: __dirname,
  outputDir: path.join(__dirname, "results"),
  fullyParallel: true,
  retries: 0,
  timeout: 40_000,
  expect: { timeout: 6_000 },
  reporter: [["list"], ["html", { outputFolder: path.join(__dirname, "report"), open: "never" }]],
  use: {
    baseURL: "http://127.0.0.1:4173",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "python3 serve.py 4173",
    cwd: path.join(__dirname, ".."),
    url: "http://127.0.0.1:4173/index.html",
    reuseExistingServer: true,
    timeout: 15_000,
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } } },
    { name: "mobile", use: { ...devices["Pixel 5"], viewport: { width: 375, height: 812 } } },
    { name: "short", use: { ...devices["Desktop Chrome"], viewport: { width: 1366, height: 650 } } },
  ],
});
