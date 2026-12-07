// Plot geometry shared by the SVG charts (viewBox 640-680 x 330, plot area x 60..600, y 20..280).
// The constants are the hand-placed coordinates of the original design; chart.test.ts holds them.

export const PLOT_TOP = 20
export const PLOT_BOTTOM = 280
export const PLOT_LEFT = 60
export const PLOT_RIGHT = 600

export type ChartMetric = 'rouge' | 'loss'
export const METRIC_ORDER: readonly ChartMetric[] = ['rouge', 'loss']

/** Tab a key press moves to (arrows wrap, Home and End jump), or null when the key does not move the tab. */
export function nextTab<T extends string>(order: readonly T[], current: T, key: string): T | null {
  const i = order.indexOf(current)
  const n = order.length
  if (key === 'ArrowRight') return order[(i + 1) % n]
  if (key === 'ArrowLeft') return order[(i - 1 + n) % n]
  if (key === 'Home') return order[0]
  if (key === 'End') return order[n - 1]
  return null
}

/** Score (0..1) to SVG y. Values above 1 are clamped to the top edge. */
export function yScore(v: number): number {
  return Math.min(PLOT_BOTTOM, Math.max(PLOT_TOP, PLOT_BOTTOM - v * (PLOT_BOTTOM - PLOT_TOP)))
}

/** Loss axis ticks, top to bottom; the axis is logarithmic because Murni starts near 7 and Hybrid ends near 0.2. */
export const LOSS_TICKS = [10, 3, 1, 0.3, 0.1] as const

/** Loss to SVG y on a log10 axis from 0.1 to 10. Values outside the axis are clamped to its ends. */
export function yLossLog(v: number): number {
  const clamped = Math.min(10, Math.max(0.1, v))
  // log10 runs -1..1 over the axis
  return PLOT_BOTTOM - ((Math.log10(clamped) + 1) / 2) * (PLOT_BOTTOM - PLOT_TOP)
}

/** Label y positions at least `gap` apart: a crowded label moves down, the input order is kept. */
export function spreadLabels(ys: readonly number[], gap: number): number[] {
  const out = ys.map(Math.round)
  const topDown = out.map((_, i) => i).sort((a, b) => out[a] - out[b])
  for (let k = 1; k < topDown.length; k++) out[topDown[k]] = Math.max(out[topDown[k]], out[topDown[k - 1]] + gap)
  return out
}

/** Epoch 1..8 to SVG x. */
export function xEpoch(e: number): number {
  return PLOT_LEFT + ((e - 1) * (PLOT_RIGHT - PLOT_LEFT)) / 7
}

/** Training pairs (0..~1800) to SVG x on the data-vs-score chart. */
export function xPairs(n: number): number {
  return PLOT_LEFT + n * 0.3
}

/** SVG `points` attribute: one decimal, trailing zeros dropped. */
export function polyline(points: readonly (readonly [number, number])[]): string {
  return points.map(([x, y]) => `${+x.toFixed(1)},${+y.toFixed(1)}`).join(' ')
}
