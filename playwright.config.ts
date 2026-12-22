import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  timeout: 45_000,
  use: {
    baseURL: "http://localhost:3000",
    headless: true,
    channel: process.env.CI ? undefined : "chrome",
    viewport: { width: 1280, height: 800 },
  },
  webServer: [
    {
      command: "npm run start --workspace=apps/web",
      url: "http://localhost:3000",
      reuseExistingServer: true,
      timeout: 60_000,
    },
    {
      command: "npm run dev:server",
      port: 4001,
      reuseExistingServer: true,
      timeout: 30_000,
    },
  ],
});
