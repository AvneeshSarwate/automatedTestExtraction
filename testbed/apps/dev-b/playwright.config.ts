import { defineConfig } from '@playwright/test';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  testDir: path.join(here, 'tests'),
  outputDir: path.join(here, 'test-results'),
  fullyParallel: true,
  workers: 4,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4611',
    trace: { mode: 'on', screenshots: false, snapshots: true, sources: false },
  },
  webServer: {
    command: 'node server.mjs',
    cwd: here,
    url: 'http://localhost:4611/healthz',
    reuseExistingServer: false,
    timeout: 20_000,
  },
});
