import { useState } from 'react'
import { useGameStore } from '../../store/gameStore'

const MONTHS = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export default function SaveSlotPicker({ onNewGame }) {
  const listSlots = useGameStore((s) => s.listSlots)
  const loadFromSlot = useGameStore((s) => s.loadFromSlot)
  const [slots] = useState(() => listSlots())

  return (
    <div className="w-full max-w-game min-h-screen flex flex-col px-4 py-8 bg-surface">
      <h1 className="text-xl font-bold mb-1">Mandate</h1>
      <p className="text-xs text-gray-500 mb-6">Continue a saved game or start a new one</p>

      <div className="space-y-2 mb-6">
        {slots.length === 0 && (
          <p className="text-xs text-gray-400">No saved games yet.</p>
        )}
        {slots.map((slot) => (
          <button
            key={slot.slot}
            onClick={() => loadFromSlot(slot.slot)}
            className="w-full text-left p-3 rounded border border-surface-secondary bg-white"
          >
            <p className="text-sm font-semibold">{slot.party}</p>
            <p className="text-xs text-gray-500 mt-0.5">
              {slot.leaderName || 'Unnamed leader'} &middot; {MONTHS[slot.date?.month]} {slot.date?.year}
            </p>
          </button>
        ))}
      </div>

      <button
        onClick={onNewGame}
        className="mt-auto py-3 rounded text-sm font-semibold bg-brand text-white"
      >
        New Game
      </button>
    </div>
  )
}
