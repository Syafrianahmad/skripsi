export const BIN_COUNT = 10

export function binScores(scores: readonly number[]): number[] {
  const bins = new Array<number>(BIN_COUNT).fill(0)
  for (const s of scores) bins[Math.min(BIN_COUNT - 1, Math.floor(s * BIN_COUNT))] += 1
  return bins
}

export function heatPercent(value: number, max: number): number {
  return value <= 0 || max <= 0 ? 0 : Math.round(10 + (value / max) * 88)
}

export function scenarioHeatPercent(value: number, min: number, max: number): number {
  return max <= min ? 10 : Math.round(10 + ((value - min) / (max - min)) * 80)
}

export function isHeatDark(p: number): boolean {
  return p >= 69
}
