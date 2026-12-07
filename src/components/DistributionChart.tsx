import { CONFIG, DOCS, MODEL_IDS } from '../data/results.ts'
import { useLang } from '../i18n/useLang.ts'
import { BIN_COUNT, binScores, heatPercent } from '../lib/distribution.ts'
import { formatDec } from '../lib/format.ts'
import { HeatCell } from './HeatCell.tsx'
import { MODEL_LABEL } from './models.ts'

const LOW_BINS = 5 // 0.0 to 0.5
const BINS = Array.from({ length: BIN_COUNT }, (_, b) => b)

const series = MODEL_IDS.map((m) => ({ id: m, bins: binScores(DOCS.map((d) => d.out[m].rl)) }))
const lowCount = (bins: readonly number[]) => bins.slice(0, LOW_BINS).reduce((a, b) => a + b, 0)
const maxCount = Math.max(...series.flatMap((s) => s.bins))

export function DistributionChart() {
  const { lang, t } = useLang()
  const c = t.results.distribution
  const edge = (i: number) => formatDec(i / BIN_COUNT, lang, 1)

  return (
    <figure className="chart-card sr">
      <figcaption>
        <h2>{c.title}</h2>
        <p>{c.subtitle}</p>
      </figcaption>
      <div className="table-wrap" role="region" aria-label={t.results.scrollRegion(c.tableCaption)} tabIndex={0}>
        <table className="heat-table">
          <caption className="sr-only">{c.tableCaption}</caption>
          <thead>
            <tr>
              <th scope="col" rowSpan={2}>
                {t.results.scenarios.scenario}
              </th>
              <th scope="colgroup" colSpan={LOW_BINS} className="heat-low">
                {c.lowBand}
              </th>
              <th scope="colgroup" colSpan={BIN_COUNT - LOW_BINS}>
                {c.highBand}
              </th>
            </tr>
            <tr>
              {BINS.map((b) => (
                <th key={b} scope="col">
                  <span aria-hidden="true">{edge(b)}</span>
                  <span className="sr-only">{(b === BIN_COUNT - 1 ? c.binRangeLast : c.binRange)(edge(b), edge(b + 1))}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {series.map((s) => (
              <tr key={s.id}>
                <th scope="row">{MODEL_LABEL[s.id]}</th>
                {s.bins.map((n, b) => (
                  <HeatCell key={b} p={heatPercent(n, maxCount)}>
                    {n}
                  </HeatCell>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="heat-summary" role="list">
        {series.map((s) => (
          <li key={s.id}>
            <span>{MODEL_LABEL[s.id]}</span>
            <strong>{lowCount(s.bins)}</strong>
            <span>{c.belowCount(CONFIG.testDocs)}</span>
          </li>
        ))}
      </ul>
      <p className="chart-note">{c.heatNote(maxCount)}</p>
    </figure>
  )
}
