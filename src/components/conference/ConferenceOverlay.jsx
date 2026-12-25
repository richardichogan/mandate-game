import { useConferenceStore } from '../../store/conferenceStore'
import DayIntro from './DayIntro'
import RebelCard from './RebelCard'
import SpeechBuilder from './SpeechBuilder'
import VoteResult from './VoteResult'

const DAYS = [
  { label: 'Opening', phases: ['intro', 'day1'] },
  { label: 'Rebels', phases: ['day2_rebel', 'day2_outcome'] },
  { label: 'Speech', phases: ['day3_speech'] },
  { label: 'Vote', phases: ['vote', 'result'] }
]

export default function ConferenceOverlay() {
  const open = useConferenceStore((s) => s.open)
  const phase = useConferenceStore((s) => s.phase)
  const year = useConferenceStore((s) => s.year)
  if (!open) return null
  const at = DAYS.findIndex((d) => d.phases.includes(phase))
  return (
    <div className="conference" role="dialog" aria-modal="true" aria-label={`Party conference ${year}`}>
      <div className="conference-inner">
        <ol className="days">{DAYS.map((d, i) => <li key={d.label} className={i < at ? 'done' : i === at ? 'now' : undefined} aria-current={i === at ? 'step' : undefined}>{d.label}</li>)}</ol>
        {at === 0 && <DayIntro />}
        {at === 1 && <RebelCard />}
        {at === 2 && <SpeechBuilder />}
        {at === 3 && <VoteResult />}
      </div>
    </div>
  )
}
