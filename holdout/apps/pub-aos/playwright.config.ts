import { defineConfig, devices } from '@playwright/test';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  testDir: path.join(here, 'tests'),
  outputDir: path.join(here, 'test-results'),
  workers: 1,
  fullyParallel: false,
  retries: 0,
  // the public demo store can be slow; a full purchase flow takes 1-2 minutes
  timeout: 300_000,
  expect: { timeout: 30_000 },
  reporter: [['list'], ['json', { outputFile: path.join(here, 'test-results', 'results.json') }]],
  use: {
    ...devices['Desktop Chrome'],
    baseURL: 'https://advantageonlineshopping.com',
    viewport: { width: 1280, height: 900 },
    actionTimeout: 30_000,
    navigationTimeout: 90_000,
    trace: { mode: 'on', screenshots: false, snapshots: true, sources: false },
  },
});
