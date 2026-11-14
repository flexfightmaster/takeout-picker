// The faces of the die. Tags drive tonight's quick filters:
// "nothing heavy" drops heavy, "no spicy" drops spicy, "cheap night" keeps only cheap.
// A wildcard face ignores filters and opens Uber Eats with no search.

export type Cuisine = {
  id: string
  name: string
  heavy: boolean
  spicy: boolean
  cheap: boolean
  wildcard?: boolean
}

type Seed = [name: string, heavy: boolean, spicy: boolean, cheap: boolean]

const seeds: Seed[] = [
  ['Pizza', true, false, true],
  ['Burgers', true, false, true],
  ['Thai', false, true, false],
  ['Indian', true, true, false],
  ['Chinese', false, false, true],
  ['Japanese / Sushi', false, false, false],
  ['Mexican', false, true, true],
  ['Italian', true, false, false],
  ['Vietnamese', false, false, true],
  ['Korean', false, true, false],
  ['Greek / Mediterranean', false, false, false],
  ['Middle Eastern', false, false, true],
  ['Fried Chicken', true, false, true],
  ['Fish and Chips', true, false, true],
  ['Sandwiches / Deli', false, false, true],
  ['Salads / Healthy', false, false, false],
  ['BBQ', true, false, false],
  ['Breakfast / Brunch', false, false, false],
  ['Dessert', false, false, true],
]

export function slug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'cuisine'
}

export const DEFAULT_CUISINES: Cuisine[] = [
  ...seeds.map(([name, heavy, spicy, cheap]) => ({ id: slug(name), name, heavy, spicy, cheap })),
  { id: 'wildcard', name: 'Wildcard', heavy: false, spicy: false, cheap: false, wildcard: true },
]

export function uberEatsUrl(c: Cuisine): string {
  if (c.wildcard) return 'https://www.ubereats.com/feed'
  // Search by the first part of names like "Japanese / Sushi".
  const term = c.name.split('/')[0].trim()
  return `https://www.ubereats.com/search?q=${encodeURIComponent(term)}`
}
