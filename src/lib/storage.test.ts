import { afterEach, describe, expect, it, vi } from 'vitest'
import { readStored, writeStored } from './storage.ts'

describe('storage without localStorage', () => {
  it('reads null instead of throwing', () => {
    expect(readStored('lang')).toBeNull()
  })

  it('ignores writes instead of throwing', () => {
    expect(() => writeStored('lang', 'id')).not.toThrow()
  })
})

describe('storage with a throwing localStorage', () => {
  const blocked = {
    getItem() {
      throw new Error('blocked')
    },
    setItem() {
      throw new Error('blocked')
    },
  }

  afterEach(() => vi.unstubAllGlobals())

  it('reads null instead of throwing', () => {
    vi.stubGlobal('localStorage', blocked)
    expect(readStored('theme')).toBeNull()
  })

  it('ignores writes instead of throwing', () => {
    vi.stubGlobal('localStorage', blocked)
    expect(() => writeStored('theme', 'dark')).not.toThrow()
  })
})

describe('storage with unexpected values', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('returns null for a missing key', () => {
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} })
    expect(readStored('theme')).toBeNull()
  })

  it('returns an invalid stored value unchanged', () => {
    vi.stubGlobal('localStorage', { getItem: () => 'sepia', setItem: () => {} })
    expect(readStored('theme')).toBe('sepia')
  })
})
