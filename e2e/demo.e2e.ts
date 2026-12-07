import { AxeBuilder } from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// Demo page: story search, model tabs on phones, findings matrix, accordion, hero call to action.
test.use({ locale: 'id-ID' })

const search = (page: Page) => page.getByRole('combobox', { name: 'Cari cerita' })
const current = (page: Page) => page.locator('#story-current')
// scoped: the native filter select has options of its own
const options = (page: Page) => page.getByRole('listbox').getByRole('option')
const activeId = (page: Page) => page.evaluate(() => document.activeElement?.id)

test.describe('kotak cari cerita', () => {
  test('ketik nomor lalu klik hasilnya', async ({ page }) => {
    await page.goto('#/')
    await expect(search(page)).toHaveAttribute('placeholder', 'Cari nomor 1–70 atau judul cerita')
    await expect(page.getByRole('listbox')).toHaveCount(0)

    await search(page).fill('12')
    await expect(options(page)).toHaveCount(1)
    await options(page).click()
    await expect(current(page)).toContainText('#12 ·')
    await expect(page.getByRole('listbox')).toHaveCount(0)
    await expect(search(page)).toHaveValue('')
  })

  test('ketik judul tanpa peduli huruf besar, pilih dengan panah dan Enter; Escape menutup', async ({ page }) => {
    await page.goto('#/')
    await search(page).focus()
    await expect(options(page)).toHaveCount(70)

    await search(page).fill('PALAPA')
    await expect(options(page).first()).toContainText('Palapa')
    await page.keyboard.press('Enter')
    await expect(current(page)).toContainText('#40 ·')

    await search(page).fill('7')
    await expect(options(page)).toHaveText([/^#7 /, /^#70 /])
    await page.keyboard.press('ArrowDown')
    await expect(options(page).nth(1)).toHaveAttribute('aria-selected', 'true')
    await expect(search(page)).toHaveAttribute('aria-activedescendant', 'story-opt-70')
    await page.keyboard.press('ArrowDown')
    await expect(search(page)).toHaveAttribute('aria-activedescendant', 'story-opt-7')
    await page.keyboard.press('ArrowUp')
    await page.keyboard.press('Enter')
    await expect(current(page)).toContainText('#70 ·')

    await search(page).fill('8')
    await page.keyboard.press('Escape')
    await expect(page.getByRole('listbox')).toHaveCount(0)
    await expect(search(page)).toHaveValue('')
    await expect(search(page)).toBeFocused()
    await expect(current(page)).toContainText('#70 ·')
  })

  test('tanpa hasil menampilkan pesan, Enter tidak mengubah cerita, filter membatasi daftar', async ({ page }) => {
    await page.goto('#/')
    await search(page).fill('999')
    await expect(page.locator('.story-empty')).toHaveText('Tidak ada cerita yang cocok.')
    await expect(page.getByRole('listbox')).toHaveCount(0)
    await page.keyboard.press('Enter')
    await expect(current(page)).toContainText('#68 ·')

    // a real user leaves the box to reach the filter; selectOption alone does not move the focus
    await page.locator('.picker-filter select').focus()
    await expect(search(page)).toHaveValue('')
    await page.locator('.picker-filter select').selectOption('low:hybrid')
    await search(page).focus()
    await expect(options(page)).toHaveCount(9)
  })

  test('lima contoh tetap berlabel teks, tombol acak 44x44', async ({ page }) => {
    await page.goto('#/')
    await expect(page.getByRole('radiogroup').locator('.tag')).toHaveText(['terbaik', 'terbaik', 'median', 'median', 'terburuk'])
    const box = await page.getByRole('button', { name: 'Cerita acak' }).boundingBox()
    expect([box?.width, box?.height]).toEqual([44, 44])
  })

  for (const scheme of ['light', 'dark'] as const) {
    test(`axe ${scheme}: daftar pilihan terbuka dan pesan kosong`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme })
      await page.goto('#/')
      for (const query of ['1', '999']) {
        await search(page).fill(query)
        const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
        expect(results.violations.map((v) => ({ id: v.id, targets: v.nodes.map((n) => n.target.join(' ')) })), query).toEqual([])
      }
    })
  }
})

