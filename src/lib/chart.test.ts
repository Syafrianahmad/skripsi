import { describe, expect, it } from 'vitest'
import { LOSS_TICKS, nextTab, polyline, spreadLabels, xEpoch, xPairs, yLossLog, yScore } from './chart.ts'

// Expected values are the hand-placed coordinates in docs/design/Hasil.dc.html.
describe('yScore', () => {
  it('maps 0 to the baseline and 1 to the top of the plot', () => {
    expect(yScore(0)).toBe(280)
    expect(yScore(1)).toBe(20)
  })

  it('matches the design points', () => {
    expect(yScore(0.0278)).toBeCloseTo(272.8, 1)
    expect(yScore(0.8521)).toBeCloseTo(58.5, 1)
    expect(yScore(0.867)).toBeCloseTo(54.6, 1)
    expect(yScore(0.944)).toBeCloseTo(34.6, 1)
  })

  it('clamps values above 1 to the top', () => {
    expect(yScore(6.881)).toBe(20)
  })
})

describe('xEpoch', () => {
  it('spreads epochs 1..8 across 60..600', () => {
    expect(xEpoch(1)).toBe(60)
    expect(xEpoch(8)).toBe(600)
    expect(xEpoch(2)).toBeCloseTo(137.1, 1)
  })
})

describe('xPairs', () => {
  it('places training-set sizes on the scatter axis', () => {
    expect(xPairs(0)).toBe(60)
    expect(xPairs(633)).toBeCloseTo(250, 0)
    expect(xPairs(1633)).toBeCloseTo(550, 0)
  })
})

describe('polyline', () => {
  it('joins points with one decimal and no trailing zeros', () => {
    expect(
      polyline([
        [60, 272.8],
        [137.14, 267.7],
      ]),
    ).toBe('60,272.8 137.1,267.7')
  })

  it('returns an empty string for no points', () => {
    expect(polyline([])).toBe('')
  })
})

describe('nextTab', () => {
  const two = ['chart', 'table'] as const
  const three = ['chart', 'table', 'setup'] as const

  it('moves with the arrow keys and wraps at both ends', () => {
    expect(nextTab(three, 'chart', 'ArrowRight')).toBe('table')
    expect(nextTab(three, 'setup', 'ArrowRight')).toBe('chart')
    expect(nextTab(three, 'chart', 'ArrowLeft')).toBe('setup')
    expect(nextTab(two, 'table', 'ArrowLeft')).toBe('chart')
  })

  it('jumps to the first and last tab with Home and End', () => {
    expect(nextTab(three, 'setup', 'Home')).toBe('chart')
    expect(nextTab(three, 'chart', 'End')).toBe('setup')
  })

  it('returns null for keys that do not move the tab', () => {
    expect(nextTab(two, 'chart', 'a')).toBeNull()
    expect(nextTab(two, 'chart', 'Enter')).toBeNull()
  })
})

describe('yLossLog', () => {
  it('maps the log axis 0.1..10 onto the plot, with 1 in the middle', () => {
    expect(yLossLog(10)).toBe(20)
    expect(yLossLog(1)).toBe(150)
    expect(yLossLog(0.1)).toBe(280)
  })

  it('places a loss value by its logarithm', () => {
    expect(yLossLog(6.881)).toBeCloseTo(41.1, 1)
    expect(yLossLog(0.198)).toBeCloseTo(241.4, 1)
  })

  it('clamps values outside the axis', () => {
    expect(yLossLog(50)).toBe(20)
    expect(yLossLog(0.01)).toBe(280)
    expect(yLossLog(0)).toBe(280)
  })

  it('has ticks from the top of the axis to the bottom', () => {
    expect(LOSS_TICKS).toEqual([10, 3, 1, 0.3, 0.1])
  })
})

describe('spreadLabels', () => {
  it('leaves labels that are far enough apart', () => {
    expect(spreadLabels([60, 100, 170], 18)).toEqual([60, 100, 170])
  })

  it('pushes a crowded label down and keeps the input order', () => {
    expect(spreadLabels([210, 195, 241], 18)).toEqual([213, 195, 241])
  })

  it('cascades through three crowded labels', () => {
    expect(spreadLabels([100, 101, 102], 18)).toEqual([100, 118, 136])
  })
})
