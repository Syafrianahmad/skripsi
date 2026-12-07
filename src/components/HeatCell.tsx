import type { CSSProperties, ReactNode } from 'react'
import { isHeatDark } from '../lib/distribution.ts'

type Props = {
  /** Share of --heat in the background, 0..100; 0 is an empty cell. */
  p: number
  className?: string
  children: ReactNode
}

/** Heatmap table cell. The value stays as text, so colour is never the only carrier. */
export function HeatCell({ p, className, children }: Props) {
  const heat = p === 0 ? 'heat-zero' : isHeatDark(p) ? 'heat is-heat-dark' : 'heat'
  return (
    <td className={className ? `${className} ${heat}` : heat} style={p === 0 ? undefined : ({ '--p': `${p}%` } as CSSProperties)}>
      {children}
    </td>
  )
}
