import { BASELINE, SCENARIOS } from '../data/results.ts'
import { useLang } from '../i18n/useLang.ts'
import { scenarioHeatPercent } from '../lib/distribution.ts'
import { formatDec, formatInt } from '../lib/format.ts'
import { HeatCell } from './HeatCell.tsx'
import { MODEL_COLOR, MODEL_LABEL } from './models.ts'

type Score = 'rouge1' | 'rouge2' | 'rougeL'

// each column is coloured against its own lowest and highest model score
function share(key: Score, value: number): number {
  const column = SCENARIOS.map((sc) => sc[key])
  return scenarioHeatPercent(value, Math.min(...column), Math.max(...column))
}

export function ScenarioTable() {
  const { lang, t } = useLang()
  const s = t.results.scenarios
  const delta = (d: number) => (
    <span className={`delta-chip ${d === 0 ? 'is-zero' : 'is-gain'}`}>{d === 0 ? '0' : `+${formatDec(d, lang, 4)}`}</span>
  )
  const score = (key: Score, value: number, className = 'num') => (
    <HeatCell p={share(key, value)} className={className}>
      {formatDec(value, lang, 4)}
    </HeatCell>
  )

  return (
    <div className="sr">
      <div className="table-wrap" role="region" aria-label={t.results.scrollRegion(s.caption)} tabIndex={0}>
        <table className="data-table wide">
          <caption>{s.caption}</caption>
          <thead>
            <tr>
              <th scope="col">{s.scenario}</th>
              <th scope="col">{s.source}</th>
              <th scope="col" className="num">{s.pairs}</th>
              <th scope="col" className="num">ROUGE-1</th>
              <th scope="col" className="num">ROUGE-2</th>
              <th scope="col" className="num">{s.delta}</th>
              <th scope="col" className="num">ROUGE-L</th>
            </tr>
          </thead>
          <tbody>
            {SCENARIOS.map((sc) => (
              <tr key={sc.id} className={sc.id === 'hybrid' ? 'is-best' : undefined}>
                <th scope="row">
                  <span className="model-dot" aria-hidden="true" style={{ background: MODEL_COLOR[sc.id] }} />
                  {MODEL_LABEL[sc.id]}
                </th>
                <td>{s.sources[sc.id]}</td>
                <td className="num">{formatInt(sc.pairs, lang)}</td>
                {score('rouge1', sc.rouge1)}
                {score('rouge2', sc.rouge2)}
                <td className="num">{delta(sc.deltaFromMurni)}</td>
                {score('rougeL', sc.rougeL, 'num strong')}
              </tr>
            ))}
            <tr className="is-baseline">
              <th scope="row">
                <span className="model-dot is-baseline" aria-hidden="true" />
                {t.results.baselineName}
              </th>
              <td>{s.sources.baseline}</td>
              <td className="num">0</td>
              <td className="num"><span aria-hidden="true">-</span><span className="sr-only">{s.none}</span></td>
              <td className="num"><span aria-hidden="true">-</span><span className="sr-only">{s.none}</span></td>
              <td className="num">{delta(BASELINE.deltaFromMurni)}</td>
              <td className="num strong">{formatDec(BASELINE.rougeL, lang, 3)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="table-note">{s.heatNote}</p>
    </div>
  )
}