test.describe('keluaran model', () => {
  test('390px: satu kartu tampil, klik dan panah memindah tab', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('#/')
    const tabs = page.getByRole('tablist', { name: 'Skor ROUGE-L tiap model' }).getByRole('tab')
    const cards = page.locator('article.model-card')
    const visibleName = cards.locator('visible=true').locator('h3')
    await expect(tabs).toHaveText([/^Hybrid\s*ROUGE-L 1,00/, /^GTrans\s*ROUGE-L/, /^Murni\s*ROUGE-L/])
    await expect(visibleName).toHaveText(['Hybrid'])
    await expect(page.getByRole('tabpanel')).toHaveCount(1)

    await tabs.nth(2).click()
    await expect(visibleName).toHaveText(['Murni'])
    await page.keyboard.press('ArrowRight')
    await expect(tabs.nth(0)).toBeFocused()
    await expect(visibleName).toHaveText(['Hybrid'])
    await page.keyboard.press('ArrowRight')
    await expect(visibleName).toHaveText(['GTrans'])
    for (const tab of await tabs.all()) expect((await tab.boundingBox())?.height).toBeGreaterThanOrEqual(44)
  })

  test('1280px: tiga kartu tampil bersamaan tanpa tab', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto('#/')
    await expect(page.locator('article.model-card').locator('visible=true')).toHaveCount(3)
    await expect(page.locator('.model-tabs')).toBeHidden()
    await expect(page.getByRole('tabpanel')).toHaveCount(0)
    await expect(page.getByRole('group', { name: 'Sorot kata yang beda dari' })).toBeVisible()
  })
})

test.describe('tabel temuan', () => {
  test('satu tabel 4x3; klik angka memfilter Demo lalu ke #alat', async ({ page }) => {
    await page.goto('#/#temuan')
    const table = page.locator('#temuan table')
    await expect(table).toHaveCount(1)
    await expect(table.locator('thead th')).toHaveText(['Temuan', 'Murni', 'GTrans', 'Hybrid'])
    await expect(table.locator('tbody tr')).toHaveCount(4)
    // 2 extra_id + 2 Hybrid openings + 3 low scores
    await expect(table.getByRole('button')).toHaveCount(7)

    const stat = page.getByRole('button', { name: /^9\s*, Hybrid, Dokumen dengan ROUGE-L di bawah 0,5/ })
    await stat.click()
    await expect(page.locator('.picker-filter select')).toHaveValue('low:hybrid')
    await expect.poll(() => activeId(page)).toBe('alat')
    await expect.poll(() => page.locator('#alat').evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBeLessThanOrEqual(2)
    await expect(page.getByRole('button', { name: /^50\/70 diawali "Aku"\s*, Hybrid, Kata pertama berubah/ })).toHaveCount(1)
  })

  for (const width of [320, 390]) {
    test(`${width}px: baris menjadi kartu berlabel tanpa meluber, tombol >= 44px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('#/#temuan')
      const table = page.locator('#temuan table')
      await expect(table.locator('.cell-model').first()).toBeVisible()
      const over = await table.evaluate((t) =>
        [t, ...t.querySelectorAll('th, td, button')].filter((el) => el.scrollWidth > el.clientWidth + 1 && !el.closest('thead')).length,
      )
      expect(over).toBe(0)
      for (const button of await table.getByRole('button').all()) {
        const box = await button.boundingBox()
        expect(box?.width).toBeGreaterThanOrEqual(44)
        expect(box?.height).toBeGreaterThanOrEqual(44)
      }
    })
  }
})

test('di balik layar: item 1 terbuka, membuka item 2 menutupnya, klik item terbuka menutupnya', async ({ page }) => {
  await page.goto('#/')
  const items = page.locator('details.behind-item')
  await expect(items).toHaveCount(5)
  const open = () => items.evaluateAll((els) => els.map((el) => (el as HTMLDetailsElement).open))
  await expect.poll(open).toEqual([true, false, false, false, false])

  await items.nth(1).locator('summary').click()
  await expect.poll(open).toEqual([false, true, false, false, false])
  await items.nth(1).locator('summary').click()
  await expect.poll(open).toEqual([false, false, false, false, false])
  // the preview sentence is decoration: it never becomes part of the control's name
  await expect(items.nth(0).locator('.behind-preview')).toHaveAttribute('aria-hidden', 'true')
  for (const summary of await items.locator('summary').all()) expect((await summary.boundingBox())?.height).toBeGreaterThanOrEqual(48)
})

test('CTA hero menggulir ke alat dan memfokusnya tanpa mengubah hash', async ({ page }) => {
  await page.goto('#/')
  await page.getByRole('button', { name: 'Coba demonya' }).click()
  await expect.poll(() => activeId(page)).toBe('alat')
  await expect.poll(() => page.locator('#alat').evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBeLessThanOrEqual(2)
  expect(await page.evaluate(() => location.hash)).toBe('#/')
})
