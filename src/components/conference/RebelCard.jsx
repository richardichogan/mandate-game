import { useGameStore } from '../../store/gameStore'
import { useConferenceStore } from '../../store/conferenceStore'

export default function RebelCard() {
  const G = useGameStore((s) => s.G)
  const rebelIdx = useConferenceStore((s) => s.rebelIdx)
  const resolveRebel = useConferenceStore((s) => s.resolveRebel)

  if (!G) return null
  const rebel = G.rebels[rebelIdx]
  if (!rebel) return null

  const confEntryIdx = G.conferencesHeld % rebel.conferences.length
  const confEntry = rebel.conferences[confEntryIdx]
  const lastMemory = rebel.memory[rebel.memory.length - 1]

  return (
    <div className="p-4 text-night-text">
      <div className="flex items-center gap-3 mb-3">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold"
          style={{ background: rebel.bg, color: rebel.fg }}
        >
          {rebel.initials}
        </div>
        <div>
          <p className="text-sm font-semibold">{rebel.name}</p>
          <p className="text-[10px] text-night-sub">{rebel.role} · {rebel.wing} wing</p>
        </div>
        <div className="ml-auto text-right">
          <p className="text-[10px] text-night-sub">Loyalty</p>
          <p className="text-sm font-semibold">{rebel.loyalty.toFixed(0)}</p>
        </div>
      </div>

      {lastMemory && (
        <div className="bg-night-sub/15 rounded p-2 mb-3">
          <p className="text-[10px] text-night-sub mb-0.5">Last year:</p>
          <p className="text-xs italic">{lastMemory}</p>
        </div>
      )}

      <p className="text-xs mb-3">{confEntry.motion}</p>

      <div className="space-y-2">
        {confEntry.choices.map((choice, idx) => (
          <button
            key={idx}
            onClick={() => resolveRebel(idx)}
            className="w-full text-left text-xs bg-night-sub/20 px-3 py-2 rounded hover:bg-night-sub/30"
          >
            {choice.text}
          </button>
        ))}
      </div>
    </div>
  )
}
