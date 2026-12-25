import { useGameStore } from '../../store/gameStore'

const TABS = [
  { id: 'briefing', label: 'Briefing', icon: 'M4 4h12v12H4zM7 8h6M7 12h4' },
  { id: 'policy', label: 'Policy', icon: 'M4 5h3v3H4zM4 12h3v3H4zM10 6.500h6M10 13.500h6' },
  { id: 'polling', label: 'Polls', icon: 'M4 16V9M10 16V4M16 16v-5' },
  { id: 'economy', label: 'Economy', icon: 'M3 14l4.5-5 3.5 3L17 5M12.5 5H17v4.5' },
  { id: 'people', label: 'Party', icon: 'M7 9.500a2.7 2.7 0 1 0 0-5.4 2.7 2.7 0 0 0 0 5.400M2.5 16c0-5 9-5 9 0M13.5 9a2.2 2.2 0 1 0 0-4.400M14 11.700c2.2.3 3.5 1.8 3.5 4.3' }
]

export default function Dock() {
  const activeTab = useGameStore((s) => s.activeTab)
  const setTab = useGameStore((s) => s.setTab)
  const waiting = useGameStore((s) => s.pendingEvents.length)
  const playing = useGameStore((s) => !!s.ticker)
  const togglePlay = useGameStore((s) => s.togglePlay)
  const advanceWeek = useGameStore((s) => s.advanceWeek)

  return (
    <div className="dock">
      <div className="clock">
        {waiting > 0 ? (
          <button className="btn alert wide" onClick={() => setTab('briefing')} disabled={activeTab === 'briefing'}>
            {activeTab === 'briefing' ? 'Paused until you decide' : waiting === 1 ? 'A decision is waiting' : `${waiting} decisions are waiting`}
          </button>
        ) : (
          <>
            <button className="btn quiet" onClick={togglePlay} aria-pressed={playing}>
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d={playing ? 'M1 0h3.500v12H1zM7.5 0H11v12H7.500z' : 'M1 0l11 6-11 6z'} fill="currentColor" /></svg>
              {playing ? 'Pause' : 'Play'}
            </button>
            <button className="btn grow" onClick={advanceWeek} disabled={playing}>{playing ? 'Time is running' : 'Next week'}</button>
          </>
        )}
      </div>
      <nav className="nav" aria-label="Sections">
        {TABS.map((t) => (
          <button key={t.id} aria-current={activeTab === t.id ? 'page' : undefined} onClick={() => { setTab(t.id); window.scrollTo(0, 0) }}>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d={t.icon} fill="none" stroke="currentColor" strokeWidth="1.7" /></svg>
            {t.label}
            {t.id === 'briefing' && waiting > 0 && <i className="dot" />}
          </button>
        ))}
      </nav>
    </div>
  )
}
