import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  testMatch: '*.spec.ts',
  use: { ...devices['iPhone 13'], browserName: 'chromium', baseURL: 'http://localhost:4173/career/' },
  webServer: { command: 'npx vite preview --port 4173 --strictPort', url: 'http://localhost:4173/career/', reuseExistingServer: true },
});
