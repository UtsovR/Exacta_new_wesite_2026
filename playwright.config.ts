import { defineConfig, devices } from "@playwright/test";

const port = 3027;

export default defineConfig({
  forbidOnly: Boolean(process.env.CI),
  fullyParallel: false,
  outputDir: "test-results/playwright",
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]],
  retries: process.env.CI ? 1 : 0,
  testDir: "./tests/playwright",
  timeout: 45_000,
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    trace: "on-first-retry"
  },
  webServer: {
    command: `cmd.exe /c npx.cmd pnpm@11.13.1 start --hostname 127.0.0.1 --port ${port}`,
    env: {
      ENQUIRY_NOTIFICATION_EMAIL: "",
      RESEND_API_KEY: "",
      SUPABASE_SERVICE_ROLE_KEY: "",
      TURNSTILE_SECRET_KEY: "",
      TURNSTILE_SITE_KEY: ""
    },
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    url: `http://127.0.0.1:${port}`
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] }
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] }
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] }
    },
    {
      name: "mobile-chrome",
      use: { ...devices["Pixel 7"] }
    },
    {
      name: "mobile-safari",
      use: { ...devices["iPhone 15"] }
    }
  ],
  workers: 1
});
