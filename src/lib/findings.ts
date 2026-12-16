import { DOCS } from '../data/results.ts'
import type { Doc, ModelId } from '../data/types.ts'
import { outputText } from './compare.ts'

type FilterKind = 'extraId' | 'aku' | 'quote' | 'low'
export type FilterKey = `${FilterKind}:${ModelId}`

const MATCH: Record<FilterKind, (d: Doc, m: ModelId) => boolean> = {
  extraId: (d, m) => outputText(d.out[m].parts).includes('<extra_id_'),
  aku: (d, m) => /^\s*Aku/i.test(outputText(d.out[m].parts)),
  quote: (d, m) => /^\s*["“]/.test(outputText(d.out[m].parts)),
  low: (d, m) => d.out[m].rl < 0.5,
}

export const FILTER_KEYS: readonly FilterKey[] = [
  'extraId:murni',
  'extraId:gtrans',
  'aku:hybrid',
  'quote:hybrid',
  'low:murni',
  'low:gtrans',
  'low:hybrid',
]

export function matchesFilter(d: Doc, filter: FilterKey): boolean {
  const [kind, model] = filter.split(':') as [FilterKind, ModelId]
  return MATCH[kind](d, model)
}

export function storyIds(filter: FilterKey | null): number[] {
  if (!filter) return DOCS.map((d) => d.id)
  return DOCS.filter((d) => matchesFilter(d, filter)).map((d) => d.id)
}

export function searchStories(query: string, filter: FilterKey | null): Doc[] {
  const pool = filter ? DOCS.filter((d) => matchesFilter(d, filter)) : DOCS
  const q = query.trim().toLowerCase()
  const num = /^#?(\d+)$/.exec(q)?.[1]
  return pool.filter((d) => (num ? String(d.id).startsWith(num) : d.title.toLowerCase().includes(q)))
}
