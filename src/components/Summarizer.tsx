import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { DATASET, DOCS, getDoc } from '../data/results.ts'
import type { Lang } from '../data/types.ts'
import { useLang } from '../i18n/useLang.ts'
import { outputText } from '../lib/compare.ts'
import { csvDownload, download, type ExportRow } from '../lib/export.ts'
import { type FilterKey, storyIds } from '../lib/findings.ts'
import { ModelOutputs } from './ModelOutputs.tsx'
import { MODEL_ORDER } from './models.ts'
import { StoryPicker } from './StoryPicker.tsx'

// how long a status message stays in the live region before it is cleared
const MESSAGE_MS = 6000

type Seen = { id: number; filter: FilterKey | null; lang: Lang }

// a new object per announcement restarts the timer, even when the text repeats
type Status = { text: string }

type Props = {
  id: number
  filter: FilterKey | null
  onPick: (id: number) => void
  onFilter: (filter: FilterKey | null) => void
  onShuffle: () => void
}

export function Summarizer({ id, filter, onPick, onFilter, onShuffle }: Props) {
  const { lang, t } = useLang()
  const [seen, setSeen] = useState<Seen>({ id, filter, lang })
  const [status, setStatus] = useState<Status>({ text: '' })
  const doc = getDoc(id)
  const matches = storyIds(filter)
  // the copy button reads "copied" only while that message is up, so the 6 s timer below resets it
  const copied = status.text === t.demo.linkCopied

  // Announce only what changed in the story or filter. A filter change that also moves the
  // story says both. A language switch clears the message instead of re-announcing it translated.
  // Compared against the last render, not an effect.
  if (seen.lang !== lang || seen.id !== id || seen.filter !== filter) {
    const count = seen.filter !== filter ? t.demo.matchCount(matches.length, DOCS.length) : ''
    const story = seen.id !== id ? t.demo.nowShowing(doc.id, doc.title) : ''
    setSeen({ id, filter, lang })
    if (seen.lang !== lang) setStatus({ text: '' })
    else setStatus({ text: [count, story].filter(Boolean).join('. ') })
  }

  useEffect(() => {
    if (!status.text) return
    const timer = window.setTimeout(() => setStatus({ text: '' }), MESSAGE_MS)
    return () => window.clearTimeout(timer)
  }, [status])

  // a repeated text is not read again, so the region is blanked in a commit of its own first
  function announce(text: string) {
    flushSync(() => setStatus({ text: '' }))
    setStatus({ text })
  }

  async function handleCopyLink() {
    const link = `${window.location.origin}${window.location.pathname}#/demo#story=${doc.id}`
    try {
      await navigator.clipboard.writeText(link)
      announce(t.demo.linkCopied)
    } catch {
      announce(t.demo.copyFailed)
    }
  }

  const rows: ExportRow[] = MODEL_ORDER.map((m) => ({
    doc: doc.id,
    model: m,
    rougeL: doc.out[m].rl,
    output: outputText(doc.out[m].parts),
  }))
  const handleDownloadCsv = () => download(`ringkas-jawa-${doc.id}.csv`, 'text/csv', csvDownload(rows))
  const handleDownloadJson = () => download(`ringkas-jawa-${doc.id}.json`, 'application/json', JSON.stringify(rows, null, 2))

  return (
    <section id="alat" className="tool rv" aria-label={t.demo.sectionLabel} tabIndex={-1} style={{ animationDelay: '150ms' }}>
      <StoryPicker id={id} filter={filter} onPick={onPick} onFilter={onFilter} onShuffle={onShuffle} />

      {/* one live region for copy and filter/story changes; it stays in the DOM so the first change is heard */}
      <span role="status" className="sr-only">{status.text}</span>

      <div className="tool-body">
        <div className="tool-col">
          <div>
            <div className="story-head">
              <h2>{t.demo.storyLabel}</h2>
              <span id="story-current" className="meta">
                {t.demo.storyMeta(doc.id, doc.words, doc.sentences)}
              </span>
            </div>
            <p className="story-title" lang="jv">
              {doc.title}
            </p>
            <p className="excerpt" lang="jv">
              {doc.excerpt}
            </p>
            <p className="source-line">
              {t.demo.sourceLabel}{' '}
              <a href={DATASET.url} target="_blank" rel="noopener noreferrer">
                {DATASET.name}
              </a>{' '}
              ({DATASET.author}, Kaggle)
            </p>
          </div>
          <div className="ref-box">
            <h3 className="ref-label">{t.demo.refLabel}</h3>
            <p lang="jv">{doc.ref}</p>
            <p className="translation">
              {doc.tr ? (
                <>
                  <strong>{t.demo.translationLabel}</strong> {doc.tr[lang]}
                </>
              ) : (
                t.demo.noTranslation
              )}
            </p>
          </div>
          <div className="actions">
            <button type="button" className="btn-dashed" onClick={handleCopyLink}>
              {copied ? t.demo.linkCopied : t.demo.copyLink}
            </button>
            <button type="button" className="btn-dashed" onClick={handleDownloadCsv}>
              {t.demo.downloadCsv}
            </button>
            <button type="button" className="btn-dashed" onClick={handleDownloadJson}>
              {t.demo.downloadJson}
            </button>
            {/* the live region already says this; this copy is for people who see the page */}
            {status.text === t.demo.copyFailed && (
              <span className="copy-note" aria-hidden="true">
                {t.demo.copyFailed}
              </span>
            )}
          </div>
        </div>

        <ModelOutputs doc={doc} />
      </div>
    </section>
  )
}
