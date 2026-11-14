import { useEffect, useRef, useState } from 'react'
import ConfirmButton from './ConfirmButton'
import { uberEatsUrl, type Cuisine } from './cuisines'
import Die from './Die'
import Editor from './Editor'
import { eligible, roll, type Filters } from './roll'
import { PEOPLE, freshTonight, loadCuisines, loadTonight, saveCuisines, saveTonight, type Person, type Tonight } from './storage'

const FILTER_LABELS: [keyof Filters, string][] = [
  ['noHeavy', 'Nothing heavy'],
  ['noSpicy', 'No spicy'],
  ['cheap', 'Cheap night'],
]

const randomFace = (pool: Cuisine[]) => pool[Math.floor(Math.random() * pool.length)]

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function App() {
  const [cuisines, setCuisines] = useState<Cuisine[]>(loadCuisines)
  const [tonight, setTonight] = useState<Tonight>(loadTonight)
  const [view, setView] = useState<'roll' | 'edit'>('roll')
  // While rolling, the die flickers through faces before landing on the result.
  const [flicker, setFlicker] = useState<Cuisine | null>(null)
  const [rolling, setRolling] = useState(false)
  const timers = useRef<number[]>([])

  useEffect(() => saveCuisines(cuisines), [cuisines])
  useEffect(() => saveTonight(tonight), [tonight])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  // A phone left open overnight should start the new night fresh.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') setTonight(loadTonight())
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [])

  const result = cuisines.find((c) => c.id === tonight.resultId) ?? null
  const faceNumber = (c: Cuisine) => cuisines.indexOf(c) + 1
  const hasRolled = tonight.resultId !== null || tonight.vetoed.length > 0
  const vetoesLeft = PEOPLE.filter((p) => !tonight.vetoesUsed.includes(p))
  const isFinal = result !== null && vetoesLeft.length === 0

  function animateTo(next: Tonight) {
    const pool = eligible(cuisines, next.filters, next.vetoed)
    if (reducedMotion() || pool.length < 2) {
      setTonight(next)
      return
    }
    setRolling(true)
    setFlicker(randomFace(pool))
    // Delays grow so the die visibly slows down before it lands.
    const delays = [60, 60, 70, 70, 80, 90, 100, 120, 140, 170, 210, 260]
    let t = 0
    delays.forEach((d) => {
      t += d
      timers.current.push(
        window.setTimeout(() => setFlicker(randomFace(pool)), t),
      )
    })
    timers.current.push(
      window.setTimeout(() => {
        setFlicker(null)
        setRolling(false)
        setTonight(next)
        navigator.vibrate?.(30)
      }, t + 200),
    )
  }

  function doRoll() {
    const pick = roll(cuisines, tonight.filters, tonight.vetoed)
    animateTo({ ...tonight, resultId: pick?.id ?? null })
  }

  function veto(p: Person) {
    if (!result || tonight.vetoesUsed.includes(p)) return
    const vetoed = [...tonight.vetoed, result.id]
    const pick = roll(cuisines, tonight.filters, vetoed)
    animateTo({ ...tonight, vetoed, vetoesUsed: [...tonight.vetoesUsed, p], resultId: pick?.id ?? null })
  }

  function toggleFilter(key: keyof Filters) {
    setTonight({ ...tonight, filters: { ...tonight.filters, [key]: !tonight.filters[key] } })
  }

  if (view === 'edit') {
    return <Editor cuisines={cuisines} onChange={setCuisines} onDone={() => setView('roll')} />
  }

  const shown = rolling ? flicker : result

  return (
    <main className="roll">
      <h1>Takeout Picker</h1>

      <Die number={shown ? faceNumber(shown) : null} label={shown?.name ?? null} rolling={rolling} />

      {!hasRolled && !rolling && (
        <>
          <div className="chips" role="group" aria-label="Tonight's filters">
            {FILTER_LABELS.map(([key, label]) => (
              <button
                key={key}
                className="chip"
                aria-pressed={tonight.filters[key]}
                onClick={() => toggleFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>
          <button className="primary big" onClick={doRoll}>
            Roll
          </button>
        </>
      )}

      {hasRolled && !rolling && result && (
        <div className="actions">
          <a className="primary big" href={uberEatsUrl(result)} target="_blank" rel="noreferrer">
            Order this
          </a>
          {isFinal ? (
            <p className="note">Both vetoes spent. The die has spoken.</p>
          ) : (
            <div className="vetoes">
              {PEOPLE.map((p) => (
                <button key={p} className="veto" disabled={tonight.vetoesUsed.includes(p)} onClick={() => veto(p)}>
                  {tonight.vetoesUsed.includes(p) ? `${p} vetoed` : `${p}: veto`}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {hasRolled && !rolling && !result && (
        <p className="note">Nothing left on the die tonight. Start over and loosen a filter.</p>
      )}

      <footer>
        <button className="link" onClick={() => setView('edit')} disabled={rolling}>
          Edit faces
        </button>
        {hasRolled && (
          <ConfirmButton
            className="link"
            onConfirm={() => setTonight(freshTonight())}
            confirmLabel="Tap again: vetoes come back"
            disabled={rolling}
          >
            Start over
          </ConfirmButton>
        )}
        <span className="build">Build {__BUILD_TIME__}</span>
      </footer>
    </main>
  )
}

export default App
