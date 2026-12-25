import { useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { TRADEOFF_THRESHOLD } from '../../engine/marketingPlan'
import { money } from '../../utils/format'
import { Section } from '../ui/Bits'

const CATEGORIES = [
  { key: 'media', label: 'Media', tone: 1, does: 'Lifts polls and media skill', warn: 'This much media looks like spin. Trust will suffer.' },
  { key: 'ground', label: 'Ground game', tone: 0.72, does: 'Builds trust and charisma', warn: 'This much ground work leaves you invisible in the press.' },
  { key: 'party', label: 'Party', tone: 0.46, does: 'Raises party morale', warn: 'All this inward focus will cost you in the polls.' },
  { key: 'fundraising', label: 'Fundraising', tone: 0.24, does: 'Brings money in', warn: 'Members are tired of being asked for money. Morale will fall.' }
]
const CHANNELS = [
  { key: 'social', label: 'Social', does: 'Quick poll gains. Above 60% you risk a gaffe.' },
  { key: 'print', label: 'Print', does: 'Slower, but builds trust.' },
  { key: 'broadcast', label: 'Broadcast', does: 'Steady, with a little of both.' }
]

function Slider({ id, label, does, value, onChange }) {
  return (
    <div className="slider">
      <label htmlFor={id}>{label}<span>{does}</span></label>
      <output htmlFor={id}>{Math.round(value)}%</output>
      <input id={id} type="range" min={0} max={100} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  )
}

export default function WeeklyPlan() {
  const G = useGameStore((s) => s.G)
  const plan = useGameStore((s) => s.weeklyPlan)
  const budget = useGameStore((s) => s.weeklyBudget)
  const mix = useGameStore((s) => s.mediaChannelMix)
  const setPlan = useGameStore((s) => s.setWeeklyPlan)
  const setBudget = useGameStore((s) => s.setWeeklyBudget)
  const setMix = useGameStore((s) => s.setMediaChannelMix)
  const [editing, setEditing] = useState(false)
  const warnings = CATEGORIES.filter((c) => plan[c.key] > TRADEOFF_THRESHOLD)
  const spend = Math.min(budget, G.funds)
  // The useful range is small next to a large war chest, so the slider covers a sensible span.
  const ceiling = Math.min(Math.max(0, G.funds), Math.max(100000, budget))

  return (
    <Section title="This week's campaign" aside={<button className="text-btn" aria-expanded={editing} onClick={() => setEditing(!editing)}>{editing ? 'Done' : 'Change plan'}</button>}>
      <div className="planbar" role="img" aria-label={CATEGORIES.map((c) => `${c.label} ${Math.round(plan[c.key])}%`).join(', ')}>
        {CATEGORIES.map((c) => <span key={c.key} style={{ flexGrow: Math.max(0.01, plan[c.key]), opacity: c.tone }} />)}
      </div>
      <ul className="plankey">
        {CATEGORIES.map((c) => <li key={c.key}><i style={{ opacity: c.tone }} />{c.label} <b>{Math.round(plan[c.key])}%</b></li>)}
      </ul>
      <p className="spend"><b>{money(spend)}</b> a week from <b>{money(G.funds)}</b> in the bank</p>
      {warnings.map((w) => <p key={w.key} className="warning">{w.warn}</p>)}
      {editing && (
        <div className="editor">
          <h3>Where effort goes</h3>
          {CATEGORIES.map((c) => <Slider key={c.key} id={`plan-${c.key}`} label={c.label} does={c.does} value={plan[c.key]} onChange={(v) => setPlan({ [c.key]: v })} />)}
          <h3>Weekly spend</h3>
          <div className="slider">
            <label htmlFor="budget">Budget<span>Each extra pound buys a little less than the last.</span></label>
            <output htmlFor="budget">{money(spend)}</output>
            <input id="budget" type="range" min={0} max={ceiling} step={1000} value={spend} onChange={(e) => setBudget(Number(e.target.value))} />
          </div>
          {plan.media > 0 && <><h3>Media mix</h3>{CHANNELS.map((c) => <Slider key={c.key} id={`mix-${c.key}`} label={c.label} does={c.does} value={mix[c.key]} onChange={(v) => setMix({ [c.key]: v })} />)}</>}
        </div>
      )}
    </Section>
  )
}
