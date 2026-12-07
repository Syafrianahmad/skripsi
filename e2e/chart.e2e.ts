import { expect, test } from '@playwright/test'

// Plot area of the curve chart in viewBox units (see PLOT_* in src/lib/chart.ts)
const PLOT = { left: 60, right: 600, top: 20, bottom: 280 }

test.describe('grafik Loss (skala log)', () => {
  test.use({ locale: 'id-ID' })

  test.beforeEach(async ({ page }) => {
    await page.goto('#/hasil')
    await page.locator('#curve-metric-loss').click()
    await expect(page.locator('#curve-metric-loss')).toHaveAttribute('aria-pressed', 'true')
  })

  test('semua titik ada di dalam plot, tanpa sumbu terpotong', async ({ page }) => {
    const points = await page.locator('#curve-panel svg polyline').evaluateAll((els) =>
      els.flatMap((el) => (el.getAttribute('points') ?? '').split(' ').map((p) => p.split(',').map(Number))),
    )
    expect(points).toHaveLength(24)
    for (const [x, y] of points) {
      expect(x).toBeGreaterThanOrEqual(PLOT.left)
      expect(x).toBeLessThanOrEqual(PLOT.right)
      // strictly inside: no value is clamped to an edge of the axis
      expect(y).toBeGreaterThan(PLOT.top)
      expect(y).toBeLessThan(PLOT.bottom)
    }
  })

  test('tick 10 sampai 0,1, catatan skala log, dan nama gambar menyebut skala log', async ({ page }) => {
    const ticks = await page.locator('#curve-panel svg .chart-ticks[text-anchor="end"] text').allTextContents()
    expect(ticks).toEqual(['10', '3', '1', '0,3', '0,1'])
    await expect(page.locator('#curve-panel .chart-note')).toContainText('Skala log (0,1 sampai 10)')
    await expect(page.locator('#curve-panel .chart-note')).toContainText('6,881')
    await expect(page.locator('#curve-panel svg[role="img"]')).toHaveAttribute('aria-label', /skala log/)
  })

  for (const metric of ['rouge', 'loss']) {
    test(`${metric}: tiga label seri di kanan tidak tumpang tindih`, async ({ page }) => {
      await page.locator(`#curve-metric-${metric}`).click()
      const labels = await page.locator('#curve-panel svg text.series-label').evaluateAll((els) =>
        els.map((el) => {
          const r = el.getBoundingClientRect()
          return { text: el.textContent ?? '', top: r.top, bottom: r.bottom }
        }),
      )
      expect(labels.map((l) => l.text).sort()).toEqual(['GTrans', 'Hybrid', 'Murni'])
      const sorted = [...labels].sort((a, b) => a.top - b.top)
      for (let i = 1; i < sorted.length; i++) {
        expect(sorted[i].top, `"${sorted[i].text}" menimpa "${sorted[i - 1].text}"`).toBeGreaterThanOrEqual(sorted[i - 1].bottom)
      }
    })
  }
})
