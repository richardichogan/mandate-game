import { useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { POLICY_AREAS } from '../../data/policies'
import { BLOC_LABELS } from '../../utils/format'
import { Meter, Section, Segments } from '../ui/Bits'
import Manifesto from './Manifesto'
import Projects from './Projects'

const BILL = { manifesto: 'Being drafted', drafted: 'Drafted', tabled: 'Before the Commons', committee: 'In committee', lords: 'In the Lords', royal_assent: 'Law, being delivered', enacted: 'Law, being delivered', stalled: 'Stalled. Pick a plan again to retry', withdrawn: 'Withdrawn. Pick a plan again to retry' }
const LEANS = { left: 'Leans left', centre: 'Centre ground', right: 'Leans right' }
const topBlocs = (area) => Object.entries(area.blocs).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k]) => BLOC_LABELS[k] ?? k)

function Pledges() {
  const G = useGameStore((s) => s.G)
  const choosePolicy = useGameStore((s) => s.choosePolicy)
  const [openArea, setOpenArea] = useState(null)
  const done = POLICY_AREAS.filter((a) => G.policies[a.id]).length

  return (
    <>
      <Section title={G.inPower ? 'Delivery plans' : 'Your pledges'} aside={`${done} of ${POLICY_AREAS.length} set`}>
        <div className="areas">
          {POLICY_AREAS.map((area) => {
            const isOpen = openArea === area.id
            const stances = G.inPower ? area.govStances : area.oppStances
            const chosen = stances.find((s) => s.id === G.policies[area.id])
            const stage = G.inPower && chosen ? BILL[G.policyLifecycle?.[area.id]?.status ?? 'manifesto'] : null
            const promise = G.inPower && !chosen ? area.oppStances.find((s) => s.id === G.manifesto?.[area.id])?.name : null
            return (
              <div key={area.id} className={`area${chosen ? ' set' : ''}`}>
                <button className="area-head" aria-expanded={isOpen} onClick={() => setOpenArea(isOpen ? null : area.id)}>
                  <span><b>{area.label}</b><small>{chosen ? `${chosen.name}${stage ? `. ${stage}` : ''}` : promise ? `Promised: ${promise}` : `Matters most to ${topBlocs(area).join(' and ').toLowerCase()}`}</small></span>
                  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 4.5 7 9.5 12 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
                </button>
                {isOpen && (
                  <div className="stances">
                    {stances.map((s) => (
                      <button key={s.id} aria-pressed={chosen?.id === s.id} onClick={() => choosePolicy(area.id, s.id)}>
                        <b>{s.name}</b>
                        <span>{s.desc}</span>
                        {G.inPower ? <small>£{s.cost}bn a year over {s.timeline}, {s.risk.toLowerCase()} risk</small> : <small className={`lean ${s.lean}`}><i />{LEANS[s.lean] ?? s.lean}</small>}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </Section>
      {G.inPower && Object.keys(G.govPerformance).length > 0 && (
        <Section title="Delivery" aside={`£${G.economy.headroom.toFixed(1)}bn headroom`}>
          {Object.entries(G.govPerformance).map(([id, score]) => (
            <Meter key={id} label={POLICY_AREAS.find((a) => a.id === id)?.label ?? id} value={score} color={score < 40 ? 'var(--down)' : 'var(--up)'} mark={40} />
          ))}
        </Section>
      )}
    </>
  )
}

export default function PolicyTab() {
  const [view, setView] = useState('pledges')
  return (
    <>
      <Segments label="Policy" value={view} onChange={setView} options={[{ id: 'pledges', label: 'Pledges' }, { id: 'manifesto', label: 'Manifesto' }, { id: 'projects', label: 'Projects' }]} />
      {view === 'pledges' && <Pledges />}
      {view === 'manifesto' && <Manifesto />}
      {view === 'projects' && <Projects />}
    </>
  )
}
