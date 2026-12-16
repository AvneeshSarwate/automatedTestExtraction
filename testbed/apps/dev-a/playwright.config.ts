import { defineConfig, devices } from '@playwright/test';
import * as path from 'node:path';

export default defineConfig({
  testDir: path.join(__dirname, 'tests'),
  outputDir: path.join(__dirname, 'test-results'),
  fullyParallel: true,
  workers: 6,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4601',
    trace: { mode: 'on', screenshots: false, snapshots: true, sources: false },
    actionTimeout: 10_000,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'node server.mjs',
    cwd: __dirname,
    url: 'http://localhost:4601/api/health',
    reuseExistingServer: false,
    timeout: 20_000,
  },
});
