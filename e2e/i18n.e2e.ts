import { expect, test, type Page } from '@playwright/test'

const LANG_ID = { name: 'ID, Bahasa Indonesia' }
const LANG_EN = { name: 'EN, English' }

const KNOWN_THOUSANDS = new Set(['1.000', '1.500', '1.633'])
const VERSION = /^\d+(\.\d+){2,}$/

const SCAN_TEXT = 'table caption, table th, table td, #curve-panel svg text'

async function dottedDecimals(page: Page): Promise<string[]> {
  const found = await page.evaluate((sel) => {
    const visible = document.body.innerText
    const cells = [...document.querySelectorAll(sel)].map((c) => c.textContent ?? '').join(' | ')
    return [...`${visible} | ${cells}`.matchAll(/(?<![\w.])\d+(?:\.\d+)+(?![\w]|\.\d)/g)].map((m) => m[0])
  }, SCAN_TEXT)
  return found.filter((n) => !KNOWN_THOUSANDS.has(n) && !VERSION.test(n))
}

async function openLossTable(page: Page) {
  await page.locator('#curve-metric-loss').click()
  await page.locator('#curve-tab-table').click()
  await expect(page.locator('#curve-tab-table')).toHaveAttribute('aria-selected', 'true')
}

test.describe('bahasa Indonesia (locale browser id-ID)', () => {
  test.use({ locale: 'id-ID' })

  test('halaman Hasil memakai koma desimal dan titik ribuan', async ({ page }) => {
    await page.goto('#/hasil')
    await expect(page.locator('html')).toHaveAttribute('lang', 'id')

    await expect(page.locator('.score-card-value', { hasText: '0,7976' })).toHaveCount(1)
    await expect(page.locator('.score-card-note', { hasText: '+61,8%' })).toHaveCount(1)
    await expect(page.locator('body')).toContainText('1.633')
  })

  test('peta panas: batas rentang memakai koma desimal', async ({ page }) => {
    await page.goto('#/hasil')
    const edges = page.locator('table.heat-table thead tr').nth(1).locator('th span[aria-hidden="true"]')
    await expect(edges).toHaveText(['0,0', '0,1', '0,2', '0,3', '0,4', '0,5', '0,6', '0,7', '0,8', '0,9'])
  })

  test('grafik Loss memakai koma desimal tiga digit: "6,881"', async ({ page }) => {
    await page.goto('#/hasil')
    await openLossTable(page)
    await expect(page.locator('#curve-panel table')).toContainText('6,881')
    await expect(page.locator('#curve-panel table')).not.toContainText('6.881')
  })

  test('tidak ada desimal bertitik tersisa di UI Indonesia (kecuali ribuan)', async ({ page }) => {
    for (const hash of ['#/', '#/hasil']) {
      await page.goto(hash)
      await expect(page.locator('h1')).toBeVisible()
      expect(await dottedDecimals(page), `desimal bertitik di ${hash}`).toEqual([])
    }
    await page.goto('#/hasil')
    await page.locator('#curve-metric-loss').click()
    expect(await dottedDecimals(page), 'desimal bertitik di grafik Loss').toEqual([])
    await openLossTable(page)
    await page.locator('#training-tab-table').click()
    expect(await dottedDecimals(page), 'desimal bertitik di tabel Loss dan tabel latih').toEqual([])
    await page.locator('#training-tab-setup').click()
    expect(await dottedDecimals(page), 'desimal bertitik di Pengaturan').toEqual([])
  })

  test('pengecualian ribuan hanya untuk angka yang dikenal: "1.633" lolos, "6.881" dan "1.2.3" tidak', () => {
    expect(KNOWN_THOUSANDS.has('1.633')).toBe(true)
    expect(KNOWN_THOUSANDS.has('6.881')).toBe(false)
    expect(KNOWN_THOUSANDS.has('2.811')).toBe(false)
    expect(VERSION.test('1.2.3')).toBe(true)
    expect(VERSION.test('0.764')).toBe(false)
  })
})

test.describe('bahasa Inggris (locale browser en-US)', () => {
  test.use({ locale: 'en-US' })

  test('klik EN lalu ID mengganti html[lang] dan format skor', async ({ page }) => {
    await page.goto('#/hasil')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')

    await page.getByRole('button', LANG_ID).click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'id')
    await expect(page.locator('.score-card-value', { hasText: '0,7976' })).toHaveCount(1)
    await expect(page.locator('.score-card-note', { hasText: '+61,8%' })).toHaveCount(1)

    await page.getByRole('button', LANG_EN).click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.locator('.score-card-value', { hasText: '0.7976' })).toHaveCount(1)
    await expect(page.locator('.score-card-note', { hasText: '+61.8%' })).toHaveCount(1)
    await expect(page.locator('.score-card-value', { hasText: '0,7976' })).toHaveCount(0)
  })

  test('UI Inggris tidak memakai koma desimal pada skor dan tabel data', async ({ page }) => {
    await page.goto('#/hasil')
    await expect(page.locator('h1')).toBeVisible()
    const scores = await page.locator('.score-card-value, .score-card-note').allTextContents()
    expect(scores.length).toBeGreaterThan(0)
    await page.locator('#training-tab-table').click()
    const cells = await page.locator('table caption, table th, table td').allTextContents()
    expect(cells.length).toBeGreaterThan(0)
    const decimalComma = (text: string) => text.replace(/\d{1,3}(,\d{3})+(?!\d)/g, '').match(/\d,\d/g) ?? []
    expect(scores.flatMap(decimalComma), 'koma desimal pada skor').toEqual([])
    expect(cells.flatMap(decimalComma), 'koma desimal pada tabel data').toEqual([])
  })

  test('grafik Loss memakai titik desimal tiga digit: "6.881"', async ({ page }) => {
    await page.goto('#/hasil')
    await openLossTable(page)
    await expect(page.locator('#curve-panel table')).toContainText('6.881')
    await expect(page.locator('#curve-panel table')).not.toContainText('6,881')
  })

  test('tombol bahasa menandai pilihan aktif lewat aria-pressed', async ({ page }) => {
    await page.goto('#/')
    await expect(page.getByRole('button', LANG_EN)).toHaveAttribute('aria-pressed', 'true')
    await page.getByRole('button', LANG_ID).click()
    await expect(page.getByRole('button', LANG_ID)).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('button', LANG_EN)).toHaveAttribute('aria-pressed', 'false')
  })
})
