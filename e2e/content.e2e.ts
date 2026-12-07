import { expect, test } from '@playwright/test'
import { FEATURED } from './support.ts'

// Demo tool, highlights, and charts (locale en-US, the browser default).
test.use({ locale: 'en-US' })

test('tombol acak: Math.random tetap 0 memilih cerita id terkecil yang layak (bukan featured, bukan yang aktif)', async ({ page }) => {
  // The pool rules are covered by shuffle.test.ts (seeded, 300 draws). Here only the wiring is checked, with a fixed draw.
  await page.addInitScript(() => {
    Math.random = () => 0
  })
  await page.goto('#/')
  const current = page.locator('#story-current')
  await expect(current).toContainText(`#${FEATURED[0]} ·`)

  await page.getByRole('button', { name: 'Random story' }).click()
  // nextStoryId(68, null, () => 0): the lowest eligible id, id 1
  await expect(current).toContainText('#1 ·')
})

test('sorotan: mark di kartu model punya penanda sr-only, del.cut ada di hero', async ({ page }) => {
  await page.goto('#/')
  const marks = page.locator('article.model-card mark')
  expect(await marks.count()).toBeGreaterThan(0)
  for (const mark of await marks.all()) {
    await expect(mark.locator('.sr-only')).toHaveCount(1)
  }
  const cuts = page.locator('.hero del.cut')
  expect(await cuts.count()).toBeGreaterThan(0)
  // <del> is not announced by most screen readers, so each dropped sentence says it is dropped
  for (const cut of await cuts.all()) {
    await expect(cut.locator('.sr-only')).toHaveText('(dropped)')
  }
})

test('reduced motion: tombol putar ulang hero disembunyikan karena tidak ada yang diputar', async ({ page }) => {
  await page.goto('#/')
  await expect(page.locator('.hero-card .btn-ghost')).toBeHidden()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(page.locator('.hero-card .btn-ghost')).toBeVisible()
})

