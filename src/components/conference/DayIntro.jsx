import { useConferenceStore } from '../../store/conferenceStore'

const TONES = [
  { id: 'unifying', label: 'Strike a unifying tone', mod: 5 },
  { id: 'combative', label: 'Come out fighting', mod: -3 },
  { id: 'businesslike', label: 'Keep it businesslike', mod: 0 }
]

export default function DayIntro() {
  const phase = useConferenceStore((s) => s.phase)
  const venue = useConferenceStore((s) => s.venue)
  const year = useConferenceStore((s) => s.year)
  const beginConference = useConferenceStore((s) => s.beginConference)
  const chooseTone = useConferenceStore((s) => s.chooseTone)

  if (phase === 'intro') {
    return (
      <div className="p-4 text-center text-night-text">
        <h2 className="text-lg font-semibold mb-2">Party Conference {year}</h2>
        <p className="text-sm text-night-sub mb-6">Venue: {venue}</p>
        <button onClick={beginConference} className="px-4 py-2 rounded bg-brand text-white text-sm font-semibold">
          Begin conference
        </button>
      </div>
    )
  }

  return (
    <div className="p-4 text-night-text">
      <h2 className="text-sm font-semibold mb-1">Day One: Setting the Tone</h2>
      <p className="text-xs text-night-sub mb-4">
        How do you want to open this year's conference?
      </p>
      <div className="space-y-2">
        {TONES.map((tone) => (
          <button
            key={tone.id}
            onClick={() => chooseTone(tone.mod)}
            className="w-full text-left text-xs bg-night-sub/20 px-3 py-2 rounded hover:bg-night-sub/30"
          >
            {tone.label}
          </button>
        ))}
      </div>
    </div>
  )
}
