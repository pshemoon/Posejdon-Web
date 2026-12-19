import { defineConfig } from "@playwright/test";

const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;

export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL: "http://127.0.0.1:4173",
    launchOptions: executablePath ? { executablePath } : {},
  },
  webServer: {
    command: "python3 scripts/serve-export.py",
    url: "http://127.0.0.1:4173/Posejdon-Web/",
  },
});
