import { useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import SaveSlotPicker from './SaveSlotPicker'

const STARTS_INFO = [
  { id: 'insurgent', label: 'Insurgent', desc: 'Low polls, low funds, high vision. A long shot with big ideas.' },
  { id: 'challenger', label: 'Challenger', desc: 'A balanced starting position with room to grow in every direction.' },
  { id: 'contender', label: 'Contender', desc: 'Higher polls and funds, but less room to surprise anyone.' }
]

const LEADERSHIP_CONTEXT_INFO = [
  { id: 'grassroots', label: 'Grassroots contest winner', desc: 'You won a hard-fought membership ballot against the establishment favourite. Higher party morale, but donors and the party chair are wary.' },
  { id: 'anointed', label: 'Establishment-anointed', desc: 'The party hierarchy cleared the field for you early. Strong institutional backing, but the base is lukewarm.' },
  { id: 'coalition', label: 'Coalition-brokered compromise', desc: 'You emerged as the consensus candidate after a deadlocked contest. Balanced relations across the board.' }
]

const PARTY_COLOR_PALETTE = ['#185FA5', '#A32D2D', '#3B6D11', '#BA7517', '#378ADD', '#639922', '#6B3FA0', '#1B7A6E']

function deriveInitials(name) {
  if (!name) return ''
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return ''
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export default function StartScreen() {
  const initGame = useGameStore((s) => s.initGame)
  const [showSlotPicker, setShowSlotPicker] = useState(true)
  const [step, setStep] = useState('startType')
  const [partyName, setPartyName] = useState('')
  const [leaderName, setLeaderName] = useState('')
  const [leaderInitialsOverride, setLeaderInitialsOverride] = useState('')
  const [partyColor, setPartyColor] = useState(PARTY_COLOR_PALETTE[0])
  const [selected, setSelected] = useState(null)
  const [leadershipContext, setLeadershipContext] = useState(null)

  if (showSlotPicker) {
    return <SaveSlotPicker onNewGame={() => setShowSlotPicker(false)} />
  }

  const handleStart = () => {
    if (!selected || !leadershipContext) return
    initGame(selected, partyName.trim() || undefined, {
      leadershipContext,
      leaderName: leaderName.trim(),
      partyColor,
      leaderInitials: leaderInitialsOverride.trim() || deriveInitials(leaderName)
    })
  }

  if (step === 'startType') {
    return (
      <div className="w-full max-w-game min-h-screen flex flex-col px-4 py-8 bg-surface">
        <h1 className="text-xl font-bold mb-1">Mandate</h1>
        <p className="text-xs text-gray-500 mb-6">Choose your starting position</p>

        <input
          type="text"
          value={partyName}
          onChange={(e) => setPartyName(e.target.value)}
          placeholder="Party name (optional)"
          className="text-sm px-3 py-2 rounded border border-surface-secondary mb-4"
        />

        <input
          type="text"
          value={leaderName}
          onChange={(e) => setLeaderName(e.target.value)}
          placeholder="Leader name"
          className="text-sm px-3 py-2 rounded border border-surface-secondary mb-2"
        />

        <div className="flex items-center gap-2 mb-4">
          <input
            type="text"
            value={leaderInitialsOverride}
            onChange={(e) => setLeaderInitialsOverride(e.target.value.slice(0, 2).toUpperCase())}
            placeholder={deriveInitials(leaderName) || 'XX'}
            maxLength={2}
            className="text-sm px-3 py-2 rounded border border-surface-secondary w-16"
          />
          <span className="text-xs text-gray-400">Leader initials (auto from name, override if you like)</span>
        </div>

        <p className="text-xs text-gray-500 mb-2">Party colour</p>
        <div className="flex gap-2 mb-6">
          {PARTY_COLOR_PALETTE.map((c) => (
            <button
              key={c}
              onClick={() => setPartyColor(c)}
              className={`w-7 h-7 rounded-full border-2 ${partyColor === c ? 'border-black' : 'border-transparent'}`}
              style={{ backgroundColor: c }}
              aria-label={`Choose colour ${c}`}
            />
          ))}
        </div>

        <div className="space-y-2 mb-6">
          {STARTS_INFO.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelected(s.id)}
              className={`w-full text-left p-3 rounded border ${
                selected === s.id ? 'border-brand bg-brand/10' : 'border-surface-secondary bg-white'
              }`}
            >
              <p className="text-sm font-semibold">{s.label}</p>
              <p className="text-xs text-gray-500 mt-0.5">{s.desc}</p>
            </button>
          ))}
        </div>

        <button
          onClick={() => selected && setStep('leadershipContext')}
          disabled={!selected}
          className={`mt-auto py-3 rounded text-sm font-semibold ${
            selected ? 'bg-brand text-white' : 'bg-surface-secondary text-gray-400'
          }`}
        >
          Next
        </button>
      </div>
    )
  }

  return (
    <div className="w-full max-w-game min-h-screen flex flex-col px-4 py-8 bg-surface">
      <h1 className="text-xl font-bold mb-1">How did you become leader?</h1>
      <p className="text-xs text-gray-500 mb-6">This shapes your starting relationships and party mood</p>

      <div className="space-y-2 mb-6">
        {LEADERSHIP_CONTEXT_INFO.map((c) => (
          <button
            key={c.id}
            onClick={() => setLeadershipContext(c.id)}
            className={`w-full text-left p-3 rounded border ${
              leadershipContext === c.id ? 'border-brand bg-brand/10' : 'border-surface-secondary bg-white'
            }`}
          >
            <p className="text-sm font-semibold">{c.label}</p>
            <p className="text-xs text-gray-500 mt-0.5">{c.desc}</p>
          </button>
        ))}
      </div>

      <div className="flex gap-2 mt-auto">
        <button
          onClick={() => setStep('startType')}
          className="flex-1 py-3 rounded text-sm font-semibold bg-surface-secondary text-gray-600"
        >
          Back
        </button>
        <button
          onClick={handleStart}
          disabled={!leadershipContext}
          className={`flex-1 py-3 rounded text-sm font-semibold ${
            leadershipContext ? 'bg-brand text-white' : 'bg-surface-secondary text-gray-400'
          }`}
        >
          Start
        </button>
      </div>
    </div>
  )
}
