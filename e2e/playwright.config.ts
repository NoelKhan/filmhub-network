import { defineConfig, devices } from '@playwright/test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Starts its own API (fresh seeded database in a temp folder) and the built web app on
// ports that don't clash with `make dev` (4000/3000). Build the web app first: `make build`.
const API_PORT = Number(process.env.E2E_API_PORT ?? 4100);
const WEB_PORT = Number(process.env.E2E_WEB_PORT ?? 3100);
const db = join(mkdtempSync(join(process.env.TMPDIR ?? tmpdir(), 'filmhub-e2e-')), 'e2e.db');

export default defineConfig({
  testDir: './tests',
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: 'list',
  use: { baseURL: `http://127.0.0.1:${WEB_PORT}`, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: 'npm start',
      cwd: '../backend',
      url: `http://127.0.0.1:${API_PORT}/api/health`,
      env: { PORT: String(API_PORT), FILMHUB_DB: db, FILMHUB_SECRET: 'e2e-secret' },
      reuseExistingServer: false,
    },
    {
      command: `npx next start -p ${WEB_PORT} -H 127.0.0.1`,
      cwd: '../web',
      url: `http://127.0.0.1:${WEB_PORT}`,
      env: { API_URL: `http://127.0.0.1:${API_PORT}`, NEXT_TELEMETRY_DISABLED: '1' },
      reuseExistingServer: false,
    },
  ],
});
