import { describe, expect, it } from 'vitest'
import { DEFAULT_CUISINES, uberEatsUrl, type Cuisine } from './cuisines'
import { eligible, nightKey, NO_FILTERS, pickWeighted, roll } from './roll'

const c = (id: string, tags: Partial<Cuisine> = {}): Cuisine => ({
  id,
  name: id,
  heavy: false,
  spicy: false,
  cheap: false,
  ...tags,
})

const list = [
  c('pizza', { heavy: true, cheap: true }),
  c('thai', { spicy: true }),
  c('salad'),
  c('wild', { wildcard: true, heavy: true, spicy: true }),
]
const ids = (cs: Cuisine[]) => cs.map((x) => x.id)

describe('eligible', () => {
  it('keeps everything with no filters or vetoes', () => {
    expect(ids(eligible(list, NO_FILTERS, []))).toEqual(['pizza', 'thai', 'salad', 'wild'])
  })
  it('nothing heavy drops heavy faces', () => {
    expect(ids(eligible(list, { ...NO_FILTERS, noHeavy: true }, []))).toEqual(['thai', 'salad', 'wild'])
  })
  it('no spicy drops spicy faces', () => {
    expect(ids(eligible(list, { ...NO_FILTERS, noSpicy: true }, []))).toEqual(['pizza', 'salad', 'wild'])
  })
  it('cheap night keeps only cheap faces, plus wildcard', () => {
    expect(ids(eligible(list, { ...NO_FILTERS, cheap: true }, []))).toEqual(['pizza', 'wild'])
  })
  it('vetoed faces are gone, wildcard included', () => {
    expect(ids(eligible(list, NO_FILTERS, ['thai', 'wild']))).toEqual(['pizza', 'salad'])
  })
})

describe('pickWeighted', () => {
  const items = ['a', 'b', 'c']
  it('maps rand across the weight ranges', () => {
    const w = (t: string) => ({ a: 1, b: 2, c: 1 })[t]!
    expect(pickWeighted(items, w, () => 0)).toBe('a')
    expect(pickWeighted(items, w, () => 0.24)).toBe('a')
    expect(pickWeighted(items, w, () => 0.25)).toBe('b')
    expect(pickWeighted(items, w, () => 0.74)).toBe('b')
    expect(pickWeighted(items, w, () => 0.75)).toBe('c')
    expect(pickWeighted(items, w, () => 0.999999)).toBe('c')
  })
  it('never picks a zero-weight item', () => {
    const w = (t: string) => (t === 'b' ? 1 : 0)
    for (const r of [0, 0.3, 0.6, 0.99]) expect(pickWeighted(items, w, () => r)).toBe('b')
  })
  it('returns null when empty or all weights are zero', () => {
    expect(pickWeighted([], () => 1)).toBeNull()
    expect(pickWeighted(items, () => 0)).toBeNull()
  })
  it('is roughly uniform with equal weights', () => {
    const counts: Record<string, number> = { a: 0, b: 0, c: 0 }
    for (let i = 0; i < 30000; i++) counts[pickWeighted(items, () => 1)!]++
    for (const k of items) expect(counts[k]).toBeGreaterThan(9000)
  })
})

describe('roll', () => {
  it('returns null when filters and vetoes leave nothing', () => {
    expect(roll([c('pizza', { heavy: true })], { ...NO_FILTERS, noHeavy: true }, [])).toBeNull()
  })
  it('never returns a vetoed face', () => {
    for (let i = 0; i < 200; i++) expect(roll(list, NO_FILTERS, ['pizza', 'thai'])!.id).not.toMatch(/pizza|thai/)
  })
})

describe('nightKey', () => {
  it('counts after-midnight as the previous night', () => {
    expect(nightKey(new Date(2026, 10, 15, 0, 30))).toBe('2026-11-14')
    expect(nightKey(new Date(2026, 10, 15, 4, 59))).toBe('2026-11-14')
    expect(nightKey(new Date(2026, 10, 15, 5, 0))).toBe('2026-11-15')
    expect(nightKey(new Date(2026, 10, 14, 19, 0))).toBe('2026-11-14')
  })
})

describe('defaults', () => {
  it('has 20 faces with unique ids and one wildcard', () => {
    expect(DEFAULT_CUISINES).toHaveLength(20)
    expect(new Set(ids(DEFAULT_CUISINES)).size).toBe(20)
    expect(DEFAULT_CUISINES.filter((x) => x.wildcard)).toHaveLength(1)
  })
  it('builds Uber Eats links', () => {
    expect(uberEatsUrl(c('x', { name: 'Japanese / Sushi' }))).toBe('https://www.ubereats.com/search?q=Japanese')
    expect(uberEatsUrl(c('w', { wildcard: true }))).toBe('https://www.ubereats.com/feed')
  })
})
