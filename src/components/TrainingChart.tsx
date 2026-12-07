import { useState } from 'react'
import { BASELINE, SCENARIOS } from '../data/results.ts'
import { useLang } from '../i18n/useLang.ts'
import { polyline, xPairs, yScore } from '../lib/chart.ts'
import { formatDec, formatInt } from '../lib/format.ts'
import { SeriesMarker, YAxis } from './ChartAxes.tsx'
import { ChartTable } from './ChartTable.tsx'
import { ConfigList } from './ConfigList.tsx'
import { MODEL_LABEL } from './models.ts'
import { TabList } from './TabList.tsx'

const X_TICKS = [0, 500, 1000, 1500]
const VIEWS = ['chart', 'table', 'setup'] as const

export function TrainingChart() {
  const { lang, t } = useLang()
  const c = t.results.training
  const [view, setView] = useState<(typeof VIEWS)[number]>('chart')
  const s = t.results.scenarios
  const points = SCENARIOS.map((sc) => ({ ...sc, x: xPairs(sc.pairs), y: yScore(sc.rougeL) }))
  const alt = SCENARIOS.map((sc) =>
    c.pointTitle(MODEL_LABEL[sc.id], formatInt(sc.pairs, lang), formatDec(sc.rougeL, lang, 4)),
  ).join('; ')
  const baselineY = yScore(BASELINE.rougeL)

  const baselineScore = formatDec(BASELINE.rougeL, lang, 3)

  return (
    <section className="chart-card sr" aria-labelledby="training-title">
      <div>
        <h2 id="training-title">{c.title}</h2>
        <p>{c.subtitle}</p>
      </div>
      <TabList
        label={c.tabsLabel}
        tabs={VIEWS}
        labels={t.results.views}
        value={view}
        onChange={setView}
        idPrefix="training"
        panelId="training-panel"
      />
      {/* the setup list has nothing focusable inside, so the panel is the tab stop there */}
      <div
        id="training-panel"
        className="tab-panel"
        role="tabpanel"
        aria-labelledby={`training-tab-${view}`}
        tabIndex={view === 'setup' ? 0 : undefined}
      >
        {view === 'chart' && (
          <>
            <div className="chart-scroll" role="region" aria-label={t.results.scrollRegion(c.title)} tabIndex={0}>
              <svg className="chart" viewBox="0 0 640 330" role="img" aria-label={c.alt(alt)}>
                <YAxis right={620} lang={lang} />
                <g className="chart-ticks" textAnchor="middle">
                  {X_TICKS.map((n) => (
                    <text key={n} x={xPairs(n)} y="302">
                      {formatInt(n, lang)}
                    </text>
                  ))}
                </g>
                <text className="chart-axis-title" x="340" y="324" textAnchor="middle">
                  {c.xAxis}
                </text>
                <line className="chart-baseline" x1="60" y1={baselineY} x2="620" y2={baselineY} />
                <text className="chart-note-text" x="62" y={baselineY - 8}>
                  {c.baselineLabel(baselineScore)}
                </text>
                <polyline
                  className="line"
                  fill="none"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  style={{ stroke: 'var(--primary)' }}
                  points={polyline(points.map((p) => [p.x, p.y]))}
                />
                {points.map((p, i) => (
                  <SeriesMarker
                    key={p.id}
                    model={p.id}
                    className="pt"
                    cx={p.x}
                    cy={p.y}
                    r={p.id === 'hybrid' ? 9 : 7}
                    title={c.pointTitle(MODEL_LABEL[p.id], formatInt(p.pairs, lang), formatDec(p.rougeL, lang, 4))}
                    style={{ animationDelay: `${500 + i * 250}ms` }}
                  />
                ))}
                <g className="pt chart-label" style={{ animationDelay: '1100ms' }} fontSize="13">
                  {points.map((p) =>
                    p.id === 'hybrid' ? (
                      <text key={p.id} x={p.x} y={p.y + 28} textAnchor="middle" fontWeight="500">
                        {MODEL_LABEL[p.id]} {formatDec(p.rougeL, lang, 4)}
                      </text>
                    ) : (
                      <text key={p.id} x={p.x + 12} y={p.y + 19}>
                        {MODEL_LABEL[p.id]} {formatDec(p.rougeL, lang, 4)}
                      </text>
                    ),
                  )}
                </g>
              </svg>
            </div>
            <div className="legend-row">
              {SCENARIOS.map((sc) => (
                <span key={sc.id} className="legend-item">
                  <svg width="12" height="12" aria-hidden="true">
                    <SeriesMarker model={sc.id} cx={6} cy={6} r={5} />
                  </svg>
                  {MODEL_LABEL[sc.id]} · {t.results.pairsCount(formatInt(sc.pairs, lang))}
                </span>
              ))}
              <span className="legend-item">
                <svg width="26" height="12" aria-hidden="true">
                  <line className="chart-baseline" x1="0" y1="6" x2="26" y2="6" />
                </svg>
                {t.results.baselineName} · {baselineScore}
              </span>
            </div>
          </>
        )}
        {view === 'table' && (
          <div className="table-wrap" role="region" aria-label={t.results.scrollRegion(c.title)} tabIndex={0}>
            <ChartTable
              caption={c.title}
              headers={[s.scenario, s.pairs, 'ROUGE-L']}
              rows={[
                ...SCENARIOS.map((sc) => ({
                  label: MODEL_LABEL[sc.id],
                  cells: [formatInt(sc.pairs, lang), formatDec(sc.rougeL, lang, 4)],
                })),
                { label: t.results.baselineName, cells: [formatInt(0, lang), baselineScore], className: 'is-baseline' },
              ]}
            />
          </div>
        )}
        {view === 'setup' && <ConfigList />}
      </div>
    </section>
  )
}
