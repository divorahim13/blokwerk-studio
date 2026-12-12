import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "@playwright/test";

const cachedHeadless = process.env.LOCALAPPDATA
  ? path.join(
      process.env.LOCALAPPDATA,
      "ms-playwright",
      "chromium_headless_shell-1234",
      "chrome-headless-shell-win64",
      "chrome-headless-shell.exe",
    )
  : "";

export default defineConfig({
  testDir: "./tests",
  timeout: 45_000,
  use: {
    baseURL: "http://localhost:3112",
    headless: true,
    ...(cachedHeadless && fs.existsSync(cachedHeadless)
      ? { launchOptions: { executablePath: cachedHeadless } }
      : {}),
  },
  webServer: {
    command: "npx next start -p 3112",
    url: "http://localhost:3112",
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
