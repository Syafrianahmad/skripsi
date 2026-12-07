import { useState, type KeyboardEvent } from 'react'
import { useLang } from '../i18n/useLang.ts'
import { type FilterKey, searchStories } from '../lib/findings.ts'

type Props = { filter: FilterKey | null; onPick: (id: number) => void }

const optionId = (id: number) => `story-opt-${id}`

/** Search box over the stories (combobox with a listbox). The current story is named by `#story-current`. */
export function StorySearch({ filter, onPick }: Props) {
  const { t } = useLang()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const results = searchStories(query, filter)
  const listed = open && results.length > 0
  // the list can shrink under the highlight (a new filter), so the index is clamped when read
  const current = listed ? results[Math.min(active, results.length - 1)] : undefined

  function close() {
    setOpen(false)
    setQuery('')
    setActive(0)
  }

  function pick(id: number) {
    onPick(id)
    close()
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
    } else if (e.key === 'Enter' && current) {
      e.preventDefault()
      pick(current.id)
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!current) return setOpen(true)
      const next = (results.indexOf(current) + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length
      setActive(next)
      document.getElementById(optionId(results[next].id))?.scrollIntoView({ block: 'nearest' })
    }
  }

  return (
    <div className="search-box">
      <label className="sr-only" htmlFor="story-search">
        {t.demo.searchLabel}
      </label>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </svg>
      <input
        id="story-search"
        type="search"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={listed}
        aria-controls="story-list"
        aria-activedescendant={current && optionId(current.id)}
        aria-describedby="story-current"
        autoComplete="off"
        placeholder={t.demo.searchPlaceholder}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setActive(0)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onBlur={close}
        onKeyDown={handleKeyDown}
      />
      {/* preventDefault keeps the focus in the input, so the blur does not close the list before the click lands */}
      <ul id="story-list" role="listbox" aria-label={t.demo.searchLabel} hidden={!listed} onMouseDown={(e) => e.preventDefault()}>
        {listed &&
          results.map((d) => (
            <li key={d.id} id={optionId(d.id)} role="option" aria-selected={d === current} onClick={() => pick(d.id)}>
              #{d.id} · <span lang="jv">{d.title}</span>
            </li>
          ))}
      </ul>
      {/* always in the DOM so its text is announced when it appears */}
      <p className="story-empty" aria-live="polite">
        {open && results.length === 0 ? t.demo.noMatch : ''}
      </p>
    </div>
  )
}
