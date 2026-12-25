import { useConferenceStore } from '../../store/conferenceStore'
import { SPEECH_SIGNALS } from '../../data/speeches'
import { BLOC_LABELS } from '../../utils/format'

const names = (ids) => ids.map((b) => BLOC_LABELS[b] ?? b).join(', ')

export default function SpeechBuilder() {
  const { speechSignals, selectSignal, deselectSignal, deliverSpeech } = useConferenceStore()
  const left = 3 - speechSignals.length
  return (
    <>
      <h1>The leader's speech</h1>
      <p>Pick the three things you want people to remember.</p>
      <div className="signals">
        {SPEECH_SIGNALS.map((s) => {
          const on = speechSignals.includes(s.id)
          return (
            <button key={s.id} aria-pressed={on} disabled={!on && left === 0} onClick={() => (on ? deselectSignal(s.id) : selectSignal(s.id))}>
              <b>{s.label}</b><span>{s.desc}</span>
              <small>Pleases {names(s.pleases)}.{s.alienates.length > 0 && ` Annoys ${names(s.alienates)}.`} The press will call it {s.pressVerdict}.</small>
            </button>
          )
        })}
      </div>
      <div className="sticky-action"><button className="btn light big wide" disabled={left > 0} onClick={deliverSpeech}>{left > 0 ? `Choose ${left} more` : 'Deliver the speech'}</button></div>
    </>
  )
}
