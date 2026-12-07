export const BIN_COUNT = 10

/** Counts scores into ten 0.1-wide bins; 1.0 falls into the last bin. */
export function binScores(scores: readonly number[]): number[] {
  const bins = new Array<number>(BIN_COUNT).fill(0)
  for (const s of scores) bins[Math.min(BIN_COUNT - 1, Math.floor(s * BIN_COUNT))] += 1
  return bins
}

/** Share of --heat in a histogram cell, 10..98 percent of the largest count; an empty cell gets none. */
export function heatPercent(value: number, max: number): number {
  return value <= 0 || max <= 0 ? 0 : Math.round(10 + (value / max) * 88)
}

/** Share of --heat in a score cell, 10..90 percent between the column's lowest and highest value. */
export function scenarioHeatPercent(value: number, min: number, max: number): number {
  return max <= min ? 10 : Math.round(10 + ((value - min) / (max - min)) * 80)
}

/** From this share the cell is dark enough that white text reads better than ink (both stay at WCAG AA). */
export function isHeatDark(p: number): boolean {
  return p >= 69
}
