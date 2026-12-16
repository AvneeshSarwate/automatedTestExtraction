import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: '.',
  use: { trace: { mode: 'on', screenshots: false, snapshots: true, sources: false } },
  webServer: { command: 'node server.mjs', port: 4599, reuseExistingServer: true },
});
