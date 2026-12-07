import { CONFIG, DOCS, FEATURED_IDS, getDoc } from '../data/results.ts'
import type { FeaturedTag, ModelId } from '../data/types.ts'
import { useLang } from '../i18n/useLang.ts'
import { FILTER_KEYS, type FilterKey, storyIds } from '../lib/findings.ts'
import { MODEL_LABEL } from './models.ts'
import { StorySearch } from './StorySearch.tsx'

type Props = {
  id: number
  filter: FilterKey | null
  onPick: (id: number) => void
  onFilter: (filter: FilterKey | null) => void
  onShuffle: () => void
}

export function StoryPicker({ id, filter, onPick, onFilter, onShuffle }: Props) {
  const { t } = useLang()
  const matches = storyIds(filter)

  return (
    <div className="picker">
      <h2 className="picker-label">{t.demo.pickStory(CONFIG.testDocs)}</h2>
      <div className="search-row">
        <StorySearch filter={filter} onPick={onPick} />
        <button type="button" className="btn-dashed shuffle-btn" aria-label={t.demo.shuffle} onClick={onShuffle} disabled={matches.length < 2}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="3" />
            <path d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01" />
          </svg>
        </button>
      </div>
      <div className="picker-bottom">
        <div className="picker-chips" role="radiogroup" aria-labelledby="examples-label">
          <span id="examples-label" className="examples-label">
            {t.demo.examples}
          </span>
          {FEATURED_IDS.map((fid) => {
            const d = getDoc(fid)
            // featured stories are never tagged 'rand' (data.test.ts)
            const tag = d.tag as FeaturedTag
            return (
              <label key={fid} className="chip">
                <input type="radio" name="story" className="sr-only" checked={id === fid} onChange={() => onPick(fid)} />
                <span lang="jv">{d.title}</span>
                <span className={`tag tag-${tag}`}>{t.demo.tags[tag]}</span>
              </label>
            )
          })}
        </div>
        <div className="picker-filter">
          <label>
            <span className="picker-label">{t.demo.filterLabel}</span>
            <select className="picker-select" value={filter ?? ''} onChange={(e) => onFilter((e.target.value || null) as FilterKey | null)}>
              <option value="">{t.demo.filterAll}</option>
              {FILTER_KEYS.map((key) => {
                const [kind, model] = key.split(':') as [keyof typeof t.demo.filterKinds, ModelId]
                return (
                  <option key={key} value={key}>
                    {`${t.demo.filterKinds[kind]} · ${MODEL_LABEL[model]}`}
                  </option>
                )
              })}
            </select>
          </label>
          {filter && <span className="meta">{t.demo.matchCount(matches.length, DOCS.length)}</span>}
        </div>
      </div>
    </div>
  )
}
