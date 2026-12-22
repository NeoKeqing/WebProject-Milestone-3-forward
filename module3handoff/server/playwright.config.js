import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.spec.js",

  use: {
    baseURL: "http://localhost:3101",
    browserName: "chromium"
  },

  webServer: {
    command: "node scripts/e2e-server.js",
    url: "http://localhost:3101",
    reuseExistingServer: false
  }
});