import type { Lang } from '../data/types.ts'

const SUPPORTED: readonly Lang[] = ['id', 'en']

const asLang = (value: string | null | undefined): Lang | undefined =>
  SUPPORTED.find((l) => l === value)

export function detectLang(langs: readonly string[] | undefined): Lang {
  for (const tag of langs ?? []) {
    const found = asLang(tag.toLowerCase().split('-')[0])
    if (found) return found
  }
  return 'en'
}

export function resolveLang(stored: string | null, langs: readonly string[] | undefined): Lang {
  return asLang(stored) ?? detectLang(langs)
}
