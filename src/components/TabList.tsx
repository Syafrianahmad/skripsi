import { useRef, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { nextTab } from '../lib/chart.ts'

type Props<T extends string> = {
  /** Accessible name of the tab list. */
  label: string
  tabs: readonly T[]
  labels: Readonly<Record<NoInfer<T>, ReactNode>>
  value: NoInfer<T>
  onChange: (tab: NoInfer<T>) => void
  /** Tab ids are `${idPrefix}-tab-${tab}`; the panel is labelled by the selected one. */
  idPrefix: string
  panelId: string
}

/** Tabs with a sliding thumb: arrows, Home, and End move the selection and the focus. */
export function TabList<T extends string>({ label, tabs, labels, value, onChange, idPrefix, panelId }: Props<T>) {
  const buttons = useRef<Partial<Record<T, HTMLButtonElement | null>>>({})

  const handleKeyDown = (e: KeyboardEvent) => {
    const next = nextTab(tabs, value, e.key)
    if (next === null) return
    e.preventDefault()
    onChange(next)
    buttons.current[next]?.focus()
  }

  return (
    <div className="tabs" role="tablist" aria-label={label} style={{ '--tab-count': tabs.length } as CSSProperties} onKeyDown={handleKeyDown}>
      <span className="tab-thumb" aria-hidden="true" style={{ transform: `translateX(${tabs.indexOf(value) * 100}%)` }} />
      {tabs.map((tab) => (
        <button
          key={tab}
          ref={(el) => {
            buttons.current[tab] = el
          }}
          type="button"
          role="tab"
          id={`${idPrefix}-tab-${tab}`}
          aria-selected={value === tab}
          aria-controls={panelId}
          tabIndex={value === tab ? 0 : -1}
          className="tab"
          onClick={() => onChange(tab)}
        >
          {labels[tab]}
        </button>
      ))}
    </div>
  )
}
