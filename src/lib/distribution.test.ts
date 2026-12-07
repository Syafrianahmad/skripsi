import { describe, expect, it } from 'vitest'
import { DOCS, FINDINGS, MODEL_IDS, SCENARIOS } from '../data/results.ts'
import { binScores, heatPercent, isHeatDark, scenarioHeatPercent } from './distribution.ts'

describe('binScores', () => {
  it('puts each score in its 0.1-wide bin and 1.0 in the last one', () => {
    const bins = binScores([0, 0.05, 0.1, 0.49, 0.5, 1])
    expect(bins).toEqual([2, 1, 0, 0, 1, 1, 0, 0, 0, 1])
  })

  it('has ten bins and keeps every document', () => {
    const bins = binScores(DOCS.map((d) => d.out.hybrid.rl))
    expect(bins).toHaveLength(10)
    expect(bins.reduce((a, b) => a + b, 0)).toBe(70)
  })

  it('bins below 0.5 match the Temuan counts', () => {
    for (const m of ['murni', 'gtrans', 'hybrid'] as const) {
      const bins = binScores(DOCS.map((d) => d.out[m].rl))
      expect(bins.slice(0, 5).reduce((a, b) => a + b, 0)).toBe(FINDINGS.shortLead2[m])
    }
  })
})

describe('heatPercent', () => {
  it('leaves an empty cell uncoloured', () => {
    expect(heatPercent(0, 45)).toBe(0)
    expect(heatPercent(-1, 45)).toBe(0)
    expect(heatPercent(3, 0)).toBe(0)
  })

  it('runs from 10 percent up to 98 percent at the largest count', () => {
    expect(heatPercent(1, 44)).toBe(12)
    expect(heatPercent(22, 44)).toBe(54)
    expect(heatPercent(44, 44)).toBe(98)
  })
})

describe('scenarioHeatPercent', () => {
  it('spreads one column from 10 to 90 percent between its lowest and highest value', () => {
    expect(scenarioHeatPercent(0.3978, 0.3978, 0.7976)).toBe(10)
    expect(scenarioHeatPercent(0.6437, 0.3978, 0.7976)).toBe(59)
    expect(scenarioHeatPercent(0.7976, 0.3978, 0.7976)).toBe(90)
  })

  it('gives 10 percent when the column has no spread', () => {
    expect(scenarioHeatPercent(0.5, 0.5, 0.5)).toBe(10)
  })
})

describe('isHeatDark', () => {
  it('switches to white text from 69 percent', () => {
    expect(isHeatDark(68)).toBe(false)
    expect(isHeatDark(69)).toBe(true)
  })
})

describe('heatmap contrast on the real data', () => {
  // On the light theme a 64..68 percent cell is below 4.5:1 with both ink and white text (about 4.0 to 4.4).
  // No score lands there today; this fails if the data or the scale ever puts one there.
  it('puts no cell in the 64..68 percent band', () => {
    const bins = MODEL_IDS.map((m) => binScores(DOCS.map((d) => d.out[m].rl)))
    const max = Math.max(...bins.flat())
    const shares = bins.flat().map((n) => heatPercent(n, max))
    for (const key of ['rouge1', 'rouge2', 'rougeL'] as const) {
      const column = SCENARIOS.map((s) => s[key])
      shares.push(...column.map((v) => scenarioHeatPercent(v, Math.min(...column), Math.max(...column))))
    }
    expect(shares).toHaveLength(39)
    expect(shares.filter((p) => p >= 64 && p <= 68)).toEqual([])
  })
})
