import { useGameStore } from '../../store/gameStore'

function buildPMQFlavourText(standing) {
  switch (standing) {
    case 'official':
      return 'As Leader of the Official Opposition you have 6 questions today.'
    case 'third_party':
      return 'As leader of the third-largest party you have 2 questions today.'
    case 'minor':
      return 'You may be called for a single question today, at the Speaker\'s discretion.'
    default:
      return 'You may be called for a single question today, at the Speaker\'s discretion.'
  }
}

export default function PMQCard() {
  const pmqState = useGameStore((s) => s.pmqState)
  const pmqChoose = useGameStore((s) => s.pmqChoose)
  const oppositionStanding = useGameStore((s) => s.G?.oppositionStanding ?? 'minor')

  if (!pmqState) return null

  const { session, exchangeIdx, history } = pmqState
  const currentExchange = session.exchanges[exchangeIdx]

  return (
    <div className="bg-night text-night-text rounded-lg p-3 shadow-sm">
      <div className="mb-2">
        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-night-sub/30">PMQs</span>
        <h3 className="font-semibold text-sm mt-1">{session.topic}</h3>
        <p className="text-xs text-night-sub mt-1">{session.dynamicContext || session.context}</p>
        <p className="text-xs text-night-sub/70 mt-2 italic">{buildPMQFlavourText(oppositionStanding)}</p>
      </div>

      {history.length > 0 && (
        <div className="space-y-2 mb-2 border-t border-night-sub/30 pt-2">
          {history.map((h, idx) => (
            <div key={idx} className="text-xs">
              <p className="text-night-text">You asked: "{h.question}"</p>
              <p className="text-night-sub italic mt-0.5">PM replied: "{h.pmResponse}"</p>
            </div>
          ))}
        </div>
      )}

      {currentExchange && (
        <div className="border-t border-night-sub/30 pt-2">
          <p className="text-[10px] uppercase tracking-wide text-night-sub mb-2">Your turn at the dispatch box</p>
          <div className="space-y-1.5">
            {currentExchange.choices.map((choice, idx) => (
              <button
                key={idx}
                onClick={() => pmqChoose(exchangeIdx, idx)}
                className="w-full text-left text-xs bg-night-sub/20 px-3 py-2 rounded hover:bg-night-sub/30"
              >
                {choice.text}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