test.describe('grafik', () => {
  test('dua svg (latih dan kurva), masing-masing punya tab Tabel berisi baris', async ({ page }) => {
    await page.goto('#/hasil')
    await expect(page.locator('svg[role="img"]')).toHaveCount(2)
    await expect(page.locator('details')).toHaveCount(0)

    await page.locator('#training-tab-table').click()
    // three scenarios plus the lead-2 baseline
    await expect(page.locator('#training-panel table tbody tr')).toHaveCount(4)
    await page.locator('#curve-tab-table').click()
    await expect(page.locator('#curve-panel table tbody tr')).toHaveCount(8)
    await expect(page.locator('svg[role="img"]')).toHaveCount(0)
  })

  test('kartu pertama: tiga tab, tab Pengaturan berisi empat grup, panah dan Home/End bekerja', async ({ page }) => {
    await page.goto('#/hasil')
    const tab = (id: string) => page.locator(`#training-tab-${id}`)
    await expect(page.locator('[role="tablist"]').first().getByRole('tab')).toHaveText(['Chart', 'Table', 'Setup'])

    await tab('chart').focus()
    await page.keyboard.press('ArrowLeft')
    await expect(tab('setup')).toHaveAttribute('aria-selected', 'true')
    await expect(tab('setup')).toBeFocused()
    await expect(page.locator('#training-panel .config-group h3')).toHaveText(['Data', 'Model', 'Training', 'Evaluation'])
    await expect(page.locator('#training-panel .config-row')).toHaveCount(10)
    // the setup panel has nothing focusable inside, so the panel itself is the next tab stop
    await page.keyboard.press('Tab')
    await expect(page.locator('#training-panel')).toBeFocused()

    await tab('setup').focus()
    await page.keyboard.press('Home')
    await expect(tab('chart')).toBeFocused()
    await page.keyboard.press('End')
    await expect(tab('setup')).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect(tab('chart')).toBeFocused()
    await expect(page.locator('#training-panel .legend-item')).toHaveCount(4)
  })

  test('kartu kurva: toggle metrik aria-pressed, tab Grafik|Tabel terpisah', async ({ page }) => {
    await page.goto('#/hasil')
    const rouge = page.locator('#curve-metric-rouge')
    const loss = page.locator('#curve-metric-loss')
    await expect(rouge).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('#kurva [role="tablist"]')).toHaveCount(1)

    await loss.click()
    await expect(loss).toHaveAttribute('aria-pressed', 'true')
    await expect(rouge).toHaveAttribute('aria-pressed', 'false')

    await page.locator('#curve-tab-chart').focus()
    await page.keyboard.press('ArrowRight')
    await expect(page.locator('#curve-tab-table')).toBeFocused()
    await expect(page.locator('#curve-tab-table')).toHaveAttribute('aria-selected', 'true')
    // the metric choice survives the view change
    await expect(page.locator('#curve-panel table tbody tr').first()).toContainText('6.881')
    await rouge.click()
    await expect(page.locator('#curve-panel table tbody tr').first()).toContainText('0.0278')
  })

  test('.chart-scroll (role=region, berlabel unik) dapat difokus keyboard; tabpanel grafik tidak menjadi tab stop', async ({ page }) => {
    await page.goto('#/hasil')
    const scrolls = page.locator('.chart-scroll')
    await expect(scrolls).toHaveCount(2)

    const names: string[] = []
    for (const el of await scrolls.all()) {
      await expect(el).toHaveAttribute('tabindex', '0')
      await expect(el).toHaveAttribute('role', 'region')
      names.push((await el.getAttribute('aria-label')) ?? '')
    }
    expect(names.every((n) => n.trim() !== '')).toBe(true)
    expect(new Set(names).size, `aria-label region ganda: ${names.join(' | ')}`).toBe(names.length)

    expect(await page.locator('#curve-panel').getAttribute('tabindex')).toBeNull()

    // from the selected view tab, one Tab press lands on the chart region, and Shift+Tab goes back to the tab
    const region = page.locator('#curve-panel .chart-scroll')
    await page.locator('#curve-tab-chart').focus()
    await page.keyboard.press('Tab')
    await expect(region).toBeFocused()
    await page.keyboard.press('Shift+Tab')
    await expect(page.locator('#curve-tab-chart')).toBeFocused()
  })

  test('sebaran: tabel peta panas 3x10 dan tiga kartu ringkasan 36, 16, 9', async ({ page }) => {
    await page.goto('#/hasil')
    const table = page.locator('table.heat-table')
    await expect(table.locator('thead tr')).toHaveCount(2)
    await expect(table.locator('thead th[scope="colgroup"]')).toHaveText(['below 0.5', '0.5 and above'])
    const rows = table.locator('tbody tr')
    await expect(rows).toHaveCount(3)
    await expect(rows.locator('th')).toHaveText(['Murni', 'GTrans', 'Hybrid'])
    for (const row of await rows.all()) {
      const counts = (await row.locator('td').allTextContents()).map(Number)
      expect(counts).toHaveLength(10)
      expect(counts.reduce((x, y) => x + y, 0)).toBe(70)
    }
    await expect(page.locator('.heat-summary li strong')).toHaveText(['36', '16', '9'])
    // the visible bin edge is short; a screen reader gets the whole range
    await expect(table.locator('thead tr').nth(1).locator('th').first().locator('.sr-only')).toHaveText('0.0 to under 0.1')
    const smallest = await table.locator('th, td').evaluateAll((els) => Math.min(...els.map((el) => parseFloat(getComputedStyle(el).fontSize))))
    expect(smallest).toBeGreaterThanOrEqual(12)
  })

  test('rincian skenario: sembilan sel skor diwarnai, baris lead-2 tidak, selisih tetap ada di layar sempit', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 })
    await page.goto('#/hasil')
    const table = page.locator('table.data-table.wide')
    await expect(table.locator('td.heat')).toHaveCount(9)
    await expect(table.locator('tr.is-baseline td.heat')).toHaveCount(0)
    // columns: ROUGE-L is the last cell of each row
    const shares = await table.locator('tbody tr:not(.is-baseline) td:last-child').evaluateAll((els) =>
      els.map((el) => (el as HTMLElement).style.getPropertyValue('--p')),
    )
    expect(shares).toEqual(['10%', '59%', '90%'])
    await expect(table.locator('.delta-chip.is-gain')).toHaveCount(3)
    await expect(table.locator('.delta-chip.is-zero')).toHaveText('0')
    await expect(table.locator('thead th', { hasText: 'Gain over Murni' })).toBeVisible()
  })
})

test.describe('kartu model (aksesibilitas)', () => {
  test.use({ locale: 'id-ID' })

  test('id: tiap kartu model memuat "ROUGE-L" di pohon aksesibilitas', async ({ page }) => {
    await page.goto('#/')
    const cards = page.locator('article.model-card')
    await expect(cards).toHaveCount(3)
    for (const card of await cards.all()) {
      // the article itself has no name of its own; its score text (sr-only label + value) is in the accessible tree
      expect(await card.ariaSnapshot()).toContain('ROUGE-L')
    }
  })
})

test.describe('kartu model (aksesibilitas, en)', () => {
  test.use({ locale: 'en-US' })

  test('en: tiap kartu model memuat "ROUGE-L" di pohon aksesibilitas', async ({ page }) => {
    await page.goto('#/')
    const cards = page.locator('article.model-card')
    await expect(cards).toHaveCount(3)
    for (const card of await cards.all()) {
      expect(await card.ariaSnapshot()).toContain('ROUGE-L')
    }
  })
})
