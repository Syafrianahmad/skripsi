import type { CSSProperties } from 'react'
import type { Lang, ModelId } from '../data/types.ts'
import { LOSS_TICKS, PLOT_LEFT, polyline, yLossLog, yScore } from '../lib/chart.ts'
import { formatDec } from '../lib/format.ts'
import { MODEL_COLOR, MODEL_SHAPE } from './models.ts'

const TICKS = [1, 0.75, 0.5, 0.25, 0]

/** Horizontal grid, baseline, and tick labels. `ticks` run top to bottom; the last one is the baseline. */
function Axis({ right, ticks }: { right: number; ticks: readonly { y: number; label: string }[] }) {
  const base = ticks[ticks.length - 1]
  return (
    <>
      <g className="chart-grid">
        {ticks.slice(0, -1).map((k) => (
          <line key={k.y} x1={PLOT_LEFT} y1={k.y} x2={right} y2={k.y} />
        ))}
      </g>
      <line className="chart-axis" x1={PLOT_LEFT} y1={base.y} x2={right} y2={base.y} />
      <g className="chart-ticks" textAnchor="end">
        {ticks.map((k) => (
          <text key={k.y} x="50" y={k.y + 4}>
            {k.label}
          </text>
        ))}
      </g>
    </>
  )
}

/** 0..1 score axis shared by both charts. `right` is the plot's right edge. */
export function YAxis({ right, lang }: { right: number; lang: Lang }) {
  return <Axis right={right} ticks={TICKS.map((v) => ({ y: yScore(v), label: v === 0 ? '0' : formatDec(v, lang, 2) }))} />
}

/** Log axis 0.1..10 for the loss curve. */
export function YAxisLog({ right, lang }: { right: number; lang: Lang }) {
  return <Axis right={right} ticks={LOSS_TICKS.map((v) => ({ y: yLossLog(v), label: formatDec(v, lang, v < 1 ? 1 : 0) }))} />
}

type SeriesMarkerProps = {
  model: ModelId
  cx: number
  cy: number
  r: number
  /** Tooltip text; omit for legend swatches. */
  title?: string
  className?: string
  style?: CSSProperties
}

/** Point marker in the model's shape (circle, square, triangle) and colour. */
export function SeriesMarker({ model, cx, cy, r, title, className, style }: SeriesMarkerProps) {
  const paint: CSSProperties = { fill: MODEL_COLOR[model], stroke: 'var(--surface)', ...style }
  const label = title === undefined ? null : <title>{title}</title>
  switch (MODEL_SHAPE[model]) {
    case 'square':
      return (
        <rect className={className} x={cx - r} y={cy - r} width={2 * r} height={2 * r} strokeWidth="2" style={paint}>
          {label}
        </rect>
      )
    case 'triangle':
      return (
        <polygon
          className={className}
          points={polyline([
            [cx, cy - r],
            [cx + r, cy + r * 0.8],
            [cx - r, cy + r * 0.8],
          ])}
          strokeWidth="2"
          style={paint}
        >
          {label}
        </polygon>
      )
    case 'circle':
      return (
        <circle className={className} cx={cx} cy={cy} r={r} strokeWidth="2" style={paint}>
          {label}
        </circle>
      )
  }
}
