import { useGameStore } from '../../store/gameStore'
import { useConferenceStore } from '../../store/conferenceStore'
import { Avatar, Delta } from '../ui/Bits'

export default function RebelCard() {
  const G = useGameStore((s) => s.G)
  const { rebelIdx, phase, lastOutcome, resolveRebel, nextRebel } = useConferenceStore()
  const rebel = G?.rebels[rebelIdx]
  if (!rebel) return null
  const entry = rebel.conferences[G.conferencesHeld % rebel.conferences.length]
  const settled = phase === 'day2_outcome'
  const memory = settled ? null : rebel.memory[rebel.memory.length - 1]
  return (
    <>
      <div className="rebel">
        <Avatar name={rebel.name} color="#ffffff" size={56} />
        <div><h1>{rebel.name}</h1><p>{rebel.role}, {rebel.wing.toLowerCase()} wing. Loyalty {Math.round(rebel.loyalty)}.</p></div>
      </div>
      {memory && <blockquote><b>Last time</b>{memory}</blockquote>}
      <p className="motion">{settled ? lastOutcome.text : entry.motion}</p>
      {settled ? (
        <>
          <p className="on-dark">Loyalty: <Delta value={lastOutcome.loyaltyChange} digits={0} /></p>
          <button className="btn light wide" onClick={nextRebel}>{rebelIdx + 1 < G.rebels.length ? 'Meet the next rebel' : 'Write the speech'}</button>
        </>
      ) : (
        <div className="choices">{entry.choices.map((c, i) => <button key={i} onClick={() => resolveRebel(i)}>{c.text}</button>)}</div>
      )}
    </>
  )
}
