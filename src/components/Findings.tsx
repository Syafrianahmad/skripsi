import type { ReactNode } from 'react'
import { BASELINE, CONFIG, FINDINGS, getDoc, MODEL_IDS, NGRAM_NEW, SCENARIO_BY_ID } from '../data/results.ts'
import type { ModelId } from '../data/types.ts'
import { useLang } from '../i18n/useLang.ts'
import { outputText } from '../lib/compare.ts'
import type { FilterKey } from '../lib/findings.ts'
import { formatDec } from '../lib/format.ts'
import { MODEL_LABEL } from './models.ts'

const hybridScore = SCENARIO_BY_ID.hybrid.rougeL
// first three words of the real Hybrid output for story #69
const AKU_OPENING = outputText(getDoc(69).out.hybrid.parts).split(/\s+/).slice(0, 3).join(' ')

type Row = { mono: string; lang?: string; title: string; body: string; meta?: string; cell: (m: ModelId) => ReactNode }

/**
 * One table, findings by model. Below 768px CSS turns each row into a card, so the roles are written out:
 * some browsers drop table semantics when the display changes.
 */
export function Findings({ onShow }: { onShow: (filter: FilterKey) => void }) {
  const { lang, t } = useLang()
  const f = t.findings
  const total = CONFIG.testDocs

  /** A count that filters the Demo to the stories it counts. Its name starts with what is visible. */
  const stat = (filter: FilterKey, count: number, rest: string, title: string, m: ModelId) => (
    <button type="button" className="stat-link" aria-describedby="findings-hint" onClick={() => onShow(filter)}>
      <strong>{count}</strong>
      {rest}
      <span className="sr-only">
        , {MODEL_LABEL[m]}, {title}
      </span>
    </button>
  )

  const rows: Row[] = [
    {
      mono: '<extra_id_0>',
      title: f.extraIdTitle,
      body: f.extraIdBody,
      cell: (m) => m !== 'hybrid' && stat(`extraId:${m}`, FINDINGS.extraIdToken[m], `/${total}`, f.extraIdTitle, m),
    },
    {
      mono: AKU_OPENING,
      lang: 'jv',
      title: f.akuTitle,
      body: f.akuBody,
      cell: (m) =>
        m === 'hybrid' && (
          <>
            {stat('aku:hybrid', FINDINGS.akuOpening.hybrid, `/${total} ${f.akuMark}`, f.akuTitle, m)}
            {stat('quote:hybrid', FINDINGS.akuOpening.quoted, `/${total} ${f.quoteMark}`, f.akuTitle, m)}
          </>
        ),
    },
    {
      mono: f.noveltyKey,
      title: f.noveltyTitle,
      body: f.noveltyBody,
      cell: (m) => <strong>{formatDec(NGRAM_NEW[m].oneGram, lang, 1)}%</strong>,
    },
    {
      mono: f.shortLead2Key,
      title: f.shortLead2Title,
      body: f.shortLead2Body,
      meta: f.shortLead2Meta,
      cell: (m) => stat(`low:${m}`, FINDINGS.shortLead2[m], '', f.shortLead2Title, m),
    },
  ]

  return (
    <section id="temuan" className="findings" aria-labelledby="temuan-judul" tabIndex={-1}>
      <h2 id="temuan-judul" className="section-title sr">{f.title}</h2>
      <p className="findings-hint" id="findings-hint">{f.showHint}</p>
      <table className="matrix sr" role="table">
        <caption className="sr-only">{f.tableCaption}</caption>
        <thead role="rowgroup">
          <tr role="row">
            <th scope="col" role="columnheader">{f.column}</th>
            {MODEL_IDS.map((m) => (
              <th key={m} scope="col" role="columnheader">
                {MODEL_LABEL[m]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {rows.map((row) => (
            <tr key={row.title} role="row">
              <th scope="row" role="rowheader">
                <span className="finding-key" lang={row.lang}>
                  {row.mono}
                </span>
                <h3>{row.title}</h3>
                <p>{row.body}</p>
                {row.meta && <p className="finding-meta">{row.meta}</p>}
              </th>
              {MODEL_IDS.map((m) => (
                <td key={m} role="cell" className={`cell-${m}`}>
                  <span className="cell-model" aria-hidden="true">
                    {MODEL_LABEL[m]}
                  </span>
                  {row.cell(m) || (
                    <>
                      <span aria-hidden="true">–</span>
                      <span className="sr-only">{t.results.scenarios.none}</span>
                    </>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="baseline sr">
        <div className="baseline-score">
          {formatDec(BASELINE.rougeL, lang, 3)} &gt; {formatDec(hybridScore, lang, 4)}
          <small>{f.baselineCaption}</small>
        </div>
        <p>{f.baselineBody}</p>
      </div>
    </section>
  )
}
