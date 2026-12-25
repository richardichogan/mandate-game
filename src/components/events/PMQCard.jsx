import { useGameStore } from '../../store/gameStore'
import Emblem from '../ui/Emblem'

const STANDING = {
  official: 'You lead the Official Opposition, so the exchange sets the tone for the whole session.',
  third_party: 'You lead the third-largest party. The House will give you a hearing, briefly.',
  minor: 'You are here at the Speaker\'s discretion. Make it count.'
}

export default function PMQCard() {
  const pmqState = useGameStore((s) => s.pmqState)
  const pmqChoose = useGameStore((s) => s.pmqChoose)
  const standing = useGameStore((s) => s.G?.oppositionStanding ?? 'minor')
  if (!pmqState) return null

  const { session, exchangeIdx, history } = pmqState
  const current = session.exchanges[exchangeIdx]

  return (
    <article className="decision pmq">
      <div className="art"><Emblem tag="PMQ" /></div>
      <div className="decision-body">
        <p className="kind">Prime Minister's Questions, exchange {exchangeIdx + 1} of {session.exchanges.length}</p>
        <h2>{session.topic}</h2>
        {session.asPM && current && <blockquote className="question"><b>{session.leader}</b>{current.question}</blockquote>}
        {history.length === 0 && <><p>{session.dynamicContext || session.context}</p>{!session.asPM && <p className="muted">{STANDING[standing] ?? STANDING.minor}</p>}</>}
        {history.length > 0 && (
          <div className="hansard-exchange">
            {history.map((h, idx) => (
              <div key={idx}>
                <p className={session.asPM ? 'pm' : 'you'}>{h.question}</p>
                <p className={session.asPM ? 'you' : 'pm'}>{h.pmResponse}</p>
              </div>
            ))}
          </div>
        )}
        {current && (
          <div className="choices">
            {current.choices.map((choice, idx) => (
              <button key={idx} onClick={() => pmqChoose(exchangeIdx, idx)}><b>{choice.label}</b>{choice.text}</button>
            ))}
          </div>
        )}
      </div>
    </article>
  )
}
