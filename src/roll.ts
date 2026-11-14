// Pure roll logic, kept apart from React so it can be tested.
// Phase 1 weights every eligible face equally; Phase 2 plugs ratings and
// recency into weightOf without changing the callers.

import type { Cuisine } from './cuisines'

export type Filters = { noHeavy: boolean; noSpicy: boolean; cheap: boolean }

export const NO_FILTERS: Filters = { noHeavy: false, noSpicy: false, cheap: false }

export function eligible(cuisines: Cuisine[], filters: Filters, vetoed: string[]): Cuisine[] {
  return cuisines.filter((c) => {
    if (vetoed.includes(c.id)) return false
    if (c.wildcard) return true
    if (filters.noHeavy && c.heavy) return false
    if (filters.noSpicy && c.spicy) return false
    if (filters.cheap && !c.cheap) return false
    return true
  })
}

export function weightOf(_c: Cuisine): number {
  return 1
}

/** Picks one item by weight. `rand` returns a number in [0, 1). Null if nothing has weight. */
export function pickWeighted<T>(items: T[], weight: (t: T) => number, rand: () => number = Math.random): T | null {
  const weights = items.map((t) => Math.max(0, weight(t)))
  const total = weights.reduce((a, b) => a + b, 0)
  if (total <= 0) return null
  let r = rand() * total
  for (let i = 0; i < items.length; i++) {
    if (weights[i] === 0) continue
    r -= weights[i]
    if (r < 0) return items[i]
  }
  // Float rounding can leave r at exactly 0; fall back to the last weighted item.
  for (let i = items.length - 1; i >= 0; i--) if (weights[i] > 0) return items[i]
  return null
}

export function roll(cuisines: Cuisine[], filters: Filters, vetoed: string[], rand: () => number = Math.random): Cuisine | null {
  return pickWeighted(eligible(cuisines, filters, vetoed), weightOf, rand)
}

/**
 * A "night" runs 5am to 5am local time, so ordering at 12:30am still counts as
 * the evening before and the vetoes stay spent.
 */
export function nightKey(now: Date = new Date()): string {
  const d = new Date(now.getTime() - 5 * 60 * 60 * 1000)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
