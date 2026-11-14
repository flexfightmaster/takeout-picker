// localStorage persistence. Every read tolerates missing or corrupt data,
// because a broken parse must never stop dinner.

import { DEFAULT_CUISINES, type Cuisine } from './cuisines'
import { NO_FILTERS, nightKey, type Filters } from './roll'

export const PEOPLE = ['Xave', 'Soph'] as const
export type Person = (typeof PEOPLE)[number]

/** Everything that belongs to one night and resets the next. */
export type Tonight = {
  night: string
  filters: Filters
  resultId: string | null
  vetoed: string[] // cuisine ids removed by a veto tonight
  vetoesUsed: Person[]
}

const CUISINES_KEY = 'tp.cuisines.v1'
const TONIGHT_KEY = 'tp.tonight.v1'

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage full or blocked: the app still works for this session.
  }
}

export function loadCuisines(): Cuisine[] {
  const saved = read<Cuisine[]>(CUISINES_KEY)
  return Array.isArray(saved) && saved.length > 0 ? saved : DEFAULT_CUISINES
}

export function saveCuisines(cs: Cuisine[]) {
  write(CUISINES_KEY, cs)
}

export function freshTonight(): Tonight {
  return { night: nightKey(), filters: NO_FILTERS, resultId: null, vetoed: [], vetoesUsed: [] }
}

export function loadTonight(): Tonight {
  const saved = read<Tonight>(TONIGHT_KEY)
  if (!saved || saved.night !== nightKey()) return freshTonight()
  return { ...freshTonight(), ...saved }
}

export function saveTonight(t: Tonight) {
  write(TONIGHT_KEY, t)
}
