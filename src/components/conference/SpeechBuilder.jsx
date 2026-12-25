import { useConferenceStore } from '../../store/conferenceStore'
import { SPEECH_SIGNALS } from '../../data/speeches'

const BLOC_LABELS = {
  renters: 'Renters',
  homeowners: 'Homeowners',
  public_sector: 'Public Sector',
  business: 'Business',
  under30: 'Under 30s',
  rural: 'Rural'
}

export default function SpeechBuilder() {
  const speechSignals = useConferenceStore((s) => s.speechSignals)
  const selectSignal = useConferenceStore((s) => s.selectSignal)
  const deselectSignal = useConferenceStore((s) => s.deselectSignal)
  const deliverSpeech = useConferenceStore((s) => s.deliverSpeech)

  const selected = speechSignals.map((id) => SPEECH_SIGNALS.find((s) => s.id === id)).filter(Boolean)

  return (
    <div className="p-4 text-night-text">
      <h2 className="text-sm font-semibold mb-2">Day Three: The Leader's Speech</h2>
      <p className="text-xs text-night-sub mb-3">Choose three signals to anchor your speech.</p>

      {selected.length > 0 && (
        <div className="bg-night-sub/15 rounded p-2 mb-3 space-y-1">
          {selected.map((sig) => (
            <p key={sig.id} className="text-xs italic">"{sig.label}"</p>
          ))}
        </div>
      )}

      <div className="space-y-2 mb-3">
        {SPEECH_SIGNALS.map((sig) => {
          const isSelected = speechSignals.includes(sig.id)
          return (
            <button
              key={sig.id}
              onClick={() => (isSelected ? deselectSignal(sig.id) : selectSignal(sig.id))}
              disabled={!isSelected && speechSignals.length >= 3}
              className={`w-full text-left text-xs px-3 py-2 rounded border ${
                isSelected ? 'border-brand bg-brand/20' : 'border-night-sub/30 bg-night-sub/10'
              } ${!isSelected && speechSignals.length >= 3 ? 'opacity-40' : ''}`}
            >
              <p className="font-semibold">{sig.label}</p>
              <p className="text-night-sub mt-0.5">{sig.desc}</p>
              <div className="flex gap-1 mt-1 flex-wrap">
                {sig.pleases.map((b) => (
                  <span key={b} className="text-[9px] bg-success/30 text-success px-1.5 py-0.5 rounded">
                    +{BLOC_LABELS[b] ?? b}
                  </span>
                ))}
                {sig.alienates.map((b) => (
                  <span key={b} className="text-[9px] bg-danger/30 text-danger px-1.5 py-0.5 rounded">
                    -{BLOC_LABELS[b] ?? b}
                  </span>
                ))}
                <span className="text-[9px] bg-night-sub/30 px-1.5 py-0.5 rounded">{sig.pressVerdict}</span>
              </div>
            </button>
          )
        })}
      </div>

      <button
        onClick={deliverSpeech}
        disabled={speechSignals.length !== 3}
        className={`w-full py-2 rounded text-sm font-semibold ${
          speechSignals.length === 3 ? 'bg-brand text-white' : 'bg-night-sub/20 text-night-sub'
        }`}
      >
        Deliver speech
      </button>
    </div>
  )
}
