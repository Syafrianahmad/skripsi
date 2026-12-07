import { CONFIG } from '../data/results.ts'
import { useLang } from '../i18n/useLang.ts'

type Row = { label: string; value: string; mono?: boolean }

export function ConfigList() {
  const { t } = useLang()
  const c = t.results.config

  // four groups, so the two-column grid never leaves one on its own
  const groups: { title: string; rows: Row[] }[] = [
    {
      title: c.groups.data,
      rows: [
        { label: c.split, value: c.splitValue(CONFIG.trainSplitPercent) },
        { label: c.test, value: c.testValue(CONFIG.testDocs) },
        { label: c.reference, value: c.referenceValue },
      ],
    },
    {
      title: c.groups.model,
      rows: [
        { label: c.model, value: CONFIG.model, mono: true },
        { label: c.io, value: c.ioValue(CONFIG.maxInputTokens, CONFIG.maxOutputTokens, CONFIG.prefix) },
      ],
    },
    {
      title: c.groups.training,
      rows: [
        { label: c.epochs, value: c.epochsValue(CONFIG.epochs, CONFIG.earlyStoppingPatience) },
        { label: c.optimizer, value: c.optimizerValue(CONFIG.learningRate, CONFIG.batchSize, CONFIG.gradientAccumulation) },
        { label: c.hardware, value: `${CONFIG.hardware}, ${CONFIG.precision}` },
      ],
    },
    {
      title: c.groups.evaluation,
      rows: [
        { label: c.decoding, value: c.decodingValue(CONFIG.beams, CONFIG.noRepeatNgram) },
        { label: c.metrics, value: 'ROUGE-1, ROUGE-2, ROUGE-L' },
      ],
    },
  ]

  return (
    <div className="config-groups">
      {groups.map((g) => (
        <div key={g.title} className="config-group">
          <h3>{g.title}</h3>
          <dl className="config-list">
            {g.rows.map((r) => (
              <div key={r.label} className="config-row">
                <dt>{r.label}</dt>
                <dd className={r.mono ? 'mono' : undefined}>{r.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  )
}
