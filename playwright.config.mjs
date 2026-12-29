import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.mjs',
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'firefox', use: { browserName: 'firefox' } },
  ],
  workers: 4,
  use: { baseURL: 'http://localhost:4173' },
  webServer: {
    reuseExistingServer: true,
    command:
      'node node_modules/vite/bin/vite.js preview --outDir dist/site --port 4173 --strictPort',
    url: 'http://localhost:4173',
  },
})
