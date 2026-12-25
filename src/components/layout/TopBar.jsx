import { useGameStore } from '../../store/gameStore'
import { getDelta } from '../../engine/history'

const MONTHS = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export default function TopBar() {
  const G = useGameStore((s) => s.G)
  if (!G) return null

  const pollDelta = getDelta(G.history ?? [], 'polls')
  let pollDeltaColor = '#9ca3af'
  let pollDeltaSymbol = ''

  if (pollDelta > 0) {
    pollDeltaSymbol = '▲'
    pollDeltaColor = '#639922'
  } else if (pollDelta < 0) {
    pollDeltaSymbol = '▼'
    pollDeltaColor = '#E24B4A'
  }

  return (
    <div className="w-full bg-night text-night-text px-4 py-3">
      <div className="flex justify-between items-baseline">
        <span className="font-semibold text-sm">{G.party}</span>
        <span className="text-xs text-night-sub">
          {MONTHS[G.date.month]} wk{G.date.week + 1}, {G.date.year}
        </span>
      </div>
      <div className="mt-2 space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-xs w-10 text-night-sub">You</span>
          <div className="flex-1 h-2 bg-night-sub/20 rounded">
            <div className="h-2 rounded" style={{ width: `${(G.polls / 55) * 100}%`, backgroundColor: G.partyColor ?? '#185FA5' }} />
          </div>
          <span className="text-xs w-8 text-right">
            {G.polls.toFixed(1)}%
            {pollDelta !== 0 && (
              <span style={{ color: pollDeltaColor, marginLeft: '4px' }}>
                {pollDeltaSymbol}{Math.abs(pollDelta).toFixed(1)}
              </span>
            )}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs w-10 text-night-sub">Gov</span>
          <div className="flex-1 h-2 bg-night-sub/20 rounded">
            <div className="h-2 bg-danger rounded" style={{ width: `${(G.govPolls / 55) * 100}%` }} />
          </div>
          <span className="text-xs w-8 text-right">{G.govPolls.toFixed(1)}%</span>
        </div>
      </div>
    </div>
  )
}
