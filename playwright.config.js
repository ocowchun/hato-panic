import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:8765";

export default defineConfig({
  testDir: "./e2e",
  webServer: {
    command: "npm run dev -- --host 127.0.0.1 --port 8765 --strictPort",
    url: baseURL,
  },
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    {
      name: "desktop-chromium",
      testMatch: "desktop.spec.js",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 720 } },
    },
    {
      name: "mobile-webkit",
      testMatch: "mobile.spec.js",
      use: { ...devices["iPhone 15"], viewport: { width: 320, height: 659 } },
    },
  ],
});
