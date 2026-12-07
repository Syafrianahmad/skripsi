import { useState } from 'react'
import { EPOCH_LOSS, EPOCH_ROUGE, MODEL_IDS, TRAIN_MINUTES, VALIDATION_DOCS } from '../data/results.ts'
import { useLang } from '../i18n/useLang.ts'
import { type ChartMetric, METRIC_ORDER, polyline, spreadLabels, xEpoch, yLossLog, yScore } from '../lib/chart.ts'
import { formatDec } from '../lib/format.ts'
import { SeriesMarker, YAxis, YAxisLog } from './ChartAxes.tsx'
import { ChartTable } from './ChartTable.tsx'
import { MODEL_COLOR, MODEL_DASH, MODEL_LABEL } from './models.ts'
import { TabList } from './TabList.tsx'

const EPOCHS = [1, 2, 3, 4, 5, 6, 7, 8]

const VIEWS = ['chart', 'table'] as const
// room for one 13px label under another
const LABEL_GAP = 18

export function CurveChart() {
  const { lang, t } = useLang()
  const c = t.results.curve
  const d = t.results.chartData
  const [metric, setMetric] = useState<ChartMetric>('rouge')
  const [view, setView] = useState<(typeof VIEWS)[number]>('chart')
  const data = metric === 'rouge' ? EPOCH_ROUGE : EPOCH_LOSS
  const digits = metric === 'rouge' ? 4 : 3
  const y = metric === 'rouge' ? yScore : yLossLog
  const labels: Record<ChartMetric, string> = { rouge: 'ROUGE-L', loss: c.lossLabel }
  const labelY = spreadLabels(
    MODEL_IDS.map((m) => y(data[m][EPOCHS.length - 1]) + 4),
    LABEL_GAP,
  )

  return (
    <section id="kurva" className="chart-card sr" aria-labelledby="curve-title" tabIndex={-1}>
      <div className="chart-head">
        <div>
          <h2 id="curve-title">{c.title}</h2>
          <p>{c.subtitle(VALIDATION_DOCS.murni, VALIDATION_DOCS.gtrans, VALIDATION_DOCS.hybrid)}</p>
        </div>
        <div className="segmented" role="group" aria-label={c.metricLabel}>
          {METRIC_ORDER.map((m) => (
            <button key={m} type="button" id={`curve-metric-${m}`} aria-pressed={metric === m} onClick={() => setMetric(m)}>
              {labels[m]}
            </button>
          ))}
        </div>
      </div>
      <TabList
        label={c.tabsLabel}
        tabs={VIEWS}
        labels={t.results.views}
        value={view}
        onChange={setView}
        idPrefix="curve"
        panelId="curve-panel"
      />

      <div id="curve-panel" className="tab-panel" role="tabpanel" aria-labelledby={`curve-tab-${view}`}>
        {view === 'chart' ? (
          <>
            <div className="chart-scroll" role="region" aria-label={t.results.scrollRegion(c.title)} tabIndex={0}>
              <svg className="chart" viewBox="0 0 680 330" role="img" aria-label={metric === 'rouge' ? c.rougeAlt : c.lossAlt}>
                {metric === 'rouge' ? <YAxis right={600} lang={lang} /> : <YAxisLog right={600} lang={lang} />}
                <g className="chart-ticks" textAnchor="middle">
                  {EPOCHS.map((e) => (
                    <text key={e} x={xEpoch(e)} y="302">
                      {e}
                    </text>
                  ))}
                </g>
                <text className="chart-axis-title" x="330" y="324" textAnchor="middle">
                  {c.xAxis}
                </text>
                {MODEL_IDS.map((m, mi) => {
                  const values = data[m]
                  return (
                    <g key={`${metric}-${m}`}>
                      <polyline
                        className={MODEL_DASH[m] ? 'pt' : 'line'}
                        fill="none"
                        strokeWidth="2"
                        strokeLinejoin="round"
                        strokeDasharray={MODEL_DASH[m]}
                        style={{ stroke: MODEL_COLOR[m], animationDelay: `${mi * 150}ms` }}
                        points={polyline(values.map((v, i) => [xEpoch(i + 1), y(v)]))}
                      />
                      {values.map((v, i) => (
                        <SeriesMarker
                          key={i}
                          model={m}
                          className="pt"
                          cx={xEpoch(i + 1)}
                          cy={y(v)}
                          r={5}
                          title={c.pointTitle(MODEL_LABEL[m], i + 1, formatDec(v, lang, digits))}
                          style={{ animationDelay: `${600 + i * 60}ms` }}
                        />
                      ))}
                      <text className="pt chart-label series-label" x="612" y={labelY[mi]} fontSize="13" style={{ animationDelay: '1100ms' }}>
                        {MODEL_LABEL[m]}
                      </text>
                    </g>
                  )
                })}
              </svg>
            </div>
            {metric === 'loss' && <p className="chart-note">{c.logNote(formatDec(EPOCH_LOSS.murni[0], lang, 3))}</p>}
          </>
        ) : (
          <div className="table-wrap" role="region" aria-label={t.results.scrollRegion(c.title)} tabIndex={0}>
            <ChartTable
              caption={`${c.title}: ${labels[metric]}`}
              headers={[d.epoch, ...MODEL_IDS.map((m) => MODEL_LABEL[m])]}
              rows={EPOCHS.map((e, i) => ({
                label: String(e),
                cells: MODEL_IDS.map((m) => formatDec(data[m][i], lang, digits)),
              }))}
            />
          </div>
        )}
      </div>

      <div className="legend-row">
        {view === 'chart' &&
          MODEL_IDS.map((m) => (
            <span key={m} className="legend-item">
              <svg width="26" height="12" aria-hidden="true">
                <line
                  x1="0"
                  y1="6"
                  x2="26"
                  y2="6"
                  strokeWidth="2"
                  style={{ stroke: MODEL_COLOR[m] }}
                  strokeDasharray={MODEL_DASH[m]}
                />
                <SeriesMarker model={m} cx={13} cy={6} r={4} />
              </svg>
              {MODEL_LABEL[m]}
            </span>
          ))}
        <span>{c.trainTime(TRAIN_MINUTES.murni, TRAIN_MINUTES.gtrans, TRAIN_MINUTES.hybrid)}</span>
      </div>
    </section>
  )
}
