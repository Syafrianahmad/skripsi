import type { Part } from '../data/types.ts'

export function outputText(parts: readonly Part[]): string {
  return parts.map((p) => p.t).join('')
}

const normalize = (word: string) => word.toLowerCase().replace(/^[^\p{L}\p{N}<]+|[^\p{L}\p{N}>]+$/gu, '')

export function markAgainst(text: string, others: readonly Set<string>[]): Part[] {
  const tokens = text.split(/(\s+)/).filter(Boolean)
  const marks = tokens.map((t): 0 | 1 | null => {
    if (/^\s+$/.test(t)) return null
    const word = normalize(t)
    const shared = word === '' || others.some((set) => set.has(word))
    return shared ? 0 : 1
  })
  const parts: Part[] = []
  tokens.forEach((t, i) => {
    const d = marks[i] ?? (marks[i - 1] === 1 && marks[i + 1] === 1 ? 1 : 0)
    const last = parts[parts.length - 1]
    if (d === 1 && last?.d === 1) last.t += t
    else parts.push({ t, d })
  })
  return parts
}

export function wordSet(text: string): Set<string> {
  return new Set(text.split(/\s+/).map(normalize).filter(Boolean))
}
