
export const PLOT_TOP = 20
export const PLOT_BOTTOM = 280
export const PLOT_LEFT = 60
export const PLOT_RIGHT = 600

export type ChartMetric = 'rouge' | 'loss'
export const METRIC_ORDER: readonly ChartMetric[] = ['rouge', 'loss']

export function nextTab<T extends string>(order: readonly T[], current: T, key: string): T | null {
  const i = order.indexOf(current)
  const n = order.length
  if (key === 'ArrowRight') return order[(i + 1) % n]
  if (key === 'ArrowLeft') return order[(i - 1 + n) % n]
  if (key === 'Home') return order[0]
  if (key === 'End') return order[n - 1]
  return null
}

export function yScore(v: number): number {
  return Math.min(PLOT_BOTTOM, Math.max(PLOT_TOP, PLOT_BOTTOM - v * (PLOT_BOTTOM - PLOT_TOP)))
}

export const LOSS_TICKS = [10, 3, 1, 0.3, 0.1] as const

export function yLossLog(v: number): number {
  const clamped = Math.min(10, Math.max(0.1, v))
  return PLOT_BOTTOM - ((Math.log10(clamped) + 1) / 2) * (PLOT_BOTTOM - PLOT_TOP)
}

export function spreadLabels(ys: readonly number[], gap: number): number[] {
  const out = ys.map(Math.round)
  const topDown = out.map((_, i) => i).sort((a, b) => out[a] - out[b])
  for (let k = 1; k < topDown.length; k++) out[topDown[k]] = Math.max(out[topDown[k]], out[topDown[k - 1]] + gap)
  return out
}

export function xEpoch(e: number): number {
  return PLOT_LEFT + ((e - 1) * (PLOT_RIGHT - PLOT_LEFT)) / 7
}

export function xPairs(n: number): number {
  return PLOT_LEFT + n * 0.3
}

export function polyline(points: readonly (readonly [number, number])[]): string {
  return points.map(([x, y]) => `${+x.toFixed(1)},${+y.toFixed(1)}`).join(' ')
}
