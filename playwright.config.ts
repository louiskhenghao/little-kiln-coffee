import { createHash } from 'node:crypto';
import { defineConfig, devices } from '@playwright/test';

// PORT wins; otherwise a stable port from this checkout's path, so parallel checkouts never share a server.
const port = Number(process.env.PORT) || 4300 + (createHash('sha1').update(process.cwd()).digest().readUInt16BE(0) % 2000);
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: 'e2e',
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  use: { baseURL },
  // --ignore-lock keeps astro preview in the foreground (Playwright needs that) and off the shared lock file.
  webServer: {
    command: `npm run build && npx astro preview --port ${port} --ignore-lock`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
