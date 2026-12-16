import { useEffect, useState } from 'react'
import { CaseSteps } from '../components/CaseSteps.tsx'
import { Findings } from '../components/Findings.tsx'
import { Hero } from '../components/Hero.tsx'
import { Masthead } from '../components/Masthead.tsx'
import { Summarizer } from '../components/Summarizer.tsx'
import { DOC_BY_ID, FEATURED_IDS } from '../data/results.ts'
import { useLang } from '../i18n/useLang.ts'
import { type FilterKey, storyIds } from '../lib/findings.ts'
import { goToSection, linkedStory, shortStoryId } from '../lib/route.ts'
import { nextStoryId } from '../lib/shuffle.ts'

const isKnown = (id: number) => DOC_BY_ID.has(id)

function startingId(story: number | undefined): number {
  return story !== undefined && isKnown(story) ? story : FEATURED_IDS[0]
}

function missingId(story: number | undefined): number | undefined {
  return story !== undefined && !isKnown(story) ? story : undefined
}

export function DemoPage({ story }: { story: number | undefined }) {
  const { t } = useLang()
  const [sel, setSel] = useState(() => ({
    id: startingId(story),
    filter: null as FilterKey | null,
    gen: 0,
    missing: missingId(story),
  }))
  const [prevStory, setPrevStory] = useState(story)

  if (story !== prevStory) {
    setPrevStory(story)
    const linked = linkedStory(prevStory, story)
    if (linked !== undefined) {
      setSel({ id: startingId(linked), filter: null, gen: sel.gen + 1, missing: missingId(linked) })
    }
  }

  useEffect(() => {
    document.title = t.meta.demoTitle
  }, [t.meta.demoTitle])

  function handlePick(id: number) {
    setSel((s) => ({ ...s, id, missing: undefined }))
  }

  function handleFilter(filter: FilterKey | null) {
    const ids = storyIds(filter)
    const id = ids.includes(sel.id) ? sel.id : ids[0]
    setSel((s) => ({ ...s, id, filter, missing: undefined }))
  }

  function handleShuffle() {
    handlePick(nextStoryId(sel.id, sel.filter, Math.random))
  }

  function handleShowStories(filter: FilterKey) {
    handleFilter(filter)
    goToSection('alat')
  }

  const notice = sel.missing === undefined ? '' : t.demo.storyNotFound(shortStoryId(sel.missing), sel.id)

  return (
    <>
      <Masthead page="demo">
        <Hero />
      </Masthead>
      <main id="main" tabIndex={-1} className="demo-main container">
        <p role="status" className="story-notice">{notice}</p>
        <Summarizer
          key={sel.gen}
          id={sel.id}
          filter={sel.filter}
          onPick={handlePick}
          onFilter={handleFilter}
          onShuffle={handleShuffle}
        />
        <Findings onShow={handleShowStories} />
        <CaseSteps />
      </main>
    </>
  )
}
