import { defineConfig } from "@playwright/test";
export default defineConfig({
  testMatch: "**/*.spec.ts",
  workers: 1,
  timeout: 75000,
  use: {
    baseURL: process.env.TEST_URL || "http://127.0.0.1:3000",
    channel: process.env.BROWSER_CHANNEL || "chrome",
    reducedMotion: "reduce",
  },
});
