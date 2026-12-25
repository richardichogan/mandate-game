export default function EventCard({ event, onChoice }) {
  return (
    <div className="bg-white rounded-lg p-3 shadow-sm border border-surface-secondary">
      <span
        className="inline-block text-[10px] font-bold px-2 py-0.5 rounded mb-2"
        style={{ background: event.tagBg, color: event.tagColor }}
      >
        {event.tag}
      </span>
      <h3 className="font-semibold text-sm mb-1">{event.title}</h3>
      <p className="text-xs text-gray-600 mb-3">{event.body}</p>
      <div className="space-y-1.5">
        {event.choices.map((choice, idx) => (
          <button
            key={idx}
            onClick={() => onChoice(idx)}
            className="w-full text-left text-xs bg-surface px-3 py-2 rounded hover:bg-surface-secondary"
          >
            {choice.text}
          </button>
        ))}
      </div>
    </div>
  )
}
