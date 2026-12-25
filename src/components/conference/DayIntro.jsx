import { useConferenceStore } from '../../store/conferenceStore'
import { useGameStore } from '../../store/gameStore'

const TONES = [
  { id: 'unifying', label: 'Strike a unifying tone', desc: 'Warms the hall before the vote', mod: 5 },
  { id: 'businesslike', label: 'Keep it businesslike', desc: 'Neither helps nor harms', mod: 0 },
  { id: 'combative', label: 'Come out fighting', desc: 'Costs you a little support in the hall', mod: -3 }
]

export default function DayIntro() {
  const { phase, venue, year, beginConference, chooseTone } = useConferenceStore()
  const party = useGameStore((s) => s.G?.party)
  if (phase === 'intro') {
    return (
      <div className="podium">
        <svg viewBox="0 0 400 200" aria-hidden="true">
          {[190, 150, 110, 70].map((r, i) => <path key={r} d={`M${200 - r} 200a${r} ${r} 0 0 1 ${r * 2} 0z`} fill={i === 3 ? 'var(--party)' : '#fff'} opacity={i === 3 ? 1 : 0.08 + i * 0.05} />)}
          <rect x="176" y="150" width="48" height="50" fill="#fff" />
        </svg>
        <h1>{party} conference {year}</h1>
        <p>{venue}. Three days, three rebels, one speech, and a vote on you at the end of it.</p>
        <button className="btn light big wide" onClick={beginConference}>Walk in</button>
      </div>
    )
  }
  return (
    <>
      <h1>How do you open?</h1>
      <div className="choices">{TONES.map((t) => <button key={t.id} onClick={() => chooseTone(t.mod)}><b>{t.label}</b>{t.desc}</button>)}</div>
    </>
  )
}
