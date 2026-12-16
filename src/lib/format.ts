import type { Lang } from '../data/types.ts'

const LOCALE: Record<Lang, string> = { id: 'id-ID', en: 'en-US' }

const formatters = new Map<string, Intl.NumberFormat>()

const decimalFormatter = (lang: Lang, digits: number): Intl.NumberFormat => {
  const key = `${lang}:${digits}`
  let formatter = formatters.get(key)
  if (!formatter) {
    formatter = new Intl.NumberFormat(LOCALE[lang], { minimumFractionDigits: digits, maximumFractionDigits: digits })
    formatters.set(key, formatter)
  }
  return formatter
}

export function formatDec(n: number, lang: Lang, digits: number): string {
  if (!Number.isFinite(n)) return '-'
  const rounded = Number(n.toFixed(digits))
  return decimalFormatter(lang, digits).format(rounded === 0 ? 0 : rounded)
}

export function formatInt(n: number, lang: Lang): string {
  return formatDec(n, lang, 0)
}

export function gainPercent(value: number, base: number, lang: Lang): string {
  return formatDec((value / base - 1) * 100, lang, 1)
}
