import { useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { PARTIES } from '../../data/parties'
import { CONSTITUENCIES } from '../../data/constituencies'
import { getSeries } from '../../engine/history'
import { BLOC_LABELS } from '../../utils/format'
import { Meter, Section, Segments } from '../ui/Bits'
import { TrendChart } from '../ui/Charts'
import Chamber from '../ui/Chamber'

export default function PollingTab() {
  const G = useGameStore((s) => s.G)
  const toggleTargetSeat = useGameStore((s) => s.toggleTargetSeat)
  const [view, setView] = useState('projected')
  const seats = (view === 'projected' ? G.seatsProjected : G.seatsActual) ?? {}
  const total = Object.values(seats).reduce((a, b) => a + b, 0)
  const targets = G.targetSeatIds ?? []
  const held = new Set((G.mps ?? []).map((m) => m.constituencyId))
  const targetable = CONSTITUENCIES.filter((s) => s.lean === 'marginal' && !held.has(s.id)).slice(0, 20)
  const blocs = Object.entries(G.blocs).sort((a, b) => b[1] - a[1])

  return (
    <>
      <Section title="The race">
        <TrendChart unit="%" series={[
          { label: 'You', short: 'You', color: G.partyColor, data: getSeries(G.history, 'polls', 104) },
          { label: 'Government', short: 'Gov', color: 'var(--muted)', data: getSeries(G.history, 'govPolls', 104) }
        ]} />
      </Section>
      <Section title="The Commons">
        <Segments label="Seats shown" value={view} onChange={setView} options={[{ id: 'projected', label: 'If you voted today' }, { id: 'actual', label: 'Sitting now' }]} />
        <Chamber seats={seats} governmentId={G.governmentPartyId} playerColor={G.partyColor} />
        <p className="chamber-key"><span>Government</span><span>Opposition</span></p>
        <ul className="legend seats-key">
          <li className="mine"><i style={{ background: G.partyColor }} />{G.party}<b>{seats.player ?? 0}</b></li>
          {Object.entries(seats).filter(([id]) => id !== 'player').sort((a, b) => b[1] - a[1]).map(([id, n]) => {
            const p = PARTIES.find((x) => x.id === id)
            return <li key={id}><i style={{ background: p?.color }} />{p?.shortName ?? id}<b>{n}</b></li>
          })}
        </ul>
        <p className="muted">{total} seats are modelled. A majority needs {Math.floor(total / 2) + 1}.</p>
      </Section>
      <Section title="Who is with you" aside="Support out of 100">
        {blocs.map(([k, v]) => <Meter key={k} label={BLOC_LABELS[k] ?? k} value={v} color={G.partyColor} />)}
      </Section>
      <Section title="Target seats" aside={`${targets.length} of 5 chosen`}>
        <p className="muted">Pick up to five marginals. Each gets a 15% lift to your vote there.</p>
        <div className="chips">
          {targetable.map((seat) => {
            const on = targets.includes(seat.id)
            return <button key={seat.id} aria-pressed={on} disabled={!on && targets.length >= 5} onClick={() => toggleTargetSeat(seat.id)}>{seat.name}</button>
          })}
        </div>
      </Section>
    </>
  )
}
