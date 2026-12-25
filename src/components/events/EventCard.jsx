import Emblem from '../ui/Emblem'
import { tagLabel } from '../../utils/format'

export default function EventCard({ event, onChoice }) {
  return (
    <article className="decision">
      <div className="art"><Emblem tag={event.art ?? event.tag} /></div>
      <div className="decision-body">
        <p className="kind">{tagLabel(event.tag)}</p>
        <h2>{event.title}</h2>
        <p>{event.body}</p>
        <div className="choices">
          {event.choices.map((choice, idx) => (
            <button key={idx} onClick={() => onChoice(idx)}>{choice.text}</button>
          ))}
        </div>
      </div>
    </article>
  )
}
