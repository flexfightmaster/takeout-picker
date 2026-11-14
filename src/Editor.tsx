import { useState } from 'react'
import ConfirmButton from './ConfirmButton'
import { DEFAULT_CUISINES, slug, type Cuisine } from './cuisines'

type Props = { cuisines: Cuisine[]; onChange: (cs: Cuisine[]) => void; onDone: () => void }

const TAGS: [keyof Pick<Cuisine, 'heavy' | 'spicy' | 'cheap'>, string][] = [
  ['heavy', 'Heavy'],
  ['spicy', 'Spicy'],
  ['cheap', 'Cheap'],
]

function uniqueId(name: string, taken: Cuisine[]): string {
  const base = slug(name)
  let id = base
  for (let n = 2; taken.some((c) => c.id === id); n++) id = `${base}-${n}`
  return id
}

function Editor({ cuisines, onChange, onDone }: Props) {
  const [draft, setDraft] = useState('')

  const update = (id: string, patch: Partial<Cuisine>) =>
    onChange(cuisines.map((c) => (c.id === id ? { ...c, ...patch } : c)))

  function remove(c: Cuisine) {
    if (cuisines.length <= 1) return
    onChange(cuisines.filter((x) => x.id !== c.id))
  }

  function add() {
    const name = draft.trim()
    if (!name) return
    onChange([...cuisines, { id: uniqueId(name, cuisines), name, heavy: false, spicy: false, cheap: false }])
    setDraft('')
  }

  return (
    <main className="editor">
      <header>
        <h1>Faces</h1>
        <button className="primary" onClick={onDone}>
          Done
        </button>
      </header>
      <p className="note">
        {cuisines.length} faces{cuisines.length !== 20 && ' (a real d20 has 20, but any number works)'}. Tags drive
        tonight's filters.
      </p>

      <ul>
        {cuisines.map((c, i) => (
          <li key={c.id}>
            <span className="num">{i + 1}</span>
            <input
              value={c.name}
              aria-label={`Face ${i + 1} name`}
              onChange={(e) => update(c.id, { name: e.target.value })}
              onBlur={(e) => !e.target.value.trim() && update(c.id, { name: 'Unnamed' })}
            />
            {c.wildcard ? (
              <span className="wild">opens Uber Eats, no search</span>
            ) : (
              <span className="tags">
                {TAGS.map(([key, label]) => (
                  <button
                    key={key}
                    className="chip small"
                    aria-pressed={c[key]}
                    onClick={() => update(c.id, { [key]: !c[key] })}
                  >
                    {label}
                  </button>
                ))}
              </span>
            )}
            <ConfirmButton
              className="remove"
              aria-label={`Remove ${c.name}`}
              confirmLabel="Remove?"
              disabled={cuisines.length <= 1}
              onConfirm={() => remove(c)}
            >
              ×
            </ConfirmButton>
          </li>
        ))}
      </ul>

      <form
        className="add"
        onSubmit={(e) => {
          e.preventDefault()
          add()
        }}
      >
        <input value={draft} placeholder="Add a cuisine" onChange={(e) => setDraft(e.target.value)} />
        <button className="primary" type="submit" disabled={!draft.trim()}>
          Add
        </button>
      </form>

      <ConfirmButton
        className="link"
        confirmLabel="Tap again: your edits are lost"
        onConfirm={() => onChange(DEFAULT_CUISINES)}
      >
        Reset to defaults
      </ConfirmButton>
    </main>
  )
}

export default Editor
