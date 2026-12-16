import { defineConfig } from '@playwright/test';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  testDir: path.join(dir, 'tests'),
  outputDir: path.join(dir, 'test-results'),
  fullyParallel: true,
  workers: 4,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4701',
    trace: { mode: 'on', screenshots: false, snapshots: true, sources: false },
  },
  webServer: {
    command: 'node server.mjs',
    cwd: dir,
    url: 'http://localhost:4701/healthz',
    reuseExistingServer: true,
    timeout: 30_000,
  },
});
