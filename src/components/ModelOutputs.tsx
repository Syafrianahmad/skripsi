import { useState, useSyncExternalStore, type ReactNode } from 'react'
import type { Doc, ModelId, Part } from '../data/types.ts'
import { useLang } from '../i18n/useLang.ts'
import { markAgainst, outputText, wordSet } from '../lib/compare.ts'
import { formatDec } from '../lib/format.ts'
import { ModelCard } from './ModelCard.tsx'
import { MODEL_COLOR, MODEL_LABEL, MODEL_ORDER } from './models.ts'
import { TabList } from './TabList.tsx'

type Compare = 'ref' | 'models'

// the same limit as the one-column layout in styles.css
const NARROW = '(max-width: 767.98px)'

function subscribeNarrow(onChange: () => void) {
  const query = window.matchMedia(NARROW)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

/** The three outputs: side by side from 768px, one at a time behind tabs below it. */
export function ModelOutputs({ doc }: { doc: Doc }) {
  const { lang, t } = useLang()
  const [compare, setCompare] = useState<Compare>('ref')
  const [model, setModel] = useState<ModelId>('hybrid')
  // the tabpanel role exists only while the tabs are shown
  const narrow = useSyncExternalStore(subscribeNarrow, () => window.matchMedia(NARROW).matches)

  function partsFor(m: ModelId): readonly Part[] {
    if (compare === 'ref') return doc.out[m].parts
    const others = MODEL_ORDER.filter((x) => x !== m).map((x) => wordSet(outputText(doc.out[x].parts)))
    return markAgainst(outputText(doc.out[m].parts), others)
  }

  const tabs = Object.fromEntries(
    MODEL_ORDER.map((m) => [
      m,
      <>
        <span>{MODEL_LABEL[m]}</span>
        <span className="score">
          <span className="sr-only">{t.demo.rougeLabel} </span>
          {formatDec(doc.out[m].rl, lang, 2)}
        </span>
        <span className="bar" aria-hidden="true">
          <span className="bar-fill" style={{ transform: `scaleX(${doc.out[m].rl})`, background: MODEL_COLOR[m] }} />
        </span>
      </>,
    ]),
  ) as Record<ModelId, ReactNode>

  return (
    <div className="tool-col tool-col-out">
      <div className="outputs-head">
        <h2>{t.demo.outputsTitle}</h2>
        <div className="compare">
          <span id="compare-label" className="compare-label">
            {t.demo.compareLabel}
          </span>
          <div className="segmented" role="group" aria-labelledby="compare-label">
            <button type="button" aria-pressed={compare === 'ref'} onClick={() => setCompare('ref')}>
              {t.demo.compareRef}
            </button>
            <button type="button" aria-pressed={compare === 'models'} onClick={() => setCompare('models')}>
              {t.demo.compareModels}
            </button>
          </div>
        </div>
      </div>
      <div className="model-tabs">
        <p aria-hidden="true">{t.demo.modelTabs}</p>
        <TabList label={t.demo.modelTabs} tabs={MODEL_ORDER} labels={tabs} value={model} onChange={setModel} idPrefix="model" panelId="model-panel" />
      </div>
      <div id="model-panel" className="model-panel" role={narrow ? 'tabpanel' : undefined} aria-labelledby={narrow ? `model-tab-${model}` : undefined}>
        {MODEL_ORDER.map((m) => (
          <ModelCard key={`${doc.id}-${m}`} model={m} rl={doc.out[m].rl} parts={partsFor(m)} primary={m === 'hybrid'} off={m !== model} />
        ))}
      </div>
      <p className="legend">
        <mark className="diff">{t.demo.highlightKey}</mark> {compare === 'ref' ? t.demo.highlightText : t.demo.highlightModelsText}.{' '}
        {t.demo.savedNote}.<span className="sr-only"> {t.demo.diffLegend}</span>
      </p>
    </div>
  )
}
