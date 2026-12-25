import { useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { PARTIES } from '../../data/parties'
import { CONSTITUENCIES } from '../../data/constituencies'
import { marginOf, majorityOf, seatVote, nationalShares } from '../../engine/seats'
import { mainRivalId } from '../../engine/election'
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
  const targets = G.targetSeatIds ?? []
  // The seats you are closest to taking, which is where extra effort counts.
  const shares = nationalShares({ player: G.polls, main: G.govPolls, mainId: mainRivalId(G) })
  const targetable = CONSTITUENCIES
    .map((seat, i) => ({ seat, i }))
    .filter(({ seat, i }) => seat.lean !== 'ni' && G.seatWinners?.[i] !== 'player')
    .map(({ seat }) => ({ ...seat, margin: marginOf(seatVote(seat, shares, { startType: G.startType, ideology: G.ideology })) }))
    .sort((a, b) => Math.abs(a.margin) - Math.abs(b.margin) || targets.includes(b.id) - targets.includes(a.id))
  const shown = [...CONSTITUENCIES.filter((s) => targets.includes(s.id)), ...targetable.filter((s) => !targets.includes(s.id)).slice(0, 16)]
  const blocs = Object.entries(G.blocs).sort((a, b) => b[1] - a[1])

  return (
    <>
      <Section title="The race">
        <TrendChart unit="%" series={[
          { label: 'You', short: 'You', color: G.partyColor, data: getSeries(G.history, 'polls', 104) },
          { label: G.inPower ? 'Opposition' : 'Government', short: G.inPower ? 'Opp' : 'Gov', color: 'var(--muted)', data: getSeries(G.history, 'govPolls', 104) }
        ]} />
      </Section>
      <Section title="The Commons">
        <Segments label="Seats shown" value={view} onChange={setView} options={[{ id: 'projected', label: 'If you voted today' }, { id: 'actual', label: 'Sitting now' }]} />
        <Chamber seats={seats} governmentId={G.governmentPartyId} partners={G.coalition?.partners} playerColor={G.partyColor} />
        <p className="chamber-key"><span>Government</span><span>Opposition</span></p>
        <ul className="legend seats-key">
          <li className="mine"><i style={{ background: G.partyColor }} />{G.party}<b>{seats.player ?? 0}</b></li>
          {Object.entries(seats).filter(([id]) => id !== 'player').sort((a, b) => b[1] - a[1]).map(([id, n]) => {
            const p = PARTIES.find((x) => x.id === id)
            return <li key={id}><i style={{ background: p?.color ?? '#9aa8a2' }} />{p?.shortName ?? 'Others'}<b>{n}</b></li>
          })}
        </ul>
        <p className="muted">650 seats. A majority needs {majorityOf(seats)}, because Sinn Féin do not take theirs.</p>
      </Section>
      <Section title="Who is with you" aside="Support out of 100">
        {blocs.map(([k, v]) => <Meter key={k} label={BLOC_LABELS[k] ?? k} value={v} color={G.partyColor} />)}
      </Section>
      <Section title="Target seats" aside={`${targets.length} of 5 chosen`}>
        <p className="muted">Your closest contests. Pick up to five and each gets a lift to your vote there.</p>
        <div className="chips">
          {shown.map((seat) => {
            const on = targets.includes(seat.id)
            return <button key={seat.id} aria-pressed={on} disabled={!on && targets.length >= 5} onClick={() => toggleTargetSeat(seat.id)}>{seat.name}</button>
          })}
        </div>
      </Section>
    </>
  )
}
