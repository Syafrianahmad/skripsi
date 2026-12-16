export type Lang = 'id' | 'en'

export type ModelId = 'murni' | 'gtrans' | 'hybrid'

export type FeaturedTag = 'best' | 'mid' | 'worst'

export type Part = { t: string; d: 0 | 1 }

export type Doc = {
  id: number
  title: string
  tag: FeaturedTag | 'rand'
  words: number
  sentences: number
  excerpt: string
  ref: string
  out: Record<ModelId, { rl: number; parts: Part[] }>
  tr?: Record<Lang, string>
}
