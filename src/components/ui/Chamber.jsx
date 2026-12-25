import { PARTIES } from '../../data/parties'

const PITCH = 7
const ROWS = 14
const AISLE = 26

// The Commons as it is really laid out: two sides facing each other. The government sits on
// the left, everyone else on the right, and your members take the benches nearest the aisle.
export default function Chamber({ seats = {}, governmentId = 'conservative', partners = [], playerColor = '#0c8599', label }) {
  const colorOf = (id) => (id === 'player' ? playerColor : PARTIES.find((p) => p.id === id)?.color ?? '#9aa8a2')
  const expand = (ids) => ids.flatMap((id) => Array(seats[id] ?? 0).fill(id))
  const others = Object.keys(seats)
    .filter((id) => id !== governmentId && id !== 'player' && !partners.includes(id))
    .sort((a, b) => seats[b] - seats[a])
  const left = expand([governmentId, ...partners])
  const right = expand([...(governmentId === 'player' ? [] : ['player']), ...others])
  const leftCols = Math.ceil(left.length / ROWS)
  const rightCols = Math.ceil(right.length / ROWS)
  const width = (leftCols + rightCols) * PITCH + AISLE
  const height = ROWS * PITCH + 2
  const dot = (id, i, side) => {
    const col = Math.floor(i / ROWS)
    const x = side === 'left' ? (leftCols - col) * PITCH - PITCH / 2 : leftCols * PITCH + AISLE + col * PITCH + PITCH / 2
    return (
      <circle
        key={`${side}${i}`}
        className={id === 'player' ? 'seat mine' : 'seat'}
        cx={x}
        cy={(i % ROWS) * PITCH + PITCH / 2 + 1}
        r={id === 'player' ? 3 : 2.4}
        fill={colorOf(id)}
        opacity={id === 'player' ? 1 : 0.55}
      />
    )
  }
  const aisleX = leftCols * PITCH + AISLE / 2
  return (
    <svg className="chamber" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label ?? `The Commons. You hold ${seats.player ?? 0} of ${left.length + right.length} seats.`}>
      <rect x={aisleX - 3.5} y={height / 2 - 16} width="7" height="32" rx="1.5" fill="currentColor" opacity="0.35" />
      {left.map((id, i) => dot(id, i, 'left'))}
      {right.map((id, i) => dot(id, i, 'right'))}
    </svg>
  )
}
