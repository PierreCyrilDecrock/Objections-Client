import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'test', testMatch: '*.ecran.mjs', use: {
    baseURL: 'http://localhost:4173', viewport: { width: 375, height: 667 },
    launchOptions: process.env.CHROME ? { executablePath: process.env.CHROME, args: ['--no-sandbox'] } : {},
  },
  webServer: { command: 'npx http-server dist -p 4173 -c-1 -s', port: 4173, reuseExistingServer: true },
})
