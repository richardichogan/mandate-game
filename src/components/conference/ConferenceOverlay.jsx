import { useConferenceStore } from '../../store/conferenceStore'
import DayIntro from './DayIntro'
import RebelCard from './RebelCard'
import SpeechBuilder from './SpeechBuilder'
import VoteResult from './VoteResult'

const DAY_PILLS = [
  { phases: ['intro', 'day1'], label: 'Day 1' },
  { phases: ['day2_rebel'], label: 'Day 2' },
  { phases: ['day3_speech'], label: 'Day 3' },
  { phases: ['vote', 'result'], label: 'Vote' }
]

export default function ConferenceOverlay() {
  const open = useConferenceStore((s) => s.open)
  const phase = useConferenceStore((s) => s.phase)

  if (!open) return null

  return (
    <div className="fixed inset-0 bg-night z-50 flex justify-center">
      <div className="w-full max-w-game flex flex-col h-full">
        <div className="flex justify-center gap-2 py-3 border-b border-night-sub/30">
          {DAY_PILLS.map((pill) => (
            <span
              key={pill.label}
              className={`text-[10px] px-2 py-1 rounded-full ${
                pill.phases.includes(phase) ? 'bg-brand text-white' : 'bg-night-sub/20 text-night-sub'
              }`}
            >
              {pill.label}
            </span>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto">
          {(phase === 'intro' || phase === 'day1') && <DayIntro />}
          {phase === 'day2_rebel' && <RebelCard />}
          {phase === 'day3_speech' && <SpeechBuilder />}
          {(phase === 'vote' || phase === 'result') && <VoteResult />}
        </div>
      </div>
    </div>
  )
}
