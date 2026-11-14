// A flat d20: a hexagon outline with the facets of the front face drawn in.
// The number is the face's position in the list; the cuisine name sits below.

type Props = { number: number | null; label: string | null; rolling: boolean }

function Die({ number, label, rolling }: Props) {
  return (
    <div className={rolling ? 'die rolling' : 'die'} aria-live="polite">
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <polygon className="die-body" points="100,8 180,54 180,146 100,192 20,146 20,54" />
        <polygon className="die-face" points="100,44 152,134 48,134" />
        <g className="die-edges">
          <line x1="100" y1="8" x2="100" y2="44" />
          <line x1="180" y1="54" x2="100" y2="44" />
          <line x1="20" y1="54" x2="100" y2="44" />
          <line x1="180" y1="54" x2="152" y2="134" />
          <line x1="20" y1="54" x2="48" y2="134" />
          <line x1="180" y1="146" x2="152" y2="134" />
          <line x1="20" y1="146" x2="48" y2="134" />
          <line x1="100" y1="192" x2="152" y2="134" />
          <line x1="100" y1="192" x2="48" y2="134" />
        </g>
        <text className="die-number" x="100" y="113" textAnchor="middle">
          {number ?? '?'}
        </text>
      </svg>
      <p className="die-label">{rolling ? (label ?? '…') : (label ?? 'What are we eating?')}</p>
    </div>
  )
}

export default Die
