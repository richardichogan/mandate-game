import { inkOn, initialsOf } from '../../utils/format'

export function Section({ title, aside, children }) {
  return (
    <section className="section">
      {title && (
        <header className="section-head">
          <h2>{title}</h2>
          {aside && <span className="aside">{aside}</span>}
        </header>
      )}
      {children}
    </section>
  )
}

export function Segments({ options, value, onChange, label }) {
  return (
    <div className="segments" role="tablist" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} role="tab" aria-selected={value === o.id} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Avatar({ name, initials, color = '#3c5a50', size = 40 }) {
  return (
    <span className="avatar" aria-hidden="true" style={{ width: size, height: size, background: color, color: inkOn(color), fontSize: size * 0.36 }}>
      {initials || initialsOf(name)}
    </span>
  )
}

// A labelled 0 to 100 bar. `mark` draws a threshold the player needs to stay above.
export function Meter({ label, value, color = 'var(--green)', max = 100, mark, text }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100))
  return (
    <div className="meter">
      <span className="meter-label">{label}</span>
      <span className="track">
        <span className="fill" style={{ width: `${pct}%`, background: color }} />
        {mark !== undefined && <span className="mark" style={{ left: `${(mark / max) * 100}%` }} />}
      </span>
      <span className="num">{text ?? Math.round(value)}</span>
    </div>
  )
}

export function Delta({ value, digits = 1, good = 'up', format }) {
  if (Math.abs(value) < 0.5 * 10 ** -digits) return <span className="delta flat">No change</span>
  const isGood = value > 0 === (good === 'up')
  return (
    <span className={`delta ${isGood ? 'good' : 'bad'}`}>
      <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
        <path d={value > 0 ? 'M4 1 7.5 7h-7z' : 'M4 7 .5 1h7z'} fill="currentColor" />
      </svg>
      {value > 0 ? 'Up ' : 'Down '}
      {format ? format(Math.abs(value)) : Math.abs(value).toFixed(digits)}
    </span>
  )
}
