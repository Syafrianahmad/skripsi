import { defineConfig, devices } from '@playwright/test'

const PORT = 4173
const BASE_PATH = '/skripsi/'
const BASE_URL = `http://127.0.0.1:${PORT}${BASE_PATH}`

export default defineConfig({
  testDir: 'e2e',
  testMatch: '**/*.e2e.ts',
  forbidOnly: !!process.env.CI,
  use: {
    baseURL: BASE_URL,
    reducedMotion: 'reduce',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npm run build && npx vite preview --host 127.0.0.1 --port ${PORT} --strictPort`,
    env: { BASE_PATH },
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
  },
})
