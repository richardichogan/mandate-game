import { useState } from 'react'
import { useGameStore, seedSeatsActual } from '../../store/gameStore'
import { STARTS } from '../../data/starts'
import Chamber from '../ui/Chamber'
import { inkOn, initialsOf, money, MONTHS } from '../../utils/format'
import { PARTY_COLORS } from '../../utils/partyColors'

const START_INFO = [
  { id: 'insurgent', label: 'Insurgent', desc: 'A fringe outfit with big ideas and very little else. The longest road.' },
  { id: 'challenger', label: 'Challenger', desc: 'An established third force, squeezed from both sides.' },
  { id: 'contender', label: 'Contender', desc: 'Money, members and a real poll rating. Expectations to match.' }
]
const CONTEXTS = [
  { id: 'grassroots', label: 'The members chose you', desc: 'You beat the establishment favourite. Morale is high. Donors and the party chair are wary.' },
  { id: 'anointed', label: 'The party machine chose you', desc: 'They cleared the field early. The hierarchy is behind you. The base is lukewarm.' },
  { id: 'coalition', label: 'You were the compromise', desc: 'A deadlocked contest settled on you. Nobody objects, and nobody owes you anything.' }
]
const PREVIEW = Object.fromEntries(START_INFO.map((s) => [s.id, seedSeatsActual(STARTS[s.id].polls)]))

export default function StartScreen() {
  const initGame = useGameStore((s) => s.initGame)
  const loadFromSlot = useGameStore((s) => s.loadFromSlot)
  const [slots] = useState(() => useGameStore.getState().listSlots())
  const [step, setStep] = useState('home')
  const [start, setStart] = useState('challenger')
  const [party, setParty] = useState('')
  const [leader, setLeader] = useState('')
  const [initials, setInitials] = useState('')
  const [color, setColor] = useState(PARTY_COLORS[0].hex)
  const [context, setContext] = useState(null)
  const S = STARTS[start]
  const go = (next) => { setStep(next); window.scrollTo(0, 0) }

  const begin = () => initGame(start, party.trim() || undefined, {
    leadershipContext: context,
    leaderName: leader.trim(),
    partyColor: color,
    leaderInitials: initials.trim() || initialsOf(leader) || initialsOf(party || S.party)
  })

  return (
    <main className="start" style={{ '--party': color, '--on-party': inkOn(color) }}>
      <div className="stage">
        <h1>Mandate</h1>
        <Chamber seats={PREVIEW[start]} playerColor={color} label={`${START_INFO.find((s) => s.id === start).label} starts with ${PREVIEW[start].player} seats`} />
        {step === 'home' ? <p>Build a party. Win an argument. Survive the next election.</p> : <p><b>{PREVIEW[start].player} seats</b> are yours on day one</p>}
      </div>

      {step === 'home' && (
        <div className="start-panel">
          <button className="btn wide big" onClick={() => go('position')}>Start a new game</button>
          {slots.length > 0 && <h2>Saved games</h2>}
          <ul className="slots">
            {slots.map((s) => (
              <li key={s.slot}><button onClick={() => loadFromSlot(s.slot)}>
                <span className="slot-n" style={{ background: s.partyColor, color: inkOn(s.partyColor) }}>{s.slot || ''}</span>
                <span><b>{s.party}</b><small>{MONTHS[s.date?.month]} {s.date?.year}{s.polls ? `, ${s.polls.toFixed(0)}% in the polls` : ''}</small></span>
                <em>{s.slot === 0 ? 'Last session' : 'Continue'}</em>
              </button></li>
            ))}
          </ul>
        </div>
      )}

      {step === 'position' && (
        <div className="start-panel">
          <h2>Where do you start?</h2>
          <div className="options" role="radiogroup" aria-label="Starting position">
            {START_INFO.map((s) => (
              <button key={s.id} role="radio" aria-checked={start === s.id} onClick={() => setStart(s.id)}>
                <b>{s.label}</b><span>{s.desc}</span><small>{STARTS[s.id].polls}% in the polls, {money(STARTS[s.id].funds)} in the bank</small>
              </button>
            ))}
          </div>
          <div className="row"><button className="btn quiet" onClick={() => go('home')}>Back</button><button className="btn grow" onClick={() => go('party')}>Name your party</button></div>
        </div>
      )}

      {step === 'party' && (
        <div className="start-panel">
          <h2>Name your party</h2>
          <label className="field">Party name<input value={party} maxLength={32} onChange={(e) => setParty(e.target.value)} placeholder={S.party} /></label>
          <div className="row">
            <label className="field grow">Your name<input value={leader} maxLength={32} onChange={(e) => setLeader(e.target.value)} autoComplete="name" /></label>
            <label className="field short">Initials<input value={initials} maxLength={2} onChange={(e) => setInitials(e.target.value.toUpperCase())} placeholder={initialsOf(leader)} /></label>
          </div>
          <fieldset className="colors"><legend>Party colour</legend>
            {PARTY_COLORS.map((c) => <button key={c.hex} type="button" aria-label={c.name} aria-pressed={color === c.hex} style={{ background: c.hex }} onClick={() => setColor(c.hex)} />)}
          </fieldset>
          <div className="row"><button className="btn quiet" onClick={() => go('position')}>Back</button><button className="btn grow" onClick={() => go('context')}>Choose your backstory</button></div>
        </div>
      )}

      {step === 'context' && (
        <div className="start-panel">
          <h2>How did you become leader?</h2>
          <div className="options" role="radiogroup" aria-label="Backstory">
            {CONTEXTS.map((c) => <button key={c.id} role="radio" aria-checked={context === c.id} onClick={() => setContext(c.id)}><b>{c.label}</b><span>{c.desc}</span></button>)}
          </div>
          <div className="row"><button className="btn quiet" onClick={() => go('party')}>Back</button><button className="btn grow" disabled={!context} onClick={begin}>Lead the party</button></div>
        </div>
      )}
    </main>
  )
}
