import { useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { PROJECT_TEMPLATES } from '../../data/projects'
import { Section } from '../ui/Bits'

export default function Projects() {
  const G = useGameStore((s) => s.G)
  const propose = useGameStore((s) => s.proposeProject)
  const abandon = useGameStore((s) => s.abandonProject)
  const [confirm, setConfirm] = useState(null)
  const underway = (G.projects ?? []).filter((p) => p.status === 'underway')
  const available = PROJECT_TEMPLATES.filter((t) => !underway.some((p) => p.templateId === t.id))

  return (
    <>
      {underway.length > 0 && (
        <Section title="Under way">
          {underway.map((p) => {
            const t = PROJECT_TEMPLATES.find((x) => x.id === p.templateId)
            if (!t) return null
            const total = t.durationYears * 52
            return (
              <div key={p.id} className="project">
                <h3>{t.name}</h3>
                <span className="track"><span className="fill" style={{ width: `${Math.min(100, (p.weeksElapsed / total) * 100)}%` }} /></span>
                <p className="muted">Week {p.weeksElapsed} of {total}. £{p.totalSpent.toFixed(1)}bn of £{t.totalCost}bn spent.</p>
                <button className="text-btn danger" onClick={() => (confirm === p.id ? abandon(p.id) : setConfirm(p.id))}>{confirm === p.id ? 'Tap again to abandon it' : 'Abandon project'}</button>
              </div>
            )
          })}
        </Section>
      )}
      <Section title="National projects" aside={G.inPower ? `£${G.economy.headroom.toFixed(1)}bn headroom` : 'Needs a government'}>
        {!G.inPower && <p className="muted">These take public money. Win an election and you can launch them.</p>}
        {available.map((t) => (
          <div key={t.id} className="project">
            <h3>{t.name}</h3>
            <p>{t.desc}</p>
            <div className="project-foot"><span className="muted">£{t.totalCost}bn over {t.durationYears} years</span>{G.inPower && <button className="btn quiet" onClick={() => propose(t.id)}>Launch</button>}</div>
          </div>
        ))}
      </Section>
    </>
  )
}
