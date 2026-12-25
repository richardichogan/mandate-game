import { useGameStore } from '../../store/gameStore'
import { Delta } from '../ui/Bits'
import { CHANGE_LABELS, money } from '../../utils/format'

export default function ResultCard() {
  const result = useGameStore((s) => s.lastResult)
  const dismiss = useGameStore((s) => s.dismissResult)
  if (!result || (result.lines.length === 0 && result.changes.length === 0)) return null
  return (
    <aside className="result" role="status">
      <div className="result-head">
        <h2>{result.title}</h2>
        <button className="text-btn" onClick={dismiss}>Clear</button>
      </div>
      {result.choice && <p className="chosen">You chose: {result.choice}</p>}
      {result.lines.map((line, i) => <p key={i}>{line}</p>)}
      {result.changes.length > 0 && (
        <ul className="changes">
          {result.changes.map((c) => (
            <li key={c.key}>{CHANGE_LABELS[c.key]} <Delta value={c.delta} format={c.key === 'funds' ? money : undefined} /></li>
          ))}
        </ul>
      )}
    </aside>
  )
}
