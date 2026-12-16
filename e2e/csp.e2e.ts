import { expect, test } from '@playwright/test'

test.describe('Content-Security-Policy', () => {
  for (const { name, hash } of [
    { name: 'demo', hash: '#/' },
    { name: 'hasil', hash: '#/hasil' },
  ]) {
    test(`${name}: tidak ada pelanggaran CSP di konsol dan tidak ada error halaman`, async ({ page }) => {
      const messages: string[] = []
      const errors: string[] = []
      page.on('console', (msg) => messages.push(msg.text()))
      page.on('pageerror', (err) => errors.push(err.message))

      await page.goto(hash)
      await expect(page.locator('h1')).toBeVisible()
      await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveCount(1)

      expect(messages.filter((m) => m.includes('Content Security Policy')), 'pesan konsol CSP').toEqual([])
      expect(errors, 'error halaman').toEqual([])
    })
  }
})
