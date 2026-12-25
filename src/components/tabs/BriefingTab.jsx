import { useGameStore } from '../../store/gameStore'
import EventCard from '../events/EventCard'
import PMQCard from '../events/PMQCard'
import WeeklyPlanPanel from './WeeklyPlanPanel'

const EMPTY_ARR = []

const LEAN_COLORS = {
  'pro-government': '#A32D2D',
  'pro-opposition': '#185FA5',
  neutral: '#6B7280'
}

export default function BriefingTab() {
  const pendingEvents = useGameStore((s) => s.pendingEvents)
  const outcomeLog = useGameStore((s) => s.outcomeLog)
  const resolveEvent = useGameStore((s) => s.resolveEvent)
  const pressLog = useGameStore((s) => s.G?.pressLog ?? EMPTY_ARR)

  const realEvents = pendingEvents.filter((e) => e.id !== 'pmq_sentinel')
  const hasPMQ = pendingEvents.some((e) => e.id === 'pmq_sentinel')

  return (
    <div className="p-3 space-y-4">
      {pendingEvents.length > 0 && (
        <div className="bg-warn/20 border border-warn text-warn text-xs rounded p-2 font-semibold">
          Time is paused. Resolve the items below to continue.
        </div>
      )}

      {hasPMQ && <PMQCard />}

      {realEvents.map((event) => (
        <EventCard key={event.id} event={event} onChoice={(idx) => resolveEvent(event.id, idx)} />
      ))}

      <WeeklyPlanPanel />

      <div>
        <h3 className="text-xs font-semibold text-gray-500 mb-2">Recent Outcomes</h3>
        <div className="space-y-1.5">
          {outcomeLog.slice(-6).reverse().map((entry, idx) => (
            <p
              key={idx}
              className={`text-xs ${
                entry.type === 'positive' ? 'text-success' : entry.type === 'negative' ? 'text-danger' : 'text-gray-500'
              }`}
            >
              {entry.text}
            </p>
          ))}
          {outcomeLog.length === 0 && <p className="text-xs text-gray-400">No outcomes yet.</p>}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold text-gray-500 mb-2">Press Coverage</h3>
        <div className="space-y-1.5">
          {pressLog.slice(-6).reverse().map((entry, idx) => (
            <p key={idx} className="text-xs text-gray-600 flex items-start gap-1.5">
              <span
                className="shrink-0 px-1 py-0.5 rounded text-[10px] font-semibold text-white"
                style={{ backgroundColor: LEAN_COLORS[entry.lean] ?? '#6B7280' }}
              >
                {entry.outlet}
              </span>
              <span>{entry.headline}</span>
            </p>
          ))}
          {pressLog.length === 0 && <p className="text-xs text-gray-400">No press coverage yet.</p>}
        </div>
      </div>
    </div>
  )
}
