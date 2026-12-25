import { useGameStore } from '../../store/gameStore'

export default function TimeControls() {
  const G = useGameStore((s) => s.G)
  const pendingEvents = useGameStore((s) => s.pendingEvents)
  const togglePlay = useGameStore((s) => s.togglePlay)
  const advanceWeek = useGameStore((s) => s.advanceWeek)
  const setTab = useGameStore((s) => s.setTab)

  if (!G) return null

  const blocked = pendingEvents.length > 0

  const handleAdvance = () => {
    if (blocked) {
      setTab('briefing')
      return
    }
    advanceWeek()
  }

  return (
    <div className="w-full bg-white border-t border-surface-secondary px-4 py-2 flex items-center justify-between">
      <span className="text-xs text-gray-500">
        {blocked ? 'Awaiting your decision' : G.running ? 'Running...' : 'Paused'}
      </span>
      <div className="flex gap-2">
        <button
          onClick={togglePlay}
          className="px-3 py-1.5 text-xs rounded bg-surface-secondary text-gray-700"
        >
          {G.running ? 'Pause' : 'Play'}
        </button>
        <button
          onClick={handleAdvance}
          className={`px-3 py-1.5 text-xs rounded font-semibold text-white ${blocked ? 'bg-warn' : 'bg-brand'}`}
        >
          {blocked ? 'View Events' : 'Advance Week'}
        </button>
      </div>
    </div>
  )
}
