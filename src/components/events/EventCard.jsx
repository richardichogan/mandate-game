import Emblem from '../ui/Emblem'
import { tagLabel } from '../../utils/format'

export default function EventCard({ event, onChoice }) {
  return (
    <article className="decision">
      <div className="art"><Emblem tag={event.art ?? event.tag} /></div>
      <div className="decision-body">
        <p className="kind">{tagLabel(event.tag)}{event.part > 1 ? `, part ${event.part} of ${event.storyName}` : ''}</p>
        <h2>{event.title}</h2>
        {event.recap && <p className="recap">Last time you chose: {event.recap}</p>}
        <p>{event.body}</p>
        <div className="choices">
          {event.choices.map((choice, idx) => (
            <button key={idx} disabled={!!choice.locked} onClick={() => onChoice(idx)}>
              {choice.text}
              {choice.locked && <small>{choice.locked}</small>}
              {!choice.locked && choice.risky && <small>A gamble</small>}
            </button>
          ))}
        </div>
      </div>
    </article>
  )
}
