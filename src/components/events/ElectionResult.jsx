import { useEffect, useRef } from 'react'
import { useGameStore } from '../../store/gameStore'
import { PARTIES } from '../../data/parties'
import Chamber from '../ui/Chamber'

export default function ElectionResult() {
  const G = useGameStore((s) => s.G)
  const close = useGameStore((s) => s.closeElectionResult)
  const e = G?.lastElection
  const open = !!e && !e.seen
  const ref = useRef(null)
  useEffect(() => { if (open) ref.current?.showModal() }, [open])
  if (!open) return null

  const mine = e.seats.player ?? 0
  const before = e.previous?.player ?? 0
  const rows = Object.entries(e.seats).sort((a, b) => b[1] - a[1])
  const swing = mine - before
  const verdict = mine >= (e.majority ?? 326)
    ? 'You have a majority. You are Prime Minister.'
    : e.canGovern
      ? 'Nobody has a majority. You have decisions to make.'
      : e.lostOffice
        ? 'You have lost office.'
        : `${e.winnerPartyId === 'player' ? 'You are the largest party, but cannot command the Commons.' : `${e.winnerName} is the largest party.`}`
  return (
    <dialog className="sheet election" ref={ref} onClose={close}>
      <div className="sheet-body">
        <h2>General election {e.year}</h2>
        <p className="lede">
          {G.party} {swing === 0 ? `holds steady on ${mine} seats` : swing > 0 ? `gains ${swing}, for ${mine} seats` : `loses ${-swing}, leaving ${mine} seats`}. {verdict}
        </p>
        <Chamber seats={e.seats} governmentId={G.governmentPartyId} partners={G.coalition?.partners} playerColor={G.partyColor} />
        <table className="seats">
          <thead><tr><th>Party</th><th>Seats</th><th>Change</th></tr></thead>
          <tbody>
            {rows.map(([id, n]) => {
              const d = n - (e.previous?.[id] ?? 0)
              return (
                <tr key={id} className={id === 'player' ? 'mine' : undefined}>
                  <td><i style={{ background: id === 'player' ? G.partyColor : PARTIES.find((p) => p.id === id)?.color }} />{id === 'player' ? G.party : PARTIES.find((p) => p.id === id)?.name ?? 'Others'}</td>
                  <td>{n}</td><td>{d > 0 ? `+${d}` : d === 0 ? '0' : d}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <button className="btn wide" onClick={() => ref.current.close()}>Back to work</button>
      </div>
    </dialog>
  )
}
