import { useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { getDelta } from '../../engine/history'
import { Avatar, Delta } from '../ui/Bits'
import { MONTHS } from '../../utils/format'
import GameMenu from './GameMenu'

const SCALE = 60

export default function TopBar() {
  const G = useGameStore((s) => s.G)
  const [menuOpen, setMenuOpen] = useState(false)
  if (!G) return null
  const at = (v) => `${(Math.min(SCALE, v) / SCALE) * 100}%`
  const change = getDelta(G.history ?? [], 'polls')

  return (
    <header className="topbar">
      <div className="identity">
        <Avatar initials={G.leaderInitials} name={G.leaderName || G.party} color={G.partyColor} size={42} />
        <div className="who">
          <strong>{G.party}</strong>
          <span>{MONTHS[G.date.month]} {G.date.year}, week {G.date.week + 1}</span>
        </div>
        <button className="icon-btn" aria-label="Game menu" onClick={() => setMenuOpen(true)}>
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 6h14M3 14h14" stroke="currentColor" strokeWidth="2" /></svg>
        </button>
      </div>
      <div className="race">
        <div className="race-figs">
          <p><b>{G.polls.toFixed(1)}%</b><span>{G.inPower ? 'You, in government' : 'You'}{change !== 0 && <>, <Delta value={change} /> in 4 weeks</>}</span></p>
          <p><b>{G.govPolls.toFixed(1)}%</b><span>{G.inPower ? 'Opposition' : 'Government'}</span></p>
        </div>
        <div className="race-track" aria-hidden="true">
          <span className="race-gap" style={{ left: at(Math.min(G.polls, G.govPolls)), width: at(Math.abs(G.polls - G.govPolls)) }} />
          <span className="race-gov" style={{ left: at(G.govPolls) }} />
          <span className="race-you" style={{ left: at(G.polls), background: G.partyColor }} />
        </div>
      </div>
      {menuOpen && <GameMenu onClose={() => setMenuOpen(false)} />}
    </header>
  )
}
