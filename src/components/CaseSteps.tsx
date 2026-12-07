import { useLang } from '../i18n/useLang.ts'
import { splitSentences } from '../lib/words.ts'

export function CaseSteps() {
  const { t } = useLang()

  return (
    <section id="di-balik-layar" className="behind">
      <h2 className="section-title sr">{t.behind.title}</h2>
      <div className="behind-list">
        {/* one `name` makes the browser keep a single item open; index keys keep it open across a language switch */}
        {t.behind.steps.map((step, i) => (
          <details key={i} name="behind" className="behind-item sr" open={i === 0}>
            <summary className="behind-head">
              <h3>{step.title}</h3>
              <span className="behind-preview" aria-hidden="true">
                {splitSentences(step.body)[0]}
              </span>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </summary>
            <p>{step.body}</p>
          </details>
        ))}
      </div>
      <a href="#/hasil" className="btn-outline sr">
        {t.behind.toResults}
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </a>
    </section>
  )
}
